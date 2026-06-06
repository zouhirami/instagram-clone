import React, { useState, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, Dimensions, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import { PanGestureHandler, PinchGestureHandler, State } from 'react-native-gesture-handler';
import { captureRef } from 'react-native-view-shot';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import { pickMedia, uploadToCloudinary, uploadVideoToCloudinary } from '../../services/mediaService';
import { createStory } from '../../services/storyService';

const { width, height } = Dimensions.get('window');

const AddStoryScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { userData } = useUser(user?.uid);
  
  const [selectedMedia, setSelectedMedia] = useState(route.params?.selectedMedia || null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const viewShotRef = React.useRef(null);
  const panRef = React.useRef(null);
  const pinchRef = React.useRef(null);

  // Gesture animated values
  const translateX = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(0)).current;
  const scale = React.useRef(new Animated.Value(1)).current;

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const onPanEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX, translationY: translateY } }],
    { useNativeDriver: true }
  );

  const onPanStateChange = event => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      translateX.extractOffset();
      translateY.extractOffset();
    }
  };

  const onPinchEvent = Animated.event(
    [{ nativeEvent: { scale: scale } }],
    { useNativeDriver: true }
  );

  const onPinchStateChange = event => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      scale.extractOffset();
    }
  };

  const handlePickMedia = async () => {
    try {
      const media = await pickMedia();
      if (media) {
        setSelectedMedia(media);
      }
    } catch (e) {
      Alert.alert('Erreur', e.message);
    }
  };

  const handlePublishStory = async () => {
    if (!selectedMedia) return;
    
    const isVideo = selectedMedia.type?.startsWith('video');
    let uriToUpload = selectedMedia.uri;

    // Capture the transformed view before unmounting it with the loading screen
    if (!isVideo && viewShotRef.current) {
      try {
        uriToUpload = await captureRef(viewShotRef.current, {
          format: 'jpg',
          quality: 0.9,
          result: 'tmpfile'
        });
      } catch (err) {
        console.error('Error capturing view:', err);
      }
    }

    setUploading(true);
    setUploadProgress(0);
    
    try {
      let mediaUrl, mediaType, duration;
      
      if (isVideo) {
        const result = await uploadVideoToCloudinary(uriToUpload, setUploadProgress);
        mediaUrl = result.videoUrl;
        mediaType = 'video';
        duration = Math.min(result.duration || 15, 15);
      } else {
        const { url } = await uploadToCloudinary(uriToUpload);
        mediaUrl = url;
        mediaType = 'image';
        duration = 5;
      }
      
      await createStory({
        authorId: user.uid,
        authorUsername: userData?.username || user.displayName || 'Utilisateur',
        authorAvatarUrl: userData?.avatarUrl || '',
        mediaUrl, 
        mediaType, 
        duration
      });
      
      navigation.navigate('MainTabs', { screen: 'Home' });
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Impossible de publier la story.');
    } finally {
      setUploading(false);
    }
  };

  if (uploading) {
    return (
      <View style={styles.uploadingContainer}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.uploadingText}>Ajout à votre story...</Text>
        {selectedMedia?.type?.startsWith('video') && (
          <Text style={styles.progressText}>{Math.round(uploadProgress * 100)}%</Text>
        )}
      </View>
    );
  }

  if (selectedMedia) {
    const isVideo = selectedMedia.type?.startsWith('video');
    return (
      <View style={styles.previewContainer}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => {
              if (route.params?.selectedMedia) {
                navigation.goBack();
              } else {
                setSelectedMedia(null);
              }
            }} 
            style={styles.headerBtn}
          >
            <Ionicons name="close" size={30} color="#fff" />
          </TouchableOpacity>
        </View>
        
        {isVideo ? (
          <Video
            source={{ uri: selectedMedia.uri }}
            style={StyleSheet.absoluteFill}
            resizeMode={ResizeMode.COVER}
            shouldPlay
            isLooping
            isMuted
          />
        ) : (
          <View ref={viewShotRef} style={StyleSheet.absoluteFill} collapsable={false}>
            <PanGestureHandler
              ref={panRef}
              onGestureEvent={onPanEvent}
              onHandlerStateChange={onPanStateChange}
              simultaneousHandlers={pinchRef}
            >
              <Animated.View style={StyleSheet.absoluteFill}>
                <PinchGestureHandler
                  ref={pinchRef}
                  onGestureEvent={onPinchEvent}
                  onHandlerStateChange={onPinchStateChange}
                  simultaneousHandlers={panRef}
                >
                  <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX }, { translateY }, { scale }] }]}>
                    <Image
                      source={{ uri: selectedMedia.uri }}
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                    />
                  </Animated.View>
                </PinchGestureHandler>
              </Animated.View>
            </PanGestureHandler>
          </View>
        )}
        
        <View style={styles.footer}>
          <TouchableOpacity style={styles.publishBtn} onPress={handlePublishStory}>
            <View style={styles.publishAvatarWrapper}>
              <Image source={{ uri: userData?.avatarUrl }} style={styles.publishAvatar} />
            </View>
            <Text style={styles.publishBtnText}>Votre story</Text>
            <Ionicons name="chevron-forward" size={16} color="#000" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="close" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
      <View style={styles.centerContainer}>
        <TouchableOpacity style={styles.pickBtn} onPress={handlePickMedia}>
          <Ionicons name="images" size={40} color="#fff" />
          <Text style={styles.pickBtnText}>Sélectionner un média</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  headerBtn: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickBtn: {
    alignItems: 'center',
    backgroundColor: '#262626',
    padding: 20,
    borderRadius: 12,
  },
  pickBtnText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
  },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  publishAvatarWrapper: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 8,
  },
  publishAvatar: {
    width: '100%',
    height: '100%',
  },
  publishBtnText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  uploadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  uploadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  progressText: {
    marginTop: 5,
    fontSize: 14,
    color: '#8E8E8E',
  }
});

export default AddStoryScreen;

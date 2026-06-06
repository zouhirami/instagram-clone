import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated, TouchableWithoutFeedback, TouchableOpacity, PanResponder, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { useAuth } from '../../hooks/useAuth';
import { markStoryAsViewed } from '../../services/storyService';
import { formatDate } from '../../utils/formatDate';
import Avatar from '../../components/common/Avatar';
import StoryProgressBar from '../../components/story/StoryProgressBar';
import StoryViewersSheet from '../../components/story/StoryViewersSheet';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SCREEN_WIDTH = Dimensions.get('window').width;

const StoryViewerScreen = ({ route, navigation }) => {
  const { storyGroups, initialGroupIndex } = route.params;
  const { user } = useAuth();

  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showViewers, setShowViewers] = useState(false);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const progressAnimation = useRef(null);

  const currentGroup = storyGroups[groupIndex];
  const currentStory = currentGroup?.stories[storyIndex];

  // === PROGRESSION AUTOMATIQUE ===
  const goToNext = useCallback(() => {
    if (storyIndex < currentGroup.stories.length - 1) {
      setStoryIndex(i => i + 1);
    } else if (groupIndex < storyGroups.length - 1) {
      setGroupIndex(g => g + 1);
      setStoryIndex(0);
    } else {
      navigation.goBack();
    }
  }, [storyIndex, groupIndex, currentGroup, storyGroups, navigation]);

  const goToPrev = useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex(i => i - 1);
    } else if (groupIndex > 0) {
      setGroupIndex(g => g - 1);
      setStoryIndex(storyGroups[groupIndex - 1].stories.length - 1);
    } else {
      // If at the very first story, just restart the progress
      progressAnim.setValue(0);
      startProgress();
    }
  }, [storyIndex, groupIndex, storyGroups]);

  const startProgress = useCallback(() => {
    if (!currentStory) return;
    progressAnim.setValue(0);

    progressAnimation.current = Animated.timing(progressAnim, {
      toValue: 1,
      duration: (currentStory.duration || 5) * 1000,
      useNativeDriver: false
    });

    progressAnimation.current.start(({ finished }) => {
      if (finished) goToNext();
    });

  }, [currentStory, goToNext, progressAnim]);

  useEffect(() => {
    if (showViewers) {
      progressAnimation.current?.stop();
      return;
    }

    startProgress();
    if (currentStory?.id && user?.uid) {
      markStoryAsViewed(currentStory.id, user.uid);
    }

    return () => {
      progressAnimation.current?.stop();
    };
  }, [groupIndex, storyIndex, showViewers, startProgress, currentStory, user]);

  // === PAUSE (long press) ===
  const handlePressIn = () => {
    progressAnimation.current?.stop();
    setIsPaused(true);
  };

  const handlePressOut = () => {
    setIsPaused(false);
    // Resume animation from current value
    const remaining = (1 - progressAnim._value) * (currentStory.duration || 5) * 1000;
    progressAnimation.current = Animated.timing(progressAnim, {
      toValue: 1,
      duration: remaining,
      useNativeDriver: false
    });
    progressAnimation.current.start(({ finished }) => {
      if (finished) goToNext();
    });
  };

  // === TAP ZONES ===
  const handleTap = (e) => {
    const x = e.nativeEvent.locationX;
    if (x < SCREEN_WIDTH / 3) goToPrev();
    else goToNext();
  };

  // === SWIPE VERS LE BAS POUR FERMER ===
  const translateY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 10 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => { if (g.dy > 0) translateY.setValue(g.dy); },
    onPanResponderRelease: (_, g) => {
      if (g.dy > 100) {
        navigation.goBack();
      } else {
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
      }
    }
  })).current;

  const handleSaveStory = async () => {
    const permission = await MediaLibrary.requestPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission requise');
    try {
      await MediaLibrary.saveToLibraryAsync(currentStory.mediaUrl);
      Alert.alert('Sauvegardé !', 'Story sauvegardée dans votre galerie');
    } catch (e) {
      Alert.alert('Erreur', e.message);
    }
  };

  if (!currentStory) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}
      {...panResponder.panHandlers}>

      {/* Média (image ou vidéo) */}
      <TouchableWithoutFeedback onPress={handleTap} onLongPress={handlePressIn} onPressOut={handlePressOut}>
        <View style={StyleSheet.absoluteFill}>
          {currentStory.mediaType === 'image' ? (
            <Image source={{ uri: currentStory.mediaUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover" />
          ) : (
            <Video source={{ uri: currentStory.mediaUrl }}
              style={StyleSheet.absoluteFill}
              resizeMode={ResizeMode.COVER}
              shouldPlay={!isPaused && !showViewers}
              isLooping={false}
              isMuted={false} />
          )}
        </View>
      </TouchableWithoutFeedback>

      {/* Overlay UI */}
      <View style={styles.overlay}>
        <View style={styles.topSection}>
          <StoryProgressBar
            count={currentGroup.stories.length}
            currentIndex={storyIndex}
            progress={progressAnim}
          />

          <View style={styles.header}>
            <Avatar uri={currentGroup.authorAvatarUrl} size={32} />
            <Text style={styles.username}>{currentGroup.authorUsername}</Text>
            <Text style={styles.time}>{formatDate(currentStory.createdAt)}</Text>

            <View style={{ flex: 1 }} />

            {currentGroup.authorId !== user?.uid && (
              <TouchableOpacity onPress={handleSaveStory} style={{ marginRight: 15 }}>
                <Ionicons name="download-outline" size={26} color="#fff" />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="close" size={30} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          {currentGroup.authorId === user?.uid && (
            <TouchableOpacity onPress={() => setShowViewers(true)} style={styles.viewersBtn}>
              <Ionicons name="eye" size={24} color="#fff" />
              <Text style={styles.viewersCount}>{currentStory.viewersCount} vues</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showViewers && (
        <StoryViewersSheet storyId={currentStory.id} onClose={() => setShowViewers(false)} />
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    paddingTop: 40,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginTop: 10,
  },
  username: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  time: {
    color: '#rgba(255,255,255,0.7)',
    fontSize: 14,
    marginLeft: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  footer: {
    paddingHorizontal: 15,
  },
  viewersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewersCount: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
    fontSize: 16,
  }
});

export default StoryViewerScreen;

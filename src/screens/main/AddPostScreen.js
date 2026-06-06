import React, { useState, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import { pickImageFromGallery, pickImageFromCamera, pickMultipleImages, pickVideo, uploadToCloudinary, uploadMultipleImages, uploadVideoToCloudinary } from '../../services/mediaService';
import { createPost } from '../../services/postService';
import Avatar from '../../components/common/Avatar';

const AddPostScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { userData } = useUser(user?.uid);
  
  // Received from MediaPickerScreen
  const initialAssets = route.params?.selectedAssets || [];
  const initialPostType = route.params?.postType || 'image';

  const [postType, setPostType] = useState(initialPostType); // 'image' | 'carousel' | 'reel'
  const [selectedImages, setSelectedImages] = useState(initialPostType !== 'reel' ? initialAssets : []);
  const [selectedVideo, setSelectedVideo] = useState(initialPostType === 'reel' && initialAssets.length > 0 ? { uri: initialAssets[0], duration: 15 } : null); 
  
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // If we open AddPostScreen but somehow don't have assets, go back to MediaPicker
  useLayoutEffect(() => {
    if (initialAssets.length === 0) {
      navigation.goBack();
    }
  }, [initialAssets, navigation]);

  useLayoutEffect(() => {
    if (!uploading) {
      navigation.setOptions({
        headerShown: true,
        headerTitle: 'Nouvelle publication',
        headerLeft: () => (
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginLeft: 15 }}>
            <Ionicons name="close" size={30} color="#FFF" />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={handleShare} style={{ marginRight: 15 }}>
            <Text style={styles.shareButton}>Partager</Text>
          </TouchableOpacity>
        ),
      });
    } else {
      navigation.setOptions({ headerShown: false });
    }
  }, [navigation, selectedImages, selectedVideo, caption, uploading, userData, postType]);

  const removeImage = (index) => {
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    if (newImages.length === 0) {
      navigation.goBack(); // All images removed, go back to picker
    } else if (newImages.length === 1 && postType === 'carousel') {
      setPostType('image');
      setSelectedImages(newImages);
    } else {
      setSelectedImages(newImages);
    }
  };

  const addMoreImages = () => {
    // Naviguer en arrière pour sélectionner plus d'images n'est pas trivial sans perdre l'état
    // Pour simplifier, on ferme AddPostScreen et on retourne au MediaPicker
    navigation.goBack();
  };

  const handleShare = async () => {
    if (postType === 'reel' && !selectedVideo) return;
    if (postType !== 'reel' && selectedImages.length === 0) return;
    
    setUploading(true);
    setUploadProgress(0);
    
    try {
      if (postType === 'reel') {
        const { videoUrl, thumbnailUrl, duration } = await uploadVideoToCloudinary(selectedVideo.uri, setUploadProgress);
        await createPost({
          authorId: user.uid,
          authorUsername: userData?.username || user.displayName || 'Utilisateur',
          authorAvatarUrl: userData?.avatarUrl || '',
          videoUrl,
          thumbnailUrl,
          duration,
          caption,
          type: 'reel'
        });
      } else if (postType === 'carousel' && selectedImages.length > 1) {
        const urls = await uploadMultipleImages(selectedImages, setUploadProgress);
        await createPost({
          authorId: user.uid,
          authorUsername: userData?.username || user.displayName || 'Utilisateur',
          authorAvatarUrl: userData?.avatarUrl || '',
          mediaUrls: urls,
          caption,
          type: 'carousel'
        });
      } else {
        const { url } = await uploadToCloudinary(selectedImages[0]);
        await createPost({
          authorId: user.uid,
          authorUsername: userData?.username || user.displayName || 'Utilisateur',
          authorAvatarUrl: userData?.avatarUrl || '',
          imageUrl: url,
          caption,
          type: 'image'
        });
      }
      navigation.navigate('MainTabs', { screen: 'Home' });
    } catch (error) {
      console.error(error);
      Alert.alert('Erreur', 'Impossible de publier. Réessaie.');
    } finally {
      setUploading(false);
    }
  };

  if (uploading) {
    return (
      <View style={styles.uploadingContainer}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.uploadingText}>
          {postType === 'reel' ? 'Upload de votre Reel...' : 'Publication en cours...'}
        </Text>
        {postType === 'carousel' && (
          <Text style={styles.progressText}>{Math.round(uploadProgress * 100)}%</Text>
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.previewContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.captionRow}>
          {postType !== 'reel' && selectedImages.length > 0 ? (
            <Image source={{ uri: selectedImages[0] }} style={styles.smallPreviewImage} />
          ) : null}
          {postType === 'reel' && selectedVideo ? (
            <Video 
              source={{ uri: selectedVideo.uri }} 
              style={styles.smallPreviewImage}
              resizeMode={ResizeMode.COVER}
              shouldPlay={false}
              isMuted={true}
            />
          ) : null}
          <Avatar uri={userData?.avatarUrl} size={36} style={{ marginLeft: 10 }} />
          <TextInput
            style={styles.captionInputRow}
            placeholder="Ajouter une légende..."
            placeholderTextColor="#8E8E8E"
            multiline
            maxLength={2200}
            value={caption}
            onChangeText={setCaption}
            autoFocus
          />
        </View>
        
        {postType === 'carousel' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carouselPreviewContainer}>
            {selectedImages.map((uri, index) => (
              <View key={index} style={styles.carouselImageWrapper}>
                <Image source={{ uri }} style={styles.carouselPreviewImage} />
                <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(index)}>
                  <Ionicons name="close-circle" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
            ))}
            {selectedImages.length < 10 && (
              <TouchableOpacity style={styles.addImageBtn} onPress={addMoreImages}>
                <Ionicons name="add" size={40} color="#8E8E8E" />
              </TouchableOpacity>
            )}
          </ScrollView>
        )}

        <View style={styles.divider} />
        <Text style={styles.charCount}>{caption.length} / 2200</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  step1Container: { flex: 1, backgroundColor: '#000' },
  step1Header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 10 },
  step1Title: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  typeSelectorRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
  typeTab: { paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  typeTabActive: { borderBottomColor: '#FFF' },
  typeTabText: { color: '#8E8E8E', fontSize: 16, fontWeight: '600' },
  typeTabTextActive: { color: '#FFF' },
  step1Body: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  step1Button: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#262626', paddingVertical: 15, paddingHorizontal: 20, borderRadius: 8, width: '100%', marginBottom: 20 },
  step1ButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600', marginLeft: 15 },
  shareButton: { color: '#3897F0', fontSize: 16, fontWeight: '600' },
  previewContainer: { flex: 1 },
  captionRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 15 },
  smallPreviewImage: { width: 60, height: 60, borderRadius: 4, backgroundColor: '#262626' },
  captionInputRow: { flex: 1, fontSize: 16, color: '#FFF', marginLeft: 10, minHeight: 60, paddingTop: 8, textAlignVertical: 'top' },
  carouselPreviewContainer: { paddingHorizontal: 15, paddingBottom: 15 },
  carouselImageWrapper: { marginRight: 10, position: 'relative' },
  carouselPreviewImage: { width: 80, height: 80, borderRadius: 4 },
  removeImageBtn: { position: 'absolute', top: -10, right: -10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 12 },
  addImageBtn: { width: 80, height: 80, borderRadius: 4, borderWidth: 1, borderColor: '#262626', justifyContent: 'center', alignItems: 'center' },
  divider: { height: 0.5, backgroundColor: '#262626', marginHorizontal: 15 },
  charCount: { textAlign: 'right', padding: 10, color: '#A8A8A8', fontSize: 12 },
  uploadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  uploadingText: { marginTop: 15, fontSize: 16, color: '#FFF', fontWeight: '500' },
  progressText: { marginTop: 5, fontSize: 14, color: '#8E8E8E' },
});

export default AddPostScreen;

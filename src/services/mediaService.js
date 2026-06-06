import * as ImagePicker from 'expo-image-picker';
import { CLOUD_NAME, UPLOAD_PRESET } from '../config/cloudinary';

export const requestMediaPermissions = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
};

export const pickImageFromGallery = async () => {
  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
    return result.assets[0].uri;
  }
  return null;
};

export const pickImageFromCamera = async () => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') return null;

  let result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
    return result.assets[0].uri;
  }
  return null;
};

export const uploadToCloudinary = async (imageUri) => {
  try {
    const data = new FormData();
    data.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'post.jpg',
    });
    data.append('upload_preset', UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: data,
      }
    );

    const result = await response.json();
    if (result.secure_url) {
      return { url: result.secure_url, publicId: result.public_id };
    } else {
      throw new Error(result.error?.message || "Erreur d'upload Cloudinary");
    }
  } catch (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }
};

export const pickMultipleImages = async () => {
  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: 10,
    quality: 0.8,
    allowsEditing: false
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
    return result.assets.map(asset => asset.uri);
  }
  return [];
};

export const uploadMultipleImages = async (uris, onProgress) => {
  const urls = [];
  for (let i = 0; i < uris.length; i++) {
    const { url } = await uploadToCloudinary(uris[i]);
    urls.push(url);
    if (onProgress) onProgress((i + 1) / uris.length);
  }
  return urls;
};

export const pickVideo = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    allowsEditing: true,
    videoMaxDuration: 60,
    quality: 0.5
  });
  
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.duration > 60000) {
    throw new Error('La vidéo doit faire moins de 60 secondes');
  }
  return { uri: asset.uri, duration: asset.duration, thumbnail: asset.uri };
};

export const pickMedia = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images', 'videos'],
    allowsEditing: false,
    quality: 0.8,
    videoMaxDuration: 15
  });

  if (result.canceled) return null;
  const asset = result.assets[0];
  
  return {
    uri: asset.uri,
    type: asset.type,
    duration: asset.duration || null
  };
};

export const uploadVideoToCloudinary = async (videoUri, onProgress) => {
  try {
    const formData = new FormData();
    formData.append('file', { uri: videoUri, type: 'video/mp4', name: 'reel.mp4' });
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('resource_type', 'video');
    
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
      { method: 'POST', body: formData }
    );
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Upload failed');
    
    const thumbnailUrl = data.secure_url.replace(/\.[^/.]+$/, '.jpg');
    
    return {
      videoUrl: data.secure_url,
      thumbnailUrl,
      duration: Math.round(data.duration || 0),
      publicId: data.public_id
    };
  } catch (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }
};

import Constants from 'expo-constants';

export const CLOUD_NAME = Constants.expoConfig.extra.cloudinary.cloudName;
export const UPLOAD_PRESET = Constants.expoConfig.extra.cloudinary.uploadPreset;

export const uploadImageToCloudinary = async (imageUri) => {
  try {
    const data = new FormData();
    data.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'upload.jpg',
    });
    data.append('upload_preset', UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.error?.message || 'Erreur lors de l\'upload Cloudinary');
    }

    return {
      url: responseData.secure_url,
      publicId: responseData.public_id,
    };
  } catch (error) {
    console.error('Cloudinary Upload Error:', error);
    throw new Error(`Upload Cloudinary échoué: ${error.message}`);
  }
};

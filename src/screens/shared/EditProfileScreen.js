import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import { updateUser } from '../../services/userService';
import { uploadToCloudinary } from '../../services/mediaService';
import * as ImagePicker from 'expo-image-picker';

const EditProfileScreen = ({ route, navigation }) => {
  const { user } = route.params || {};
  
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatarUrl(result.assets[0].uri);
    }
  };
  
  const handleSave = async () => {
    if (!username.trim()) {
      setError("Le nom d'utilisateur est requis");
      return;
    }

    setLoading(true);
    setError('');

    try {
      let finalAvatarUrl = avatarUrl;
      
      if (avatarUrl && !avatarUrl.startsWith('http') && avatarUrl !== user?.avatarUrl) {
        const uploadResult = await uploadToCloudinary(avatarUrl);
        finalAvatarUrl = uploadResult.url;
      }

      await updateUser(user.id, {
        username,
        bio,
        avatarUrl: finalAvatarUrl
      });

      navigation.goBack();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'enregistrement du profil");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={pickImage} style={{ alignItems: 'center' }}>
              <Avatar uri={avatarUrl} size={100} />
              <Text style={styles.changeAvatarText}>Changer de photo de profil</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.label}>Nom d'utilisateur</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={bio}
              onChangeText={setBio}
              multiline
              maxLength={150}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity 
              style={[styles.saveButton, loading && styles.disabledButton]} 
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Enregistrer</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  scrollContent: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 30 },
  changeAvatarText: { color: '#3897F0', fontSize: 14, fontWeight: '600', marginTop: 12 },
  formSection: { width: '100%' },
  label: { fontSize: 12, color: '#A8A8A8', marginBottom: 5 },
  input: {
    borderWidth: 1, borderColor: '#262626', borderRadius: 4,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 14,
    backgroundColor: '#121212', marginBottom: 15, color: '#FFF'
  },
  bioInput: { height: 80, textAlignVertical: 'top' },
  saveButton: {
    backgroundColor: '#3897F0', borderRadius: 4,
    paddingVertical: 12, alignItems: 'center', marginTop: 10
  },
  disabledButton: { opacity: 0.7 },
  saveButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  errorText: { color: '#ED4956', fontSize: 12, marginBottom: 10, textAlign: 'center' }
});

export default EditProfileScreen;

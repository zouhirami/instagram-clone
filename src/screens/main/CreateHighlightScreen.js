import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { getPastStoriesForHighlight, createHighlight } from '../../services/highlightService';

const CreateHighlightScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1); // 1: select stories, 2: set title & cover
  const [title, setTitle] = useState('Nouveau');
  const [coverIndex, setCoverIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const pastStories = await getPastStoriesForHighlight(user.uid);
        setStories(pastStories);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (user?.uid) fetchStories();
  }, [user]);

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleNext = () => {
    if (selectedIds.length === 0) return;
    setStep(2);
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const selectedStories = selectedIds.map(id => stories.find(s => s.id === id)).filter(Boolean);
      const coverUrl = selectedStories[coverIndex]?.mediaUrl;
      
      await createHighlight(user.uid, title.trim(), coverUrl, selectedIds);
      navigation.goBack();
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Impossible de créer la Story à la une');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  if (step === 2) {
    const selectedStories = selectedIds.map(id => stories.find(s => s.id === id)).filter(Boolean);
    const coverMedia = selectedStories[coverIndex];

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep(1)} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>À la une</Text>
          <TouchableOpacity onPress={handleSave} disabled={saving}>
            <Text style={[styles.nextBtn, saving && { opacity: 0.5 }]}>Terminer</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.coverPreviewContainer}>
            <Image source={{ uri: coverMedia?.mediaUrl }} style={styles.coverPreview} />
            <TouchableOpacity style={styles.editCoverBtn} onPress={() => {
              setCoverIndex((coverIndex + 1) % selectedStories.length);
            }}>
              <Text style={styles.editCoverText}>Modifier la couverture</Text>
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="À la une"
            placeholderTextColor="#A8A8A8"
            maxLength={15}
            autoFocus
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={30} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle story à la une</Text>
        <TouchableOpacity onPress={handleNext} disabled={selectedIds.length === 0}>
          <Text style={[styles.nextBtn, selectedIds.length === 0 && { opacity: 0.5 }]}>Suivant</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={stories}
        keyExtractor={item => item.id}
        numColumns={3}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => {
          const isSelected = selectedIds.includes(item.id);
          const idx = selectedIds.indexOf(item.id) + 1;
          
          return (
            <TouchableOpacity 
              style={styles.storyGridItem} 
              onPress={() => toggleSelect(item.id)}
            >
              <Image source={{ uri: item.mediaUrl }} style={styles.storyThumbnail} />
              <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                {isSelected && <Text style={styles.checkboxText}>{idx}</Text>}
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>Aucune story archivée.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 50,
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
  },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#FFF' },
  nextBtn: { color: '#3897F0', fontSize: 16, fontWeight: '600' },
  backBtn: { padding: 5 },
  storyGridItem: {
    flex: 1/3,
    aspectRatio: 9/16,
    margin: 1,
    position: 'relative',
  },
  storyThumbnail: { width: '100%', height: '100%' },
  checkbox: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFF',
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: { backgroundColor: '#3897F0', borderColor: '#3897F0' },
  checkboxText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  emptyText: { color: '#A8A8A8', fontSize: 16 },
  
  formContainer: { padding: 20, alignItems: 'center' },
  coverPreviewContainer: { alignItems: 'center', marginBottom: 20 },
  coverPreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: '#262626',
  },
  editCoverBtn: { marginTop: 15 },
  editCoverText: { color: '#3897F0', fontSize: 14, fontWeight: '600' },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
    fontSize: 16,
    paddingVertical: 10,
    textAlign: 'center',
    color: '#FFF',
  }
});

export default CreateHighlightScreen;

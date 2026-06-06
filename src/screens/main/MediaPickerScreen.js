import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import MediaGrid from '../../components/media/MediaGrid';
import CameraCapture from '../../components/media/CameraCapture';

const { width, height } = Dimensions.get('window');

const TABS = [
  { id: 'post', label: 'PUBLICATION' },
  { id: 'story', label: 'STORY' },
  { id: 'reel', label: 'REEL' }
];

const MediaPickerScreen = ({ navigation, route }) => {
  const initialMode = route.params?.mode || 'post';
  
  // States
  const [assets, setAssets] = useState([]);
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [previewUri, setPreviewUri] = useState(null);
  const [mediaType, setMediaType] = useState('photo'); // 'photo' | 'video'
  
  const [mode, setMode] = useState('gallery'); // 'gallery' | 'camera'
  const [isMultiSelect, setIsMultiSelect] = useState(false);
  
  const [after, setAfter] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [activeTab, setActiveTab] = useState(initialMode);
  
  // Loading gallery
  const loadAssets = async (loadMore = false) => {
    if (loadMore && !hasNextPage) return;
    
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', 'Nous avons besoin d\'accéder à votre galerie.');
      return;
    }
    
    try {
      const page = await MediaLibrary.getAssetsAsync({
        mediaType: ['photo', 'video'],
        sortBy: MediaLibrary.SortBy.creationTime,
        first: 60,
        after: loadMore ? after : undefined,
      });
      
      if (loadMore) {
        setAssets(prev => [...prev, ...page.assets]);
      } else {
        setAssets(page.assets);
        if (page.assets.length > 0 && !previewUri) {
          setPreviewUri(page.assets[0].uri);
          setMediaType(page.assets[0].mediaType);
          setSelectedAssets([page.assets[0]]);
        }
      }
      setAfter(page.endCursor);
      setHasNextPage(page.hasNextPage);
    } catch (e) {
      console.error("Error loading assets:", e);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleSelectAsset = (asset) => {
    if (!isMultiSelect) {
      setSelectedAssets([asset]);
      setPreviewUri(asset.uri);
      setMediaType(asset.mediaType);
      return;
    }
    
    const idx = selectedAssets.findIndex(a => a.id === asset.id);
    if (idx >= 0) {
      const newSelection = selectedAssets.filter(a => a.id !== asset.id);
      setSelectedAssets(newSelection);
      if (newSelection.length > 0) {
        setPreviewUri(newSelection[newSelection.length - 1].uri);
        setMediaType(newSelection[newSelection.length - 1].mediaType);
      }
    } else if (selectedAssets.length < 10) {
      const newSelection = [...selectedAssets, asset];
      setSelectedAssets(newSelection);
      setPreviewUri(asset.uri);
      setMediaType(asset.mediaType);
    } else {
      Alert.alert('Limite atteinte', 'Vous ne pouvez pas sélectionner plus de 10 médias.');
    }
  };

  const handleCameraCapture = (photo) => {
    // Navigate immediately to AddPost with the photo
    navigation.navigate('AddPost', { 
      selectedAssets: [photo.uri], 
      postType: activeTab === 'reel' ? 'reel' : 'image' 
    });
  };

  const handleNext = () => {
    if (selectedAssets.length === 0 && !previewUri) return;
    
    if (activeTab === 'story') {
      // Pour les stories, on peut aller vers AddStoryScreen si on en avait un, mais on garde AddStory séparé.
      navigation.navigate('AddStory', { selectedMedia: selectedAssets[0] });
      return;
    }
    
    let postType = 'image';
    if (activeTab === 'reel') postType = 'reel';
    else if (isMultiSelect && selectedAssets.length > 1) postType = 'carousel';
    
    const uris = selectedAssets.map(a => a.uri);
    
    navigation.navigate('AddPostScreen', { 
      selectedAssets: uris, 
      postType 
    });
  };

  if (mode === 'camera') {
    return <CameraCapture onCapture={handleCameraCapture} onClose={() => setMode('gallery')} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={30} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle publication</Text>
        <TouchableOpacity onPress={handleNext}>
          <Text style={styles.nextBtn}>Suivant</Text>
        </TouchableOpacity>
      </View>

      {/* Preview Area */}
      <View style={styles.previewContainer}>
        {previewUri ? (
          mediaType === 'video' ? (
            <Video
              source={{ uri: previewUri }}
              style={StyleSheet.absoluteFill}
              resizeMode={ResizeMode.COVER}
              shouldPlay
              isLooping
              isMuted
            />
          ) : (
            <Image
              source={{ uri: previewUri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
          )
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#262626' }]} />
        )}
      </View>

      {/* Control Bar (Recent, Multiple, Camera) */}
      <View style={styles.controlBar}>
        <TouchableOpacity style={styles.albumSelect}>
          <Text style={styles.albumSelectText}>Récents <Ionicons name="chevron-down" size={16} /></Text>
        </TouchableOpacity>
        
        <View style={styles.controlIcons}>
          <TouchableOpacity 
            style={[styles.iconBtn, isMultiSelect && styles.iconBtnActive]} 
            onPress={() => {
              setIsMultiSelect(!isMultiSelect);
              if (isMultiSelect && selectedAssets.length > 1) {
                // Reset to single selection
                setSelectedAssets([selectedAssets[0]]);
              }
            }}
          >
            <Ionicons name="layers-outline" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => setMode('camera')}>
            <Ionicons name="camera-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Media Grid */}
      <View style={styles.gridContainer}>
        <MediaGrid
          assets={assets}
          selectedAssets={selectedAssets}
          isMultiSelect={isMultiSelect}
          onSelect={handleSelectAsset}
          onEndReached={() => loadAssets(true)}
        />
      </View>

      {/* Bottom Tabs Menu */}
      <View style={styles.bottomTabs}>
        {TABS.map(tab => (
          <TouchableOpacity 
            key={tab.id} 
            style={styles.tab} 
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 50,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  nextBtn: {
    color: '#3897F0',
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    width: width,
    height: width, // 1:1 Aspect Ratio
    backgroundColor: '#111',
  },
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 50,
  },
  albumSelect: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  albumSelectText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  controlIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnActive: {
    backgroundColor: '#3897F0',
  },
  gridContainer: {
    flex: 1,
  },
  bottomTabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 50,
    backgroundColor: '#000',
    paddingBottom: 5,
  },
  tab: {
    paddingHorizontal: 20,
  },
  tabText: {
    color: '#8E8E8E',
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  }
});

export default MediaPickerScreen;

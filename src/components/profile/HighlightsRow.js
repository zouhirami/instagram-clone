import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

const HighlightItem = ({ highlight, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.highlightItem}>
    <View style={styles.highlightCircle}>
      {highlight.isAddBtn ? (
        <Ionicons name="add" size={32} color="#FFF" />
      ) : (
        <Image source={{ uri: highlight.coverImageUrl }} style={styles.highlightImage} />
      )}
    </View>
    <Text style={styles.highlightLabel} numberOfLines={1}>
      {highlight.title}
    </Text>
  </TouchableOpacity>
);

const HighlightsRow = ({ highlights = [], isOwnProfile, onAddHighlight, onViewHighlight }) => {
  if (!isOwnProfile && highlights.length === 0) {
    return null; // Don't show anything if no highlights and not own profile
  }

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {isOwnProfile && (
          <HighlightItem 
            highlight={{ id: 'new', title: 'Nouveau', isAddBtn: true }} 
            onPress={onAddHighlight} 
          />
        )}
        
        {highlights.map(highlight => (
          <HighlightItem 
            key={highlight.id} 
            highlight={highlight} 
            onPress={() => onViewHighlight(highlight)} 
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 15,
    marginBottom: 5,
  },
  scrollContent: {
    paddingHorizontal: 15,
  },
  highlightItem: {
    alignItems: 'center',
    marginRight: 15,
    width: 65,
  },
  highlightCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#262626',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
    overflow: 'hidden',
  },
  highlightImage: {
    width: '100%',
    height: '100%',
  },
  highlightLabel: {
    fontSize: 12,
    color: '#FFF',
    textAlign: 'center',
  }
});

export default HighlightsRow;

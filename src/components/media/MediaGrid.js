import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';

const ITEM_SIZE = Dimensions.get('window').width / 3;

const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

const MediaGrid = ({ assets, selectedAssets, isMultiSelect, onSelect, onEndReached }) => {
  return (
    <FlatList
      data={assets}
      numColumns={3}
      keyExtractor={item => item.id}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      getItemLayout={(_, index) => ({
        length: ITEM_SIZE, offset: ITEM_SIZE * Math.floor(index / 3), index
      })}
      renderItem={({ item }) => {
        const isSelected = selectedAssets.some(a => a.id === item.id);
        const selectionIndex = selectedAssets.findIndex(a => a.id === item.id);
        const selectionNum = selectionIndex >= 0 ? selectionIndex + 1 : null;
        
        return (
          <TouchableOpacity onPress={() => onSelect(item)} style={styles.item}>
            <Image source={{ uri: item.uri }}
                   style={{ width: ITEM_SIZE, height: ITEM_SIZE }}
                   contentFit="cover" />
            
            {isSelected && !isMultiSelect && (
              <View style={styles.singleSelectionOverlay} />
            )}
            
            {isSelected && isMultiSelect && (
              <View style={styles.multiSelectionOverlay} />
            )}
            
            {item.mediaType === 'video' && (
              <View style={styles.videoDuration}>
                <Text style={styles.durationText}>
                  {formatDuration(item.duration)}
                </Text>
              </View>
            )}
            
            {isMultiSelect && (
              <View style={[styles.selectionBadge, isSelected && styles.selectionBadgeActive]}>
                {isSelected && <Text style={styles.selectionNumber}>{selectionNum}</Text>}
              </View>
            )}
          </TouchableOpacity>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  item: {
    marginRight: 1,
    marginBottom: 1,
    position: 'relative',
  },
  videoDuration: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  selectionBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#fff',
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionBadgeActive: {
    backgroundColor: '#3897F0',
    borderColor: '#3897F0',
  },
  selectionNumber: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  singleSelectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  multiSelectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.4)',
  }
});

export default MediaGrid;

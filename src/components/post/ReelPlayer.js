import React, { useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, TouchableWithoutFeedback, Image } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../common/Avatar';
import { useSound } from '../../context/SoundContext';

const { width, height } = Dimensions.get('window');
const REEL_HEIGHT = height; // Full height, though tab bar might obscure bottom slightly depending on config

const ReelActionButton = ({ icon, count, onPress }) => (
  <TouchableOpacity style={styles.actionButton} onPress={onPress}>
    <Ionicons name={icon} size={28} color={icon === "heart" ? "#ED4956" : "#fff"} />
    {count !== undefined && <Text style={styles.actionText}>{count}</Text>}
  </TouchableOpacity>
);

const ReelPlayer = ({ 
  videoUrl, 
  thumbnailUrl, 
  authorUsername, 
  authorAvatarUrl,
  caption,
  likesCount,
  commentsCount,
  isVisible,
  isLiked,
  onLikePress,
  onCommentPress,
  onSharePress,
  onMorePress,
  customHeight
}) => {
  const videoRef = useRef(null);
  const { isGlobalMuted, setIsGlobalMuted } = useSound();
  const isFocused = useIsFocused();

  const shouldRenderVideo = isVisible && isFocused;
  
  const containerHeight = customHeight || REEL_HEIGHT;
  
  return (
    <TouchableWithoutFeedback onPress={() => setIsGlobalMuted(!isGlobalMuted)}>
      <View style={{ width, height: containerHeight, backgroundColor: '#000' }}>
        {shouldRenderVideo ? (
          <Video
            ref={videoRef}
            source={videoUrl ? { uri: videoUrl } : undefined}
            style={StyleSheet.absoluteFill}
            resizeMode={ResizeMode.COVER}
            isLooping
            shouldPlay={true}
            isMuted={isGlobalMuted}
            posterSource={thumbnailUrl ? { uri: thumbnailUrl } : undefined}
            usePoster={true} 
          />
        ) : (
          thumbnailUrl ? <Image source={{ uri: thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null
        )}
        
        <TouchableOpacity style={styles.muteBtn} onPress={() => setIsGlobalMuted(!isGlobalMuted)}>
          <Ionicons name={isGlobalMuted ? 'volume-mute' : 'volume-high'} size={20} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.rightActions}>
          <View style={styles.avatarContainer}>
            <Avatar uri={authorAvatarUrl} size={44} style={styles.avatar} />
            <TouchableOpacity style={styles.followBtn}>
              <Ionicons name="add" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <ReelActionButton icon={isLiked ? "heart" : "heart-outline"} count={likesCount} onPress={onLikePress} />
          <ReelActionButton icon="chatbubble-outline" count={commentsCount} onPress={onCommentPress} />
          <ReelActionButton icon="paper-plane-outline" onPress={onSharePress} />
          {onMorePress && (
            <ReelActionButton icon="ellipsis-vertical" onPress={onMorePress} />
          )}
        </View>
        
        <View style={styles.bottomInfo}>
          <Text style={styles.username}>@{authorUsername}</Text>
          <Text style={styles.caption} numberOfLines={2}>{caption}</Text>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  muteBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  rightActions: {
    position: 'absolute',
    right: 15,
    bottom: 20,
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 20,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  avatarContainer: {
    marginBottom: 25,
    alignItems: 'center',
  },
  avatar: {
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  followBtn: {
    position: 'absolute',
    bottom: -8,
    backgroundColor: '#ED4956',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#000',
  },
  bottomInfo: {
    position: 'absolute',
    left: 15,
    bottom: 20, 
    right: 80,
  },
  username: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  caption: {
    color: '#fff',
    fontSize: 14,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default ReelPlayer;

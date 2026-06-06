import React, { useState, useRef } from 'react';
import { View, Dimensions, StyleSheet, Text, TouchableOpacity, Image, Animated } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { TapGestureHandler, State } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../common/Avatar';
import { useSound } from '../../context/SoundContext';
import { useIsFocused } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const REEL_HEIGHT = width * (16 / 9);

const FeedVideo = ({ 
  post, 
  isLiked, 
  likesCount, 
  onLikePress, 
  onCommentPress, 
  onSharePress, 
  onUsernamePress, 
  onNavigateReels,
  isActive,
  onMorePress
}) => {
  const doubleTapRef = React.useRef(null);
  const { isGlobalMuted, setIsGlobalMuted } = useSound();
  const isFocused = useIsFocused();
  const [hasError, setHasError] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleDoubleTap = (event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      if (onLikePress) onLikePress();
    }
  };

  const handleSingleTap = (event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      if (onNavigateReels) onNavigateReels();
    }
  };

  const handleSoundToggle = (e) => {
    // Prevent event bubbling if applicable
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    
    // Toggle global state
    setIsGlobalMuted(!isGlobalMuted);
    
    // Play quick scale pulse animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: 75,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 75,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <View style={styles.cardWrapper}>
      <View style={styles.videoContainer}>
        {/* Only the video surface handles the gesture */}
        <TapGestureHandler onHandlerStateChange={handleSingleTap} waitFor={doubleTapRef}>
          <TapGestureHandler ref={doubleTapRef} onHandlerStateChange={handleDoubleTap} numberOfTaps={2}>
            <View style={StyleSheet.absoluteFill}>
              {!hasError ? (
                <Video
                  source={{ uri: post.videoUrl }}
                  style={StyleSheet.absoluteFill}
                  resizeMode={ResizeMode.COVER}
                  isLooping
                  shouldPlay={isActive && isFocused}
                  isMuted={isGlobalMuted}
                  posterSource={{ uri: post.thumbnailUrl }}
                  usePoster={true}
                  onError={(error) => {
                    console.log("Video playback error:", error);
                    setHasError(true);
                  }}
                />
              ) : (
                <View style={StyleSheet.absoluteFill}>
                  {post.thumbnailUrl && (
                    <Image 
                      source={{ uri: post.thumbnailUrl }} 
                      style={StyleSheet.absoluteFill} 
                      resizeMode="cover" 
                    />
                  )}
                  <View style={styles.fallbackOverlay}>
                    <Ionicons name="play-circle" size={60} color="rgba(255,255,255,0.8)" />
                  </View>
                </View>
              )}
            </View>
          </TapGestureHandler>
        </TapGestureHandler>

        {/* OVERLAYS (Siblings to GestureHandler) */}
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'transparent']}
          style={styles.topGradient}
          pointerEvents="none"
        />
        
        <View style={styles.header} pointerEvents="box-none">
          <TouchableOpacity style={styles.userInfo} onPress={onUsernamePress}>
            <Avatar uri={post.authorAvatarUrl} size={36} style={styles.avatar} />
            <Text style={styles.username}>{post.authorUsername}</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity 
              style={styles.soundButtonTouchArea} 
              onPress={handleSoundToggle}
              activeOpacity={0.8}
            >
              <Animated.View style={[styles.soundButton, { transform: [{ scale: scaleAnim }] }]}>
                <Ionicons name={isGlobalMuted ? 'volume-mute' : 'volume-high'} size={18} color="#fff" />
              </Animated.View>
            </TouchableOpacity>
            {onMorePress && (
              <TouchableOpacity onPress={onMorePress} style={{ padding: 5, marginLeft: 10, zIndex: 999 }}>
                <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.5)']}
          style={styles.bottomGradient}
          pointerEvents="none"
        />
        
        <View style={styles.bottomContent} pointerEvents="box-none">
          <TouchableOpacity style={styles.captionContainer} onPress={onNavigateReels}>
            <Text style={styles.caption} numberOfLines={2}>{post.caption}</Text>
          </TouchableOpacity>
          
          <View style={styles.actionsRow} pointerEvents="box-none">
            <TouchableOpacity style={styles.actionBtnRow} onPress={onLikePress}>
              <Ionicons name={isLiked ? "heart" : "heart-outline"} size={28} color={isLiked ? "#ED4956" : "#fff"} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtnRow} onPress={onCommentPress}>
              <Ionicons name="chatbubble-outline" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtnRow} onPress={onSharePress}>
              <Ionicons name="paper-plane-outline" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          {(likesCount > 0 || post.commentsCount > 0) && (
            <Text style={styles.statsText}>
              {likesCount > 0 ? `${likesCount} J'aime` : ''}
              {likesCount > 0 && post.commentsCount > 0 ? '  •  ' : ''}
              {post.commentsCount > 0 ? `${post.commentsCount} commentaires` : ''}
            </Text>
          )}
        </View>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: width,
    alignItems: 'center',
    marginVertical: 10,
  },
  videoContainer: {
    width: width,
    height: REEL_HEIGHT,
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  header: {
    position: 'absolute',
    top: 15,
    left: 15,
    right: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  soundButtonTouchArea: {
    padding: 5,
    zIndex: 999,
  },
  soundButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  username: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bottomContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    padding: 15,
    zIndex: 999, // Ensure action buttons are above touch handler
  },
  captionContainer: {
    marginBottom: 12,
  },
  caption: {
    color: '#fff',
    fontSize: 14,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionBtnRow: {
    marginRight: 20,
  },
  statsText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  fallbackOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FeedVideo;

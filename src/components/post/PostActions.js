import React, { useRef, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PostActions = ({ postId, isLiked, onLikePress, onCommentPress, onSharePress, isSaved, onSavePress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isLiked) {
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.3, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true })
      ]).start();
    }
  }, [isLiked, scaleAnim]);

  return (
    <View style={styles.container}>
      <View style={styles.leftActions}>
        <TouchableOpacity onPress={onLikePress} style={styles.actionButton}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Ionicons 
              name={isLiked ? "heart" : "heart-outline"} 
              size={26} 
              color={isLiked ? "#ED4956" : "#FFF"} 
            />
          </Animated.View>
        </TouchableOpacity>
        <TouchableOpacity onPress={onCommentPress} style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={26} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSharePress} style={styles.actionButton}>
          <Ionicons name="paper-plane-outline" size={26} color="#FFF" />
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.bookmarkButton} onPress={onSavePress}>
        <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={26} color={isSaved ? "#FFF" : "#FFF"} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  leftActions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginRight: 16,
  },
  bookmarkButton: {
    marginLeft: 'auto',
  },
});

export default PostActions;

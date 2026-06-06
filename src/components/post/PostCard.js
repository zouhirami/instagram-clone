import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import PostHeader from './PostHeader';
import PostImage from './PostImage';
import PostActions from './PostActions';
import PostLikes from './PostLikes';
import PostCaption from './PostCaption';
import PostCarousel from './PostCarousel';
import FeedVideo from './FeedVideo';
import { formatDate } from '../../utils/formatDate';
import { useNavigation } from '@react-navigation/native';
import { useLike } from '../../hooks/useLike';
import { useUser } from '../../hooks/useUser';
import { toggleSavePost } from '../../services/saveService';

const PostCard = ({ 
  post, 
  currentUserId, 
  onMorePress, 
  onUsernamePress, 
  onSharePress,
  isDetailView = false,
  isActive = false
}) => {
  const navigation = useNavigation();
  const { userData: currentUserData } = useUser(currentUserId);
  
  const notifData = currentUserData ? {
    postAuthorId: post.authorId,
    postImageUrl: post.imageUrl || (post.mediaUrls ? post.mediaUrls[0] : null),
    fromUsername: currentUserData.username,
    fromAvatarUrl: currentUserData.avatarUrl
  } : null;

  const { isLiked, likesCount, handleToggleLike } = useLike(post.id, post.likesCount, currentUserId, notifData);
  const formattedDate = useMemo(() => formatDate(post.createdAt), [post.createdAt]);

  const handleCommentPress = () => {
    if (!isDetailView) {
      navigation.navigate('PostDetail', { post });
    }
  };

  const handleUsernamePress = () => {
    if (post.authorId !== currentUserId) {
      navigation.navigate('UserProfile', { userId: post.authorId });
    }
  };

  const isSaved = currentUserData?.savedPosts?.includes(post.id) || false;

  const handleSavePress = async () => {
    if (!currentUserId) return;
    try {
      await toggleSavePost(currentUserId, post.id, isSaved);
    } catch (error) {
      console.error('Error saving post:', error);
    }
  };

  const renderMedia = () => {
    if (post.type === 'carousel') {
      return (
        <PostCarousel 
          mediaUrls={post.mediaUrls} 
          onDoubleTap={() => handleToggleLike(true)} 
        />
      );
    } else if (post.type === 'reel') {
      return (
        <FeedVideo
          post={post}
          isLiked={isLiked}
          likesCount={likesCount}
          onLikePress={() => handleToggleLike(false)}
          onCommentPress={handleCommentPress}
          onSharePress={() => onSharePress(post)}
          onUsernamePress={handleUsernamePress}
          onNavigateReels={() => navigation.navigate('Reels', { initialReel: post })}
          isActive={isActive}
          onMorePress={() => onMorePress(post)}
        />
      );
    } else {
      return (
        <PostImage 
          imageUrl={post.imageUrl}
          onDoubleTap={() => handleToggleLike(true)}
        />
      );
    }
  };

  if (post.type === 'reel') {
    return (
      <View style={styles.container}>
        {renderMedia()}
        <View style={styles.divider} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PostHeader 
        authorUsername={post.authorUsername}
        authorAvatarUrl={post.authorAvatarUrl}
        createdAt={post.createdAt}
        onMorePress={() => onMorePress(post)}
        onUsernamePress={handleUsernamePress}
      />
      
      {renderMedia()}
      
      <PostActions 
        postId={post.id}
        likesCount={likesCount}
        isLiked={isLiked}
        onLikePress={() => handleToggleLike(false)}
        onCommentPress={handleCommentPress}
        onSharePress={() => onSharePress(post)}
        isSaved={isSaved}
        onSavePress={handleSavePress}
      />
      
      <PostLikes likesCount={likesCount} />
      
      <PostCaption authorUsername={post.authorUsername} caption={post.caption} />
      
      {!isDetailView && post.commentsCount > 0 && (
        <TouchableOpacity style={styles.commentsButton} onPress={handleCommentPress}>
          <Text style={styles.commentsText}>Voir les {post.commentsCount} commentaires</Text>
        </TouchableOpacity>
      )}
      
      <Text style={styles.timestamp}>{formattedDate}</Text>
      
      <View style={styles.divider} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000000',
  },
  commentsButton: {
    paddingHorizontal: 15,
    marginTop: 5,
  },
  commentsText: {
    color: '#A8A8A8',
    fontSize: 14,
  },
  timestamp: {
    paddingHorizontal: 15,
    marginTop: 5,
    marginBottom: 10,
    fontSize: 10,
    color: '#A8A8A8',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: '#262626',
  },
});

export default memo(PostCard, (prevProps, nextProps) => {
  return prevProps.post.id === nextProps.post.id &&
         prevProps.post.likesCount === nextProps.post.likesCount &&
         prevProps.post.commentsCount === nextProps.post.commentsCount &&
         prevProps.isActive === nextProps.isActive;
});

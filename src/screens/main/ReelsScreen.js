import React, { useState, useEffect, useRef, useCallback } from 'react'; // FIXED: Added useCallback
import { View, FlatList, Dimensions, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import ReelPlayer from '../../components/post/ReelPlayer';
import { useAuth } from '../../hooks/useAuth';
import { useLike } from '../../hooks/useLike';
import { useUser } from '../../hooks/useUser';
import { deletePost } from '../../services/postService';

import ReelCommentsModal from '../../components/comments/ReelCommentsModal';

const ReelItem = React.memo(({ item, isVisible, currentUserId, currentUserData, onOpenComments, containerHeight, onMorePress }) => { // FIXED: Wrapped in React.memo
  const notifData = currentUserData ? {
    postAuthorId: item.authorId,
    postImageUrl: item.thumbnailUrl,
    fromUsername: currentUserData.username,
    fromAvatarUrl: currentUserData.avatarUrl
  } : null;

  const { isLiked, likesCount, handleToggleLike } = useLike(item.id, item.likesCount, currentUserId, notifData);

  return (
    <ReelPlayer
      {...item}
      isVisible={isVisible}
      isLiked={isLiked}
      likesCount={likesCount}
      onLikePress={() => handleToggleLike(false)}
      onCommentPress={onOpenComments}
      onSharePress={() => { }}
      customHeight={containerHeight}
      onMorePress={() => onMorePress(item)}
    />
  );
});

const ReelsScreen = ({ route }) => {
  const [reels, setReels] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeCommentPost, setActiveCommentPost] = useState(null);

  const { user } = useAuth();
  const { userData: currentUserData } = useUser(user?.uid);
  const [containerHeight, setContainerHeight] = useState(0);

  const handleMorePress = useCallback((post) => {
    if (post.authorId === user?.uid) {
      Alert.alert(
        "Options",
        "Que voulez-vous faire ?",
        [
          { text: "Annuler", style: "cancel" },
          { 
            text: "Supprimer", 
            style: "destructive",
            onPress: () => {
              Alert.alert(
                "Confirmer",
                "Êtes-vous sûr de vouloir supprimer ce Reel ?",
                [
                  { text: "Annuler", style: "cancel" },
                  { 
                    text: "Supprimer", 
                    style: "destructive",
                    onPress: async () => {
                      try {
                        await deletePost(post.id, post.authorId, user.uid);
                      } catch (err) {
                        Alert.alert("Erreur", "Impossible de supprimer la publication.");
                      }
                    }
                  }
                ]
              );
            }
          }
        ]
      );
    }
  }, [user?.uid]);

  const initialReel = route?.params?.initialReel;
  const flatListRef = useRef(null);

  useEffect(() => {
    const q = query(
      collection(db, 'posts'),
      where('type', '==', 'reel'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsub = onSnapshot(q, snap => {
      let fetchedReels = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      
      if (initialReel) {
        fetchedReels = fetchedReels.filter(r => r.id !== initialReel.id);
        fetchedReels = [initialReel, ...fetchedReels];
      }
      
      setReels(fetchedReels);
      setLoading(false);
    });
    return unsub;
  }, [initialReel?.id]);

  useEffect(() => {
    if (initialReel && reels.length > 0 && containerHeight > 0) {
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({ offset: 0, animated: false });
      }
      setCurrentIndex(0);
    }
  }, [initialReel?.id, containerHeight]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  });

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 });

  const renderItem = useCallback(({ item, index }) => (
    <ReelItem
      item={item}
      isVisible={index === currentIndex && !activeCommentPost}
      currentUserId={user?.uid}
      currentUserData={currentUserData}
      onOpenComments={() => setActiveCommentPost(item)}
      containerHeight={containerHeight}
      onMorePress={handleMorePress}
    />
  ), [currentIndex, activeCommentPost, user?.uid, currentUserData, containerHeight, handleMorePress]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <View
      style={styles.container}
      onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}
    >
      {containerHeight > 0 && (
        <FlatList
          ref={flatListRef}
          data={reels}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          getItemLayout={(_, index) => ({
            length: containerHeight, offset: containerHeight * index, index
          })}
          onViewableItemsChanged={onViewableItemsChanged.current}
          viewabilityConfig={viewabilityConfig.current}
          keyExtractor={item => item.id}
          bounces={false}
          windowSize={3} // FIXED: Set windowSize to 3
          initialNumToRender={1} // FIXED: Set initialNumToRender to 1
          maxToRenderPerBatch={1} // FIXED: Set maxToRenderPerBatch to 1
          removeClippedSubviews={false} // FIXED: Disable to prevent native crashes when views are destroyed
        />
      )}
      <ReelCommentsModal
        visible={!!activeCommentPost}
        onClose={() => setActiveCommentPost(null)}
        post={activeCommentPost}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default ReelsScreen;

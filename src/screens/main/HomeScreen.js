import React, { useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePosts } from '../../hooks/usePosts';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import PostCard from '../../components/post/PostCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import StoryRow from '../../components/story/StoryRow';
import { getActiveStoriesGroupedByUser } from '../../services/storyService';
import { deletePost } from '../../services/postService';

const HomeScreen = ({ navigation }) => {
  const { posts, loading, error } = usePosts();
  const { user } = useAuth();
  const { userData: currentUserData } = useUser(user?.uid);
  const [refreshing, setRefreshing] = useState(false);
  const [storyGroups, setStoryGroups] = useState([]);
  const [activePostId, setActivePostId] = useState(null);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const firstReel = viewableItems.find(item => item.item.type === 'reel');
      if (firstReel) {
        setActivePostId(firstReel.item.id);
      } else {
        setActivePostId(null);
      }
    }
  }).current;

  const fetchStories = useCallback(async () => {
    if (user?.uid) {
      const groups = await getActiveStoriesGroupedByUser(user.uid);
      setStoryGroups(groups);
    }
  }, [user?.uid]);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);



  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchStories();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, [fetchStories]);

  const handleMorePress = (post) => {
    if (post.authorId === user?.uid) {
      Alert.alert(
        "Options de la publication",
        "Que voulez-vous faire ?",
        [
          { text: "Annuler", style: "cancel" },
          { 
            text: "Supprimer", 
            style: "destructive",
            onPress: () => {
              Alert.alert(
                "Confirmer",
                "Êtes-vous sûr de vouloir supprimer cette publication ?",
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
  };
  const handleUsernamePress = (authorId) => {};
  const handleLikePress = (post) => {};
  const handleCommentPress = (post) => {};
  const handleSharePress = (post) => {};

  const handleAddStory = () => {
    navigation.navigate('AddStory');
  };

  const handleViewStory = (group) => {
    const groupIndex = storyGroups.findIndex(g => g.authorId === group.authorId);
    navigation.navigate('StoryViewer', { storyGroups, initialGroupIndex: groupIndex });
  };

  const renderItem = useCallback(({ item }) => ( // FIXED: Added useCallback to renderItem
    <PostCard 
      post={item}
      currentUserId={user?.uid}
      onMorePress={handleMorePress}
      onUsernamePress={handleUsernamePress}
      onLikePress={handleLikePress}
      onCommentPress={handleCommentPress}
      onSharePress={handleSharePress}
      isActive={item.id === activePostId}
    />
  ), [user?.uid, activePostId]); // FIXED: Added user?.uid dependency

  if (loading && posts.length === 0) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <StoryRow 
            storyGroups={storyGroups} 
            currentUser={user}
            currentUserData={currentUserData}
            onAddStory={handleAddStory}
            onViewStory={handleViewStory}
          />
        }
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun post pour l'instant</Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" colors={['#FFF']} />
        }
        windowSize={3} // FIXED: Reduced windowSize to 3
        removeClippedSubviews={true}
        maxToRenderPerBatch={1} // FIXED: Reduced maxToRenderPerBatch to 1
        initialNumToRender={1} // FIXED: Reduced initialNumToRender to 1
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  headerLogo: {
    fontSize: 24,
    fontStyle: 'italic',
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  headerIcon: {
    marginLeft: 15,
  },
  emptyContainer: {
    padding: 50,
    alignItems: 'center',
  },
  emptyText: {
    color: '#A8A8A8',
    fontSize: 16,
  },
});

export default HomeScreen;

import React, { useLayoutEffect, useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useUser } from '../../hooks/useUser';
import { useFollow } from '../../hooks/useFollow';
import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileGrid from '../../components/profile/ProfileGrid';
import { getPostsByUser } from '../../services/postService';
import { useAuth } from '../../hooks/useAuth';
import { getOrCreateConversation } from '../../services/conversationService';

const UserProfileScreen = ({ route, navigation }) => {
  const { userId } = route.params;
  const { user: currentUser } = useAuth();
  const { userData, loading: userLoading } = useUser(userId);
  const { isFollowing, handleToggleFollow } = useFollow(userId);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const isOwnProfile = currentUser?.uid === userId;

  useLayoutEffect(() => {
    if (userData?.username) {
      navigation.setOptions({ headerTitle: userData.username });
    }
  }, [navigation, userData]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const userPosts = await getPostsByUser(userId);
        setPosts(userPosts);
      } catch (error) {
        console.error('Error fetching user posts:', error);
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchPosts();
  }, [userId]);

  const handleMessage = async () => {
    if (!currentUser || !userData) return;
    try {
      const convId = await getOrCreateConversation(
        currentUser.uid,
        userId,
        { username: currentUser.username || 'Moi', avatarUrl: currentUser.avatarUrl || null },
        { username: userData.username || 'Utilisateur', avatarUrl: userData.avatarUrl || null }
      );
      navigation.navigate('MessagesStack', {
        screen: 'Conversation',
        params: {
          conversationId: convId,
          userId: userId,
          username: userData.username,
          avatarUrl: userData.avatarUrl || null
        },
      });
    } catch (err) {
      Alert.alert('Erreur', err.message);
    }
  };

  if (userLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  if (!userData) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ProfileHeader 
        user={userData}
        isOwnProfile={isOwnProfile}
        isFollowing={isFollowing}
        onFollowPress={handleToggleFollow}
        onMessagePress={handleMessage}
        postsCount={posts.length}
      />
      {loadingPosts ? (
        <View style={styles.centered}>
          <ActivityIndicator size="small" color="#FFF" />
        </View>
      ) : (
        <ProfileGrid posts={posts} onPostPress={(post) => navigation.navigate('PostDetail', { post })} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default UserProfileScreen;

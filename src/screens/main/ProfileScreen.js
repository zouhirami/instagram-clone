import React, { useLayoutEffect, useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, FlatList, Animated, Dimensions, Share, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import { usePosts } from '../../hooks/usePosts';
import ProfileHeader from '../../components/profile/ProfileHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getUserHighlights } from '../../services/highlightService';
import { getSavedPosts } from '../../services/saveService';
import { getOrCreateConversation } from '../../services/conversationService';

const windowWidth = Dimensions.get('window').width;
const itemSize = windowWidth / 3;

const ProfileScreen = ({ route, navigation }) => {
  const { user: authUser, signOut } = useAuth();
  
  const profileUid = route.params?.uid || authUser?.uid;
  const isOwnProfile = profileUid === authUser?.uid;
  
  const { userData, loading: userLoading, error: userError } = useUser(profileUid);
  const { posts, loading: postsLoading } = usePosts(profileUid);
  
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'reels' | 'saved'
  const [highlights, setHighlights] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (profileUid) {
      getUserHighlights(profileUid).then(setHighlights).catch(console.error);
    }
  }, [profileUid]);

  useEffect(() => {
    if (activeTab === 'saved' && isOwnProfile) {
      getSavedPosts(authUser.uid).then(setSavedPosts).catch(console.error);
    }
  }, [activeTab, isOwnProfile, authUser?.uid]);

  // Collapsible mini header animation
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => {
        const opacity = scrollY.interpolate({
          inputRange: [0, 100],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        });
        return (
          <Animated.View style={{ opacity, flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#FFF' }}>{userData?.username}</Text>
          </Animated.View>
        );
      },
      headerRight: () => (
        <View style={{ flexDirection: 'row' }}>
          {isOwnProfile && (
            <>
              <TouchableOpacity onPress={() => navigation.navigate('CreateHighlight')} style={styles.headerIcon}>
                <Ionicons name="add-circle-outline" size={24} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={signOut} style={styles.headerIcon}>
                <Ionicons name="log-out-outline" size={24} color="#FFF" />
              </TouchableOpacity>
            </>
          )}
        </View>
      ),
    });
  }, [navigation, userData, isOwnProfile, signOut, scrollY]);

  const handleEditPress = () => {
    navigation.navigate('EditProfile', { user: userData });
  };

  const handleSharePress = async () => {
    try {
      await Share.share({
        message: `Voir mon profil Instagram : @${userData?.username}`
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleMessagePress = async () => {
    if (!authUser || !userData) return;
    try {
      const convId = await getOrCreateConversation(
        authUser.uid,
        profileUid,
        { username: authUser.username || 'Moi', avatarUrl: authUser.avatarUrl || null },
        { username: userData.username || 'Utilisateur', avatarUrl: userData.avatarUrl || null }
      );
      navigation.navigate('MessagesStack', {
        screen: 'Conversation',
        params: {
          conversationId: convId,
          userId: profileUid,
          username: userData.username,
          avatarUrl: userData.avatarUrl || null
        },
      });
    } catch (err) {
      Alert.alert('Erreur', err.message);
    }
  };


  const handlePostPress = (post) => {
    navigation.navigate('PostDetail', { post });
  };

  if (userLoading) return <LoadingSpinner fullScreen />;
  if (userError) return <ErrorMessage message={userError} />;
  if (!userData) return <ErrorMessage message="Utilisateur introuvable" />;

  const normalPosts = posts.filter(p => p.type !== 'reel');
  const reels = posts.filter(p => p.type === 'reel');
  
  let gridData = [];
  if (activeTab === 'posts') gridData = normalPosts;
  if (activeTab === 'reels') gridData = reels;
  if (activeTab === 'saved') gridData = savedPosts;

  const renderGridItem = ({ item }) => (
    <TouchableOpacity onPress={() => handlePostPress(item)} style={styles.gridItem}>
      <Image source={{ uri: item.imageUrl || item.thumbnailUrl || item.videoUrl }} style={styles.gridImage} />
      {item.type === 'carousel' && (
        <Ionicons name="albums" size={16} color="#FFF" style={styles.gridIcon} />
      )}
      {item.type === 'reel' && (
        <Ionicons name="play" size={20} color="#FFF" style={styles.gridIcon} />
      )}
    </TouchableOpacity>
  );

  const ProfileTabs = () => (
    <View style={styles.tabsContainer}>
      {['posts', 'reels', 'saved'].map(tab => {
        if (tab === 'saved' && !isOwnProfile) return null; // Only own profile shows saved
        return (
          <TouchableOpacity 
            key={tab} 
            style={styles.tab}
            onPress={() => setActiveTab(tab)}
          >
            <Ionicons
              name={tab === 'posts' ? 'grid-outline' : tab === 'reels' ? 'play-circle-outline' : 'bookmark-outline'}
              size={24}
              color={activeTab === tab ? '#FFF' : '#A8A8A8'}
            />
            <View style={[styles.tabIndicator, activeTab === tab && styles.tabIndicatorActive]} />
          </TouchableOpacity>
        );
      })}
    </View>
  );

  // Group gridData into chunks of 3 for the FlatList (since we use ListHeaderComponent)
  const chunkedData = [];
  for (let i = 0; i < gridData.length; i += 3) {
    chunkedData.push(gridData.slice(i, i + 3));
  }

  const renderGridRow = ({ item }) => (
    <View style={{ flexDirection: 'row' }}>
      {item.map(post => (
        <View key={post.id} style={{ width: itemSize }}>
          {renderGridItem({ item: post })}
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={chunkedData}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderGridRow}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        ListHeaderComponent={
          <>
            <ProfileHeader 
              user={userData} 
              isOwnProfile={isOwnProfile} 
              onEditPress={handleEditPress}
              onSharePress={handleSharePress}
              onMessagePress={handleMessagePress}
              postsCount={normalPosts.length + reels.length}
              highlights={highlights}
              onAddHighlight={() => navigation.navigate('CreateHighlight')}
              onViewHighlight={() => {}} // TODO: StoryViewer for highlights
            />
            <ProfileTabs />
          </>
        }
        ListEmptyComponent={
          !postsLoading ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="camera-outline" size={60} color="#FFF" />
              <Text style={styles.emptyText}>Aucune publication</Text>
            </View>
          ) : (
            <ActivityIndicator size="small" color="#FFF" style={{ marginTop: 20 }} />
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  headerIcon: {
    marginRight: 15,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: '#262626',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 10,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -1, // Just below the border if there was one, but we use borderTop
    height: 1,
    backgroundColor: 'transparent',
    width: '100%',
  },
  tabIndicatorActive: {
    backgroundColor: '#FFF',
    height: 1,
    top: 0,
  },
  gridItem: {
    width: itemSize,
    height: itemSize,
    borderWidth: 0.5,
    borderColor: '#000000',
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridIcon: {
    position: 'absolute',
    top: 5,
    right: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  emptyContainer: {
    paddingVertical: 50,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 10,
    color: '#A8A8A8',
  }
});

export default ProfileScreen;

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Keyboard, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { searchUsers } from '../../services/userService';
import { getExplorePosts } from '../../services/exploreService';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../../components/common/Avatar';
import { useNavigation } from '@react-navigation/native';
import { useFollow } from '../../hooks/useFollow';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CELL = SCREEN_WIDTH / 3;
const GAP = 2;

// --- Components for Search Mode ---
const UserSearchItem = ({ user, onPress }) => {
  const { isFollowing, handleToggleFollow, loading } = useFollow(user.uid);
  
  return (
    <TouchableOpacity style={styles.itemContainer} onPress={onPress}>
      <Avatar uri={user.avatarUrl} size={44} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemUsername}>{user.displayUsername || user.username}</Text>
        <Text style={styles.itemDisplayName}>{user.displayUsername || user.username}</Text>
      </View>
      <TouchableOpacity 
        style={[styles.followButton, isFollowing && styles.followingButton]}
        onPress={handleToggleFollow}
        disabled={loading}
      >
        <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
          {isFollowing ? 'Suivi' : 'Suivre'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// --- Components for Explore Mode ---
const ExploreCell = ({ post, size, onPress }) => {
  if (!post) return <View style={{ width: size === 'large' ? CELL * 2 : CELL, height: size === 'large' ? CELL * 2 : CELL, margin: GAP / 2 }} />;
  
  const dim = size === 'large' ? CELL * 2 - GAP : CELL - GAP;
  
  return (
    <TouchableOpacity onPress={() => onPress(post)}>
      <Image 
        source={{ uri: post.thumbnailUrl || post.imageUrl }}
        style={{ width: dim, height: dim, margin: GAP / 2, backgroundColor: '#262626' }}
        contentFit="cover" 
      />
      {post.type === 'carousel' && (
        <Ionicons name="copy" size={16} color="#fff" style={styles.overlayIcon} />
      )}
      {post.type === 'reel' && (
        <Ionicons name="play" size={16} color="#fff" style={styles.overlayIcon} />
      )}
    </TouchableOpacity>
  );
};

const ExploreScreen = () => {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  
  // Search State
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  
  // Explore State
  const [explorePosts, setExplorePosts] = useState([]);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState('Tout'); // Tout, Reels, Photos

  // --- Fetch Search Results ---
  useEffect(() => {
    const timer = setTimeout(async () => {
      const trimmedQuery = query.trim();
      if (trimmedQuery.length < 2) {
        setSearchResults([]);
        setSearchLoading(false);
        return;
      }
      setSearchLoading(true);
      try {
        const users = await searchUsers(trimmedQuery);
        setSearchResults(users.filter(u => u.uid !== currentUser?.uid));
      } catch (error) {
        console.error(error);
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, currentUser]);

  // --- Fetch Explore Posts ---
  const fetchExplorePosts = async (reset = false) => {
    if (exploreLoading || (!hasMore && !reset)) return;
    
    setExploreLoading(true);
    try {
      const currentLastDoc = reset ? null : lastDoc;
      const { posts, lastDoc: newLastDoc } = await getExplorePosts(currentLastDoc, currentUser?.uid, filter);
      
      setExplorePosts(prev => reset ? posts : [...prev, ...posts]);
      setLastDoc(newLastDoc);
      // Wait, client side filtering can make posts.length < 24 even if there are more docs.
      // For MVP, this approximation is fine.
      setHasMore(posts.length > 0 || newLastDoc !== null);
    } catch (error) {
      console.error(error);
    } finally {
      setExploreLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.uid) {
      fetchExplorePosts(true);
    }
  }, [currentUser, filter]);

  // --- Handlers ---
  const handleCancelSearch = () => {
    setQuery('');
    setIsFocused(false);
    Keyboard.dismiss();
  };

  const handleUserPress = (userId) => {
    navigation.navigate('UserProfile', { userId });
  };

  const handlePostPress = (post) => {
    if (post.type === 'reel') {
      navigation.navigate('Reels', { initialReel: post });
    } else {
      navigation.navigate('PostDetail', { postId: post.id });
    }
  };

  // --- Render Helpers ---
  const chunkedData = useMemo(() => {
    const groups = [];
    for (let i = 0; i < explorePosts.length; i += 6) {
      groups.push(explorePosts.slice(i, i + 6));
    }
    return groups;
  }, [explorePosts]);

  const renderGridGroup = useCallback(({ item: chunk, index }) => {
    // Alternate pattern based on index:
    // Even index: Large on Left
    // Odd index: Large on Right
    const isEven = index % 2 === 0;

    if (isEven) {
      return (
        <View style={styles.gridGroup}>
          <View style={styles.gridRow}>
            <ExploreCell post={chunk[0]} size="large" onPress={handlePostPress} />
            <View style={styles.gridColumn}>
              <ExploreCell post={chunk[1]} size="small" onPress={handlePostPress} />
              <ExploreCell post={chunk[2]} size="small" onPress={handlePostPress} />
            </View>
          </View>
          <View style={styles.gridRow}>
            {[chunk[3], chunk[4], chunk[5]].filter(Boolean).map((p, j) => (
              <ExploreCell key={p.id || j} post={p} size="small" onPress={handlePostPress} />
            ))}
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.gridGroup}>
          <View style={styles.gridRow}>
            <View style={styles.gridColumn}>
              <ExploreCell post={chunk[0]} size="small" onPress={handlePostPress} />
              <ExploreCell post={chunk[1]} size="small" onPress={handlePostPress} />
            </View>
            <ExploreCell post={chunk[2]} size="large" onPress={handlePostPress} />
          </View>
          <View style={styles.gridRow}>
            {[chunk[3], chunk[4], chunk[5]].filter(Boolean).map((p, j) => (
              <ExploreCell key={p.id || j} post={p} size="small" onPress={handlePostPress} />
            ))}
          </View>
        </View>
      );
    }
  }, []);

  const isSearchMode = isFocused || query.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Sticky Search Header */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#8E8E8E" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher..."
            placeholderTextColor="#A8A8A8"
            value={query}
            onChangeText={setQuery}
            onFocus={() => setIsFocused(true)}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        {isSearchMode && (
          <TouchableOpacity onPress={handleCancelSearch} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Annuler</Text>
          </TouchableOpacity>
        )}
      </View>

      {isSearchMode ? (
        // --- Search Mode ---
        <View style={styles.searchModeContainer}>
          {searchLoading && query.trim().length >= 2 && (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#FFF" />
            </View>
          )}
          {!searchLoading && query.trim().length >= 2 && searchResults.length === 0 && (
            <View style={styles.centerContainer}>
              <Text style={styles.noResultsText}>Aucun résultat</Text>
            </View>
          )}
          <FlatList
            data={searchResults}
            renderItem={({ item }) => <UserSearchItem user={item} onPress={() => handleUserPress(item.uid)} />}
            keyExtractor={item => item.uid}
            contentContainerStyle={styles.listContainer}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      ) : (
        // --- Explore Mode ---
        <View style={styles.exploreModeContainer}>
          {/* Horizontal Filters */}
          <View style={styles.filtersContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
              {['Tout', 'Reels', 'Photos'].map(f => (
                <TouchableOpacity 
                  key={f} 
                  style={[styles.filterChip, filter === f && styles.filterChipActive]}
                  onPress={() => {
                    setFilter(f);
                    setExplorePosts([]);
                  }}
                >
                  <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          {/* Explore Grid */}
          <FlatList
            data={chunkedData}
            renderItem={renderGridGroup}
            keyExtractor={(_, index) => index.toString()}
            onEndReached={() => fetchExplorePosts(false)}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              exploreLoading ? <ActivityIndicator size="small" color="#FFF" style={{ margin: 20 }} /> : null
            }
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  searchHeader: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 36,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFF',
    paddingVertical: 0,
  },
  cancelButton: {
    marginLeft: 15,
  },
  cancelText: {
    fontSize: 16,
    color: '#FFF',
  },
  searchModeContainer: {
    flex: 1,
  },
  exploreModeContainer: {
    flex: 1,
  },
  filtersContainer: {
    marginBottom: 5,
  },
  filtersScroll: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#262626',
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: '#FFF',
  },
  filterText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#000',
  },
  gridGroup: {
    marginBottom: GAP,
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridColumn: {
    flexDirection: 'column',
  },
  overlayIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  // Reused Search Styles
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  noResultsText: {
    fontSize: 16,
    color: '#A8A8A8',
  },
  listContainer: {
    paddingTop: 10,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemUsername: {
    fontWeight: '600',
    fontSize: 14,
    color: '#FFF',
  },
  itemDisplayName: {
    fontSize: 14,
    color: '#A8A8A8',
    marginTop: 2,
  },
  followButton: {
    backgroundColor: '#3897F0',
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  followingButton: {
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: '#262626',
  },
  followButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  followingButtonText: {
    color: '#FFF',
  },
});

export default ExploreScreen;

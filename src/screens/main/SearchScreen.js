import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { searchUsers } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../../components/common/Avatar';
import { useNavigation } from '@react-navigation/native';
import { useFollow } from '../../hooks/useFollow';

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

const SearchScreen = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user: currentUser } = useAuth();
  const navigation = useNavigation();

  useEffect(() => {
    const timer = setTimeout(async () => {
      const trimmedQuery = query.trim();
      if (trimmedQuery.length < 2) {
        setResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const users = await searchUsers(trimmedQuery);
        setResults(users.filter(u => u.uid !== currentUser?.uid));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, currentUser]);

  const handleCancel = () => {
    setQuery('');
    Keyboard.dismiss();
  };

  const handleUserPress = (userId) => {
    navigation.navigate('UserProfile', { userId });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#8E8E8E" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher..."
            placeholderTextColor="#A8A8A8"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        {query.length > 0 && (
          <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Annuler</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {loading && query.trim().length >= 2 && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FFF" />
        </View>
      )}
      
      {!loading && query.trim().length >= 2 && results.length === 0 && (
        <View style={styles.centerContainer}>
          <Text style={styles.noResultsText}>Aucun résultat</Text>
        </View>
      )}
      
      <FlatList
        data={results}
        renderItem={({ item }) => (
          <UserSearchItem 
            user={item} 
            onPress={() => handleUserPress(item.uid)} 
          />
        )}
        keyExtractor={item => item.uid}
        contentContainerStyle={styles.listContainer}
        keyboardShouldPersistTaps="handled"
      />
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
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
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

export default SearchScreen;

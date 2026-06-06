import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { 
  subscribeToUserConversations, 
  getOrCreateConversation 
} from '../../services/conversationService';
import { searchUsers } from '../../services/userService';
import ConversationItem from '../../components/messages/ConversationItem';
import Avatar from '../../components/common/Avatar';

const ConversationsListScreen = ({ navigation }) => {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Subscribe to conversations
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToUserConversations(user.uid, ({ conversations: convs, error }) => {
      if (error) {
        console.error(error);
      } else {
        setConversations(convs);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Handle searching users
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setSearching(true);
      try {
        const users = await searchUsers(searchQuery);
        // Exclude current user from search results
        setSearchResults(users.filter(u => u.uid !== user?.uid));
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, user]);

  const handleStartConversation = async (otherUser) => {
    if (!user) return;
    try {
      setLoading(true);
      const convId = await getOrCreateConversation(
        user.uid,
        otherUser.uid,
        { username: user.username || 'Moi', avatarUrl: user.avatarUrl || null },
        { username: otherUser.username || 'Utilisateur', avatarUrl: otherUser.avatarUrl || null }
      );
      setSearchQuery('');
      setSearchResults([]);
      navigation.navigate('Conversation', {
        conversationId: convId,
        userId: otherUser.uid,
        username: otherUser.username,
        avatarUrl: otherUser.avatarUrl
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConversation = (conv) => {
    const otherUserId = conv.participants.find(id => id !== user?.uid);
    const otherUser = conv.participantDetails[otherUserId] || {};
    
    navigation.navigate('Conversation', {
      conversationId: conv.id,
      userId: otherUserId,
      username: otherUser.username,
      avatarUrl: otherUser.avatarUrl
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{user?.username || 'Messages'}</Text>
          <Ionicons name="chevron-down" size={14} color="#FFFFFF" style={styles.chevron} />
        </View>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="create-outline" size={26} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <Ionicons name="search" size={18} color="#8E8E8F" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher"
          placeholderTextColor="#8E8E8F"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#8E8E8F" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search results or Conversation list */}
      {searchQuery.trim().length > 0 ? (
        searching ? (
          <View style={styles.centered}>
            <ActivityIndicator size="small" color="#FFFFFF" />
          </View>
        ) : (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.uid}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.userSearchItem} 
                onPress={() => handleStartConversation(item)}
              >
                <Avatar uri={item.avatarUrl} size={44} />
                <View style={styles.userSearchDetails}>
                  <Text style={styles.userSearchUsername}>{item.username}</Text>
                  <Text style={styles.userSearchFullName}>{item.displayUsername || item.fullName || ''}</Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Aucun utilisateur trouvé</Text>
              </View>
            )}
          />
        )
      ) : loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ConversationItem
              conversation={item}
              currentUserId={user?.uid}
              onPress={() => handleSelectConversation(item)}
            />
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="paper-plane-outline" size={80} color="#FFFFFF" />
              </View>
              <Text style={styles.emptyTitle}>Vos messages</Text>
              <Text style={styles.emptySubtitle}>
                Envoyez des photos et des messages privés à un ami.
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  chevron: {
    marginLeft: 4,
    marginTop: 2,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#262626',
    borderRadius: 10,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    height: 38,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E8F',
    textAlign: 'center',
  },
  emptyText: {
    color: '#8E8E8F',
    textAlign: 'center',
    marginTop: 40,
  },
  userSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  userSearchDetails: {
    marginLeft: 12,
  },
  userSearchUsername: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  userSearchFullName: {
    color: '#8E8E8F',
    fontSize: 14,
  },
});

export default ConversationsListScreen;

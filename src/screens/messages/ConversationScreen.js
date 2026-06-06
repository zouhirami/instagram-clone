import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform, 
  TouchableOpacity, 
  ActivityIndicator
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import { 
  subscribeToMessages, 
  sendMessage, 
  sendImageMessage,
  markConversationAsRead 
} from '../../services/conversationService';
import MessageBubble from '../../components/messages/MessageBubble';
import MessageInput from '../../components/messages/MessageInput';
import Avatar from '../../components/common/Avatar';
import ImageViewerModal from '../../components/messages/ImageViewerModal';

const ConversationScreen = ({ route, navigation }) => {
  const { conversationId, userId, username, avatarUrl } = route.params;
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  
  const [messages, setMessages] = useState([]);
  const [conversationData, setConversationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const flatListRef = useRef(null);

  // Subscribe to conversation metadata (to watch for Seen status)
  useEffect(() => {
    const convRef = doc(db, 'conversations', conversationId);
    const unsubscribe = onSnapshot(convRef, (docSnap) => {
      if (docSnap.exists()) {
        setConversationData(docSnap.data());
      }
    });
    return () => unsubscribe();
  }, [conversationId]);

  // Subscribe to messages in this conversation
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToMessages(conversationId, ({ messages: msgs, error }) => {
      if (error) {
        console.error(error);
      } else {
        setMessages(msgs);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [conversationId]);

  // Mark messages as read on screen load or when new messages arrive
  useEffect(() => {
    if (user) {
      markConversationAsRead(conversationId, user.uid);
    }
  }, [conversationId, messages.length, user]);

  const handleSend = async (text) => {
    if (!user) return;
    try {
      await sendMessage(conversationId, user.uid, userId, text);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleSendImage = async (uri) => {
    if (!user) return;
    setIsUploading(true);
    try {
      await sendImageMessage(conversationId, user.uid, userId, uri);
    } catch (err) {
      console.error('Failed to send image:', err);
    } finally {
      setIsUploading(false);
    }
  };

  // Determine if the conversation has been seen by the other user
  const isSeenByOther = () => {
    if (!conversationData || messages.length === 0) return false;
    // If the last message sender was current user
    const lastMsg = messages[0]; // Since the FlatList is inverted, index 0 is the newest
    if (lastMsg && lastMsg.senderId === user?.uid) {
      // If the other user's unreadCount is 0, they have read our message
      const otherUserUnread = conversationData.unreadCount?.[userId] || 0;
      return otherUserUnread === 0;
    }
    return false;
  };

  const otherUser = conversationData?.participantDetails?.[userId] || { username, avatarUrl };

  return (
    <>
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.headerUser}
          onPress={() => navigation.navigate('UserProfile', { userId })}
          activeOpacity={0.8}
        >
          <Avatar uri={otherUser.avatarUrl} size={36} />
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerUsername}>{otherUser.username}</Text>
            <Text style={styles.headerActiveStatus}>En ligne il y a peu</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="videocam-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

        {/* Messages List */}
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#FFFFFF" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            inverted
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item, index }) => (
              <MessageBubble
                message={item}
                isMe={item.senderId === user?.uid}
                isLastMessage={index === 0}
                isSeen={isSeenByOther()}
                onImagePress={(url) => setSelectedImageUrl(url)}
              />
            )}
            ListEmptyComponent={() => (
              <View style={styles.emptyChatContainer}>
                <Avatar uri={otherUser.avatarUrl} size={90} />
                <Text style={styles.emptyChatUsername}>{otherUser.username}</Text>
                <Text style={styles.emptyChatSubtitle}>Instagram</Text>
                <TouchableOpacity 
                  style={styles.viewProfileBtn}
                  onPress={() => navigation.navigate('UserProfile', { userId })}
                >
                  <Text style={styles.viewProfileBtnText}>Voir le profil</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}

        {/* Uploading Indicator */}
        {isUploading && (
          <View style={styles.uploadingContainer}>
            <ActivityIndicator size="small" color="#3797EF" />
            <Text style={styles.uploadingText}>Envoi de la photo...</Text>
          </View>
        )}

        {/* Input */}
        <MessageInput onSend={handleSend} onSendImage={handleSendImage} />
    </View>

    <ImageViewerModal
      visible={!!selectedImageUrl}
      imageUrl={selectedImageUrl}
      onClose={() => setSelectedImageUrl(null)}
    />
    </>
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
    paddingHorizontal: 12,
    height: 56,
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
  },
  headerButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerUser: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 8,
  },
  headerTextContainer: {
    marginLeft: 10,
  },
  headerUsername: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  headerActiveStatus: {
    color: '#8E8E8F',
    fontSize: 11,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  keyboardContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChatContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    transform: [{ scaleY: -1 }], // Accounts for list inversion
  },
  emptyChatUsername: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
  },
  emptyChatSubtitle: {
    fontSize: 14,
    color: '#8E8E8F',
    marginTop: 4,
  },
  viewProfileBtn: {
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  viewProfileBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#000000',
  },
  uploadingText: {
    color: '#8E8E8F',
    fontSize: 12,
    marginLeft: 8,
  },
});

export default ConversationScreen;

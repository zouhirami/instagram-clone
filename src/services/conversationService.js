import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  serverTimestamp, 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  limit, 
  increment
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { uploadToCloudinary } from './mediaService';

/**
 * Generates a deterministic conversation ID based on participant UIDs.
 */
export const getConversationId = (uid1, uid2) => {
  return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
};

/**
 * Gets or creates a conversation between two users.
 */
export const getOrCreateConversation = async (uid1, uid2, details1, details2) => {
  try {
    const convId = getConversationId(uid1, uid2);
    const convRef = doc(db, 'conversations', convId);
    const convSnap = await getDoc(convRef);

    if (!convSnap.exists()) {
      await setDoc(convRef, {
        id: convId,
        participants: [uid1, uid2],
        participantDetails: {
          [uid1]: details1,
          [uid2]: details2,
        },
        lastMessage: null,
        lastMessageAt: serverTimestamp(),
        lastMessageSenderId: null,
        unreadCount: {
          [uid1]: 0,
          [uid2]: 0,
        }
      });
    }
    return convId;
  } catch (error) {
    console.error('Error in getOrCreateConversation:', error);
    throw error;
  }
};

/**
 * Subscribes to real-time updates of the user's conversations.
 */
export const subscribeToUserConversations = (uid, callback) => {
  const q = query(
    collection(db, 'conversations'),
    where('participants', 'array-contains', uid),
    orderBy('lastMessageAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const conversations = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      callback({ conversations, error: null });
    },
    (error) => {
      console.error('Error subscribing to conversations:', error);
      callback({ conversations: [], error });
    }
  );
};

/**
 * Subscribes to messages of a specific conversation with limit.
 */
export const subscribeToMessages = (conversationId, callback, limitCount = 50) => {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      // We return the messages (they are currently sorted newest-first due to DESC, 
      // the screen will reverse them or display accordingly)
      callback({ messages, error: null });
    },
    (error) => {
      console.error('Error subscribing to messages:', error);
      callback({ messages: [], error });
    }
  );
};

/**
 * Sends a message in a conversation.
 */
export const sendMessage = async (conversationId, senderId, otherUserId, text) => {
  try {
    const messagesRef = collection(db, 'conversations', conversationId, 'messages');
    
    // Add the message to subcollection
    const messageDoc = await addDoc(messagesRef, {
      senderId,
      text,
      createdAt: serverTimestamp(),
      readBy: [senderId],
    });

    // Update parent conversation
    const convRef = doc(db, 'conversations', conversationId);
    await updateDoc(convRef, {
      lastMessage: text,
      lastMessageAt: serverTimestamp(),
      lastMessageSenderId: senderId,
      [`unreadCount.${otherUserId}`]: increment(1),
    });

    return messageDoc.id;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Sends an image message in a conversation.
 */
export const sendImageMessage = async (conversationId, senderId, otherUserId, imageUri) => {
  try {
    // 1. Upload image to Cloudinary
    const { url } = await uploadToCloudinary(imageUri);

    // 2. Save message to Firestore
    const messagesRef = collection(db, 'conversations', conversationId, 'messages');
    const messageDoc = await addDoc(messagesRef, {
      senderId,
      text: '', // Empty text for image-only messages
      imageUrl: url,
      createdAt: serverTimestamp(),
      readBy: [senderId],
    });

    // 3. Update parent conversation
    const convRef = doc(db, 'conversations', conversationId);
    await updateDoc(convRef, {
      lastMessage: '📷 Photo',
      lastMessageAt: serverTimestamp(),
      lastMessageSenderId: senderId,
      [`unreadCount.${otherUserId}`]: increment(1),
    });

    return messageDoc.id;
  } catch (error) {
    console.error('Error sending image message:', error);
    throw error;
  }
};

/**
 * Marks a conversation as read by the current user.
 */
export const markConversationAsRead = async (conversationId, userId) => {
  try {
    const convRef = doc(db, 'conversations', conversationId);
    await updateDoc(convRef, {
      [`unreadCount.${userId}`]: 0,
    });
  } catch (error) {
    console.error('Error marking conversation as read:', error);
  }
};

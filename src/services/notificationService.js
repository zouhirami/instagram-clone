import { collection, addDoc, getDocs, updateDoc, query, where, onSnapshot, orderBy, limit, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../config/firebase';

export const createNotification = async (toUserId, { type, fromUserId, fromUsername, fromAvatarUrl, postId, postImageUrl }) => {
  if (!toUserId || !fromUserId || toUserId === fromUserId) return;
  
  try {
    const notificationsRef = collection(db, 'notifications', toUserId, 'items');
    await addDoc(notificationsRef, {
      type,
      fromUserId,
      fromUsername: fromUsername || 'Utilisateur',
      fromAvatarUrl: fromAvatarUrl || '',
      postId: postId || null,
      postImageUrl: postImageUrl || null,
      read: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

export const getNotificationsRealtime = (userId, callback) => {
  if (!userId) return () => {};
  
  const q = query(
    collection(db, 'notifications', userId, 'items'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    const unreadCount = notifications.filter(n => !n.read).length;
    callback(notifications, unreadCount);
  });
  
  return unsubscribe;
};

export const markAllAsRead = async (userId) => {
  if (!userId) return;
  
  try {
    const q = query(collection(db, 'notifications', userId, 'items'), where('read', '==', false));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return;
    
    const batch = writeBatch(db);
    snapshot.docs.forEach(docSnap => {
      batch.update(docSnap.ref, { read: true });
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Error marking notifications as read:', error);
  }
};

import { doc, getDoc, setDoc, deleteDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { createNotification } from './notificationService';

export const checkIfLiked = async (postId, userId) => {
  if (!userId) return false;
  try {
    const likeDoc = await getDoc(doc(db, 'posts', postId, 'likes', userId));
    return likeDoc.exists();
  } catch (error) {
    console.error('Error checking if liked:', error);
    return false;
  }
};

export const toggleLike = async (postId, userId, notifData = null) => {
  if (!userId) return false;
  
  const likeRef = doc(db, 'posts', postId, 'likes', userId);
  const postRef = doc(db, 'posts', postId);
  
  try {
    const likeDoc = await getDoc(likeRef);
    
    if (likeDoc.exists()) {
      // Unlike
      await deleteDoc(likeRef);
      await updateDoc(postRef, { likesCount: increment(-1) });
      return false; // Result is unliked
    } else {
      // Like
      await setDoc(likeRef, {
        userId,
        createdAt: serverTimestamp()
      });
      await updateDoc(postRef, { likesCount: increment(1) });
      
      // Create notification
      if (notifData) {
        await createNotification(notifData.postAuthorId, {
          type: 'like',
          fromUserId: userId,
          fromUsername: notifData.fromUsername,
          fromAvatarUrl: notifData.fromAvatarUrl,
          postId: postId,
          postImageUrl: notifData.postImageUrl
        });
      }
      
      return true; // Result is liked
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    throw error;
  }
};

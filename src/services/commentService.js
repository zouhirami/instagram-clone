import { collection, doc, addDoc, deleteDoc, updateDoc, increment, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { createNotification } from './notificationService';

export const addComment = async (postId, { authorId, authorUsername, authorAvatarUrl, text, postAuthorId, postImageUrl }) => {
  try {
    const commentsRef = collection(db, 'posts', postId, 'comments');
    await addDoc(commentsRef, {
      authorId,
      authorUsername,
      authorAvatarUrl,
      text,
      createdAt: serverTimestamp()
    });
    
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, { commentsCount: increment(1) });
    
    // Create notification
    if (postAuthorId) {
      await createNotification(postAuthorId, {
        type: 'comment',
        fromUserId: authorId,
        fromUsername: authorUsername,
        fromAvatarUrl: authorAvatarUrl,
        postId: postId,
        postImageUrl: postImageUrl
      });
    }
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
};

export const getCommentsRealtime = (postId, callback) => {
  const q = query(collection(db, 'posts', postId, 'comments'), orderBy('createdAt', 'asc'));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const comments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(comments);
  }, (error) => {
    console.error('Error fetching comments:', error);
  });
  return unsubscribe;
};

export const deleteComment = async (postId, commentId, authorId, currentUserId) => {
  if (authorId !== currentUserId) {
    throw new Error('Unauthorized');
  }
  try {
    await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, { commentsCount: increment(-1) });
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
};

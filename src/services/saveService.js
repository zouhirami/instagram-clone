import { db } from '../config/firebase';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, collection, getDocs, query, where, documentId } from 'firebase/firestore';

// Handle saving/unsaving a post
export const toggleSavePost = async (userId, postId, isCurrentlySaved) => {
  const userRef = doc(db, 'users', userId);
  
  if (isCurrentlySaved) {
    await updateDoc(userRef, {
      savedPosts: arrayRemove(postId)
    });
    return false;
  } else {
    await updateDoc(userRef, {
      savedPosts: arrayUnion(postId)
    });
    return true;
  }
};

// Check if a post is saved by the user
export const isPostSaved = async (userId, postId) => {
  const userDoc = await getDoc(doc(db, 'users', userId));
  if (userDoc.exists()) {
    const data = userDoc.data();
    return data.savedPosts?.includes(postId) || false;
  }
  return false;
};

// Get all saved posts for a user
export const getSavedPosts = async (userId) => {
  const userDoc = await getDoc(doc(db, 'users', userId));
  if (!userDoc.exists()) return [];
  
  const savedPostIds = userDoc.data().savedPosts || [];
  if (savedPostIds.length === 0) return [];

  // Fetch the actual post documents. Since 'in' queries are limited to 10 elements,
  // we might need to batch them if there are many saved posts.
  const posts = [];
  
  // Batch processing (chunks of 10)
  for (let i = 0; i < savedPostIds.length; i += 10) {
    const chunk = savedPostIds.slice(i, i + 10);
    const q = query(collection(db, 'posts'), where(documentId(), 'in', chunk));
    const snapshot = await getDocs(q);
    
    snapshot.forEach(doc => {
      posts.push({ id: doc.id, ...doc.data() });
    });
  }
  
  return posts;
};

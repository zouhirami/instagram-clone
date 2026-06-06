import { db } from '../config/firebase';
import { collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from 'firebase/firestore';

export const createHighlight = async (userId, title, coverImageUrl, storyIds) => {
  const highlightData = {
    userId,
    title,
    coverImageUrl,
    storyIds, // array of old story IDs or story objects.
    createdAt: serverTimestamp()
  };

  // Create highlight document in /users/{userId}/highlights
  const highlightRef = await addDoc(collection(db, 'users', userId, 'highlights'), highlightData);
  return highlightRef.id;
};

export const getUserHighlights = async (userId) => {
  const q = query(
    collection(db, 'users', userId, 'highlights'),
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

export const getPastStoriesForHighlight = async (userId) => {
  // To create a highlight, users need to see their past stories (archive).
  // Currently stories have `expiresAt`. If we want an archive, we need to query ALL stories by this user.
  // We assume we don't delete them from DB (or we have an archive).
  const q = query(
    collection(db, 'stories'),
    where('authorId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

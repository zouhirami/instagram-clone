import { doc, setDoc, getDoc, updateDoc, serverTimestamp, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../config/firebase';

export const createUserDocument = async (uid, { username, email }) => {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      uid,
      username: username.toLowerCase(),
      displayUsername: username,
      email,
      bio: '',
      avatarUrl: '',
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error creating user document:', error);
    throw error;
  }
};

export const searchUsers = async (searchQuery) => {
  if (!searchQuery || searchQuery.trim() === '') return [];
  try {
    const term = searchQuery.trim().toLowerCase();
    const q = query(
      collection(db, 'users'),
      where('username', '>=', term),
      where('username', '<=', term + '\uf8ff'),
      limit(20)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error('Error searching users:', error);
    return [];
  }
};

export const getUserById = async (uid) => {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error('Error getting user document:', error);
    throw error;
  }
};

export const updateUser = async (uid, updates) => {
  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, updates);
  } catch (error) {
    console.error('Error updating user document:', error);
    throw error;
  }
};

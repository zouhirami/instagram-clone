import { doc, getDoc, setDoc, deleteDoc, writeBatch, increment, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { createNotification } from './notificationService';

export const followUser = async (followerId, followingId) => {
  const followId = `${followerId}_${followingId}`;
  
  const batch = writeBatch(db);
  
  const followRef = doc(db, 'follows', followId);
  batch.set(followRef, {
    followerId,
    followingId,
    createdAt: serverTimestamp()
  });
  
  const followingUserRef = doc(db, 'users', followingId);
  batch.update(followingUserRef, { followersCount: increment(1) });
  
  const followerUserRef = doc(db, 'users', followerId);
  batch.update(followerUserRef, { followingCount: increment(1) });
  
  await batch.commit();

  // Create notification
  try {
    const followerDoc = await getDoc(doc(db, 'users', followerId));
    if (followerDoc.exists()) {
      const followerData = followerDoc.data();
      await createNotification(followingId, {
        type: 'follow',
        fromUserId: followerId,
        fromUsername: followerData.username,
        fromAvatarUrl: followerData.avatarUrl
      });
    }
  } catch (err) {
    console.error('Error creating follow notification:', err);
  }
};

export const unfollowUser = async (followerId, followingId) => {
  const followId = `${followerId}_${followingId}`;
  
  const batch = writeBatch(db);
  
  const followRef = doc(db, 'follows', followId);
  batch.delete(followRef);
  
  const followingUserRef = doc(db, 'users', followingId);
  batch.update(followingUserRef, { followersCount: increment(-1) });
  
  const followerUserRef = doc(db, 'users', followerId);
  batch.update(followerUserRef, { followingCount: increment(-1) });
  
  await batch.commit();
};

export const checkIsFollowing = async (followerId, followingId) => {
  const followId = `${followerId}_${followingId}`;
  const followRef = doc(db, 'follows', followId);
  const followDoc = await getDoc(followRef);
  return followDoc.exists();
};

export const getFollowers = async (userId) => {
  const q = query(collection(db, 'follows'), where('followingId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data().followerId);
};

export const getFollowing = async (userId) => {
  const q = query(collection(db, 'follows'), where('followerId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data().followingId);
};

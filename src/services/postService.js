import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs, where, doc, deleteDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../config/firebase';

export const createPost = async ({ authorId, authorUsername, authorAvatarUrl, imageUrl, mediaUrls, videoUrl, thumbnailUrl, duration, caption, type = 'image' }) => {
  try {
    const postData = {
      authorId,
      authorUsername,
      authorAvatarUrl,
      imageUrl: type === 'reel' ? thumbnailUrl : (mediaUrls ? mediaUrls[0] : imageUrl),
      mediaUrls: type === 'reel' ? [thumbnailUrl] : (mediaUrls || [imageUrl]),
      type,
      caption,
      likesCount: 0,
      commentsCount: 0,
      createdAt: serverTimestamp()
    };
    
    if (type === 'reel') {
      postData.videoUrl = videoUrl;
      postData.thumbnailUrl = thumbnailUrl;
      postData.duration = duration;
    }
    
    const docRef = await addDoc(collection(db, 'posts'), postData);

    const userRef = doc(db, 'users', authorId);
    await updateDoc(userRef, {
      postsCount: increment(1)
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
};

export const getPosts = async (limitCount = 20) => {
  try {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(limitCount));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() }));
  } catch (error) {
    console.error('Error getting posts:', error);
    throw error;
  }
};

export const getPostsByUser = async (uid) => {
  try {
    const q = query(collection(db, 'posts'), where('authorId', '==', uid), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() }));
  } catch (error) {
    console.error('Error getting user posts:', error);
    throw error;
  }
};

export const deletePost = async (postId, authorId, currentUserId) => {
  if (authorId !== currentUserId) {
    throw new Error('Unauthorized');
  }
  try {
    await deleteDoc(doc(db, 'posts', postId));
    const userRef = doc(db, 'users', authorId);
    await updateDoc(userRef, {
      postsCount: increment(-1)
    });
  } catch (error) {
    console.error('Error deleting post:', error);
    throw error;
  }
};

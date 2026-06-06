import { db } from '../config/firebase';
import { collection, query, where, orderBy, limit, startAfter, getDocs } from 'firebase/firestore';

export const getExplorePosts = async (lastDoc = null, currentUserId, typeFilter = 'Tout') => {
  try {
    let q = query(
      collection(db, 'posts'),
      where('authorId', '!=', currentUserId),
      orderBy('authorId'), // required by Firestore when using !=
      orderBy('likesCount', 'desc'),
      limit(24)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const snap = await getDocs(q);
    let posts = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    // Client-side filtering for MVP because Firestore compound queries with != and == are complex
    if (typeFilter === 'Reels') {
      posts = posts.filter(post => post.type === 'reel');
    } else if (typeFilter === 'Photos') {
      posts = posts.filter(post => post.type === 'image' || post.type === 'carousel');
    }

    return {
      posts,
      lastDoc: snap.docs[snap.docs.length - 1] || null
    };
  } catch (error) {
    console.error('Error fetching explore posts:', error);
    throw error;
  }
};

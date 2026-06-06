import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

export const usePosts = (userId = null) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const queryConstraints = [orderBy('createdAt', 'desc'), limit(20)];
    if (userId) {
      queryConstraints.unshift(where('authorId', '==', userId));
    }
    
    const q = query(collection(db, 'posts'), ...queryConstraints);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id, ...doc.data()
      }));
      setPosts(postsData);
      setLoading(false);
    }, (err) => { 
      setError(err.message); 
      setLoading(false); 
    });
    
    return unsubscribe;
  }, []);
  
  return { posts, loading, error };
};

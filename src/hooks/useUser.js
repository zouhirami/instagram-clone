import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

export const useUser = (uid) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (!uid) return;
    
    setLoading(true);
    const unsubscribe = onSnapshot(doc(db, 'users', uid), 
      (snap) => {
        if (snap.exists()) {
          setUserData({ id: snap.id, ...snap.data() });
        }
        setLoading(false);
      }, 
      (err) => { 
        setError(err.message); 
        setLoading(false); 
      }
    );
    
    return unsubscribe;
  }, [uid]);
  
  return { userData, loading, error };
};

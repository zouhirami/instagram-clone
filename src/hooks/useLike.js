import { useState, useEffect } from 'react';
import { checkIfLiked, toggleLike } from '../services/likeService';

export const useLike = (postId, initialLikesCount, currentUserId, notifData = null) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [loading, setLoading] = useState(false);
  
  // Vérifier si déjà liké au montage
  useEffect(() => {
    let mounted = true;
    if (currentUserId && postId) {
      checkIfLiked(postId, currentUserId).then(liked => {
        if (mounted) setIsLiked(liked);
      });
    }
    return () => { mounted = false; };
  }, [postId, currentUserId]);
  
  // S'assurer que le compteur local se met à jour si la prop initiale change drastiquement
  useEffect(() => {
    setLikesCount(initialLikesCount);
  }, [initialLikesCount]);

  const handleToggleLike = async (forceLike = false) => {
    if (loading) return;
    if (forceLike && isLiked) return; // double tap ne doit pas unlike
    
    const newIsLiked = forceLike ? true : !isLiked;
    
    // Optimistic update
    setIsLiked(newIsLiked);
    setLikesCount(prev => newIsLiked ? prev + 1 : prev - 1);
    setLoading(true);
    
    try {
      await toggleLike(postId, currentUserId, notifData);
    } catch (error) {
      // Rollback si erreur
      setIsLiked(!newIsLiked);
      setLikesCount(prev => newIsLiked ? prev - 1 : prev + 1);
    } finally {
      setLoading(false);
    }
  };
  
  return { isLiked, likesCount, handleToggleLike };
};

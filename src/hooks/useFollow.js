import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { checkIsFollowing, followUser, unfollowUser } from '../services/followService';

export const useFollow = (targetUserId) => {
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    let mounted = true;
    if (!user || !targetUserId || user.uid === targetUserId) {
      if (mounted) setIsFollowing(false);
      return;
    }
    
    checkIsFollowing(user.uid, targetUserId).then(following => {
      if (mounted) setIsFollowing(following);
    });
    
    return () => { mounted = false; };
  }, [user, targetUserId]);
  
  const handleToggleFollow = async () => {
    if (!user || loading || user.uid === targetUserId) return;
    
    const newFollowing = !isFollowing;
    setIsFollowing(newFollowing); // Optimistic
    setLoading(true);
    
    try {
      if (newFollowing) {
        await followUser(user.uid, targetUserId);
      } else {
        await unfollowUser(user.uid, targetUserId);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      setIsFollowing(!newFollowing); // Rollback
    } finally {
      setLoading(false);
    }
  };
  
  return { isFollowing, handleToggleFollow, loading };
};

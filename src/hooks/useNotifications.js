import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { getNotificationsRealtime } from '../services/notificationService';

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const unsubscribe = getNotificationsRealtime(user.uid, (notifs, count) => {
      setNotifications(notifs);
      setUnreadCount(count);
    });

    return () => unsubscribe();
  }, [user]);

  return { notifications, unreadCount };
};

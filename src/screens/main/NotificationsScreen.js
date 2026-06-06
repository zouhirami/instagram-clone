import React, { useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../hooks/useAuth';
import { markAllAsRead } from '../../services/notificationService';
import Avatar from '../../components/common/Avatar';
import { formatTimeAgo } from '../../utils/formatDate';

const NotificationItem = ({ item }) => {
  let description = '';
  if (item.type === 'like') {
    description = 'a aimé votre publication.';
  } else if (item.type === 'comment') {
    description = 'a commenté votre publication.';
  } else if (item.type === 'follow') {
    description = 'a commencé à vous suivre.';
  }

  return (
    <TouchableOpacity style={[styles.itemContainer, !item.read && styles.unreadItem]}>
      <Avatar uri={item.fromAvatarUrl} size={44} />
      <View style={styles.textContainer}>
        <Text style={styles.text}>
          <Text style={styles.username}>{item.fromUsername}</Text> {description}
        </Text>
        <Text style={styles.timestamp}>{formatTimeAgo(item.createdAt)}</Text>
      </View>
      {item.postImageUrl && (
        <Image source={{ uri: item.postImageUrl }} style={styles.postImage} contentFit="cover" />
      )}
    </TouchableOpacity>
  );
};

const NotificationsScreen = () => {
  const { user } = useAuth();
  const { notifications } = useNotifications();

  useFocusEffect(
    useCallback(() => {
      if (user) {
        markAllAsRead(user.uid);
      }
    }, [user])
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        renderItem={({ item }) => <NotificationItem item={item} />}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucune notification</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  unreadItem: {
    backgroundColor: '#121212',
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },
  text: {
    fontSize: 14,
    color: '#FFF',
    lineHeight: 18,
  },
  username: {
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#A8A8A8',
    marginTop: 2,
  },
  postImage: {
    width: 44,
    height: 44,
    borderRadius: 4,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: '#A8A8A8',
    fontSize: 16,
  },
});

export default NotificationsScreen;

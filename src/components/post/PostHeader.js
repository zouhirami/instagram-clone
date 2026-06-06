import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../common/Avatar';
import { formatTimeAgo } from '../../utils/formatDate';

const PostHeader = ({ authorUsername, authorAvatarUrl, createdAt, onMorePress, onUsernamePress }) => {
  const timeAgo = useMemo(() => formatTimeAgo(createdAt), [createdAt]);

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.userInfo} onPress={onUsernamePress}>
        <Avatar uri={authorAvatarUrl} size={36} />
        <Text style={styles.username}>{authorUsername}</Text>
        <Text style={styles.timeText}>• {timeAgo}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onMorePress} style={styles.moreButton}>
        <Ionicons name="ellipsis-horizontal" size={20} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#000',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 10,
    fontSize: 14,
  },
  timeText: {
    color: '#A8A8A8',
    marginLeft: 5,
    fontSize: 14,
  },
  moreButton: {
    padding: 5,
  },
});

export default PostHeader;

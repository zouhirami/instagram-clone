import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Avatar from '../common/Avatar';
import { formatTimeShort } from '../../utils/formatDate';

const ConversationItem = ({ conversation, currentUserId, onPress }) => {
  // Find the other participant's details
  const otherUserId = conversation.participants.find((id) => id !== currentUserId);
  const otherUser = conversation.participantDetails[otherUserId] || { username: 'Utilisateur', avatarUrl: null };
  const unreadCount = conversation.unreadCount?.[currentUserId] || 0;
  const isUnread = unreadCount > 0;

  return (
    <TouchableOpacity 
      style={[styles.container, isUnread && styles.unreadContainer]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.avatarWrapper}>
        <Avatar uri={otherUser.avatarUrl} size={56} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.username, isUnread && styles.unreadText]}>
          {otherUser.username}
        </Text>
        <View style={styles.messageRow}>
          <Text 
            style={[
              styles.lastMessage, 
              isUnread && styles.unreadMessageText,
              conversation.lastMessageSenderId === currentUserId && styles.myLastMessage
            ]} 
            numberOfLines={1}
          >
            {conversation.lastMessageSenderId === currentUserId ? 'Vous : ' : ''}
            {conversation.lastMessage || 'Envoyer un message'}
          </Text>
          {conversation.lastMessageAt && (
            <Text style={[styles.timestamp, isUnread && styles.unreadTimestamp]}>
              {'  •  '}{formatTimeShort(conversation.lastMessageAt)}
            </Text>
          )}
        </View>
      </View>
      {isUnread && (
        <View style={styles.unreadDot} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#000000',
  },
  unreadContainer: {
    // Optional: add subtle highlight for unread
  },
  avatarWrapper: {
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  username: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '500',
    marginBottom: 4,
  },
  unreadText: {
    fontWeight: '700',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: '#8E8E8F',
    flexShrink: 1,
  },
  unreadMessageText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  myLastMessage: {
    // Normal style
  },
  timestamp: {
    fontSize: 13,
    color: '#8E8E8F',
  },
  unreadTimestamp: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0095F6',
    marginLeft: 10,
  },
});

export default ConversationItem;

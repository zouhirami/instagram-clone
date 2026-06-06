import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../common/Avatar';
import { formatTimeShort } from '../../utils/formatDate';

const CommentItem = ({ comment, currentUserId, onDeletePress }) => {
  const handleLongPress = () => {
    if (comment.authorId === currentUserId) {
      Alert.alert(
        'Supprimer le commentaire ?',
        'Voulez-vous vraiment supprimer ce commentaire ?',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Supprimer', style: 'destructive', onPress: () => onDeletePress(comment.id) }
        ]
      );
    }
  };

  return (
    <TouchableOpacity onLongPress={handleLongPress} delayLongPress={500} activeOpacity={1}>
      <View style={styles.container}>
        <Avatar uri={comment.authorAvatarUrl} size={36} />
        
        <View style={styles.contentContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.username}>{comment.authorUsername}</Text>
            <Text style={styles.timestamp}>{formatTimeShort(comment.createdAt)}</Text>
          </View>
          
          <Text style={styles.text}>{comment.text}</Text>
          
          <View style={styles.footerRow}>
            <TouchableOpacity>
              <Text style={styles.replyText}>Reply</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.likeContainer}>
          <TouchableOpacity>
            <Ionicons name="heart-outline" size={14} color="#8E8E8E" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#000000',
    alignItems: 'flex-start',
  },
  contentContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  username: {
    fontWeight: '600',
    color: '#FFF',
    fontSize: 13,
  },
  timestamp: {
    fontSize: 12,
    color: '#8E8E8E',
    marginLeft: 6,
  },
  text: {
    fontSize: 13,
    color: '#FFF',
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  replyText: {
    fontSize: 12,
    color: '#8E8E8E',
    fontWeight: '600',
  },
  likeContainer: {
    alignItems: 'center',
    paddingLeft: 15,
    paddingTop: 5,
  },
});

export default CommentItem;

import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../common/Avatar';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';

const EMOJIS = ['❤️', '🙌', '🔥', '👏', '😢', '😍', '😮', '😂'];

const CommentInput = ({ onSubmit, loading }) => {
  const { user } = useAuth();
  const { userData } = useUser(user?.uid);
  const [text, setText] = useState('');

  const handlePost = async () => {
    const trimmed = text.trim();
    if (trimmed.length > 0 && !loading) {
      await onSubmit(trimmed);
      setText('');
    }
  };

  const handleEmojiPress = (emoji) => {
    setText(prev => prev + emoji);
  };

  const isActive = text.trim().length > 0;

  return (
    <View style={styles.wrapper}>
      {/* Emoji Bar */}
      <View style={styles.emojiRow}>
        {EMOJIS.map(emoji => (
          <TouchableOpacity key={emoji} onPress={() => handleEmojiPress(emoji)}>
            <Text style={styles.emoji}>{emoji}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.container}>
        <Avatar uri={userData?.avatarUrl} size={36} />
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Add a comment..."
            placeholderTextColor="#A8A8A8"
            value={text}
            onChangeText={setText}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={handlePost}
          />
          
          {isActive ? (
            <TouchableOpacity 
              onPress={handlePost} 
              disabled={loading}
              style={styles.postButton}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#3897F0" />
              ) : (
                <Text style={styles.postText}>Publier</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.gifButton}>
              <Text style={styles.gifText}>GIF</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#000000',
    borderTopWidth: 0.5,
    borderTopColor: '#262626',
    paddingTop: 8,
    paddingBottom: 12,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  emoji: {
    fontSize: 24,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
    backgroundColor: '#262626',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    minHeight: 40,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#FFF',
    marginRight: 10,
  },
  postButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  postText: {
    color: '#3897F0',
    fontWeight: '600',
    fontSize: 14,
  },
  gifButton: {
    borderWidth: 1,
    borderColor: '#8E8E8E',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  gifText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#8E8E8E',
  },
});

export default CommentInput;

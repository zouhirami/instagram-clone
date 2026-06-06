import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation } from 'react-native';
import { Image } from 'expo-image';
import { formatTimeShort } from '../../utils/formatDate';

const MessageBubble = ({ message, isMe, isLastMessage, isSeen, onImagePress }) => {
  const [showTime, setShowTime] = useState(false);

  const toggleShowTime = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowTime(!showTime);
  };

  const formattedTime = message.createdAt 
    ? (message.createdAt.toDate ? message.createdAt.toDate() : new Date(message.createdAt)).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <View style={[styles.wrapper, isMe ? styles.myWrapper : styles.theirWrapper]}>
      <TouchableOpacity 
        activeOpacity={0.8} 
        onPress={message.imageUrl ? () => onImagePress && onImagePress(message.imageUrl) : toggleShowTime}
        onLongPress={message.imageUrl ? toggleShowTime : undefined}
        style={[
          styles.bubble, 
          isMe ? styles.myBubble : styles.theirBubble,
          message.imageUrl && styles.imageBubble
        ]}
      >
        {message.imageUrl ? (
          <Image
            source={{ uri: message.imageUrl }}
            style={styles.messageImage}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <Text style={[styles.text, isMe ? styles.myText : styles.theirText]}>
            {message.text}
          </Text>
        )}
      </TouchableOpacity>
      
      {showTime && formattedTime && (
        <Text style={[styles.timeText, isMe ? styles.myTimeText : styles.theirTimeText]}>
          {formattedTime}
        </Text>
      )}

      {isMe && isLastMessage && isSeen && (
        <Text style={styles.seenText}>Vu</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 2,
    maxWidth: '75%',
    alignSelf: 'flex-start',
  },
  myWrapper: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  theirWrapper: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
  },
  myBubble: {
    backgroundColor: '#3797EF', // Brand Instagram blue
    borderBottomRightRadius: 6,
  },
  theirBubble: {
    backgroundColor: '#262626', // Dark gray
    borderBottomLeftRadius: 6,
  },
  imageBubble: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    backgroundColor: '#262626', // fallback background while loading
    overflow: 'hidden',
  },
  messageImage: {
    width: 220,
    height: 280,
  },
  text: {
    fontSize: 15,
    lineHeight: 20,
  },
  myText: {
    color: '#FFFFFF',
  },
  theirText: {
    color: '#FFFFFF',
  },
  timeText: {
    fontSize: 11,
    color: '#8E8E8F',
    marginTop: 2,
    marginHorizontal: 8,
  },
  myTimeText: {
    alignSelf: 'flex-end',
  },
  theirTimeText: {
    alignSelf: 'flex-start',
  },
  seenText: {
    fontSize: 11,
    color: '#8E8E8F',
    marginTop: 2,
    marginRight: 4,
    alignSelf: 'flex-end',
  },
});

export default MessageBubble;

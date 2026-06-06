import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const PostCaption = ({ authorUsername, caption }) => {
  const [expanded, setExpanded] = useState(false);
  
  if (!caption) return null;
  
  const isLong = caption.length > 100;
  const displayCaption = !expanded && isLong ? caption.slice(0, 100) + '...' : caption;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        <Text style={styles.username}>{authorUsername} </Text>
        <Text style={styles.caption}>{displayCaption}</Text>
      </Text>
      {isLong && !expanded && (
        <TouchableOpacity onPress={() => setExpanded(true)}>
          <Text style={styles.moreText}>voir plus</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    marginBottom: 5,
  },
  text: {
    lineHeight: 18,
  },
  username: {
    fontWeight: '600',
    color: '#FFF',
    fontSize: 14,
  },
  caption: {
    fontWeight: '400',
    color: '#FFF',
    fontSize: 14,
  },
  moreText: {
    color: '#A8A8A8',
    marginTop: 2,
    fontSize: 14,
  },
});

export default PostCaption;

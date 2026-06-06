import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PostLikes = ({ likesCount }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {likesCount > 0 ? `${likesCount} J'aime` : 'Soyez le premier à aimer ça'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    marginBottom: 5,
  },
  text: {
    fontWeight: '600',
    color: '#FFF',
    fontSize: 14,
  },
});

export default PostLikes;

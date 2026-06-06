import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Avatar = ({ uri, size = 40, style }) => {
  const borderRadius = size / 2;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[{ width: size, height: size, borderRadius }, style]}
      />
    );
  }

  return (
    <View style={[styles.placeholder, { width: size, height: size, borderRadius }, style]}>
      <Ionicons name="person" size={size * 0.6} color="#FFFFFF" />
    </View>
  );
};

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#DBDBDB',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
});

export default Avatar;

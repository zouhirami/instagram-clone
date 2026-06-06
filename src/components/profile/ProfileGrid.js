import React from 'react';
import { View, FlatList, Image, TouchableOpacity, StyleSheet, Dimensions, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const windowWidth = Dimensions.get('window').width;
const itemSize = windowWidth / 3;

const ProfileGrid = ({ posts = [], onPostPress }) => {
  if (!posts || posts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="camera-outline" size={60} color="#FFF" />
        <Text style={styles.emptyText}>Aucune publication encore</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => onPostPress(item)}>
      <Image source={{ uri: item.imageUrl }} style={styles.image} />
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      numColumns={3}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      bounces={false}
    />
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#FFF',
  },
  image: {
    width: itemSize,
    height: itemSize,
    borderWidth: 0.5,
    borderColor: '#000000',
  },
});

export default ProfileGrid;

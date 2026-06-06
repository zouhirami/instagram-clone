import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StoryAvatar from './StoryAvatar';

const StoryRow = ({ storyGroups, currentUser, currentUserData, onAddStory, onViewStory }) => {
  const myStoriesGroup = storyGroups.find(g => g.authorId === currentUser?.uid);
  const myStories = myStoriesGroup ? myStoriesGroup.stories : [];
  
  const otherStoriesGroups = storyGroups.filter(g => g.authorId !== currentUser?.uid);
  
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.addStory}>
          <StoryAvatar 
            user={{ ...currentUserData, authorId: currentUser?.uid }} 
            hasStory={myStories.length > 0} 
            hasUnviewedStory={myStories.length > 0 && !myStoriesGroup?.allViewed}
            size={56} 
            onPress={myStories.length > 0 ? () => onViewStory(myStoriesGroup) : onAddStory}
          />
          <View style={styles.addBtn}>
            <Ionicons name="add" size={14} color="#fff" />
          </View>
          <Text style={styles.label}>Votre story</Text>
        </View>
        
        {otherStoriesGroups.map(group => (
          <StoryAvatar
            key={group.authorId}
            user={group}
            hasStory={true}
            hasUnviewedStory={!group.allViewed}
            size={56}
            showUsername
            onPress={() => onViewStory(group)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#000',
    borderBottomWidth: 0.5,
    borderBottomColor: '#262626',
    paddingVertical: 10,
  },
  container: {
    paddingHorizontal: 8,
  },
  addStory: {
    alignItems: 'center',
    marginHorizontal: 8,
    position: 'relative',
  },
  addBtn: {
    position: 'absolute',
    right: 4,
    bottom: 20,
    backgroundColor: '#3897F0',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#000',
  },
  label: {
    marginTop: 4,
    fontSize: 12,
    color: '#A8A8A8',
    maxWidth: 70,
    textAlign: 'center',
  }
});

export default StoryRow;

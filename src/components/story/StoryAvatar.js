import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Avatar from '../common/Avatar';
import { useAuth } from '../../hooks/useAuth';

const RING_COLORS = ['#F58529', '#DD2A7B', '#8134AF', '#515BD4']; // gradient Instagram

const StoryAvatar = ({ user, hasStory, hasUnviewedStory, size = 60, showUsername, onPress }) => {
  const { user: currentUser } = useAuth();
  const wrapperSize = size + 6; // 3px border on each side
  const ringSize = wrapperSize + 4; // 2px gradient ring on each side
  
  const renderAvatarContent = () => (
    <View style={[styles.avatarWrapper, { width: wrapperSize, height: wrapperSize, borderRadius: wrapperSize / 2 }]}>
      <Avatar uri={user?.authorAvatarUrl || user?.avatarUrl} size={size} />
    </View>
  );
  
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      {hasStory && hasUnviewedStory ? (
        <LinearGradient
          colors={RING_COLORS}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={[styles.ring, { width: ringSize, height: ringSize, borderRadius: ringSize / 2 }]}
        >
          {renderAvatarContent()}
        </LinearGradient>
      ) : hasStory && !hasUnviewedStory ? (
        <View style={[styles.ring, styles.ringViewed, { width: ringSize, height: ringSize, borderRadius: ringSize / 2 }]}>
          {renderAvatarContent()}
        </View>
      ) : (
        <View style={{ width: ringSize, height: ringSize, justifyContent: 'center', alignItems: 'center' }}>
          {renderAvatarContent()}
        </View>
      )}
      
      {showUsername && (
        <Text style={styles.username} numberOfLines={1}>
          {user?.authorId === currentUser?.uid ? 'Votre story' : (user?.authorUsername || user?.username)}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  ring: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringViewed: {
    backgroundColor: '#C7C7C7',
  },
  avatarWrapper: {
    backgroundColor: '#000',
    borderWidth: 3,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  username: {
    marginTop: 4,
    fontSize: 12,
    color: '#FFF',
    maxWidth: 70,
    textAlign: 'center',
  }
});

export default StoryAvatar;

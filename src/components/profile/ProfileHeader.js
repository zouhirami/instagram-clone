import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import Avatar from '../common/Avatar';
import HighlightsRow from './HighlightsRow';
import { Ionicons } from '@expo/vector-icons';

// Compteur animé au montage
const AnimatedStat = ({ value, label }) => {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: value,
      duration: 800,
      useNativeDriver: false, // Because we animate a text interpolation, native driver can't be used
    }).start();
  }, [value]);

  const displayValue = animValue.interpolate({
    inputRange: [0, Math.max(1, value)],
    outputRange: [0, value],
    extrapolate: 'clamp',
  }).interpolate({
    inputRange: [0, Math.max(1, value)],
    outputRange: ['0', value.toString()]
  });

  return (
    <View style={styles.statItem}>
      <Animated.Text style={styles.statCount}>{displayValue}</Animated.Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
};

const ProfileHeader = ({ 
  user, 
  isOwnProfile, 
  onEditPress, 
  onSharePress,
  onMessagePress,
  onFollowPress, 
  isFollowing, 
  postsCount,
  highlights,
  onAddHighlight,
  onViewHighlight
}) => {
  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <Avatar uri={user.avatarUrl} size={86} />
        <View style={styles.statsContainer}>
          <AnimatedStat value={postsCount || user.postsCount || 0} label="Publications" />
          <AnimatedStat value={user.followersCount || 0} label="Abonnés" />
          <AnimatedStat value={user.followingCount || 0} label="Abonnements" />
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.fullName}>{user.fullName || user.username}</Text>
        {user.bio ? <Text style={styles.bio} numberOfLines={5}>{user.bio}</Text> : null}
        {user.website ? (
          <TouchableOpacity>
            <Text style={styles.linkText} numberOfLines={1}>
              <Ionicons name="link" size={12} /> {user.website}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.actionSection}>
        {isOwnProfile ? (
          <View style={styles.ownProfileActions}>
            <TouchableOpacity style={styles.actionButton} onPress={onEditPress}>
              <Text style={styles.actionButtonText}>Modifier profil</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={onSharePress}>
              <Text style={styles.actionButtonText}>Partager profil</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.otherProfileActions}>
            <TouchableOpacity 
              style={[styles.followButton, isFollowing && styles.followingButton]} 
              onPress={onFollowPress}
            >
              <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
                {isFollowing ? 'Suivi' : 'Suivre'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={onMessagePress}>
              <Text style={styles.actionButtonText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="person-add-outline" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <HighlightsRow 
        highlights={highlights}
        isOwnProfile={isOwnProfile}
        onAddHighlight={onAddHighlight}
        onViewHighlight={onViewHighlight}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
    paddingTop: 10,
    paddingBottom: 5,
  },
  topSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
    marginLeft: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 13,
    color: '#FFF',
    marginTop: 2,
  },
  infoSection: {
    marginTop: 15,
    paddingHorizontal: 15,
  },
  fullName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  bio: {
    fontSize: 14,
    color: '#FFF',
    marginTop: 2,
    lineHeight: 18,
  },
  linkText: {
    color: '#E0F1FF',
    fontSize: 14,
    marginTop: 4,
  },
  actionSection: {
    marginTop: 15,
    paddingHorizontal: 15,
  },
  ownProfileActions: {
    flexDirection: 'row',
    gap: 10,
  },
  otherProfileActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  followButton: {
    flex: 1,
    backgroundColor: '#3897F0',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingButton: {
    backgroundColor: '#262626',
  },
  followButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  followingButtonText: {
    color: '#FFF',
  },
  iconButton: {
    backgroundColor: '#262626',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  }
});

export default ProfileHeader;

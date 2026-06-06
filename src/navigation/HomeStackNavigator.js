import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/main/HomeScreen';
import PostDetailScreen from '../screens/shared/PostDetailScreen';
import UserProfileScreen from '../screens/shared/UserProfileScreen';
import StoryViewerScreen from '../screens/shared/StoryViewerScreen';
import NotificationsScreen from '../screens/main/NotificationsScreen';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNotifications } from '../hooks/useNotifications';

const Stack = createStackNavigator();

const HomeStackNavigator = ({ navigation }) => {
  const { unreadCount } = useNotifications();

  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="HomeScreen" 
        component={HomeScreen} 
        options={({ navigation }) => ({
          headerTitle: () => (
            <Text style={styles.logoText}>Instagram</Text>
          ),
          headerRight: () => (
            <View style={styles.headerRight}>
              <TouchableOpacity 
                style={styles.iconContainer} 
                onPress={() => navigation.navigate('Notifications')}
                accessibilityLabel="Notifications"
              >
                <Ionicons name="heart-outline" size={24} color="#FFF" style={styles.icon} />
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconContainer}
                onPress={() => navigation.navigate('MessagesStack', { screen: 'ConversationsList' })}
              >
                <Ionicons name="paper-plane-outline" size={24} color="#FFF" style={styles.icon} />
              </TouchableOpacity>
            </View>
          ),
          headerStyle: {
            backgroundColor: '#000',
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: '#262626',
          },
          headerTintColor: '#FFF',
        })} 
      />
      <Stack.Screen 
        name="StoryViewer" 
        component={StoryViewerScreen} 
        options={{ 
          presentation: 'transparentModal',
          headerShown: false,
          cardStyleInterpolator: ({ current: { progress } }) => ({
            cardStyle: {
              opacity: progress.interpolate({
                inputRange: [0, 0.5, 0.9, 1],
                outputRange: [0, 0.25, 0.7, 1],
              }),
            },
          }),
        }}
      />
      <Stack.Screen 
        name="PostDetail" 
        component={PostDetailScreen} 
        options={{ headerStyle: { backgroundColor: '#000' }, headerTintColor: '#FFF' }}
      />
      <Stack.Screen 
        name="UserProfile" 
        component={UserProfileScreen} 
        options={{ headerStyle: { backgroundColor: '#000' }, headerTintColor: '#FFF' }}
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsScreen} 
        options={{ 
          headerTitle: 'Activité',
          headerStyle: { backgroundColor: '#000' }, 
          headerTintColor: '#FFF',
          headerRight: () => (
            <View style={styles.headerRight}>
              <Ionicons name="heart" size={24} color="#FFF" style={styles.icon} />
            </View>
          ),
        }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    fontStyle: 'italic', // Fake Instagram font style for placeholder
    color: '#FFF',
  },
  headerRight: {
    flexDirection: 'row',
    marginRight: 15,
  },
  icon: {
    marginLeft: 15,
  },
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ED4956',
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#000',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  }
});

export default HomeStackNavigator;

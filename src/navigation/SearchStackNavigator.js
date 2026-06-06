import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ExploreScreen from '../screens/main/ExploreScreen';
import UserProfileScreen from '../screens/shared/UserProfileScreen';
import PostDetailScreen from '../screens/shared/PostDetailScreen';

const Stack = createStackNavigator();

const SearchStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ExploreMain" component={ExploreScreen} />
      <Stack.Screen 
        name="UserProfile" 
        component={UserProfileScreen} 
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#000',
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: '#262626',
          },
          headerTintColor: '#FFF',
          headerTitleStyle: {
            fontWeight: '600',
            color: '#FFF',
          }
        }}
      />
      <Stack.Screen 
        name="PostDetail" 
        component={PostDetailScreen} 
        options={{ 
          headerShown: true,
          headerStyle: { backgroundColor: '#000' }, 
          headerTintColor: '#FFF',
          headerTitle: 'Publication'
        }}
      />
    </Stack.Navigator>
  );
};

export default SearchStackNavigator;

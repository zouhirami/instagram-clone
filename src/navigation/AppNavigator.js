import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { AuthProvider } from '../context/AuthContext';
import { SoundProvider } from '../context/SoundContext';
import { useAuth } from '../hooks/useAuth';

import { createStackNavigator } from '@react-navigation/stack';
import MediaPickerScreen from '../screens/main/MediaPickerScreen';
import AddPostScreen from '../screens/main/AddPostScreen';
import AddStoryScreen from '../screens/main/AddStoryScreen';
import CreateHighlightScreen from '../screens/main/CreateHighlightScreen';
import MessagesNavigator from './MessagesNavigator';

const RootStack = createStackNavigator();

const AuthenticatedNavigator = () => (
  <RootStack.Navigator screenOptions={{ headerShown: false }}>
    <RootStack.Screen name="MainTabs" component={MainNavigator} />
    <RootStack.Screen 
      name="MediaPicker" 
      component={MediaPickerScreen} 
      options={{ presentation: 'fullScreenModal' }}
    />
    <RootStack.Screen 
      name="AddPostScreen" 
      component={AddPostScreen} 
      options={{ presentation: 'modal' }}
    />
    <RootStack.Screen 
      name="AddStory" 
      component={AddStoryScreen} 
      options={{ presentation: 'fullScreenModal' }}
    />
    <RootStack.Screen 
      name="CreateHighlight" 
      component={CreateHighlightScreen} 
      options={{ presentation: 'modal' }}
    />
    <RootStack.Screen
      name="MessagesStack"
      component={MessagesNavigator}
      options={{ headerShown: false }}
    />
  </RootStack.Navigator>
);

const customDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#000000',
    card: '#000000',
    text: '#FFFFFF',
    border: '#262626',
    primary: '#3897F0',
  },
};

const RootNavigator = () => {
  const { user } = useAuth();

  return (
    <NavigationContainer theme={customDarkTheme}>
      {user ? <AuthenticatedNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

const AppNavigator = () => {
  return (
    <AuthProvider>
      <SoundProvider>
        <RootNavigator />
      </SoundProvider>
    </AuthProvider>
  );
};

export default AppNavigator;

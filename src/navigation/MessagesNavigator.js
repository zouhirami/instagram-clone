import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ConversationsListScreen from '../screens/messages/ConversationsListScreen';
import ConversationScreen from '../screens/messages/ConversationScreen';

const Stack = createStackNavigator();

const MessagesNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ConversationsList" component={ConversationsListScreen} />
      <Stack.Screen name="Conversation" component={ConversationScreen} />
    </Stack.Navigator>
  );
};

export default MessagesNavigator;


import React from 'react';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import AppTabs from './AppTabs';

import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import BookSessionScreen from '../screens/BookSessionScreen';

import { sessions } from '../data/sessions';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="AppTabs"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#191653',
        },

        headerTintColor: '#FFFFFF',

        headerTitleStyle: {
          fontWeight: 'bold',
        },

        headerBackTitle: 'Back',

        contentStyle: {
          backgroundColor: '#F4F5FA',
        },
      }}
    >
      <Stack.Screen
        name="AppTabs"
        component={AppTabs}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={({ route }) => {
          const session = sessions.find(
            (item) => item.id === route.params.sessionId,
          );

          return {
            title: session?.subject ?? 'Session Details',
          };
        }}
      />

      <Stack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{
          title: 'Book Session',
          presentation: 'modal',
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}

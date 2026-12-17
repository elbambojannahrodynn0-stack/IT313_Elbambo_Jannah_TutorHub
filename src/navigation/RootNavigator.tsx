
import React from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import AppTabs from './AppTabs';
import AuthNavigator from './AuthNavigator';

import SessionDetailsScreen from '@/screens/SessionDetailsScreen';
import BookSessionScreen from '@/screens/BookSessionScreen';

import { sessions } from '@/data/sessions';

import { useAuth } from '@/context/AuthContext';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function SplashScreen() {
  return (
    <View style={styles.splashContainer}>
      <Text style={styles.logo}>TutorHub</Text>

      <ActivityIndicator
        size="large"
        color="#191653"
      />

      <Text style={styles.loadingText}>
        Checking your account...
      </Text>
    </View>
  );
}

export default function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  if (!session) {
    return <AuthNavigator />;
  }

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
          const sessionItem = sessions.find(
            (item) => item.id === route.params.sessionId,
          );

          return {
            title: sessionItem?.subject ?? 'Session Details',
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

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#F4F5FA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logo: {
    color: '#191653',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  loadingText: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 15,
  },
});

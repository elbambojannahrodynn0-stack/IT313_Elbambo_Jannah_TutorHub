import React from 'react';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  Ionicons,
} from '@expo/vector-icons';

import SessionsScreen from '@/screens/SessionsScreen';
import MyBookingsScreen from '@/screens/MyBookingsScreen';
import ProfileScreen from '@/screens/ProfileScreen';

import { useBookings } from '@/hooks/useBookings';

import type {
  AppTabParamList,
} from '@/navigation/types';

const Tab = createBottomTabNavigator<AppTabParamList>();

export default function AppTabs() {
  const { bookings } = useBookings();

  const bookingCount = bookings.length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: '#191653',
        },

        headerTintColor: '#FFFFFF',

        headerTitleStyle: {
          fontWeight: 'bold',
        },

        tabBarActiveTintColor: '#191653',
        tabBarInactiveTintColor: '#94A3B8',

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          height: 62,
          paddingBottom: 7,
          paddingTop: 7,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        tabBarIcon: ({ color, size, focused }) => {
          let iconName:
            | 'calendar'
            | 'calendar-outline'
            | 'book'
            | 'book-outline'
            | 'person'
            | 'person-outline' = 'calendar-outline';

          if (route.name === 'Sessions') {
            iconName = focused
              ? 'calendar'
              : 'calendar-outline';
          } else if (route.name === 'MyBookings') {
            iconName = focused
              ? 'book'
              : 'book-outline';
          } else if (route.name === 'Profile') {
            iconName = focused
              ? 'person'
              : 'person-outline';
          }

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{
          title: 'Sessions',
          tabBarLabel: 'Sessions',
        }}
      />

      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarLabel: 'My Bookings',
          tabBarBadge:
            bookingCount > 0
              ? bookingCount
              : undefined,
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}
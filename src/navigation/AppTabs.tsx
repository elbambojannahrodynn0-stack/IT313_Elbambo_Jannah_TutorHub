
import React from 'react';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  Ionicons,
} from '@expo/vector-icons';

import {
  Platform,
  StyleSheet,
} from 'react-native';

import SessionsScreen from '@/screens/SessionsScreen';
import MyBookingsScreen from '@/screens/MyBookingsScreen';
import ProfileScreen from '@/screens/ProfileScreen';

import { useBookings } from '@/hooks/useBookings';

import type {
  AppTabParamList,
} from '@/navigation/types';

const Tab = createBottomTabNavigator<AppTabParamList>();

const COLORS = {
  primary: '#6554D9',
  inactive: '#A29DBB',
  background: '#FFFFFF',
  border: '#EAE7F5',
};

export default function AppTabs() {
  const { bookings } = useBookings();

  const bookingCount = bookings.length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: '#29216F',
        },

        headerTintColor: '#FFFFFF',

        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 17,
        },

        headerShadowVisible: false,

        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.inactive,

        tabBarStyle: styles.tabBar,

        tabBarLabelStyle: styles.tabBarLabel,

        tabBarItemStyle: styles.tabBarItem,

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
              size={focused ? size + 1 : size}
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
          tabBarBadgeStyle: styles.badge,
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

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.background,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 84 : 65,
    paddingTop: 7,
    paddingBottom: Platform.OS === 'ios' ? 24 : 7,
    elevation: 8,
  },

  tabBarItem: {
    paddingTop: 2,
  },

  tabBarLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },

  badge: {
    backgroundColor: '#6554D9',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});


import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

export default function MyBookingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          My Bookings
        </Text>

        <Text style={styles.description}>
          Your tutoring bookings will appear here.
        </Text>

        <Text style={styles.emptyMessage}>
          You have no bookings yet.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5FA',
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  title: {
    color: '#191653',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  description: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 25,
  },

  emptyMessage: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
  },
});

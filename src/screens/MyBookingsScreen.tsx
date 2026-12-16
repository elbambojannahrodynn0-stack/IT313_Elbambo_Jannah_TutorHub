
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

        <Text style={styles.subtitle}>
          Your tutoring bookings will appear here.
        </Text>

        <Text style={styles.empty}>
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
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#191653',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  subtitle: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
  },

  empty: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 30,
  },
});

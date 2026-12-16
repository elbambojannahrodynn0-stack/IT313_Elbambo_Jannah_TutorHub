
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            S
          </Text>
        </View>

        <Text style={styles.title}>
          Student Profile
        </Text>

        <Text style={styles.subtitle}>
          Your profile information will appear here.
        </Text>

        <Text style={styles.note}>
          Profile photo and account settings
          will be implemented in Stage 4.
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

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#191653',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },

  title: {
    color: '#191653',
    fontSize: 22,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  note: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 25,
  },
});

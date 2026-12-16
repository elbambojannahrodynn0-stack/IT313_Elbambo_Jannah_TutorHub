
import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Alert,
  StatusBar,
} from 'react-native';

import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';

export default function App() {
  const featuredSession = sessions[0];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.title}>TutorHub</Text>
        <Text style={styles.subtitle}>
          Find a peer tutor on campus.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          Featured Session
        </Text>

        <SessionCard
          session={featuredSession}
          booked={true}
          onPress={() =>
            Alert.alert(
              'Session Selected',
              featuredSession.subject,
            )
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5FA',
  },

  header: {
    backgroundColor: '#191653',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#D1D5DB',
    fontSize: 13,
    marginTop: 5,
  },

  content: {
    flex: 1,
    padding: 16,
  },

  sectionTitle: {
    color: '#172554',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
  },
});

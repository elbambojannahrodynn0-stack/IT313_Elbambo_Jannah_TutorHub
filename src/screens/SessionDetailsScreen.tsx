
import React, { useLayoutEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { sessions } from '../data/sessions';

import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.subject ?? 'Session Details',
    });
  }, [navigation, session]);

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>
            Session Not Found
          </Text>

          <Text style={styles.description}>
            The selected tutoring session could not be found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View
          style={[
            styles.subjectIcon,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.subjectInitial}>
            {session.subject.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.category}>
          {session.category}
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Tutor</Text>
          <Text style={styles.value}>
            {session.tutor}
          </Text>

          <Text style={styles.label}>Schedule</Text>
          <Text style={styles.value}>
            {session.day}, {session.start_time} – {session.end_time}
          </Text>

          <Text style={styles.label}>Room</Text>
          <Text style={styles.value}>
            {session.room}
          </Text>

          <Text style={styles.label}>Available Seats</Text>
          <Text style={styles.value}>
            {session.seats}
          </Text>

          <Text style={styles.label}>Description</Text>
          <Text style={styles.value}>
            {session.description}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.bookButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() =>
            navigation.navigate('BookSession', {
              sessionId: session.id,
            })
          }
        >
          <Text style={styles.bookButtonText}>
            Book Session
          </Text>
        </Pressable>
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
  },

  subjectIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },

  subjectInitial: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },

  subject: {
    color: '#191653',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  category: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 25,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },

  label: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },

  value: {
    color: '#172554',
    fontSize: 14,
    lineHeight: 21,
  },

  bookButton: {
    backgroundColor: '#191653',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },

  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  buttonPressed: {
    opacity: 0.75,
  },

  description: {
    color: '#64748B',
    textAlign: 'center',
  },

  title: {
    color: '#191653',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

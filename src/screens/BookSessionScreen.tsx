
import React from 'react';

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
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          Book Session
        </Text>

        {session ? (
          <>
            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <Text style={styles.description}>
              {session.category}
            </Text>

            <Text style={styles.description}>
              {session.day}, {session.start_time} – {session.end_time}
            </Text>

            <Text style={styles.description}>
              {session.room}
            </Text>

            <Text style={styles.note}>
              Booking form will be implemented in Task 7.
            </Text>
          </>
        ) : (
          <Text style={styles.description}>
            Session not found.
          </Text>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.closeButtonText}>
            Close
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
    padding: 22,
  },

  title: {
    color: '#191653',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  subject: {
    color: '#172554',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    marginBottom: 10,
  },

  note: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 25,
  },

  closeButton: {
    backgroundColor: '#191653',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },

  closeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  buttonPressed: {
    opacity: 0.7,
  },
});

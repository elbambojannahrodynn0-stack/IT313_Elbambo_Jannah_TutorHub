
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { sessions } from '../data/sessions';

import type {
  RootStackParamList,
} from '../navigation/types';

import FormField from '../components/FormField';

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

  // Controlled form inputs
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  // Validation errors
  const [studentIdError, setStudentIdError] =
    useState('');

  const [topicError, setTopicError] = useState('');

  // Prevent duplicate submissions
  const [submitting, setSubmitting] = useState(false);

  // Validate and submit form
  const handleSubmit = () => {
    let isValid = true;

    setStudentIdError('');
    setTopicError('');

    // Student ID must contain exactly 10 digits
    if (!/^\d{10}$/.test(studentId.trim())) {
      setStudentIdError(
        'Student ID must be exactly 10 digits.',
      );

      isValid = false;
    }

    // Topic must contain at least 5 characters
    if (topic.trim().length < 5) {
      setTopicError(
        'Topic must be at least 5 characters.',
      );

      isValid = false;
    }

    // Stop submission when validation fails
    if (!isValid) {
      return;
    }

    setSubmitting(true);

    // Stage 1: Local confirmation only.
    // Actual database booking will be implemented later.
    Alert.alert(
      'Booking Successful!',
      `Your booking request for ${session?.subject ?? 'this session'} has been validated.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setSubmitting(false);
            navigation.goBack();
          },
        },
      ],
      {
        cancelable: false,
      },
    );
  };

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
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
        keyboardVerticalOffset={
          Platform.OS === 'ios' ? 90 : 0
        }
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Session information */}
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionInfoTitle}>
              Session Information
            </Text>

            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <Text style={styles.infoText}>
              Category: {session.category}
            </Text>

            <Text style={styles.infoText}>
              Tutor: {session.tutor}
            </Text>

            <Text style={styles.infoText}>
              Schedule: {session.day}, {session.start_time} – {session.end_time}
            </Text>

            <Text style={styles.infoText}>
              Room: {session.room}
            </Text>
          </View>

          {/* Booking form */}
          <View style={styles.form}>
            <Text style={styles.formTitle}>
              Booking Details
            </Text>

            <FormField
              label="Student ID"
              value={studentId}
              onChangeText={setStudentId}
              placeholder="Enter your 10-digit Student ID"
              error={studentIdError}
              keyboardType="number-pad"
            />

            <FormField
              label="What do you need help with?"
              value={topic}
              onChangeText={setTopic}
              placeholder="Describe the topic you need help with..."
              error={topicError}
              multiline
            />

            <Pressable
              onPress={handleSubmit}
              disabled={submitting}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.buttonPressed,
                submitting && styles.buttonDisabled,
              ]}
            >
              <Text style={styles.submitButtonText}>
                {submitting ? 'Submitting...' : 'Book Session'}
              </Text>
            </Pressable>

            <Text style={styles.note}>
              Please check your information before submitting.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5FA',
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 35,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  sessionInfo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    marginBottom: 22,
  },

  sessionInfoTitle: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  subject: {
    color: '#78350F',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  infoText: {
    color: '#92400E',
    fontSize: 12,
    marginTop: 5,
  },

  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 17,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  formTitle: {
    color: '#191653',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  submitButton: {
    backgroundColor: '#191653',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },

  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  buttonPressed: {
    opacity: 0.75,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  note: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 14,
  },

  title: {
    color: '#191653',
    fontSize: 20,
    fontWeight: 'bold',
  },

  description: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
});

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
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';

import { hasConflict } from '@/utils/hasConflict';

import type {
  RootStackParamList,
} from '@/navigation/types';

import FormField from '@/components/FormField';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const {
    sessions,
    loading: sessionsLoading,
    error: sessionsError,
  } = useSessions();

  const { user } = useAuth();

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    isError: bookingsIsError,
    createBooking,
    isCreating,
  } = useBookings();

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // Returns the conflicting session or null.
  const scheduleConflict = session
    ? hasConflict(session, bookings)
    : null;

  // Save the booking after validation and conflict confirmation.
  const submitBooking = async () => {
    if (!session || submitting || isCreating) {
      return;
    }

    setSubmitting(true);

    try {
      await createBooking({
        sessionId: session.id,
        studentId: studentId.trim(),
        topic: topic.trim(),
      });

      Alert.alert(
        'Booking Successful!',
        `You have successfully booked ${session.subject}.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false },
      );
    } catch (bookingError) {
      const message =
        bookingError instanceof Error
          ? bookingError.message
          : 'Something went wrong. Please try again.';

      Alert.alert('Booking Failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  // Validate the form and handle a possible schedule conflict.
  const handleSubmit = () => {
    if (!session || submitting || isCreating) {
      return;
    }

    let isValid = true;

    setStudentIdError('');
    setTopicError('');

    if (!/^\d{10}$/.test(studentId.trim())) {
      setStudentIdError(
        'Student ID must be exactly 10 digits.',
      );

      isValid = false;
    }

    if (topic.trim().length < 5) {
      setTopicError(
        'Topic must be at least 5 characters.',
      );

      isValid = false;
    }

    if (!isValid) {
      return;
    }

    if (!user) {
      Alert.alert(
        'Login Required',
        'Please log in before booking a tutoring session.',
      );
      return;
    }

    if (bookingsLoading) {
      Alert.alert(
        'Please Wait',
        'Your existing bookings are still loading. Please try again.',
      );
      return;
    }

    if (bookingsIsError) {
      Alert.alert(
        'Unable to Check Bookings',
        bookingsError ??
          'Your existing bookings could not be loaded. Please try again.',
      );
      return;
    }

    // F21: Ask the student whether they want to continue.
    if (scheduleConflict) {
      Alert.alert(
        'Schedule Conflict Detected',
        `This session overlaps with your existing booking: ${
          scheduleConflict.subject
        } (${scheduleConflict.day}, ${
          scheduleConflict.start_time
        } - ${scheduleConflict.end_time}).\n\nDo you still want to book this session?`,
        [
          {
            text: 'Choose Another Session',
            style: 'cancel',
          },
          {
            text: 'Book Anyway',
            onPress: () => {
              void submitBooking();
            },
          },
        ],
      );

      return;
    }

    void submitBooking();
  };

  if (sessionsLoading && !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color="#191653"
          />

          <Text style={styles.description}>
            Loading session information...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (sessionsError && !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.title}>
            Unable to Load Session
          </Text>

          <Text style={styles.description}>
            {sessionsError}
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>
              Go Back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.title}>
            Session Not Found
          </Text>

          <Text style={styles.description}>
            The selected tutoring session could not be found.
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>
              Go Back
            </Text>
          </Pressable>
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
              Schedule: {session.day}, {session.start_time} - {session.end_time}
            </Text>

            <Text style={styles.infoText}>
              Room: {session.room}
            </Text>
          </View>

          {/* F21: Schedule conflict feedback */}
          {bookingsLoading ? (
            <View style={styles.checkingContainer}>
              <ActivityIndicator
                size="small"
                color="#191653"
              />

              <Text style={styles.checkingText}>
                Checking your existing bookings...
              </Text>
            </View>
          ) : bookingsIsError ? (
            <View style={styles.conflictWarning}>
              <Text style={styles.warningTitle}>
                Unable to Check Schedule
              </Text>

              <Text style={styles.warningText}>
                {bookingsError ??
                  'Your existing bookings could not be loaded. Please try again.'}
              </Text>
            </View>
          ) : scheduleConflict ? (
            <View style={styles.conflictWarning}>
              <Text style={styles.warningTitle}>
                Schedule Conflict Detected
              </Text>

              <Text style={styles.warningText}>
                This session overlaps with your existing booking:
                {' '}
                {scheduleConflict.subject}
                {' '}({scheduleConflict.day},{' '}
                {scheduleConflict.start_time} - {scheduleConflict.end_time}).
              </Text>

              <Text style={styles.warningHint}>
                You may choose another session or continue by selecting Book Anyway.
              </Text>
            </View>
          ) : (
            <View style={styles.availableNotice}>
              <Text style={styles.availableText}>
                No schedule conflict detected.
              </Text>
            </View>
          )}

          <View style={styles.form}>
            <Text style={styles.formTitle}>
              Booking Details
            </Text>

            <FormField
              label="Student ID"
              value={studentId}
              onChangeText={(value) => {
                setStudentId(value);
                setStudentIdError('');
              }}
              placeholder="Enter your 10-digit Student ID"
              error={studentIdError}
              keyboardType="number-pad"
            />

            <FormField
              label="What do you need help with?"
              value={topic}
              onChangeText={(value) => {
                setTopic(value);
                setTopicError('');
              }}
              placeholder="Describe the topic you need help with..."
              error={topicError}
              multiline
            />

            <Pressable
              onPress={handleSubmit}
              disabled={
                submitting ||
                isCreating ||
                bookingsLoading ||
                bookingsIsError
              }
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.buttonPressed,
                (
                  submitting ||
                  isCreating ||
                  bookingsLoading ||
                  bookingsIsError
                ) && styles.buttonDisabled,
              ]}
            >
              {submitting || isCreating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {scheduleConflict
                    ? 'Book Anyway'
                    : 'Book Session'}
                </Text>
              )}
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

  sessionInfo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    marginBottom: 16,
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

  checkingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0E7FF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },

  checkingText: {
    color: '#3730A3',
    fontSize: 12,
  },

  conflictWarning: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 10,
    padding: 13,
    marginBottom: 16,
  },

  warningTitle: {
    color: '#991B1B',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  warningText: {
    color: '#991B1B',
    fontSize: 12,
    lineHeight: 18,
  },

  warningHint: {
    color: '#991B1B',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },

  availableNotice: {
    backgroundColor: '#DCFCE7',
    borderColor: '#BBF7D0',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },

  availableText: {
    color: '#166534',
    fontSize: 12,
    fontWeight: '600',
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
    minHeight: 50,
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
    opacity: 0.5,
  },

  note: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 14,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
    marginTop: 10,
  },

  backButton: {
    backgroundColor: '#191653',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },

  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
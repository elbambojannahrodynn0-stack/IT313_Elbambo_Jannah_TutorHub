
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

import { MaterialCommunityIcons } from '@expo/vector-icons';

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

  // Detect an existing overlapping booking.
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
            color="#7867E8"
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
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={48}
            color="#7867E8"
          />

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
          <MaterialCommunityIcons
            name="book-search-outline"
            size={48}
            color="#7867E8"
          />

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
          {/* Booking introduction */}
          <View style={styles.intro}>
            <View style={styles.introIcon}>
              <MaterialCommunityIcons
                name="calendar-check-outline"
                size={30}
                color="#6554D9"
              />
            </View>

            <Text style={styles.introTitle}>
              Book Your Session
            </Text>

            <Text style={styles.introSubtitle}>
              Complete the details below to reserve your tutoring session.
            </Text>
          </View>

          {/* Selected Session Information */}
          <View style={styles.sessionInfo}>
            <View style={styles.sectionHeading}>
              <MaterialCommunityIcons
                name="book-open-page-variant-outline"
                size={20}
                color="#6554D9"
              />

              <Text style={styles.sessionInfoTitle}>
                Selected Session
              </Text>
            </View>

            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>
                {session.category}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="account-outline"
                size={18}
                color="#77739A"
              />

              <Text style={styles.infoText}>
                {session.tutor}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="calendar-clock-outline"
                size={18}
                color="#77739A"
              />

              <Text style={styles.infoText}>
                {session.day}, {session.start_time} - {session.end_time}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={18}
                color="#77739A"
              />

              <Text style={styles.infoText}>
                {session.room}
              </Text>
            </View>
          </View>

          {/* Schedule Conflict Feedback */}
          {bookingsLoading ? (
            <View style={styles.checkingContainer}>
              <ActivityIndicator
                size="small"
                color="#6554D9"
              />

              <Text style={styles.checkingText}>
                Checking your existing bookings...
              </Text>
            </View>
          ) : bookingsIsError ? (
            <View style={styles.conflictWarning}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={22}
                color="#B45353"
              />

              <View style={styles.noticeContent}>
                <Text style={styles.warningTitle}>
                  Unable to Check Schedule
                </Text>

                <Text style={styles.warningText}>
                  {bookingsError ??
                    'Your existing bookings could not be loaded. Please try again.'}
                </Text>
              </View>
            </View>
          ) : scheduleConflict ? (
            <View style={styles.conflictWarning}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={22}
                color="#B45353"
              />

              <View style={styles.noticeContent}>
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
            </View>
          ) : (
            <View style={styles.availableNotice}>
              <MaterialCommunityIcons
                name="check-circle-outline"
                size={20}
                color="#24734D"
              />

              <Text style={styles.availableText}>
                No schedule conflict detected.
              </Text>
            </View>
          )}

          {/* Booking Form */}
          <View style={styles.form}>
            <View style={styles.sectionHeading}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={21}
                color="#6554D9"
              />

              <Text style={styles.formTitle}>
                Booking Details
              </Text>
            </View>

            <Text style={styles.formSubtitle}>
              Enter your student information.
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
                <>
                  <MaterialCommunityIcons
                    name="calendar-check-outline"
                    size={20}
                    color="#FFFFFF"
                  />

                  <Text style={styles.submitButtonText}>
                    {scheduleConflict
                      ? 'Book Anyway'
                      : 'Book Session'}
                  </Text>
                </>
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
    backgroundColor: '#F8F8FF',
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 35,
  },

  intro: {
    alignItems: 'center',
    marginBottom: 23,
  },

  introIcon: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: '#EFEDFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  introTitle: {
    color: '#29216F',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  introSubtitle: {
    color: '#8985A5',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 7,
    paddingHorizontal: 12,
  },

  sessionInfo: {
    backgroundColor: '#FFFFFF',
    borderColor: '#EAE7F5',
    borderWidth: 1,
    borderRadius: 17,
    padding: 16,
    marginBottom: 16,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 14,
  },

  sessionInfoTitle: {
    color: '#29216F',
    fontSize: 15,
    fontWeight: '800',
  },

  subject: {
    color: '#29216F',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 8,
  },

  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFEDFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 13,
  },

  categoryText: {
    color: '#6554D9',
    fontSize: 11,
    fontWeight: '700',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 9,
  },

  infoText: {
    color: '#5F5B7D',
    fontSize: 12,
    flex: 1,
  },

  checkingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFEDFF',
    borderRadius: 13,
    padding: 13,
    marginBottom: 16,
    gap: 9,
  },

  checkingText: {
    color: '#5143B6',
    fontSize: 12,
  },

  conflictWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFF0F0',
    borderColor: '#F4CCCC',
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    marginBottom: 16,
  },

  noticeContent: {
    flex: 1,
  },

  warningTitle: {
    color: '#A33E3E',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },

  warningText: {
    color: '#A33E3E',
    fontSize: 12,
    lineHeight: 18,
  },

  warningHint: {
    color: '#A33E3E',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },

  availableNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#E8F5ED',
    borderColor: '#CBE8D5',
    borderWidth: 1,
    borderRadius: 13,
    padding: 13,
    marginBottom: 16,
  },

  availableText: {
    color: '#24734D',
    fontSize: 12,
    fontWeight: '700',
  },

  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 17,
    borderWidth: 1,
    borderColor: '#EAE7F5',
  },

  formTitle: {
    color: '#29216F',
    fontSize: 17,
    fontWeight: '800',
  },

  formSubtitle: {
    color: '#8985A5',
    fontSize: 12,
    marginTop: -5,
    marginBottom: 19,
  },

  submitButton: {
    flexDirection: 'row',
    gap: 9,
    backgroundColor: '#30268D',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    minHeight: 52,
  },

  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  note: {
    color: '#A09DB9',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 17,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  title: {
    color: '#29216F',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 13,
  },

  description: {
    color: '#8985A5',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },

  backButton: {
    backgroundColor: '#30268D',
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 20,
  },

  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

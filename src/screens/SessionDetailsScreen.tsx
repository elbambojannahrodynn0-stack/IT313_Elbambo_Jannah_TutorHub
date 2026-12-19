
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';

import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';

import { distanceM } from '@/utils/distance';

import {
  scheduleSessionReminder,
  cancelSessionReminder,
} from '@/services/notifications';

import type {
  RootStackParamList,
} from '@/navigation/types';

const CHECK_IN_RADIUS_METERS = 200;

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;
  const { user } = useAuth();

  const {
    sessions,
    loading,
    error,
    refetch,
  } = useSessions();

  const {
    bookings,
    checkIn,
    isCheckingIn,
  } = useBookings();

  const [checkingLocation, setCheckingLocation] = useState(false);
  const [settingReminder, setSettingReminder] = useState(false);
  const [reminderId, setReminderId] = useState<string | null>(null);

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const booking = bookings.find(
    (item) =>
      item.session_id === sessionId &&
      item.user_id === user?.id,
  );

  const alreadyCheckedIn = booking?.checked_in === true;

  useEffect(() => {
    if (session) {
      navigation.setOptions({
        title: session.subject,
      });
    }
  }, [navigation, session]);

  // Verify the student's location and record attendance.
  async function handleCheckIn() {
    if (!session || !booking) {
      Alert.alert(
        'Booking Required',
        'You must book this tutoring session before checking in.',
      );
      return;
    }

    if (booking.checked_in) {
      Alert.alert(
        'Already Checked In',
        'You have already checked in for this session.',
      );
      return;
    }

    try {
      setCheckingLocation(true);

      const servicesEnabled =
        await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable your device location services and try again.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                void Linking.openSettings();
              },
            },
          ],
        );
        return;
      }

      let permission =
        await Location.getForegroundPermissionsAsync();

      if (!permission.granted) {
        permission =
          await Location.requestForegroundPermissionsAsync();
      }

      if (!permission.granted) {
        if (!permission.canAskAgain) {
          Alert.alert(
            'Location Permission Blocked',
            'Location access is blocked. Open your device settings to allow location permission.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => {
                  void Linking.openSettings();
                },
              },
            ],
          );
        } else {
          Alert.alert(
            'Location Permission Required',
            'TutorHub needs your location to verify that you are near the tutoring room.',
          );
        }

        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const studentLocation = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };

      const roomLocation = {
        latitude: session.lat,
        longitude: session.lng,
      };

      const distance = distanceM(
        studentLocation,
        roomLocation,
      );

      console.log('STUDENT GPS LOCATION:', studentLocation);
      console.log('TUTORING ROOM LOCATION:', roomLocation);
      console.log('CALCULATED DISTANCE:', distance, 'meters');

      if (distance > CHECK_IN_RADIUS_METERS) {
        Alert.alert(
          'Too Far Away',
          `You are approximately ${Math.round(distance)} meters from the tutoring room. You must be within ${CHECK_IN_RADIUS_METERS} meters to check in.`,
        );
        return;
      }

      await checkIn(booking.id);

      Alert.alert(
        'Check-in Successful',
        `You are approximately ${Math.round(distance)} meters from the tutoring room. Your attendance has been recorded.`,
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to verify your location. Please try again.';

      console.error('Check-in error:', error);
      Alert.alert('Check-in Failed', message);
    } finally {
      setCheckingLocation(false);
    }
  }

  // Schedule a notification 15 minutes before the session.
  async function handleRemindMe() {
    if (!session || !booking) {
      Alert.alert(
        'Booking Required',
        'Please book this tutoring session before setting a reminder.',
      );
      return;
    }

    if (reminderId) {
      Alert.alert(
        'Reminder Already Set',
        'A reminder has already been scheduled for this session.',
      );
      return;
    }

    try {
      setSettingReminder(true);

      const scheduledId =
        await scheduleSessionReminder(session);

      setReminderId(scheduledId);

      Alert.alert(
        'Reminder Set',
        `TutorHub will remind you 15 minutes before your ${session.subject} session.`,
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to schedule your reminder. Please try again.';

      console.error('Reminder error:', error);
      Alert.alert('Reminder Failed', message);
    } finally {
      setSettingReminder(false);
    }
  }

  // Cancel the scheduled reminder.
  async function handleCancelReminder() {
    if (!reminderId) {
      return;
    }

    try {
      await cancelSessionReminder(reminderId);

      setReminderId(null);

      Alert.alert(
        'Reminder Cancelled',
        'Your tutoring session reminder has been cancelled.',
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to cancel the reminder. Please try again.';

      Alert.alert('Cancellation Failed', message);
    }
  }

  if (loading && !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#191653" />
          <Text style={styles.description}>
            Loading session details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            Unable to Load Session
          </Text>

          <Text style={styles.description}>
            {error}
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => {
              void refetch();
            }}
          >
            <Text style={styles.buttonText}>Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            Session Not Found
          </Text>

          <Text style={styles.description}>
            The selected tutoring session could not be found.
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const busy = checkingLocation || isCheckingIn;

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
          <Text style={styles.value}>{session.tutor}</Text>

          <Text style={styles.label}>Schedule</Text>
          <Text style={styles.value}>
            {session.day}, {session.start_time} – {session.end_time}
          </Text>

          <Text style={styles.label}>Room</Text>
          <Text style={styles.value}>{session.room}</Text>

          <Text style={styles.label}>Available Seats</Text>
          <Text style={styles.value}>{session.seats}</Text>

          <Text style={styles.label}>Description</Text>
          <Text style={styles.value}>
            {session.description}
          </Text>
        </View>

        {booking && (
          <View style={styles.bookingStatus}>
            <Text style={styles.bookingStatusText}>
              {alreadyCheckedIn
                ? 'You have already booked and checked in.'
                : 'You have booked this session.'}
            </Text>
          </View>
        )}

        {booking && !alreadyCheckedIn && (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.reminderButton,
                pressed && styles.buttonPressed,
                settingReminder && styles.disabledButton,
              ]}
              onPress={() => {
                void handleRemindMe();
              }}
              disabled={settingReminder || !!reminderId}
              accessibilityRole="button"
            >
              {settingReminder ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {reminderId ? 'Reminder Set' : 'Remind Me'}
                </Text>
              )}
            </Pressable>

            {reminderId && (
              <Pressable
                style={({ pressed }) => [
                  styles.cancelReminderButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() => {
                  void handleCancelReminder();
                }}
                accessibilityRole="button"
              >
                <Text style={styles.cancelReminderText}>
                  Cancel Reminder
                </Text>
              </Pressable>
            )}
          </>
        )}

        {booking && (
          <Pressable
            style={({ pressed }) => [
              styles.checkInButton,
              alreadyCheckedIn && styles.checkedInButton,
              pressed && styles.buttonPressed,
              busy && styles.disabledButton,
            ]}
            onPress={() => {
              void handleCheckIn();
            }}
            disabled={alreadyCheckedIn || busy}
            accessibilityRole="button"
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {alreadyCheckedIn ? 'Checked In' : 'Check In'}
              </Text>
            )}
          </Pressable>
        )}

        {!booking && (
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
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              Book Session
            </Text>
          </Pressable>
        )}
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

  bookingStatus: {
    backgroundColor: '#E0E7FF',
    padding: 12,
    borderRadius: 10,
    marginTop: 18,
  },

  bookingStatusText: {
    color: '#191653',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  reminderButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },

  cancelReminderButton: {
    backgroundColor: '#FEE2E2',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  cancelReminderText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: 'bold',
  },

  checkInButton: {
    backgroundColor: '#16A34A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },

  checkedInButton: {
    backgroundColor: '#64748B',
  },

  bookButton: {
    backgroundColor: '#191653',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  buttonPressed: {
    opacity: 0.75,
  },

  disabledButton: {
    opacity: 0.6,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  emptyTitle: {
    color: '#191653',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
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
});

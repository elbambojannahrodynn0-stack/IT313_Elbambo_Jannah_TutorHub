
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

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

  // Schedule a local notification for testing.
  async function handleRemindMe() {
    if (!session || !booking) {
      Alert.alert(
        'Booking Required',
        'Please book this tutoring session before setting a reminder.',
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
        `TutorHub will notify you in 5 seconds about your ${session.subject} session.`,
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

  // Cancel the scheduled reminder when the button is tapped again.
  async function handleCancelReminder() {
    if (!reminderId) {
      return;
    }

    try {
      setSettingReminder(true);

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
    } finally {
      setSettingReminder(false);
    }
  }

  // Handle both scheduling and cancellation with the same button.
  async function handleReminderButton() {
    if (reminderId) {
      await handleCancelReminder();
    } else {
      await handleRemindMe();
    }
  }

  if (loading && !session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#7867E8" />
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
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={50}
            color="#7867E8"
          />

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
          <MaterialCommunityIcons
            name="book-search-outline"
            size={50}
            color="#7867E8"
          />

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
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Subject Header */}
        <View style={styles.heroSection}>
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

          <View style={styles.categoryBadge}>
            <Text style={styles.category}>
              {session.category}
            </Text>
          </View>
        </View>

        {/* Session Information */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>
            Session Information
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <MaterialCommunityIcons
                name="account-outline"
                size={21}
                color="#6554D9"
              />
            </View>

            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Tutor</Text>
              <Text style={styles.value}>
                {session.tutor}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <MaterialCommunityIcons
                name="calendar-clock-outline"
                size={21}
                color="#6554D9"
              />
            </View>

            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Schedule</Text>
              <Text style={styles.value}>
                {session.day}, {session.start_time} – {session.end_time}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={21}
                color="#6554D9"
              />
            </View>

            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Room</Text>
              <Text style={styles.value}>
                {session.room}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <MaterialCommunityIcons
                name="seat-outline"
                size={21}
                color="#6554D9"
              />
            </View>

            <View style={styles.infoTextContainer}>
              <Text style={styles.label}>Available Seats</Text>
              <Text style={styles.value}>
                {session.seats}
              </Text>
            </View>
          </View>

          <View style={styles.descriptionSection}>
            <Text style={styles.label}>About This Session</Text>
            <Text style={styles.value}>
              {session.description}
            </Text>
          </View>
        </View>

        {/* Booking Status */}
        {booking && (
          <View style={styles.bookingStatus}>
            <MaterialCommunityIcons
              name="check-circle"
              size={20}
              color="#24734D"
            />

            <Text style={styles.bookingStatusText}>
              {alreadyCheckedIn
                ? 'You have already booked and checked in.'
                : 'You have booked this session.'}
            </Text>
          </View>
        )}

        {/* Reminder Button */}
        {booking && !alreadyCheckedIn && (
          <Pressable
            style={({ pressed }) => [
              styles.reminderButton,
              reminderId && styles.cancelReminderButton,
              pressed && styles.buttonPressed,
              settingReminder && styles.disabledButton,
            ]}
            onPress={() => {
              void handleReminderButton();
            }}
            disabled={settingReminder}
            accessibilityRole="button"
          >
            {settingReminder ? (
              <ActivityIndicator
                color={reminderId ? '#B91C1C' : '#FFFFFF'}
              />
            ) : (
              <>
                <MaterialCommunityIcons
                  name={reminderId ? 'bell-off-outline' : 'bell-outline'}
                  size={19}
                  color={reminderId ? '#B91C1C' : '#FFFFFF'}
                />

                <Text
                  style={[
                    styles.buttonText,
                    reminderId && styles.cancelReminderText,
                  ]}
                >
                  {reminderId ? 'Cancel Reminder' : 'Remind Me'}
                </Text>
              </>
            )}
          </Pressable>
        )}

        {/* Check-in Button */}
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
              <>
                <MaterialCommunityIcons
                  name={alreadyCheckedIn ? 'check-circle' : 'map-marker-check-outline'}
                  size={19}
                  color="#FFFFFF"
                />

                <Text style={styles.buttonText}>
                  {alreadyCheckedIn ? 'Checked In' : 'Check In'}
                </Text>
              </>
            )}
          </Pressable>
        )}

        {/* Book Session Button */}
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
            <MaterialCommunityIcons
              name="calendar-check-outline"
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              Book Session
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FF',
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 35,
  },

  heroSection: {
    alignItems: 'center',
    marginBottom: 25,
  },

  subjectIcon: {
    width: 78,
    height: 78,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  subjectInitial: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
  },

  subject: {
    color: '#29216F',
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },

  categoryBadge: {
    backgroundColor: '#EAE7FF',
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 10,
  },

  category: {
    color: '#6554D9',
    fontSize: 12,
    fontWeight: '700',
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EAE7F5',
    marginBottom: 18,
  },

  cardTitle: {
    color: '#29216F',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 18,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
    gap: 12,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F0EDFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoTextContainer: {
    flex: 1,
  },

  label: {
    color: '#8985A5',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },

  value: {
    color: '#29216F',
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },

  descriptionSection: {
    borderTopWidth: 1,
    borderTopColor: '#F0EEF7',
    paddingTop: 15,
    marginTop: 2,
  },

  bookingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E8F5ED',
    padding: 14,
    borderRadius: 14,
    marginBottom: 5,
  },

  bookingStatusText: {
    color: '#24734D',
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'center',
  },

  reminderButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#6554D9',
    padding: 15,
    borderRadius: 14,
    marginTop: 13,
  },

  cancelReminderButton: {
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#F4CCCC',
  },

  cancelReminderText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '700',
  },

  checkInButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#24734D',
    padding: 16,
    borderRadius: 14,
    marginTop: 13,
  },

  checkedInButton: {
    backgroundColor: '#8985A5',
  },

  bookButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#30268D',
    padding: 17,
    borderRadius: 15,
    marginTop: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  disabledButton: {
    opacity: 0.6,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  emptyTitle: {
    color: '#29216F',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 15,
    marginBottom: 8,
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
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 20,
  },
});

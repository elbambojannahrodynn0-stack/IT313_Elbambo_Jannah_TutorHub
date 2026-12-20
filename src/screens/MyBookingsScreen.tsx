
import React, {
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  SectionList,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Alert,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useBookings } from '@/hooks/useBookings';

import type {
  Booking,
  Day,
} from '@/types/tutoring';

type BookingSection = {
  title: string;
  data: Booking[];
};

const DAY_ORDER: Day[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

const DAY_LABELS: Record<Day, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

export default function MyBookingsScreen() {
  const {
    bookings,
    loading,
    error,
    isError,
    refetch,
    cancelBooking,
    isCancelling,
  } = useBookings();

  const [refreshing, setRefreshing] = useState(false);

  // Group bookings by weekday and arrange them in weekday order.
  const sections = useMemo<BookingSection[]>(() => {
    const groupedBookings = new Map<string, Booking[]>();

    bookings.forEach((booking) => {
      const day = booking.session?.day ?? 'Unavailable';

      const existingBookings = groupedBookings.get(day) ?? [];

      groupedBookings.set(day, [
        ...existingBookings,
        booking,
      ]);
    });

    const orderedSections: BookingSection[] = DAY_ORDER
      .filter((day) => groupedBookings.has(day))
      .map((day) => ({
        title: DAY_LABELS[day],
        data: groupedBookings.get(day) ?? [],
      }));

    if (groupedBookings.has('Unavailable')) {
      orderedSections.push({
        title: 'Day Unavailable',
        data: groupedBookings.get('Unavailable') ?? [],
      });
    }

    return orderedSections;
  }, [bookings]);

  // Refresh bookings from Supabase.
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  // Ask for confirmation before cancelling a booking.
  const handleCancel = useCallback(
    (booking: Booking) => {
      Alert.alert(
        'Cancel Booking',
        'Are you sure you want to cancel this tutoring session booking?',
        [
          {
            text: 'Keep Booking',
            style: 'cancel',
          },
          {
            text: 'Cancel Booking',
            style: 'destructive',
            onPress: async () => {
              try {
                await cancelBooking(booking.id);

                Alert.alert(
                  'Booking Cancelled',
                  'Your tutoring session booking has been cancelled.',
                );
              } catch {
                Alert.alert(
                  'Cancellation Failed',
                  'Unable to cancel your booking. Please try again.',
                );
              }
            },
          },
        ],
      );
    },
    [cancelBooking],
  );

  // Display a loading indicator while bookings are retrieved.
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color="#6554D9"
          />

          <Text style={styles.loadingText}>
            Loading your bookings...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Display an error message and Retry button if loading fails.
  if (isError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <View style={styles.emptyIcon}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={35}
              color="#B45353"
            />
          </View>

          <Text style={styles.errorTitle}>
            Unable to Load Bookings
          </Text>

          <Text style={styles.errorMessage}>
            {error ?? 'Something went wrong. Please try again.'}
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => {
              void refetch();
            }}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="refresh"
              size={18}
              color="#FFFFFF"
            />

            <Text style={styles.retryButtonText}>
              Retry
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Display one booking card.
  const renderBooking = ({
    item,
  }: {
    item: Booking;
  }) => {
    const session = item.session;

    return (
      <View style={styles.bookingCard}>
        <View style={styles.cardHeader}>
          <View style={styles.subjectIcon}>
            <MaterialCommunityIcons
              name="book-open-page-variant-outline"
              size={23}
              color="#6554D9"
            />
          </View>

          <View style={styles.subjectContainer}>
            <Text style={styles.subject}>
              {session?.subject ?? 'Tutoring Session'}
            </Text>

            <Text style={styles.category}>
              {session?.category ?? 'Category unavailable'}
            </Text>
          </View>

          <View style={styles.bookedBadge}>
            <MaterialCommunityIcons
              name="check-circle"
              size={13}
              color="#24734D"
            />

            <Text style={styles.bookedBadgeText}>
              Booked
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="account-outline"
              size={17}
              color="#8982C1"
            />

            <Text style={styles.detail}>
              {session?.tutor ?? 'Unavailable'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="calendar-outline"
              size={17}
              color="#8982C1"
            />

            <Text style={styles.detail}>
              {session?.day ?? 'Unavailable'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={17}
              color="#8982C1"
            />

            <Text style={styles.detail}>
              {session
                ? `${session.start_time} - ${session.end_time}`
                : 'Unavailable'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="map-marker-outline"
              size={17}
              color="#8982C1"
            />

            <Text style={styles.detail}>
              {session?.room ?? 'Unavailable'}
            </Text>
          </View>
        </View>

        <View style={styles.topicContainer}>
          <Text style={styles.topicLabel}>
            YOUR TUTORING TOPIC
          </Text>

          <Text style={styles.topic}>
            {item.topic}
          </Text>
        </View>

        {item.checked_in && (
          <View style={styles.checkedInBadge}>
            <MaterialCommunityIcons
              name="check-decagram"
              size={15}
              color="#24734D"
            />

            <Text style={styles.checkedInText}>
              Checked In
            </Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.buttonPressed,
            isCancelling && styles.disabledButton,
          ]}
          onPress={() => handleCancel(item)}
          disabled={isCancelling}
          accessibilityRole="button"
        >
          {isCancelling ? (
            <ActivityIndicator color="#B45353" size="small" />
          ) : (
            <>
              <MaterialCommunityIcons
                name="close-circle-outline"
                size={18}
                color="#B45353"
              />

              <Text style={styles.cancelButtonText}>
                Cancel Booking
              </Text>
            </>
          )}
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <SectionList<Booking>
        sections={sections}
        renderItem={renderBooking}
        keyExtractor={(item) => item.id.toString()}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={18}
                color="#6554D9"
              />

              <Text style={styles.sectionHeaderText}>
                {section.title}
              </Text>
            </View>

            <Text style={styles.sectionCount}>
              {section.data.length}{' '}
              {section.data.length === 1
                ? 'Booking'
                : 'Bookings'}
            </Text>
          </View>
        )}
        contentContainerStyle={[
          styles.listContent,
          bookings.length === 0 && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#6554D9']}
            tintColor="#6554D9"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <MaterialCommunityIcons
                name="calendar-check-outline"
                size={27}
                color="#6554D9"
              />
            </View>

            <Text style={styles.title}>
              My Bookings
            </Text>

            <Text style={styles.description}>
              View and manage your tutoring session bookings.
            </Text>

            <View style={styles.bookingCountContainer}>
              <MaterialCommunityIcons
                name="bookmark-check-outline"
                size={17}
                color="#6554D9"
              />

              <Text style={styles.bookingCount}>
                {bookings.length}{' '}
                {bookings.length === 1
                  ? 'Booking'
                  : 'Bookings'}
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={43}
                color="#A29BD9"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No Bookings Yet
            </Text>

            <Text style={styles.emptyMessage}>
              You have not booked any tutoring sessions yet.
              Browse the Sessions tab to find a tutor.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FF',
  },

  listContent: {
    paddingHorizontal: 17,
    paddingTop: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  loadingText: {
    color: '#8985A5',
    fontSize: 13,
    marginTop: 13,
  },

  header: {
    alignItems: 'center',
    marginBottom: 25,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#EFEDFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  title: {
    color: '#29216F',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  description: {
    color: '#8985A5',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 18,
  },

  bookingCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#EFEDFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 16,
  },

  bookingCount: {
    color: '#5143B6',
    fontSize: 12,
    fontWeight: '700',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFEDFF',
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 13,
    marginBottom: 12,
  },

  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  sectionHeaderText: {
    color: '#29216F',
    fontSize: 14,
    fontWeight: '800',
  },

  sectionCount: {
    color: '#77739A',
    fontSize: 11,
    fontWeight: '600',
  },

  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#EAE7F5',
    elevation: 2,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  subjectIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#EFEDFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  subjectContainer: {
    flex: 1,
  },

  subject: {
    color: '#29216F',
    fontSize: 15,
    fontWeight: '800',
  },

  category: {
    color: '#8985A5',
    fontSize: 11,
    marginTop: 5,
  },

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 15,
  },

  bookedBadgeText: {
    color: '#24734D',
    fontSize: 10,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: '#F0EEF7',
    marginVertical: 14,
  },

  detailsContainer: {
    gap: 11,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  detail: {
    color: '#5F5B7D',
    fontSize: 12,
    flex: 1,
  },

  topicContainer: {
    backgroundColor: '#F6F4FF',
    padding: 13,
    borderRadius: 12,
    marginTop: 15,
  },

  topicLabel: {
    color: '#8985A5',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 6,
  },

  topic: {
    color: '#29216F',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },

  checkedInBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
    marginTop: 13,
  },

  checkedInText: {
    color: '#24734D',
    fontSize: 11,
    fontWeight: '700',
  },

  cancelButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFF0F0',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 15,
  },

  cancelButtonText: {
    color: '#B45353',
    fontSize: 12,
    fontWeight: '700',
  },

  buttonPressed: {
    opacity: 0.7,
  },

  disabledButton: {
    opacity: 0.5,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 45,
  },

  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: '#EFEDFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  emptyTitle: {
    color: '#29216F',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 9,
  },

  emptyMessage: {
    color: '#8985A5',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  errorTitle: {
    color: '#A33E3E',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },

  errorMessage: {
    color: '#8985A5',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#30268D',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});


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

    // Keep bookings with unavailable session information visible.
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

  // Ask for confirmation before canceling a booking.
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
            color="#191653"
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
          <Text style={styles.errorTitle}>
            Unable to Load Bookings
          </Text>

          <Text style={styles.errorMessage}>
            {error ?? 'Something went wrong. Please try again.'}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => {
              void refetch();
            }}
          >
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
          <View style={styles.subjectContainer}>
            <Text style={styles.subject}>
              {session?.subject ?? 'Tutoring Session'}
            </Text>

            <Text style={styles.category}>
              {session?.category ?? 'Category unavailable'}
            </Text>
          </View>

          <View style={styles.bookedBadge}>
            <Text style={styles.bookedBadgeText}>
              Booked
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.detail}>
          Tutor: {session?.tutor ?? 'Unavailable'}
        </Text>

        <Text style={styles.detail}>
          Day: {session?.day ?? 'Unavailable'}
        </Text>

        <Text style={styles.detail}>
          Time:{' '}
          {session
            ? `${session.start_time} - ${session.end_time}`
            : 'Unavailable'}
        </Text>

        <Text style={styles.detail}>
          Room: {session?.room ?? 'Unavailable'}
        </Text>

        <View style={styles.topicContainer}>
          <Text style={styles.topicLabel}>
            Your tutoring topic
          </Text>

          <Text style={styles.topic}>
            {item.topic}
          </Text>
        </View>

        {item.checked_in && (
          <View style={styles.checkedInBadge}>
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
          <Text style={styles.cancelButtonText}>
            {isCancelling
              ? 'Cancelling...'
              : 'Cancel Booking'}
          </Text>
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
            <Text style={styles.sectionHeaderText}>
              {section.title}
            </Text>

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
            colors={['#191653']}
            tintColor="#191653"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>
              My Bookings
            </Text>

            <Text style={styles.description}>
              View and manage your tutoring session bookings.
            </Text>

            <Text style={styles.bookingCount}>
              {bookings.length}{' '}
              {bookings.length === 1
                ? 'Booking'
                : 'Bookings'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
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
    backgroundColor: '#F4F5FA',
  },

  listContent: {
    padding: 16,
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
    color: '#64748B',
    fontSize: 14,
    marginTop: 12,
  },

  header: {
    marginBottom: 20,
  },

  title: {
    color: '#191653',
    fontSize: 24,
    fontWeight: 'bold',
  },

  description: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 6,
  },

  bookingCount: {
    color: '#191653',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 18,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E8EAF5',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
    marginBottom: 12,
  },

  sectionHeaderText: {
    color: '#191653',
    fontSize: 14,
    fontWeight: 'bold',
  },

  sectionCount: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },

  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  subjectContainer: {
    flex: 1,
    marginRight: 10,
  },

  subject: {
    color: '#191653',
    fontSize: 17,
    fontWeight: 'bold',
  },

  category: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
  },

  bookedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  bookedBadgeText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: 'bold',
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 13,
  },

  detail: {
    color: '#475569',
    fontSize: 13,
    marginBottom: 8,
  },

  topicContainer: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 9,
    marginTop: 8,
  },

  topicLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 5,
  },

  topic: {
    color: '#191653',
    fontSize: 13,
    fontWeight: '600',
  },

  checkedInBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },

  checkedInText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: 'bold',
  },

  cancelButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 15,
  },

  cancelButtonText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: 'bold',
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
    paddingVertical: 50,
  },

  emptyTitle: {
    color: '#191653',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  emptyMessage: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  errorTitle: {
    color: '#B91C1C',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  errorMessage: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },

  retryButton: {
    backgroundColor: '#191653',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 9,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

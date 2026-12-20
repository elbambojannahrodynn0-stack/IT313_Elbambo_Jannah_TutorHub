
import React, {
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  StatusBar,
  TextInput,
  Pressable,
  ScrollView,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';

import type { CompositeNavigationProp } from '@react-navigation/native';

import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import SessionCard from '@/components/SessionCard';
import StatusView from '@/components/StatusView';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

import { useFilterStore } from '@/store/useFilterStore';

import type {
  TutorSession,
  Category,
} from '@/types/tutoring';

import type {
  AppTabParamList,
  RootStackParamList,
} from '@/navigation/types';

import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type SessionsNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabParamList, 'Sessions'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const categories: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen() {
  const navigation = useNavigation<SessionsNavigationProp>();

  const {
    sessions,
    loading,
    error,
    refetch,
  } = useSessions();

  const { bookings } = useBookings();

  const bookedSessionIds = useMemo(
    () => new Set(bookings.map((booking) => booking.session_id)),
    [bookings],
  );

  const conflictingSessionIds = useMemo(
    () =>
      new Set(
        sessions
          .filter(
            (session) => hasConflict(session, bookings) !== null,
          )
          .map((session) => session.id),
      ),
    [sessions, bookings],
  );

  const searchQuery = useFilterStore(
    (state) => state.searchText,
  );

  const selectedCategory = useFilterStore(
    (state) => state.category,
  );

  const setSearchQuery = useFilterStore(
    (state) => state.setSearchText,
  );

  const setSelectedCategory = useFilterStore(
    (state) => state.setCategory,
  );

  const clearFilters = useFilterStore(
    (state) => state.clearFilters,
  );

  const [refreshing, setRefreshing] = useState(false);

  const filteredSessions = useMemo(
    () =>
      filterSessions(
        sessions,
        searchQuery,
        selectedCategory,
      ),
    [sessions, searchQuery, selectedCategory],
  );

  const handleClear = useCallback(() => {
    clearFilters();
  }, [clearFilters]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await Promise.all([refetch()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const renderSession = useCallback(
    ({ item }: { item: TutorSession }) => (
      <SessionCard
        session={item}
        booked={bookedSessionIds.has(item.id)}
        conflict={conflictingSessionIds.has(item.id)}
        onPress={() =>
          navigation.navigate('SessionDetails', {
            sessionId: item.id,
          })
        }
      />
    ),
    [
      navigation,
      bookedSessionIds,
      conflictingSessionIds,
    ],
  );

  const renderHeader = () => (
    <View style={styles.listHeader}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.sectionTitle}>
            Available Sessions
          </Text>

          <Text style={styles.sessionCount}>
            {filteredSessions.length}{' '}
            {filteredSessions.length === 1
              ? 'session'
              : 'sessions'}{' '}
            found
          </Text>
        </View>

        {(searchQuery.trim() !== '' ||
          selectedCategory !== 'All') && (
          <Pressable
            onPress={handleClear}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel="Clear search and filters"
          >
            <Text style={styles.clearButtonText}>
              Clear
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.searchContainer}>
        <MaterialCommunityIcons
          name="magnify"
          size={22}
          color="#77739A"
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search subject or tutor..."
          placeholderTextColor="#A5A2BC"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search sessions by subject or tutor"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryContainer}
        keyboardShouldPersistTaps="handled"
      >
        {categories.map((category) => {
          const isSelected =
            selectedCategory === category;

          return (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              accessibilityRole="button"
              accessibilityState={{
                selected: isSelected,
              }}
              style={({ pressed }) => [
                styles.categoryChip,
                isSelected && styles.selectedChip,
                pressed && styles.chipPressed,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  isSelected && styles.selectedChipText,
                ]}
                numberOfLines={1}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderBrandHeader = () => (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <MaterialCommunityIcons
            name="school-outline"
            size={30}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.title}>
          Tutor<Text style={styles.titleAccent}>Hub</Text>
        </Text>
      </View>

      <Text style={styles.welcomeText}>
        Hello, Student!
      </Text>

      <Text style={styles.subtitle}>
        Find and book a peer tutor on campus.
      </Text>
    </View>
  );

  if (loading && sessions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {renderBrandHeader()}

        <StatusView
          type="loading"
          message="Loading tutoring sessions..."
        />
      </SafeAreaView>
    );
  }

  if (error && sessions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {renderBrandHeader()}

        <StatusView
          type="error"
          message={error}
          onRetry={() => {
            void handleRefresh();
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >
      <StatusBar barStyle="light-content" />

      {renderBrandHeader()}

      <FlatList<TutorSession>
        data={filteredSessions}
        renderItem={renderSession}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="book-search-outline"
              size={48}
              color="#A29BD9"
            />

            <Text style={styles.emptyTitle}>
              No Sessions Available
            </Text>

            <Text style={styles.emptyMessage}>
              No sessions match your search.
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        keyboardShouldPersistTaps="handled"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FF',
  },

  header: {
    backgroundColor: '#29216F',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 27,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 23,
  },

  brandIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#4A4094',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.6,
  },

  titleAccent: {
    color: '#BDB3FF',
  },

  welcomeText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  subtitle: {
    color: '#DCD8FF',
    fontSize: 13,
    marginTop: 6,
  },

  listContent: {
    paddingHorizontal: 17,
    paddingTop: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },

  listHeader: {
    marginBottom: 17,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  sectionTitle: {
    color: '#29216F',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  sessionCount: {
    color: '#8985A5',
    fontSize: 12,
    marginTop: 5,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E4F3',
    borderRadius: 15,
    paddingHorizontal: 14,
    minHeight: 53,
    marginBottom: 16,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 10,
    fontSize: 14,
    color: '#29216F',
  },

  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingBottom: 5,
  },

  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 58,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E7E4F3',
  },

  selectedChip: {
    backgroundColor: '#30268D',
    borderColor: '#30268D',
  },

  categoryText: {
    color: '#5F5B7D',
    fontSize: 12,
    fontWeight: '600',
    flexShrink: 0,
    includeFontPadding: false,
  },

  selectedChipText: {
    color: '#FFFFFF',
  },

  chipPressed: {
    opacity: 0.7,
  },

  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#EAE7FF',
    borderRadius: 12,
  },

  clearButtonText: {
    color: '#5143B6',
    fontSize: 12,
    fontWeight: '700',
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 65,
  },

  emptyTitle: {
    color: '#29216F',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 14,
    marginBottom: 8,
  },

  emptyMessage: {
    color: '#8985A5',
    fontSize: 13,
    textAlign: 'center',
  },
});

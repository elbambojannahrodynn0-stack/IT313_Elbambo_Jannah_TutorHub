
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
  Alert,
  StatusBar,
  TextInput,
  Pressable,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import SessionCard from '../components/SessionCard';
import { sessions } from '../data/sessions';

import type {
  TutorSession,
  Category,
} from '../types/tutoring';

import type { RootStackParamList } from '../navigation/types';

import { filterSessions } from '../utils/filterSessions';

const categories: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen() {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList>
    >();

  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] =
    useState<Category | 'All'>('All');

  const filteredSessions = useMemo(
    () =>
      filterSessions(
        sessions,
        searchQuery,
        selectedCategory,
      ),
    [searchQuery, selectedCategory],
  );

  const handleClear = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const handleRefresh = useCallback(() => {
    setRefreshing(true);

    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderSession = useCallback(
    ({ item }: { item: TutorSession }) => (
      <SessionCard
        session={item}
        booked={false}
        onPress={() =>
          navigation.navigate('SessionDetails', {
            sessionId: item.id,
          })
        }
      />
    ),
    [navigation],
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

        {(searchQuery !== '' ||
          selectedCategory !== 'All') && (
          <Pressable
            onPress={handleClear}
            style={styles.clearButton}
          >
            <Text style={styles.clearButtonText}>
              Clear
            </Text>
          </Pressable>
        )}
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search subject or tutor..."
        placeholderTextColor="#94A3B8"
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search sessions by subject or tutor"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryContainer}
      >
        {categories.map((category) => {
          const isSelected =
            selectedCategory === category;

          return (
            <Pressable
              key={category}
              onPress={() =>
                setSelectedCategory(category)
              }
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
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>
        No Sessions Available
      </Text>

      <Text style={styles.emptyMessage}>
        No sessions match your search.
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.title}>
          TutorHub
        </Text>

        <Text style={styles.subtitle}>
          Find a peer tutor on campus.
        </Text>
      </View>

      <FlatList<TutorSession>
        data={filteredSessions}
        renderItem={renderSession}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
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
    backgroundColor: '#F4F5FA',
  },

  header: {
    backgroundColor: '#191653',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#D1D5DB',
    fontSize: 13,
    marginTop: 5,
  },

  listContent: {
    padding: 16,
    paddingBottom: 30,
    flexGrow: 1,
  },

  listHeader: {
    marginBottom: 16,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  sectionTitle: {
    color: '#172554',
    fontSize: 20,
    fontWeight: 'bold',
  },

  sessionCount: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },

  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    color: '#172554',
    marginBottom: 14,
  },

  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 5,
  },

  categoryChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  selectedChip: {
    backgroundColor: '#191653',
    borderColor: '#191653',
  },

  categoryText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedChipText: {
    color: '#FFFFFF',
  },

  chipPressed: {
    opacity: 0.7,
  },

  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#E0E7FF',
    borderRadius: 8,
  },

  clearButtonText: {
    color: '#191653',
    fontSize: 12,
    fontWeight: 'bold',
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },

  emptyTitle: {
    color: '#172554',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  emptyMessage: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
  },
});

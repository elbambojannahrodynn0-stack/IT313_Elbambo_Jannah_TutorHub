
import React, { useCallback, useState } from 'react';

import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  StatusBar,
} from 'react-native';

import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';
import type { TutorSession } from './src/types/tutoring';

export default function App() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);

    // Temporary refresh simulation.
    // Real server refetching will be implemented in Stage 3.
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
          Alert.alert(
            'Session Selected',
            `${item.subject}\n\nTutor: ${item.tutor}`,
          )
        }
      />
    ),
    [],
  );

  const renderHeader = () => (
    <View style={styles.listHeader}>
      <Text style={styles.sectionTitle}>
        Available Sessions
      </Text>

      <Text style={styles.sessionCount}>
        {sessions.length}{' '}
        {sessions.length === 1 ? 'session' : 'sessions'} available
      </Text>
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
    <SafeAreaView style={styles.container}>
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
        data={sessions}
        renderItem={renderSession}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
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

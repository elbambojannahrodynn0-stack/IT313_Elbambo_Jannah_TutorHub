
import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';

import SessionsScreen from '../SessionsScreen';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useFilterStore } from '@/store/useFilterStore';

import type { TutorSession } from '@/types/tutoring';

// Mock navigation.
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

// Mock sessions hook.
jest.mock('@/hooks/useSessions', () => ({
  useSessions: jest.fn(),
}));

// Mock bookings hook.
jest.mock('@/hooks/useBookings', () => ({
  useBookings: jest.fn(),
}));

// Mock Zustand filter store.
jest.mock('@/store/useFilterStore', () => ({
  useFilterStore: jest.fn(),
}));

// Mock SessionCard.
jest.mock('@/components/SessionCard', () => {
  const React = require('react');
  const { View, Text, Pressable } = require('react-native');

  return function MockSessionCard({
    session,
    booked,
    onPress,
  }: {
    session: TutorSession;
    booked: boolean;
    onPress: () => void;
  }) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
      >
        <View>
          <Text>{session.subject}</Text>
          <Text>{session.tutor}</Text>
          {booked && <Text>Booked</Text>}
        </View>
      </Pressable>
    );
  };
});

// Mock StatusView.
jest.mock('@/components/StatusView', () => {
  const React = require('react');
  const { View, Text, Pressable } = require('react-native');

  return function MockStatusView({
    type,
    message,
    onRetry,
  }: {
    type: 'loading' | 'error';
    message?: string;
    onRetry?: () => void;
  }) {
    return (
      <View>
        <Text>
          {type === 'loading' ? 'Loading' : 'Error'}
        </Text>

        {message && <Text>{message}</Text>}

        {onRetry && (
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
          >
            <Text>Retry</Text>
          </Pressable>
        )}
      </View>
    );
  };
});

// Sample tutoring session.
const mockSession: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  description: 'Learn linked lists, stacks, queues, and trees.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

const mockSessions: TutorSession[] = [mockSession];

// Mock functions.
const mockRefetch = jest.fn().mockResolvedValue({
  data: mockSessions,
  error: null,
});

const mockSetSearchText = jest.fn();
const mockSetCategory = jest.fn();
const mockClearFilters = jest.fn();

// Mock filter store state.
const mockFilterState = {
  searchText: '',
  category: 'All' as const,
  setSearchText: mockSetSearchText,
  setCategory: mockSetCategory,
  clearFilters: mockClearFilters,
};

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    jest.mocked(useSessions).mockReturnValue({
      sessions: mockSessions,
      loading: false,
      error: null,
      refetch: mockRefetch,
      isError: false,
    });

    jest.mocked(useBookings).mockReturnValue({
      bookings: [],
      loading: false,
      error: null,
      isError: false,
      refetch: jest.fn(),
      createBooking: jest.fn(),
      isCreating: false,
      cancelBooking: jest.fn(),
      isCancelling: false,
      checkIn: jest.fn(),
      isCheckingIn: false,
    });

    jest.mocked(useFilterStore).mockImplementation(
      (selector) => selector(mockFilterState),
    );
  });

  test('displays tutoring sessions returned by the hook', () => {
    const { getByText } = render(
      <SessionsScreen />,
    );

    expect(getByText('TutorHub')).toBeTruthy();
    expect(getByText('Available Sessions')).toBeTruthy();
    expect(getByText('Data Structures')).toBeTruthy();
    expect(getByText('Ana Cruz')).toBeTruthy();

    // Match the complete session count text.
    expect(
      getByText(/1\s+session\s+found/),
    ).toBeTruthy();
  });

  test('displays a loading state while sessions are loading', () => {
    jest.mocked(useSessions).mockReturnValue({
      sessions: [],
      loading: true,
      error: null,
      refetch: mockRefetch,
      isError: false,
    });

    const { getByText } = render(
      <SessionsScreen />,
    );

    expect(getByText('Loading')).toBeTruthy();

    expect(
      getByText('Loading tutoring sessions...'),
    ).toBeTruthy();
  });

  test('displays an error state when sessions cannot be loaded', () => {
    jest.mocked(useSessions).mockReturnValue({
      sessions: [],
      loading: false,
      error: 'Unable to load tutoring sessions.',
      refetch: mockRefetch,
      isError: true,
    });

    const { getByText } = render(
      <SessionsScreen />,
    );

    expect(getByText('Error')).toBeTruthy();

    expect(
      getByText('Unable to load tutoring sessions.'),
    ).toBeTruthy();

    expect(getByText('Retry')).toBeTruthy();
  });

  test('retries loading sessions when Retry is pressed', async () => {
    jest.mocked(useSessions).mockReturnValue({
      sessions: [],
      loading: false,
      error: 'Unable to load tutoring sessions.',
      refetch: mockRefetch,
      isError: true,
    });

    const { getByText } = render(
      <SessionsScreen />,
    );

    await act(async () => {
      fireEvent.press(getByText('Retry'));
      await Promise.resolve();
    });

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  test('displays an empty message when no sessions match', () => {
    jest.mocked(useSessions).mockReturnValue({
      sessions: [],
      loading: false,
      error: null,
      refetch: mockRefetch,
      isError: false,
    });

    const { getByText } = render(
      <SessionsScreen />,
    );

    expect(
      getByText('No Sessions Available'),
    ).toBeTruthy();

    expect(
      getByText('No sessions match your search.'),
    ).toBeTruthy();
  });
});

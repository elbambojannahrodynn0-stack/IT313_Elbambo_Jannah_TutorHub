import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import { distanceM } from '@/utils/distance';

import type {
  TutorSession,
} from '@/types/tutoring';

const mockSessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Programming Fundamentals',
    tutor: 'Alex Santos',
    category: 'Programming',
    description: 'Learn programming basics.',
    day: 'Mon',
    start_time: '09:00',
    end_time: '10:30',
    room: 'ICT Lab 1',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#0891B2',
  },
  {
    id: 2,
    subject: 'General Mathematics',
    tutor: 'Maria Cruz',
    category: 'Math',
    description: 'Review mathematics concepts.',
    day: 'Mon',
    start_time: '10:30',
    end_time: '12:00',
    room: 'Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 5,
    color: '#16A34A',
  },
  {
    id: 3,
    subject: 'General Physics',
    tutor: 'Carlo Reyes',
    category: 'Science',
    description: 'Learn basic physics.',
    day: 'Tue',
    start_time: '09:00',
    end_time: '10:30',
    room: 'Science Hall',
    lat: 8.4536,
    lng: 124.6312,
    seats: 5,
    color: '#EA580C',
  },
];

describe('filterSessions', () => {
  test('returns all sessions when no filters are selected', () => {
    const result = filterSessions(
      mockSessions,
      '',
      'All',
    );

    expect(result).toHaveLength(3);
  });

  test('filters sessions by search text', () => {
    const result = filterSessions(
      mockSessions,
      'Programming',
      'All',
    );

    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe(
      'Programming Fundamentals',
    );
  });

  test('filters sessions by category', () => {
    const result = filterSessions(
      mockSessions,
      '',
      'Math',
    );

    expect(result).toHaveLength(1);
    expect(result[0].category).toBe('Math');
  });

  test('returns an empty array when no sessions match', () => {
    const result = filterSessions(
      mockSessions,
      'Chemistry',
      'All',
    );

    expect(result).toHaveLength(0);
  });
});

describe('hasConflict', () => {
  const candidate: TutorSession = {
    ...mockSessions[0],
    id: 10,
    day: 'Mon',
    start_time: '10:00',
    end_time: '11:00',
  };

  const existingSession: TutorSession = {
    ...mockSessions[1],
    id: 20,
    day: 'Mon',
    start_time: '10:30',
    end_time: '12:00',
  };

  const createBooking = (session: TutorSession) => ({
    id: session.id,
    user_id: 'test-user',
    session_id: session.id,
    student_id: '1234567890',
    topic: 'Test topic',
    checked_in: false,
    created_at: '2026-12-19T00:00:00.000Z',
    session,
  });

  test('returns the existing session when schedules overlap', () => {
    const result = hasConflict(
      candidate,
      [createBooking(existingSession)],
    );

    expect(result).not.toBeNull();
    expect(result?.id).toBe(existingSession.id);
  });

  test('returns null when sessions only touch at the endpoint', () => {
    const touchingSession: TutorSession = {
      ...existingSession,
      start_time: '11:00',
      end_time: '12:00',
    };

    const result = hasConflict(
      candidate,
      [createBooking(touchingSession)],
    );

    expect(result).toBeNull();
  });

  test('returns null when sessions are on different days', () => {
    const differentDaySession: TutorSession = {
      ...existingSession,
      day: 'Tue',
    };

    const result = hasConflict(
      candidate,
      [createBooking(differentDaySession)],
    );

    expect(result).toBeNull();
  });

  test('returns null when there are no existing bookings', () => {
    const result = hasConflict(candidate, []);

    expect(result).toBeNull();
  });
});

describe('distanceM', () => {
  test('returns zero when both coordinates are the same', () => {
    const result = distanceM(
      {
        latitude: 8.4542,
        longitude: 124.6319,
      },
      {
        latitude: 8.4542,
        longitude: 124.6319,
      },
    );

    expect(result).toBe(0);
  });

  test('returns a positive distance for different coordinates', () => {
    const result = distanceM(
      {
        latitude: 8.4542,
        longitude: 124.6319,
      },
      {
        latitude: 8.4549,
        longitude: 124.6325,
      },
    );

    expect(result).toBeGreaterThan(0);
  });

  test('returns the same distance when coordinates are reversed', () => {
    const firstResult = distanceM(
      {
        latitude: 8.4542,
        longitude: 124.6319,
      },
      {
        latitude: 8.4549,
        longitude: 124.6325,
      },
    );

    const secondResult = distanceM(
      {
        latitude: 8.4549,
        longitude: 124.6325,
      },
      {
        latitude: 8.4542,
        longitude: 124.6319,
      },
    );

    expect(firstResult).toBeCloseTo(secondResult, 5);
  });
});
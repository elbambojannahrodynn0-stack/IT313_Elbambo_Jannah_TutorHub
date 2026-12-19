
import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import SessionCard from '../SessionCard';
import type { TutorSession } from '../../types/tutoring';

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

describe('SessionCard', () => {
  test('displays the tutoring session information', () => {
    const { getByText } = render(
      <SessionCard
        session={mockSession}
        booked={false}
        onPress={jest.fn()}
      />,
    );

    expect(getByText('Data Structures')).toBeTruthy();
    expect(getByText('Programming · Mon, 3:00 PM – 4:30 PM')).toBeTruthy();
    expect(
      getByText('Learn linked lists, stacks, queues, and trees.'),
    ).toBeTruthy();
  });

  test('displays the Booked badge when the session is booked', () => {
    const { getByText } = render(
      <SessionCard
        session={mockSession}
        booked={true}
        onPress={jest.fn()}
      />,
    );

    expect(getByText('Booked')).toBeTruthy();
  });

  test('does not display the Booked badge when the session is not booked', () => {
    const { queryByText } = render(
      <SessionCard
        session={mockSession}
        booked={false}
        onPress={jest.fn()}
      />,
    );

    expect(queryByText('Booked')).toBeNull();
  });

  test('calls onPress when the session card is tapped', () => {
    const mockOnPress = jest.fn();

    const { getByRole } = render(
      <SessionCard
        session={mockSession}
        booked={false}
        onPress={mockOnPress}
      />,
    );

    fireEvent.press(getByRole('button'));

    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });
});

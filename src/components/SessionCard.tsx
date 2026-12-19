
import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import type { TutorSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  onPress: () => void;
};

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

const SessionCard = React.memo(function SessionCard({
  session,
  booked,
  conflict = false,
  onPress,
}: SessionCardProps) {
  const schedule = `${session.day}, ${formatTime(
    session.start_time,
  )} – ${formatTime(session.end_time)}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.header}>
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

        <View style={styles.subjectInformation}>
          <Text style={styles.subjectName}>
            {session.subject}
          </Text>

          <Text style={styles.schedule}>
            {session.category} · {schedule}
          </Text>
        </View>

        <View style={styles.badgeContainer}>
          {booked && (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>
                Booked
              </Text>
            </View>
          )}

          {conflict && (
            <View
              style={styles.conflictBadge}
              accessibilityLabel="Schedule conflict"
            >
              <Text style={styles.conflictText}>
                Conflict
              </Text>
            </View>
          )}
        </View>
      </View>

      <Text
        style={styles.description}
        numberOfLines={2}
      >
        {session.description}
      </Text>
    </Pressable>
  );
});

SessionCard.displayName = 'SessionCard';

export default SessionCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',

    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.10,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },

  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  subjectIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },

  subjectInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  subjectInformation: {
    flex: 1,
    gap: 4,
  },

  subjectName: {
    color: '#172554',
    fontSize: 15,
    fontWeight: 'bold',
  },

  schedule: {
    color: '#64748B',
    fontSize: 11,
  },

  badgeContainer: {
    alignItems: 'flex-end',
    gap: 5,
  },

  bookedBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },

  bookedText: {
    color: '#1D4ED8',
    fontSize: 10,
    fontWeight: 'bold',
  },

  conflictBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },

  conflictText: {
    color: '#B91C1C',
    fontSize: 10,
    fontWeight: 'bold',
  },

  description: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },
});

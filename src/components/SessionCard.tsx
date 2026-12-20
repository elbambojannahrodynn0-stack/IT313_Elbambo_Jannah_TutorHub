
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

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
      accessibilityLabel={`${session.subject}, ${session.category}, ${schedule}`}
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

        <MaterialCommunityIcons
          name="chevron-right"
          size={23}
          color="#AAA5C9"
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.descriptionRow}>
        <MaterialCommunityIcons
          name="text-box-outline"
          size={16}
          color="#8982C1"
        />

        <Text
          style={styles.description}
          numberOfLines={2}
        >
          {session.description}
        </Text>
      </View>

      {(booked || conflict) && (
        <View style={styles.badgeContainer}>
          {booked && (
            <View style={styles.bookedBadge}>
              <MaterialCommunityIcons
                name="check-circle"
                size={13}
                color="#24734D"
              />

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
              <MaterialCommunityIcons
                name="alert-circle"
                size={13}
                color="#B45353"
              />

              <Text style={styles.conflictText}>
                Conflict
              </Text>
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
});

SessionCard.displayName = 'SessionCard';

export default SessionCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAE7F5',

    ...Platform.select({
      ios: {
        shadowColor: '#29216F',
        shadowOffset: {
          width: 0,
          height: 3,
        },
        shadowOpacity: 0.07,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      default: {},
    }),
  },

  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.985 }],
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  subjectIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  subjectInitial: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },

  subjectInformation: {
    flex: 1,
    gap: 5,
  },

  subjectName: {
    color: '#29216F',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },

  schedule: {
    color: '#8985A5',
    fontSize: 11,
    lineHeight: 16,
  },

  divider: {
    height: 1,
    backgroundColor: '#F0EEF7',
    marginTop: 13,
    marginBottom: 11,
  },

  descriptionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },

  description: {
    flex: 1,
    color: '#77738F',
    fontSize: 12,
    lineHeight: 18,
  },

  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },

  bookedText: {
    color: '#24734D',
    fontSize: 10,
    fontWeight: '700',
  },

  conflictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },

  conflictText: {
    color: '#B45353',
    fontSize: 10,
    fontWeight: '700',
  },
});

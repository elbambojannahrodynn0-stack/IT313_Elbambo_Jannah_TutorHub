
import type {
  Booking,
  TutorSession,
  BookingSession,
} from '@/types/tutoring';

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(`Invalid session time: ${time}`);
  }

  return hours * 60 + minutes;
}

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: Booking[],
): BookingSession | null {
  const candidateStart = timeToMinutes(candidate.start_time);
  const candidateEnd = timeToMinutes(candidate.end_time);

  if (candidateEnd <= candidateStart) {
    throw new Error('The selected session has an invalid time range.');
  }

  const conflict = bookedSessions.find((booking) => {
    const existingSession = booking.session;

    if (!existingSession || existingSession.id === candidate.id) {
      return false;
    }

    if (existingSession.day !== candidate.day) {
      return false;
    }

    const existingStart = timeToMinutes(existingSession.start_time);
    const existingEnd = timeToMinutes(existingSession.end_time);

    if (existingEnd <= existingStart) {
      throw new Error('An existing booking has an invalid time range.');
    }

    return (
      candidateStart < existingEnd &&
      candidateEnd > existingStart
    );
  });

  return conflict?.session ?? null;
}


import { sessions } from '@/data/sessions';
import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  try {
    return sessions;
  } catch (error) {
    console.error('Failed to retrieve sessions:', error);

    throw new Error(
      'Unable to load tutoring sessions. Please try again.',
    );
  }
}

export async function getSessionById(
  sessionId: number,
): Promise<TutorSession | undefined> {
  const allSessions = await getSessions();

  return allSessions.find(
    (session) => session.id === sessionId,
  );
}

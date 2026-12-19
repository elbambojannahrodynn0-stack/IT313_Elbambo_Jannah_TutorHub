
import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true })
    .returns<TutorSession[]>();

  if (error) {
    console.error('Failed to retrieve sessions:', error);

    throw new Error(
      'Unable to load tutoring sessions. Please try again.',
    );
  }

  return data;
}

export async function getSessionById(
  sessionId: number,
): Promise<TutorSession | undefined> {
  const allSessions = await getSessions();

  return allSessions.find(
    (session) => session.id === sessionId,
  );
}

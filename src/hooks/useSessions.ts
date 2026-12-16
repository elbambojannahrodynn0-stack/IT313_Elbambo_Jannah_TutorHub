
import { useCallback, useEffect, useState } from 'react';

import { getSessions } from '@/services/sessionsApi';
import type { TutorSession } from '@/types/tutoring';

type UseSessionsResult = {
  sessions: TutorSession[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

export function useSessions(): UseSessionsResult {
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getSessions();
      setSessions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load tutoring sessions.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await getSessions();

        if (active) {
          setSessions(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load tutoring sessions.',
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  return {
    sessions,
    loading,
    error,
    refetch: fetchSessions,
  };
}

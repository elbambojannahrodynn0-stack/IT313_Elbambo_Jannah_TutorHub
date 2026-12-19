
import { useQuery } from '@tanstack/react-query';
import { getSessions } from '@/services/sessionsApi';

export function useSessions() {
  const query = useQuery({
    queryKey: ['sessions'],
    queryFn: getSessions,
  });

  return {
    sessions: query.data ?? [],
    loading: query.isLoading,
    error: query.error?.message ?? null,
    isError: query.isError,
    refetch: query.refetch,
  };
}

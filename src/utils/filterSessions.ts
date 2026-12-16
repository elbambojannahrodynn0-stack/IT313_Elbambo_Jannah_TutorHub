
import type {
  TutorSession,
  Category,
} from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: Category | 'All'
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    // Search by subject or tutor.
    const matchesSearch =
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery);

    // Filter by selected category.
    const matchesCategory =
      category === 'All' ||
      session.category === category;

    // Both conditions must match.
    return matchesSearch && matchesCategory;
  });
}

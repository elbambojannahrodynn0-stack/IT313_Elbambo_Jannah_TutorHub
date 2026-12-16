
import type {
  TutorSession,
  Category,
} from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: Category | 'All',
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    
    const matchesSubject = session.subject
      .toLowerCase()
      .includes(normalizedQuery);

    const matchesTutor = session.tutor
      .toLowerCase()
      .includes(normalizedQuery);

  
    const matchesSearch =
      normalizedQuery === '' ||
      matchesSubject ||
      matchesTutor;

    const matchesCategory =
      category === 'All' ||
      session.category === category;

    return matchesSearch && matchesCategory;
  });
}

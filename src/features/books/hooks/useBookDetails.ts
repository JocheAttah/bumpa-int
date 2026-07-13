import { useQuery } from '@tanstack/react-query';

import { bookDetailQuery } from '@/features/books/api';

/**
 * Fetch-on-mount lifecycle for the details screen (see ADR-010): useQuery
 * declaratively covers mount-fetch, loading, error, retry, and re-render on
 * success — with request cancellation on unmount via the query's abort signal.
 */
export function useBookDetails(id: string) {
  return useQuery(bookDetailQuery(id));
}

import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { fetchBook, fetchBooks } from './booksApi';

/**
 * Query-key factory — the only place keys are constructed, so invalidation
 * and prefetching can never drift out of sync with the queries themselves.
 */
export const booksKeys = {
  all: ['books'] as const,
  lists: () => [...booksKeys.all, 'list'] as const,
  list: (search: string) => [...booksKeys.lists(), { search }] as const,
  details: () => [...booksKeys.all, 'detail'] as const,
  detail: (id: string) => [...booksKeys.details(), id] as const,
};

export function booksListQuery(search = '') {
  return infiniteQueryOptions({
    queryKey: booksKeys.list(search.trim().toLowerCase()),
    queryFn: ({ pageParam, signal }) => fetchBooks({ page: pageParam, search }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}

export function bookDetailQuery(id: string) {
  return queryOptions({
    queryKey: booksKeys.detail(id),
    queryFn: ({ signal }) => fetchBook(id, signal),
  });
}

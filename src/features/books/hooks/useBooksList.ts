import { useInfiniteQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import { booksListQuery } from '@/features/books/api';
import { useDebouncedValue } from '@/shared/hooks';

const SEARCH_DEBOUNCE_MS = 300;

/**
 * All state behind the books listing: search input (immediate, for the text
 * field) → debounced term → infinite query, plus pages flattened for the list.
 * Screens stay purely presentational.
 */
export function useBooksList() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const query = useInfiniteQuery(booksListQuery(debouncedSearch));

  const books = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const loadMore = useCallback(() => {
    // guard: FlashList fires onEndReached repeatedly while the footer spinner is visible
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    books,
    totalItems: query.data?.pages[0]?.totalItems ?? 0,
    searchInput,
    setSearchInput,
    isSearching: debouncedSearch.trim().length > 0,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    isRefetching: query.isRefetching && !query.isFetchingNextPage,
    loadMore,
    isFetchingNextPage: query.isFetchingNextPage,
    isFetchNextPageError: query.isFetchNextPageError,
  };
}

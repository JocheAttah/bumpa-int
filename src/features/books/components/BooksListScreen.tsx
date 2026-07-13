import { FlashList } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { BookCard } from './BookCard';
import { BooksGridSkeleton } from './BooksGridSkeleton';
import { BooksListFooter } from './BooksListFooter';
import { BooksSearchBar } from './BooksSearchBar';
import { bookDetailQuery } from '@/features/books/api';
import { useBooksList } from '@/features/books/hooks/useBooksList';
import { EmptyState, ErrorState, Screen } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';
import type { BookSummary } from '@/features/books/types';

export function BooksListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const list = useBooksList();

  const openBook = useCallback(
    (id: string) => {
      // warm the details cache so the next screen usually renders instantly;
      // fire-and-forget — navigation never waits on it
      void queryClient.prefetchQuery(bookDetailQuery(id));
      router.push({ pathname: '/book/[id]', params: { id } });
    },
    [queryClient, router],
  );

  const renderItem = useCallback(
    ({ item }: { item: BookSummary }) => (
      <View style={styles.cell}>
        <BookCard book={item} onPress={openBook} />
      </View>
    ),
    [openBook],
  );

  let content: React.ReactNode;
  if (list.isPending) {
    content = <BooksGridSkeleton />;
  } else if (list.isError && list.books.length === 0) {
    content = (
      <ErrorState
        message={list.error?.message ?? 'Please try again.'}
        onRetry={() => void list.refetch()}
      />
    );
  } else {
    content = (
      <FlashList
        data={list.books}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={list.isRefetching}
            onRefresh={() => void list.refetch()}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title={list.isSearching ? 'No books found' : 'The shelf is empty'}
            subtitle={
              list.isSearching
                ? 'Try a different title or author.'
                : 'Pull to refresh and try again.'
            }
          />
        }
        ListFooterComponent={
          <BooksListFooter
            isFetchingNextPage={list.isFetchingNextPage}
            isFetchNextPageError={list.isFetchNextPageError}
            onRetry={list.loadMore}
          />
        }
      />
    );
  }

  return (
    <Screen padded={false}>
      <BooksSearchBar value={list.searchInput} onChangeText={list.setSearchInput} />
      {content}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  cell: {
    flex: 1,
    padding: spacing.xs,
  },
});

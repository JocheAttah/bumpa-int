import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';

interface BooksListFooterProps {
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  onRetry: () => void;
}

/** Pagination footer: spinner while loading, inline retry if a page fails. */
export function BooksListFooter({
  isFetchingNextPage,
  isFetchNextPageError,
  onRetry,
}: BooksListFooterProps) {
  if (isFetchingNextPage) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.primary} testID="load-more-spinner" />
      </View>
    );
  }

  if (isFetchNextPageError) {
    return (
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Retry loading more books"
        style={styles.container}
      >
        <Text color="primary">Couldn’t load more — tap to retry</Text>
      </Pressable>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
});

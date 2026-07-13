import { Image } from 'expo-image';
import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Price, Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';
import type { BookSummary } from '@/features/books/types';

interface BookCardProps {
  book: BookSummary;
  onPress: (id: string) => void;
}

/** Neutral blurhash shown while a cover loads — avoids white flashes in the grid. */
const COVER_BLURHASH = 'L6Pj0^jE.AyE_3t7t7R**0o#DgR4';

/**
 * Grid cell for the books list. Memoized: FlashList re-renders visible cells
 * when the list data array identity changes (e.g. a new page appends), and
 * props for existing rows are stable.
 */
export const BookCard = memo(function BookCard({ book, onPress }: BookCardProps) {
  const handlePress = useCallback(() => onPress(book.id), [book.id, onPress]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title} by ${book.author}`}
      accessibilityHint="Opens book details"
      onPress={handlePress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image
        source={{ uri: book.coverUrl }}
        style={styles.cover}
        contentFit="cover"
        transition={200}
        placeholder={{ blurhash: COVER_BLURHASH }}
        recyclingKey={book.id}
        accessibilityIgnoresInvertColors
      />
      <View style={styles.info}>
        <Text variant="bodySmall" numberOfLines={2} style={styles.title}>
          {book.title}
        </Text>
        <Text variant="caption" color="textMuted" numberOfLines={1}>
          {book.author}
        </Text>
        <View style={styles.meta}>
          <Price amount={book.priceMinor} currency={book.currency} size="sm" />
          <Text variant="caption" color="textMuted">
            ★ {book.rating.toFixed(1)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  cover: {
    aspectRatio: 2 / 3,
    width: '100%',
    backgroundColor: colors.skeleton,
  },
  info: {
    padding: spacing.sm,
    gap: spacing.xxs,
  },
  title: {
    fontWeight: '600',
    minHeight: 40, // two lines — keeps grid rows aligned when titles wrap once
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
});

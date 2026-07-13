import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/shared/components';
import { radius, spacing } from '@/shared/theme';

const PLACEHOLDER_COUNT = 6;

/** Mirrors the 2-column card grid so the loading → loaded swap doesn't jump. */
export function BooksGridSkeleton() {
  return (
    <View style={styles.grid} testID="books-grid-skeleton">
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <View key={index} style={styles.cell}>
          <Skeleton height={220} borderRadius={radius.md} />
          <Skeleton width="90%" height={14} />
          <Skeleton width="60%" height={12} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.lg,
    gap: spacing.md,
  },
  cell: {
    width: '47%',
    gap: spacing.sm,
  },
});

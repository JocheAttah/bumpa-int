import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/shared/components';
import { radius, spacing } from '@/shared/theme';

/** Mirrors the details layout: cover, title block, price, description lines. */
export function BookDetailsSkeleton() {
  return (
    <View style={styles.container} testID="book-details-skeleton">
      <Skeleton width={180} height={270} borderRadius={radius.md} style={styles.cover} />
      <Skeleton width="80%" height={24} />
      <Skeleton width="50%" height={16} />
      <Skeleton width={100} height={22} />
      <View style={styles.paragraph}>
        <Skeleton height={14} />
        <Skeleton height={14} />
        <Skeleton width="70%" height={14} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
  },
  cover: {
    marginBottom: spacing.md,
  },
  paragraph: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});

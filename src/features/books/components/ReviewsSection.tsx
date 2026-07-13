import { StyleSheet, View } from 'react-native';

import { Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';
import type { Review } from '@/features/books/types';

interface ReviewsSectionProps {
  reviews: Review[];
}

/** Plain map, not a list component: reviews are few and live inside the screen's ScrollView. */
export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  if (reviews.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text variant="title">Reviews ({reviews.length})</Text>
      {reviews.map((review) => (
        <View key={review.id} style={styles.card}>
          <View style={styles.header}>
            <Text variant="bodySmall" style={styles.reviewer}>
              {review.reviewer}
            </Text>
            <Text variant="caption" color="textMuted">
              {'★'.repeat(review.rating)} · {review.date}
            </Text>
          </View>
          <Text variant="bodySmall" color="textMuted">
            {review.comment}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewer: {
    fontWeight: '600',
  },
});

import { Image } from 'expo-image';
import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BookDetailsSkeleton } from './BookDetailsSkeleton';
import { ReviewsSection } from './ReviewsSection';
import { useBookDetails } from '@/features/books/hooks/useBookDetails';
import { AddToCartControl } from '@/features/cart';
import { ErrorState, Price, Screen, Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';

interface BookDetailsScreenProps {
  id: string;
}

export function BookDetailsScreen({ id }: BookDetailsScreenProps) {
  const query = useBookDetails(id);

  if (query.isPending) {
    return (
      <Screen padded={false}>
        <Stack.Screen options={{ title: '' }} />
        <BookDetailsSkeleton />
      </Screen>
    );
  }

  if (query.isError) {
    return (
      <Screen padded={false}>
        <Stack.Screen options={{ title: '' }} />
        <ErrorState
          message={query.error.message}
          onRetry={() => void query.refetch()}
          retrying={query.isRefetching}
        />
      </Screen>
    );
  }

  const book = query.data;

  return (
    <Screen padded={false}>
      <Stack.Screen options={{ title: book.title }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Image
          source={{ uri: book.coverUrl }}
          style={styles.cover}
          contentFit="cover"
          transition={200}
          accessibilityIgnoresInvertColors
          accessibilityLabel={`Cover of ${book.title}`}
        />
        <View style={styles.headerBlock}>
          <Text variant="heading" style={styles.centered}>
            {book.title}
          </Text>
          <Text color="textMuted" style={styles.centered}>
            {book.author} · {book.genre}
          </Text>
          <Text variant="bodySmall" color="textMuted" style={styles.centered}>
            ★ {book.rating.toFixed(1)} ({book.ratingCount} ratings)
          </Text>
          <Price amount={book.priceMinor} currency={book.currency} size="lg" />
          <Text
            variant="caption"
            color={book.inStock ? 'success' : 'danger'}
            accessibilityLiveRegion="polite"
          >
            {book.inStock ? 'In stock' : 'Out of stock'}
          </Text>
        </View>

        <View style={styles.addToCart}>
          <AddToCartControl book={book} disabled={!book.inStock} />
        </View>

        <Text style={styles.description}>{book.description}</Text>

        <View style={styles.metaRow}>
          <Meta label="Pages" value={String(book.pages)} />
          <Meta label="Published" value={String(book.publishedYear)} />
          <Meta label="ISBN" value={book.isbn} />
        </View>

        <ReviewsSection reviews={book.reviews} />
      </ScrollView>
    </Screen>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaItem}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <Text variant="bodySmall">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  cover: {
    width: 180,
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
    alignSelf: 'center',
    backgroundColor: colors.skeleton,
  },
  headerBlock: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  centered: {
    textAlign: 'center',
  },
  addToCart: {
    marginTop: spacing.xl,
  },
  description: {
    marginTop: spacing.xl,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  metaItem: {
    gap: spacing.xxs,
  },
});

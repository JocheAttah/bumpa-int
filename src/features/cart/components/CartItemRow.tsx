import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { QuantityStepper } from './QuantityStepper';
import { useCartStore, type CartItem } from '@/features/cart/store';
import { Price, Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';

interface CartItemRowProps {
  item: CartItem;
}

export const CartItemRow = memo(function CartItemRow({ item }: CartItemRowProps) {
  const removeItem = useCartStore((state) => state.removeItem);
  const { book, quantity } = item;

  return (
    <View style={styles.row}>
      <Image
        source={{ uri: book.coverUrl }}
        style={styles.cover}
        contentFit="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={styles.details}>
        <Text variant="bodySmall" numberOfLines={2} style={styles.title}>
          {book.title}
        </Text>
        <Text variant="caption" color="textMuted" numberOfLines={1}>
          {book.author}
        </Text>
        <View style={styles.controls}>
          <QuantityStepper bookId={book.id} quantity={quantity} bookTitle={book.title} />
          {/* line total, not unit price — what this row costs right now */}
          <Price amount={book.priceMinor * quantity} currency={book.currency} size="sm" />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${book.title} from cart`}
        onPress={() => removeItem(book.id)}
        hitSlop={spacing.sm}
        style={styles.remove}
        testID={`remove-${book.id}`}
      >
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  cover: {
    width: 56,
    height: 84,
    borderRadius: radius.sm,
    backgroundColor: colors.skeleton,
  },
  details: {
    flex: 1,
    gap: spacing.xxs,
  },
  title: {
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  remove: {
    alignSelf: 'flex-start',
    padding: spacing.xs,
  },
});

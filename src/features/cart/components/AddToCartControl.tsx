import { StyleSheet, View } from 'react-native';

import { QuantityStepper } from './QuantityStepper';
import { selectQuantityById, useCartStore } from '@/features/cart/store';
import { Button, Text } from '@/shared/components';
import { analytics } from '@/shared/services/analytics';
import { spacing } from '@/shared/theme';
import { lightImpact } from '@/shared/utils/haptics';
import type { BookSummary } from '@/features/books/types';

interface AddToCartControlProps {
  book: BookSummary;
  disabled?: boolean;
  /** Fired after the item lands in the store — hosts hook decorative effects here (e.g. fly-to-cart). */
  onAdded?: () => void;
}

/**
 * "Add to cart" morphs into a quantity stepper once the book is in the cart —
 * the button state itself tells the user what's already in their basket.
 */
export function AddToCartControl({ book, disabled = false, onAdded }: AddToCartControlProps) {
  const quantity = useCartStore(selectQuantityById(book.id));
  const addItem = useCartStore((state) => state.addItem);

  if (quantity === 0) {
    return (
      <Button
        label={disabled ? 'Out of stock' : 'Add to cart'}
        onPress={() => {
          addItem(book);
          lightImpact();
          analytics.track({ name: 'added_to_cart', bookId: book.id });
          onAdded?.();
        }}
        disabled={disabled}
      />
    );
  }

  return (
    <View style={styles.inCart}>
      <Text variant="bodySmall" color="success">
        In cart
      </Text>
      <QuantityStepper bookId={book.id} quantity={quantity} bookTitle={book.title} />
    </View>
  );
}

const styles = StyleSheet.create({
  inCart: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    minHeight: 48,
  },
});

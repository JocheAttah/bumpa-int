import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { selectItemCount, selectSubtotalMinor, useCartStore } from '@/features/cart/store';
import { Button, Price, Text } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';

/** Totals recompute from selectors — they can never drift from the items. */
export function CartSummary() {
  const router = useRouter();
  const itemCount = useCartStore(selectItemCount);
  const subtotalMinor = useCartStore(selectSubtotalMinor);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text color="textMuted">
          Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
        </Text>
        <Price amount={subtotalMinor} size="lg" />
      </View>
      <Button label="Proceed to checkout" onPress={() => router.push('/checkout')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

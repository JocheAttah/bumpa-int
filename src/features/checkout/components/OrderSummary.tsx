import { StyleSheet, View } from 'react-native';

import {
  selectItemCount,
  selectItems,
  selectSubtotalMinor,
  useCartStore,
} from '@/features/cart/store';
import { Price, Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';

/** Compact, read-only recap — editing quantities belongs to the cart screen. */
export function OrderSummary() {
  const items = useCartStore(selectItems);
  const itemCount = useCartStore(selectItemCount);
  const subtotalMinor = useCartStore(selectSubtotalMinor);

  return (
    <View style={styles.card}>
      <Text variant="title">Order summary</Text>
      {items.map((item) => (
        <View key={item.book.id} style={styles.line}>
          <Text variant="bodySmall" numberOfLines={1} style={styles.lineTitle}>
            {item.quantity} × {item.book.title}
          </Text>
          <Price amount={item.book.priceMinor * item.quantity} size="sm" />
        </View>
      ))}
      <View style={[styles.line, styles.totalLine]}>
        <Text style={styles.totalLabel}>
          Total ({itemCount} {itemCount === 1 ? 'item' : 'items'})
        </Text>
        <Price amount={subtotalMinor} size="md" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  lineTitle: {
    flex: 1,
  },
  totalLine: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  totalLabel: {
    fontWeight: '600',
  },
});

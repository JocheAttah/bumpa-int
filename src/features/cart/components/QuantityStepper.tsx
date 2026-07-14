import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useCartStore } from '@/features/cart/store';
import { Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';

interface QuantityStepperProps {
  bookId: string;
  quantity: number;
  bookTitle: string;
}

/** Shared between the cart rows and the details screen. Decrement clamps at 1. */
export function QuantityStepper({ bookId, quantity, bookTitle }: QuantityStepperProps) {
  const incrementQuantity = useCartStore((state) => state.incrementQuantity);
  const decrementQuantity = useCartStore((state) => state.decrementQuantity);
  const atMinimum = quantity <= 1;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease quantity of ${bookTitle}`}
        accessibilityState={{ disabled: atMinimum }}
        disabled={atMinimum}
        onPress={() => decrementQuantity(bookId)}
        hitSlop={spacing.sm}
        style={({ pressed }) => [
          styles.button,
          atMinimum && styles.disabled,
          pressed && styles.pressed,
        ]}
        testID={`decrement-${bookId}`}
      >
        <Ionicons name="remove" size={18} color={atMinimum ? colors.textMuted : colors.primary} />
      </Pressable>

      {/* key remount runs the entering transition on every quantity change */}
      <Animated.View key={quantity} entering={FadeInDown.duration(150)}>
        <Text variant="body" style={styles.quantity} accessibilityLabel={`Quantity: ${quantity}`}>
          {quantity}
        </Text>
      </Animated.View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase quantity of ${bookTitle}`}
        onPress={() => incrementQuantity(bookId)}
        hitSlop={spacing.sm}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        testID={`increment-${bookId}`}
      >
        <Ionicons name="add" size={18} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  button: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: colors.primaryMuted,
  },
  disabled: {
    opacity: 0.4,
  },
  quantity: {
    minWidth: 24,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});

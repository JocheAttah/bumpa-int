import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useFlyToCart } from '@/features/cart/animations/FlyToCartProvider';
import { selectItemCount, useCartStore } from '@/features/cart/store';
import { Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';
import { measureViewInWindow } from '@/shared/utils/layout';

/** Header cart entry point with a live item-count badge. */
export function CartButton() {
  const router = useRouter();
  const itemCount = useCartStore(selectItemCount);
  const buttonRef = useRef<View>(null);
  const { registerTarget } = useFlyToCart();

  // this button is the fly-to-cart destination; measure lazily at flight time
  useEffect(() => {
    registerTarget(() => measureViewInWindow(buttonRef));
    return () => registerTarget(null);
  }, [registerTarget]);

  // pop the badge whenever the count changes (not on first mount)
  const badgeScale = useSharedValue(1);
  const previousCount = useRef(itemCount);
  useEffect(() => {
    if (itemCount !== previousCount.current) {
      previousCount.current = itemCount;
      if (itemCount > 0) {
        badgeScale.value = withSequence(
          withSpring(1.35, { damping: 10, stiffness: 300 }),
          withSpring(1, { damping: 14, stiffness: 250 }),
        );
      }
    }
  }, [itemCount, badgeScale]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  return (
    <Pressable
      ref={buttonRef}
      accessibilityRole="button"
      accessibilityLabel={itemCount === 0 ? 'Open cart, empty' : `Open cart, ${itemCount} items`}
      onPress={() => router.push('/cart')}
      hitSlop={spacing.sm}
      style={styles.container}
      testID="cart-button"
    >
      <Ionicons name="bag-outline" size={24} color={colors.text} />
      {itemCount > 0 ? (
        <Animated.View style={[styles.badge, badgeStyle]} testID="cart-badge">
          <Text variant="caption" color="textInverse" style={styles.badgeText}>
            {itemCount > 99 ? '99+' : itemCount}
          </Text>
        </Animated.View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xs,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
});

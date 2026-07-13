import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { selectItemCount, useCartStore } from '@/features/cart/store';
import { Text } from '@/shared/components';
import { colors, radius, spacing } from '@/shared/theme';

/** Header cart entry point with a live item-count badge. */
export function CartButton() {
  const router = useRouter();
  const itemCount = useCartStore(selectItemCount);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={itemCount === 0 ? 'Open cart, empty' : `Open cart, ${itemCount} items`}
      onPress={() => router.push('/cart')}
      hitSlop={spacing.sm}
      style={styles.container}
      testID="cart-button"
    >
      <Ionicons name="bag-outline" size={24} color={colors.text} />
      {itemCount > 0 ? (
        <View style={styles.badge} testID="cart-badge">
          <Text variant="caption" color="textInverse" style={styles.badgeText}>
            {itemCount > 99 ? '99+' : itemCount}
          </Text>
        </View>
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

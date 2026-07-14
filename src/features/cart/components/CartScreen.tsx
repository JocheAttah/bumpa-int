import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { CartItemRow } from './CartItemRow';
import { CartSummary } from './CartSummary';
import { selectIsEmpty, selectItems, useCartStore, type CartItem } from '@/features/cart/store';
import { Button, EmptyState, Screen } from '@/shared/components';
import { spacing } from '@/shared/theme';

/**
 * FlatList (not FlashList) is a deliberate choice here: carts hold a handful
 * of rows, so recycling infrastructure buys nothing.
 */
export function CartScreen() {
  const router = useRouter();
  const items = useCartStore(selectItems);
  const isEmpty = useCartStore(selectIsEmpty);

  if (isEmpty) {
    return (
      <Screen>
        <EmptyState title="Your cart is empty" subtitle="Find your next favourite read." />
        <Button label="Browse books" onPress={() => router.dismissTo('/')} style={styles.browse} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <Animated.FlatList
        data={items}
        keyExtractor={(item: CartItem) => item.book.id}
        renderItem={({ item }) => <CartItemRow item={item} />}
        contentContainerStyle={styles.list}
        // remaining rows glide up when one is removed
        itemLayoutAnimation={LinearTransition.springify().damping(18)}
      />
      <CartSummary />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  browse: {
    marginBottom: spacing.xxl,
  },
});

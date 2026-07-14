import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { CheckoutForm } from './CheckoutForm';
import { OrderConfirmation } from './OrderConfirmation';
import { OrderSummary } from './OrderSummary';
import {
  selectIsEmpty,
  selectItemCount,
  selectSubtotalMinor,
  useCartStore,
} from '@/features/cart/store';
import { useCheckout } from '@/features/checkout/hooks/useCheckout';
import { Button, EmptyState, Screen } from '@/shared/components';
import { analytics } from '@/shared/services/analytics';
import { spacing } from '@/shared/theme';

export function CheckoutScreen() {
  const router = useRouter();
  const isCartEmpty = useCartStore(selectIsEmpty);
  const itemCount = useCartStore(selectItemCount);
  const subtotalMinor = useCartStore(selectSubtotalMinor);

  // fire once per checkout visit with a real basket
  useEffect(() => {
    if (itemCount > 0) {
      analytics.track({ name: 'checkout_started', itemCount, amountMinor: subtotalMinor });
    }
    // intentionally mount-only: quantity edits mid-checkout are not new checkout starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The SCREEN owns the mutation: success clears the cart, which unmounts the
  // form — state held by the form (or its mutate callbacks) would be lost.
  const checkout = useCheckout();

  // success first: the cart is already cleared by then, so this must win over the empty guard
  if (checkout.isSuccess) {
    return (
      <Screen>
        <OrderConfirmation orderId={checkout.data.orderId} />
      </Screen>
    );
  }

  // deep-link / stale-navigation guard
  if (isCartEmpty) {
    return (
      <Screen>
        <EmptyState title="Nothing to check out" subtitle="Your cart is empty." />
        <Button label="Browse books" onPress={() => router.dismissTo('/')} style={styles.browse} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <OrderSummary />
          <CheckoutForm checkout={checkout} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  browse: {
    marginBottom: spacing.xxl,
  },
});

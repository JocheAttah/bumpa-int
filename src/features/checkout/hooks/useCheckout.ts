import { useMutation } from '@tanstack/react-query';

import { submitPayment } from '@/features/checkout/api/paymentApi';
import { useCartStore } from '@/features/cart/store';
import { analytics } from '@/shared/services/analytics';
import { successNotification } from '@/shared/utils/haptics';

/**
 * Payment mutation. The cart clears ONLY on confirmed success — a declined
 * card must never eat the user's basket.
 */
export function useCheckout() {
  const clearCart = useCartStore((state) => state.clearCart);

  return useMutation({
    mutationFn: submitPayment,
    onSuccess: (result, payload) => {
      clearCart();
      successNotification();
      analytics.track({
        name: 'order_completed',
        orderId: result.orderId,
        amountMinor: payload.amountMinor,
      });
    },
  });
}

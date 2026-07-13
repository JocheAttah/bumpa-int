import { useMutation } from '@tanstack/react-query';

import { submitPayment } from '@/features/checkout/api/paymentApi';
import { useCartStore } from '@/features/cart/store';

/**
 * Payment mutation. The cart clears ONLY on confirmed success — a declined
 * card must never eat the user's basket.
 */
export function useCheckout() {
  const clearCart = useCartStore((state) => state.clearCart);

  return useMutation({
    mutationFn: submitPayment,
    onSuccess: () => clearCart(),
  });
}

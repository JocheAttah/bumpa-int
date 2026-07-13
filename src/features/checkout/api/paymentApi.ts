import { httpClient } from '@/shared/services/http';

export interface PaymentPayload {
  fullName: string;
  email: string;
  /** Digits only — formatting stripped at the boundary. */
  cardNumber: string;
  amountMinor: number;
  currency: string;
  items: { bookId: string; quantity: number }[];
}

export interface PaymentResult {
  orderId: string;
  status: 'paid';
}

/** Card data would never touch our own backend in production — a PSP token would. Mock keeps the shape honest but simple. */
export async function submitPayment(payload: PaymentPayload): Promise<PaymentResult> {
  const { data } = await httpClient.post<PaymentResult>('/checkout', payload);
  return data;
}

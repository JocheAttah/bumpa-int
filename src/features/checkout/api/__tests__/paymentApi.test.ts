import { submitPayment, type PaymentPayload } from '@/features/checkout/api/paymentApi';
import { ApiError } from '@/shared/services/http';
import { configureMockApi } from '@/shared/services/mock-api';

beforeAll(() => {
  configureMockApi({ failureRate: 0, latencyMs: { min: 0, max: 0 } });
});

function makePayload(overrides: Partial<PaymentPayload> = {}): PaymentPayload {
  return {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    cardNumber: '4242424242424242',
    amountMinor: 2998,
    currency: 'USD',
    items: [{ bookId: 'bk-001', quantity: 2 }],
    ...overrides,
  };
}

describe('submitPayment', () => {
  it('returns a paid order with an order id for a valid card', async () => {
    const result = await submitPayment(makePayload());

    expect(result.status).toBe('paid');
    expect(result.orderId).toMatch(/^ORD-/);
  });

  it('rejects with PAYMENT_DECLINED for the 0002 test card', async () => {
    expect.assertions(3);

    try {
      await submitPayment(makePayload({ cardNumber: '4000000000000002' }));
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).code).toBe('PAYMENT_DECLINED');
      expect((error as ApiError).message).toMatch(/declined/i);
    }
  });
});

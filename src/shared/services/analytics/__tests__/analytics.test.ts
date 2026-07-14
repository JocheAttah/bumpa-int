import { analytics, type AnalyticsEvent } from '@/shared/services/analytics';

afterEach(() => {
  analytics.resetTransport();
});

describe('analytics', () => {
  it('delivers typed events to the configured transport', () => {
    const received: AnalyticsEvent[] = [];
    analytics.setTransport({ track: (event) => received.push(event) });

    analytics.track({ name: 'added_to_cart', bookId: 'bk-001' });
    analytics.track({ name: 'order_completed', orderId: 'ORD-1', amountMinor: 2998 });

    expect(received).toEqual([
      { name: 'added_to_cart', bookId: 'bk-001' },
      { name: 'order_completed', orderId: 'ORD-1', amountMinor: 2998 },
    ]);
  });

  it('never lets a broken transport take the app down', () => {
    analytics.setTransport({
      track: () => {
        throw new Error('transport exploded');
      },
    });

    expect(() => analytics.track({ name: 'book_viewed', bookId: 'bk-001' })).not.toThrow();
  });
});

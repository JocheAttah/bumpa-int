/**
 * Analytics seam: screens emit strongly-typed domain events; where they go is
 * a transport concern. Swapping console for Segment/Amplitude later is one
 * `setTransport` call — no screen changes.
 */

export type AnalyticsEvent =
  | { name: 'book_viewed'; bookId: string }
  | { name: 'added_to_cart'; bookId: string }
  | { name: 'checkout_started'; itemCount: number; amountMinor: number }
  | { name: 'order_completed'; orderId: string; amountMinor: number };

export interface AnalyticsTransport {
  track: (event: AnalyticsEvent) => void;
}

/** Dev transport: visible in Metro logs, zero infrastructure. */
const devTransport: AnalyticsTransport = {
  track: (event) => {
    if (__DEV__) {
      // eslint-disable-next-line no-console -- the entire purpose of the dev transport
      console.log('[analytics]', event.name, event);
    }
  },
};

let transport: AnalyticsTransport = devTransport;

export const analytics = {
  track(event: AnalyticsEvent): void {
    try {
      transport.track(event);
    } catch {
      // analytics must never take the app down
    }
  },
  setTransport(next: AnalyticsTransport): void {
    transport = next;
  },
  resetTransport(): void {
    transport = devTransport;
  },
};

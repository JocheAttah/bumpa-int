import type { CartState } from './cartStore';

/**
 * Derived state lives in selectors, not in the store — totals can never drift
 * from the items they're computed from, and components subscribing to a
 * primitive (count, subtotal) only re-render when that primitive changes.
 */

export const selectItems = (state: CartState) => state.items;

export const selectItemCount = (state: CartState) =>
  state.items.reduce((total, item) => total + item.quantity, 0);

/** Integer cents throughout — see ADR-006. */
export const selectSubtotalMinor = (state: CartState) =>
  state.items.reduce((total, item) => total + item.quantity * item.book.priceMinor, 0);

export const selectIsEmpty = (state: CartState) => state.items.length === 0;

export const selectQuantityById = (bookId: string) => (state: CartState) =>
  state.items.find((item) => item.book.id === bookId)?.quantity ?? 0;

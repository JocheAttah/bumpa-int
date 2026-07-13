import type { StateStorage } from 'zustand/middleware';

import {
  createCartStore,
  selectIsEmpty,
  selectItemCount,
  selectQuantityById,
  selectSubtotalMinor,
} from '@/features/cart/store';
import { makeBook } from '@/test/fixtures';

function createMemoryStorage() {
  const data = new Map<string, string>();
  const storage: StateStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
  return { storage, data };
}

function createStore() {
  return createCartStore(createMemoryStorage().storage);
}

describe('cartStore actions', () => {
  it('adds a new book with quantity 1', () => {
    const store = createStore();

    store.getState().addItem(makeBook());

    expect(store.getState().items).toEqual([
      expect.objectContaining({ book: expect.objectContaining({ id: 'bk-001' }), quantity: 1 }),
    ]);
  });

  it('increments quantity when the same book is added again', () => {
    const store = createStore();

    store.getState().addItem(makeBook());
    store.getState().addItem(makeBook());

    expect(store.getState().items).toHaveLength(1);
    expect(selectQuantityById('bk-001')(store.getState())).toBe(2);
  });

  it('persists only a slim book snapshot, even when given a detailed object', () => {
    const store = createStore();
    const detailed = { ...makeBook(), description: 'huge blob', reviews: [{}] };

    store.getState().addItem(detailed);

    expect(store.getState().items[0]?.book).not.toHaveProperty('description');
    expect(store.getState().items[0]?.book).not.toHaveProperty('reviews');
  });

  it('removes an item entirely', () => {
    const store = createStore();
    store.getState().addItem(makeBook());
    store.getState().addItem(makeBook({ id: 'bk-002', title: 'Dune' }));

    store.getState().removeItem('bk-001');

    expect(store.getState().items.map((i) => i.book.id)).toEqual(['bk-002']);
  });

  it('increments and decrements quantity, clamping at 1', () => {
    const store = createStore();
    store.getState().addItem(makeBook());

    store.getState().incrementQuantity('bk-001');
    store.getState().incrementQuantity('bk-001');
    expect(selectQuantityById('bk-001')(store.getState())).toBe(3);

    store.getState().decrementQuantity('bk-001');
    expect(selectQuantityById('bk-001')(store.getState())).toBe(2);

    store.getState().decrementQuantity('bk-001');
    store.getState().decrementQuantity('bk-001'); // would go to 0 — clamps
    expect(selectQuantityById('bk-001')(store.getState())).toBe(1);
    expect(store.getState().items).toHaveLength(1);
  });

  it('clears the cart', () => {
    const store = createStore();
    store.getState().addItem(makeBook());
    store.getState().addItem(makeBook({ id: 'bk-002' }));

    store.getState().clearCart();

    expect(selectIsEmpty(store.getState())).toBe(true);
  });
});

describe('cartStore derived selectors', () => {
  it('computes item count across quantities', () => {
    const store = createStore();
    store.getState().addItem(makeBook());
    store.getState().addItem(makeBook());
    store.getState().addItem(makeBook({ id: 'bk-002' }));

    expect(selectItemCount(store.getState())).toBe(3);
  });

  it('computes the subtotal in integer cents', () => {
    const store = createStore();
    store.getState().addItem(makeBook({ priceMinor: 1499 }));
    store.getState().addItem(makeBook({ priceMinor: 1499 })); // qty 2
    store.getState().addItem(makeBook({ id: 'bk-002', priceMinor: 2099 }));

    const subtotal = selectSubtotalMinor(store.getState());

    expect(subtotal).toBe(1499 * 2 + 2099);
    expect(Number.isInteger(subtotal)).toBe(true);
  });

  it('returns 0 for books not in the cart', () => {
    const store = createStore();

    expect(selectQuantityById('bk-404')(store.getState())).toBe(0);
    expect(selectSubtotalMinor(store.getState())).toBe(0);
  });
});

describe('cartStore persistence', () => {
  it('writes cart contents to storage on every change', () => {
    const { storage, data } = createMemoryStorage();
    const store = createCartStore(storage);

    store.getState().addItem(makeBook());

    const raw = data.get('book-nook.cart');
    expect(raw).toBeDefined();
    const parsed = JSON.parse(raw!) as { state: { items: unknown[] }; version: number };
    expect(parsed.version).toBe(1);
    expect(parsed.state.items).toHaveLength(1);
  });

  it('rehydrates a persisted cart into a fresh store instance', () => {
    const { storage } = createMemoryStorage();
    const original = createCartStore(storage);
    original.getState().addItem(makeBook());
    original.getState().addItem(makeBook({ id: 'bk-002', priceMinor: 2099 }));

    // simulates an app relaunch: same storage, brand-new store
    const rehydrated = createCartStore(storage);

    expect(selectItemCount(rehydrated.getState())).toBe(2);
    expect(selectSubtotalMinor(rehydrated.getState())).toBe(1499 + 2099);
  });
});

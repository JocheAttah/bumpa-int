import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { appStorage } from '@/shared/services/storage';
import type { BookSummary } from '@/features/books/types';

export interface CartItem {
  /** Slim snapshot of the book at add time — carts must survive catalogue changes. */
  book: BookSummary;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  addItem: (book: BookSummary) => void;
  removeItem: (bookId: string) => void;
  incrementQuantity: (bookId: string) => void;
  /** Clamps at 1 — removal is an explicit action, never an accidental decrement. */
  decrementQuantity: (bookId: string) => void;
  clearCart: () => void;
}

/** Persist only the book fields the cart needs; never reviews/description blobs. */
function toSummary(book: BookSummary): BookSummary {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    genre: book.genre,
    priceMinor: book.priceMinor,
    currency: book.currency,
    coverUrl: book.coverUrl,
    rating: book.rating,
    ratingCount: book.ratingCount,
  };
}

function setQuantity(items: CartItem[], bookId: string, delta: number): CartItem[] {
  return items.map((item) =>
    item.book.id === bookId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
  );
}

/**
 * Factory so tests can create isolated stores with injected storage;
 * the app uses the `useCartStore` singleton below.
 */
export function createCartStore(storage: StateStorage) {
  return create<CartState>()(
    persist(
      (set) => ({
        items: [],
        addItem: (book) =>
          set((state) => {
            const existing = state.items.find((item) => item.book.id === book.id);
            if (existing) {
              return { items: setQuantity(state.items, book.id, 1) };
            }
            return { items: [...state.items, { book: toSummary(book), quantity: 1 }] };
          }),
        removeItem: (bookId) =>
          set((state) => ({ items: state.items.filter((item) => item.book.id !== bookId) })),
        incrementQuantity: (bookId) =>
          set((state) => ({ items: setQuantity(state.items, bookId, 1) })),
        decrementQuantity: (bookId) =>
          set((state) => ({ items: setQuantity(state.items, bookId, -1) })),
        clearCart: () => set({ items: [] }),
      }),
      {
        name: 'book-nook.cart',
        version: 1,
        storage: createJSONStorage(() => storage),
        partialize: (state) => ({ items: state.items }),
      },
    ),
  );
}

export const useCartStore = createCartStore(appStorage);

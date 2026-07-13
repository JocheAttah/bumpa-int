import type { BookSummary } from '@/features/books/types';

export function makeBook(overrides: Partial<BookSummary> = {}): BookSummary {
  return {
    id: 'bk-001',
    title: 'The Midnight Library',
    author: 'Matt Haig',
    genre: 'Fiction',
    priceMinor: 1499,
    currency: 'USD',
    coverUrl: 'https://example.com/cover.jpg',
    rating: 4.3,
    ratingCount: 210,
    ...overrides,
  };
}

export type Genre =
  'Fiction' | 'Mystery' | 'Sci-Fi' | 'Fantasy' | 'Romance' | 'Biography' | 'History' | 'Self-Help';

/** Shape returned by list endpoints — enough to render a row, nothing more. */
export interface BookSummary {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  /** Integer minor units (cents) — see ADR-006. */
  priceMinor: number;
  currency: string;
  coverUrl: string;
  rating: number;
  ratingCount: number;
}

export interface Review {
  id: string;
  reviewer: string;
  rating: number;
  comment: string;
  date: string;
}

/** Full record returned by GET /books/:id. */
export interface BookDetails extends BookSummary {
  description: string;
  pages: number;
  publishedYear: number;
  isbn: string;
  inStock: boolean;
  reviews: Review[];
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasMore: boolean;
}

import { BOOKS } from './books.data';
import type { BookDetails, BookSummary, Paginated } from '@/features/books/types';

export interface MockResponse {
  status: number;
  data: unknown;
}

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;

/** Explicit pick (not rest-spread) so future detail-only fields never leak into list payloads. */
function toSummary(book: BookDetails): BookSummary {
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

function listBooks(params: Record<string, string>): MockResponse {
  const search = (params.search ?? '').trim().toLowerCase();
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(
      1,
      Number.parseInt(params.pageSize ?? String(DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE,
    ),
  );

  const filtered = search
    ? BOOKS.filter(
        (book) =>
          book.title.toLowerCase().includes(search) || book.author.toLowerCase().includes(search),
      )
    : BOOKS;

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize).map(toSummary);

  const body: Paginated<BookSummary> = {
    items,
    page,
    pageSize,
    totalItems,
    totalPages,
    hasMore: page < totalPages,
  };

  return { status: 200, data: body };
}

function getBook(id: string): MockResponse {
  const book = BOOKS.find((candidate) => candidate.id === id);
  if (!book) {
    return { status: 404, data: { message: `Book ${id} not found` } };
  }
  return { status: 200, data: book };
}

/**
 * Route table for the fake backend. Paths mirror what a real REST service
 * would expose so the app-side API layer stays production-shaped.
 */
export function handleRequest(
  method: string,
  path: string,
  params: Record<string, string>,
): MockResponse {
  if (method === 'GET' && path === '/books') {
    return listBooks(params);
  }

  const detailMatch = method === 'GET' ? path.match(/^\/books\/([^/]+)$/) : null;
  if (detailMatch?.[1]) {
    return getBook(detailMatch[1]);
  }

  return { status: 404, data: { message: `No route for ${method} ${path}` } };
}

import { fetchBook, fetchBooks } from '@/features/books/api';
import { ApiError } from '@/shared/services/http';
import { configureMockApi } from '@/shared/services/mock-api';

// Integration tests: real axios instance → mock adapter → route handlers.
beforeAll(() => {
  configureMockApi({ failureRate: 0, latencyMs: { min: 0, max: 0 } });
});

describe('fetchBooks', () => {
  it('returns the first page with pagination metadata', async () => {
    const result = await fetchBooks();

    expect(result.items).toHaveLength(20);
    expect(result).toMatchObject({
      page: 1,
      pageSize: 20,
      totalItems: 120,
      totalPages: 6,
      hasMore: true,
    });
  });

  it('returns subsequent pages with no overlap', async () => {
    const [pageOne, pageTwo] = await Promise.all([
      fetchBooks({ page: 1 }),
      fetchBooks({ page: 2 }),
    ]);

    const pageOneIds = new Set(pageOne.items.map((book) => book.id));
    expect(pageTwo.items.some((book) => pageOneIds.has(book.id))).toBe(false);
  });

  it('marks the final page as hasMore: false', async () => {
    const lastPage = await fetchBooks({ page: 6 });

    expect(lastPage.hasMore).toBe(false);
    expect(lastPage.items.length).toBeGreaterThan(0);
  });

  it('filters by title or author, case-insensitively', async () => {
    const byTitle = await fetchBooks({ search: 'midnight library' });
    const byAuthor = await fetchBooks({ search: 'EMILY HENRY' });

    expect(byTitle.items.length).toBeGreaterThan(0);
    expect(byTitle.items.every((b) => b.title.toLowerCase().includes('midnight library'))).toBe(
      true,
    );
    expect(byAuthor.items.length).toBeGreaterThan(0);
    expect(byAuthor.items.every((b) => b.author === 'Emily Henry')).toBe(true);
  });

  it('returns an empty page for a search with no matches', async () => {
    const result = await fetchBooks({ search: 'zzz-no-such-book' });

    expect(result.items).toHaveLength(0);
    expect(result.totalItems).toBe(0);
    expect(result.hasMore).toBe(false);
  });

  it('returns prices as integer minor units', async () => {
    const { items } = await fetchBooks();

    expect(items.every((book) => Number.isInteger(book.priceMinor) && book.priceMinor > 0)).toBe(
      true,
    );
  });
});

describe('fetchBook', () => {
  it('returns full details including description and reviews', async () => {
    const book = await fetchBook('bk-001');

    expect(book.id).toBe('bk-001');
    expect(book.description.length).toBeGreaterThan(0);
    expect(book.reviews.length).toBeGreaterThanOrEqual(2);
    expect(book.reviews[0]).toMatchObject({
      id: expect.any(String),
      reviewer: expect.any(String),
      rating: expect.any(Number),
      comment: expect.any(String),
    });
  });

  it('is deterministic across calls (stable mock catalogue)', async () => {
    const [first, second] = await Promise.all([fetchBook('bk-007'), fetchBook('bk-007')]);

    expect(first).toEqual(second);
  });

  it('rejects with a typed NOT_FOUND ApiError for unknown ids', async () => {
    expect.assertions(3);

    try {
      await fetchBook('bk-999');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).code).toBe('NOT_FOUND');
      expect((error as ApiError).status).toBe(404);
    }
  });
});

describe('failure simulation', () => {
  it('surfaces simulated outages as retryable NETWORK ApiErrors', async () => {
    configureMockApi({ failureRate: 1 });
    expect.assertions(2);

    try {
      await fetchBooks();
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).code).toBe('NETWORK');
    } finally {
      configureMockApi({ failureRate: 0 });
    }
  });
});

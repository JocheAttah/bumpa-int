import { httpClient } from '@/shared/services/http';
import type { BookDetails, BookSummary, Paginated } from '@/features/books/types';

export interface FetchBooksParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export async function fetchBooks(
  params: FetchBooksParams = {},
  signal?: AbortSignal,
): Promise<Paginated<BookSummary>> {
  const { data } = await httpClient.get<Paginated<BookSummary>>('/books', { params, signal });
  return data;
}

export async function fetchBook(id: string, signal?: AbortSignal): Promise<BookDetails> {
  const { data } = await httpClient.get<BookDetails>(`/books/${id}`, { signal });
  return data;
}

import { screen, userEvent, waitFor } from '@testing-library/react-native';

import { booksKeys } from '@/features/books/api';
import { BooksListScreen } from '@/features/books/components/BooksListScreen';
import { configureMockApi } from '@/shared/services/mock-api';
import { renderWithProviders } from '@/test/test-utils';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

beforeEach(() => {
  jest.clearAllMocks();
  configureMockApi({ failureRate: 0, latencyMs: { min: 0, max: 0 } });
});

describe('BooksListScreen', () => {
  it('shows the skeleton grid while loading, then the first page of books', async () => {
    await renderWithProviders(<BooksListScreen />);

    expect(screen.getByTestId('books-grid-skeleton')).toBeOnTheScreen();

    expect(await screen.findByText('The Midnight Library')).toBeOnTheScreen();
    expect(screen.queryByTestId('books-grid-skeleton')).not.toBeOnTheScreen();
  });

  it('navigates to the details route and prefetches the book on press', async () => {
    const user = userEvent.setup();
    const { queryClient } = await renderWithProviders(<BooksListScreen />);

    await user.press(await screen.findByText('The Midnight Library'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/book/[id]',
      params: { id: 'bk-001' },
    });

    // fire-and-forget prefetch should land in the cache the details screen reads
    await waitFor(() => {
      expect(queryClient.getQueryData(booksKeys.detail('bk-001'))).toBeDefined();
    });
  });

  it('filters results via debounced search and shows an empty state for no matches', async () => {
    const user = userEvent.setup();
    await renderWithProviders(<BooksListScreen />);
    await screen.findByText('The Midnight Library');

    await user.type(screen.getByTestId('books-search-input'), 'emily henry');

    expect(await screen.findByText('Beach Read')).toBeOnTheScreen();
    // intermediate debounced terms ("e", "em", …) match both authors, so
    // separately wait for the final, narrower term to settle
    await waitFor(() => expect(screen.queryByText('The Midnight Library')).not.toBeOnTheScreen());

    await user.clear(screen.getByTestId('books-search-input'));
    await user.type(screen.getByTestId('books-search-input'), 'zzz-nothing');

    expect(await screen.findByText('No books found')).toBeOnTheScreen();
  });

  it('shows the error state with retry when the API is down, and recovers', async () => {
    configureMockApi({ failureRate: 1 });
    const user = userEvent.setup();
    await renderWithProviders(<BooksListScreen />);

    expect(await screen.findByText('Something went wrong')).toBeOnTheScreen();
    expect(screen.getByText(/offline/i)).toBeOnTheScreen();

    configureMockApi({ failureRate: 0 });
    await user.press(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('The Midnight Library')).toBeOnTheScreen();
  });
});

import { screen, userEvent } from '@testing-library/react-native';

import { BookDetailsScreen } from '@/features/books/components/BookDetailsScreen';
import { configureMockApi } from '@/shared/services/mock-api';
import { renderWithProviders } from '@/test/test-utils';

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
}));

beforeEach(() => {
  configureMockApi({ failureRate: 0, latencyMs: { min: 0, max: 0 } });
});

describe('BookDetailsScreen', () => {
  it('shows a skeleton while fetching, then renders the full book', async () => {
    await renderWithProviders(<BookDetailsScreen id="bk-001" />);

    expect(screen.getByTestId('book-details-skeleton')).toBeOnTheScreen();

    expect(await screen.findByText('The Midnight Library')).toBeOnTheScreen();
    expect(screen.queryByTestId('book-details-skeleton')).not.toBeOnTheScreen();

    expect(screen.getByText(/Matt Haig · Fiction/)).toBeOnTheScreen();
    expect(screen.getByText('$14.99')).toBeOnTheScreen();
    expect(screen.getByText(/staff favourite/)).toBeOnTheScreen();
    expect(screen.getByText(/Reviews \(\d+\)/)).toBeOnTheScreen();
    expect(screen.getByText(/In stock|Out of stock/)).toBeOnTheScreen();
  });

  it('shows the error state when the fetch fails, and recovers on retry', async () => {
    configureMockApi({ failureRate: 1 });
    const user = userEvent.setup();
    await renderWithProviders(<BookDetailsScreen id="bk-001" />);

    expect(await screen.findByText('Something went wrong')).toBeOnTheScreen();

    configureMockApi({ failureRate: 0 });
    await user.press(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('The Midnight Library')).toBeOnTheScreen();
  });

  it('adds the book to the cart from the details screen', async () => {
    const user = userEvent.setup();
    await renderWithProviders(<BookDetailsScreen id="bk-001" />);
    await screen.findByText('The Midnight Library');

    await user.press(screen.getByRole('button', { name: 'Add to cart' }));

    // control morphs into the stepper; fly-to-cart is a silent no-op here (no provider)
    expect(await screen.findByText('In cart')).toBeOnTheScreen();
  });

  it('shows a not-found message for an unknown book id', async () => {
    await renderWithProviders(<BookDetailsScreen id="bk-999" />);

    expect(await screen.findByText(/couldn’t find what you were looking for/i)).toBeOnTheScreen();
  });
});

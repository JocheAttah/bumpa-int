import { act, render, screen, userEvent } from '@testing-library/react-native';

import { CartScreen } from '@/features/cart';
import { useCartStore } from '@/features/cart/store';
import { makeBook } from '@/test/fixtures';

const mockPush = jest.fn();
const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, dismissTo: mockDismissTo }),
}));

beforeEach(async () => {
  jest.clearAllMocks();
  await act(async () => useCartStore.setState({ items: [] }));
});

async function seedCart() {
  await act(async () => {
    useCartStore.getState().addItem(makeBook()); // $14.99
    useCartStore.getState().addItem(makeBook()); // qty 2
    useCartStore.getState().addItem(makeBook({ id: 'bk-002', title: 'Dune', priceMinor: 1599 }));
  });
}

describe('CartScreen', () => {
  it('shows an empty state with a path back to browsing', async () => {
    const user = userEvent.setup();
    await render(<CartScreen />);

    expect(screen.getByText('Your cart is empty')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Browse books' }));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });

  it('renders rows with line totals and the cart subtotal', async () => {
    await seedCart();
    await render(<CartScreen />);

    expect(screen.getByText('The Midnight Library')).toBeOnTheScreen();
    expect(screen.getByText('Dune')).toBeOnTheScreen();
    expect(screen.getByText('$29.98')).toBeOnTheScreen(); // 2 × $14.99 line total
    expect(screen.getByText('Subtotal (3 items)')).toBeOnTheScreen();
    expect(screen.getByText('$45.97')).toBeOnTheScreen(); // 29.98 + 15.99
  });

  it('updates totals when quantities change', async () => {
    const user = userEvent.setup();
    await seedCart();
    await render(<CartScreen />);

    await user.press(screen.getByTestId('increment-bk-002'));

    expect(screen.getByText('Subtotal (4 items)')).toBeOnTheScreen();
    expect(screen.getByText('$61.96')).toBeOnTheScreen();

    await user.press(screen.getByTestId('decrement-bk-001'));

    expect(screen.getByText('Subtotal (3 items)')).toBeOnTheScreen();
    expect(screen.getByText('$46.97')).toBeOnTheScreen();
  });

  it('disables decrement at quantity 1', async () => {
    await seedCart();
    await render(<CartScreen />);

    expect(screen.getByTestId('decrement-bk-002')).toBeDisabled();
    expect(screen.getByTestId('decrement-bk-001')).not.toBeDisabled();
  });

  it('removes an item and falls back to the empty state when the last one goes', async () => {
    const user = userEvent.setup();
    await seedCart();
    await render(<CartScreen />);

    await user.press(screen.getByTestId('remove-bk-001'));
    expect(screen.queryByText('The Midnight Library')).not.toBeOnTheScreen();

    await user.press(screen.getByTestId('remove-bk-002'));
    expect(screen.getByText('Your cart is empty')).toBeOnTheScreen();
  });

  it('navigates to checkout', async () => {
    const user = userEvent.setup();
    await seedCart();
    await render(<CartScreen />);

    await user.press(screen.getByRole('button', { name: 'Proceed to checkout' }));

    expect(mockPush).toHaveBeenCalledWith('/checkout');
  });
});

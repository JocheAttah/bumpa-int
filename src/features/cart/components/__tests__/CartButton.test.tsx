import { act, render, screen } from '@testing-library/react-native';

import { CartButton } from '@/features/cart';
import { useCartStore } from '@/features/cart/store';
import { makeBook } from '@/test/fixtures';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

beforeEach(async () => {
  await act(async () => useCartStore.setState({ items: [] }));
});

describe('CartButton', () => {
  it('shows no badge when the cart is empty', async () => {
    await render(<CartButton />);

    expect(screen.queryByTestId('cart-badge')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('Open cart, empty')).toBeOnTheScreen();
  });

  it('updates the badge as items are added', async () => {
    await render(<CartButton />);

    await act(async () => {
      useCartStore.getState().addItem(makeBook());
      useCartStore.getState().addItem(makeBook());
      useCartStore.getState().addItem(makeBook({ id: 'bk-002' }));
    });

    expect(screen.getByTestId('cart-badge')).toBeOnTheScreen();
    expect(screen.getByText('3')).toBeOnTheScreen();
    expect(screen.getByLabelText('Open cart, 3 items')).toBeOnTheScreen();
  });
});

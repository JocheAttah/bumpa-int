import { act, render, screen, userEvent } from '@testing-library/react-native';

import { AddToCartControl } from '@/features/cart';
import { useCartStore } from '@/features/cart/store';
import { makeBook } from '@/test/fixtures';

beforeEach(async () => {
  await act(async () => useCartStore.setState({ items: [] }));
});

describe('AddToCartControl', () => {
  it('adds the book and morphs into a quantity stepper', async () => {
    const user = userEvent.setup();
    await render(<AddToCartControl book={makeBook()} />);

    await user.press(screen.getByRole('button', { name: 'Add to cart' }));

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(screen.getByText('In cart')).toBeOnTheScreen();
    expect(screen.getByText('1')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeOnTheScreen();
  });

  it('steps quantity up and down from the control', async () => {
    const user = userEvent.setup();
    await render(<AddToCartControl book={makeBook()} />);
    await user.press(screen.getByRole('button', { name: 'Add to cart' }));

    await user.press(screen.getByTestId('increment-bk-001'));
    expect(screen.getByText('2')).toBeOnTheScreen();

    await user.press(screen.getByTestId('decrement-bk-001'));
    expect(screen.getByText('1')).toBeOnTheScreen();
  });

  it('shows a disabled out-of-stock button instead of adding', async () => {
    await render(<AddToCartControl book={makeBook()} disabled />);

    expect(screen.getByRole('button', { name: 'Out of stock' })).toBeDisabled();
  });
});

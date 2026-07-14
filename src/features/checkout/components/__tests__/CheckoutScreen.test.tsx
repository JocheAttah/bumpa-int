import { act, screen, userEvent, within } from '@testing-library/react-native';

import { useCartStore } from '@/features/cart/store';
import { CheckoutScreen } from '@/features/checkout';
import { configureMockApi } from '@/shared/services/mock-api';
import { makeBook } from '@/test/fixtures';
import { renderWithProviders } from '@/test/test-utils';

const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), dismissTo: mockDismissTo }),
}));

beforeEach(async () => {
  jest.clearAllMocks();
  configureMockApi({ failureRate: 0, latencyMs: { min: 0, max: 0 } });
  await act(async () => useCartStore.setState({ items: [] }));
});

async function seedCart() {
  await act(async () => {
    useCartStore.getState().addItem(makeBook()); // $14.99
    useCartStore.getState().addItem(makeBook({ id: 'bk-002', title: 'Dune', priceMinor: 1599 }));
  });
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>, cardNumber: string) {
  await user.type(screen.getByTestId('field-fullName'), 'Ada Lovelace');
  await user.type(screen.getByTestId('field-email'), 'ada@example.com');
  await user.type(screen.getByTestId('field-cardNumber'), cardNumber);
  await user.type(screen.getByTestId('field-expiry'), '1229');
  await user.type(screen.getByTestId('field-cvc'), '123');
}

describe('CheckoutScreen', () => {
  it('guards against an empty cart', async () => {
    await renderWithProviders(<CheckoutScreen />);

    expect(screen.getByText('Nothing to check out')).toBeOnTheScreen();
  });

  it('shows the order summary with the cart total', async () => {
    await seedCart();
    await renderWithProviders(<CheckoutScreen />);

    expect(screen.getByText('1 × The Midnight Library')).toBeOnTheScreen();
    expect(screen.getByText('1 × Dune')).toBeOnTheScreen();
    expect(screen.getByText('Total (2 items)')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Pay $30.98' })).toBeOnTheScreen();
  });

  it('blocks submission and shows field errors for invalid input', async () => {
    const user = userEvent.setup();
    await seedCart();
    await renderWithProviders(<CheckoutScreen />);

    await user.type(screen.getByTestId('field-cardNumber'), '4242 4242 4242 4241'); // bad checksum
    await user.press(screen.getByRole('button', { name: 'Pay $30.98' }));

    expect(await screen.findByText('Name is required')).toBeOnTheScreen();
    expect(screen.getByText('Enter a valid card number')).toBeOnTheScreen();
    expect(screen.getByText('Email is required')).toBeOnTheScreen();
    expect(screen.getByText('Expiry is required')).toBeOnTheScreen();
    expect(screen.getByText('CVC is required')).toBeOnTheScreen();
    // still on the form — nothing was submitted, cart untouched
    expect(screen.queryByTestId('order-confirmation')).not.toBeOnTheScreen();
    expect(useCartStore.getState().items).toHaveLength(2);
  });

  it('completes a successful payment: confirmation shown, cart cleared', async () => {
    const user = userEvent.setup();
    await seedCart();
    await renderWithProviders(<CheckoutScreen />);

    await fillValidForm(user, '4242424242424242');
    await user.press(screen.getByRole('button', { name: 'Pay $30.98' }));

    expect(await screen.findByText('Order confirmed!')).toBeOnTheScreen();
    expect(screen.getByText(/ORD-/)).toBeOnTheScreen();
    expect(useCartStore.getState().items).toHaveLength(0);

    await user.press(screen.getByRole('button', { name: 'Back to books' }));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });

  it('shows the decline error, keeps the form and the cart intact', async () => {
    const user = userEvent.setup();
    await seedCart();
    await renderWithProviders(<CheckoutScreen />);

    await fillValidForm(user, '4000000000000002');
    await user.press(screen.getByRole('button', { name: 'Pay $30.98' }));

    const banner = await screen.findByTestId('payment-error');
    // scope to the banner — the demo-cards hint below the button also says "declined"
    expect(within(banner).getByText(/declined/i)).toBeOnTheScreen();
    // recoverable: form still there with values, cart untouched
    expect(screen.getByTestId('field-cardNumber')).toBeOnTheScreen();
    expect(useCartStore.getState().items).toHaveLength(2);
    expect(screen.queryByTestId('order-confirmation')).not.toBeOnTheScreen();
  });
});

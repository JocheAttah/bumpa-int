import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { useEffect } from 'react';
import { Button } from 'react-native';

import {
  FlyToCartProvider,
  useFlyToCart,
  type Rect,
} from '@/features/cart/animations/FlyToCartProvider';

const FROM: Rect = { x: 10, y: 10, width: 100, height: 150 };
const TARGET: Rect = { x: 300, y: 20, width: 32, height: 32 };

function Launcher({ withTarget }: { withTarget: boolean }) {
  const { fly, registerTarget } = useFlyToCart();

  useEffect(() => {
    if (withTarget) {
      registerTarget(() => Promise.resolve(TARGET));
      return () => registerTarget(null);
    }
    return undefined;
  }, [withTarget, registerTarget]);

  return <Button title="launch" onPress={() => fly('https://example.com/cover.jpg', FROM)} />;
}

describe('FlyToCartProvider', () => {
  it('renders the flying cover overlay when a target is registered', async () => {
    const user = userEvent.setup();
    await render(
      <FlyToCartProvider>
        <Launcher withTarget />
      </FlyToCartProvider>,
    );

    await user.press(screen.getByText('launch'));

    await waitFor(() => expect(screen.getByTestId('fly-to-cart-overlay')).toBeOnTheScreen());
  });

  it('silently skips the flight when no cart button is registered', async () => {
    const user = userEvent.setup();
    await render(
      <FlyToCartProvider>
        <Launcher withTarget={false} />
      </FlyToCartProvider>,
    );

    await user.press(screen.getByText('launch'));

    // give the async measure path a tick to (not) resolve into a flight
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByTestId('fly-to-cart-overlay')).not.toBeOnTheScreen();
  });

  it('is a safe no-op when used without a provider (default context)', async () => {
    const user = userEvent.setup();
    await render(<Launcher withTarget={false} />);

    await user.press(screen.getByText('launch')); // must not throw
    expect(screen.getByText('launch')).toBeOnTheScreen();
  });
});

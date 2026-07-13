import { render, screen, userEvent } from '@testing-library/react-native';

import { Button } from '@/shared/components';

describe('Button', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="Add to cart" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'Add to cart' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="Add to cart" onPress={onPress} disabled />);

    await user.press(screen.getByRole('button', { name: 'Add to cart' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows a spinner instead of the label while loading and blocks presses', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="Pay now" onPress={onPress} loading />);

    expect(screen.getByTestId('button-spinner')).toBeOnTheScreen();
    expect(screen.queryByText('Pay now')).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeBusy();
  });
});

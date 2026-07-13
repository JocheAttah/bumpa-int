import { render, screen } from '@testing-library/react-native';

import { Price } from '@/shared/components';

describe('Price', () => {
  it('renders the formatted amount from minor units', async () => {
    await render(<Price amount={1299} />);

    expect(screen.getByText('$12.99')).toBeOnTheScreen();
  });

  it('renders other currencies', async () => {
    await render(<Price amount={2500} currency="EUR" />);

    expect(screen.getByText('€25.00')).toBeOnTheScreen();
  });

  it('exposes the price to screen readers', async () => {
    await render(<Price amount={1299} />);

    expect(screen.getByLabelText('Price: $12.99')).toBeOnTheScreen();
  });

  it('renders zero as a valid price', async () => {
    await render(<Price amount={0} />);

    expect(screen.getByText('$0.00')).toBeOnTheScreen();
  });
});

import { render, screen, userEvent } from '@testing-library/react-native';

import { BooksListFooter } from '@/features/books/components/BooksListFooter';

describe('BooksListFooter', () => {
  it('shows a spinner while the next page loads', async () => {
    await render(
      <BooksListFooter isFetchingNextPage isFetchNextPageError={false} onRetry={jest.fn()} />,
    );

    expect(screen.getByTestId('load-more-spinner')).toBeOnTheScreen();
  });

  it('offers an inline retry when a next-page fetch fails, without nuking the list', async () => {
    const onRetry = jest.fn();
    const user = userEvent.setup();
    await render(
      <BooksListFooter isFetchingNextPage={false} isFetchNextPageError onRetry={onRetry} />,
    );

    await user.press(screen.getByRole('button', { name: 'Retry loading more books' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders nothing in the idle state', async () => {
    await render(
      <BooksListFooter
        isFetchingNextPage={false}
        isFetchNextPageError={false}
        onRetry={jest.fn()}
      />,
    );

    expect(screen.queryByTestId('load-more-spinner')).not.toBeOnTheScreen();
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});

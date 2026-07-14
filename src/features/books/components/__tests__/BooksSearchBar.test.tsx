import { render, screen, userEvent } from '@testing-library/react-native';

import { BooksSearchBar } from '@/features/books/components/BooksSearchBar';

describe('BooksSearchBar', () => {
  it('propagates typed text', async () => {
    const onChangeText = jest.fn();
    const user = userEvent.setup();
    await render(<BooksSearchBar value="" onChangeText={onChangeText} />);

    await user.type(screen.getByTestId('books-search-input'), 'dune');

    expect(onChangeText).toHaveBeenCalledWith('d');
  });

  it('only shows the clear button when there is text, and it clears', async () => {
    const onChangeText = jest.fn();
    const user = userEvent.setup();
    const { rerender } = await render(<BooksSearchBar value="" onChangeText={onChangeText} />);

    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeOnTheScreen();

    await rerender(<BooksSearchBar value="dune" onChangeText={onChangeText} />);
    await user.press(screen.getByRole('button', { name: 'Clear search' }));

    expect(onChangeText).toHaveBeenCalledWith('');
  });
});

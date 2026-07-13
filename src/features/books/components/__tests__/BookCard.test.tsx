import { render, screen, userEvent } from '@testing-library/react-native';

import { BookCard } from '@/features/books/components/BookCard';
import type { BookSummary } from '@/features/books/types';

const book: BookSummary = {
  id: 'bk-001',
  title: 'The Midnight Library',
  author: 'Matt Haig',
  genre: 'Fiction',
  priceMinor: 1499,
  currency: 'USD',
  coverUrl: 'https://example.com/cover.jpg',
  rating: 4.3,
  ratingCount: 210,
};

describe('BookCard', () => {
  it('renders title, author, formatted price, and rating', async () => {
    await render(<BookCard book={book} onPress={jest.fn()} />);

    expect(screen.getByText('The Midnight Library')).toBeOnTheScreen();
    expect(screen.getByText('Matt Haig')).toBeOnTheScreen();
    expect(screen.getByText('$14.99')).toBeOnTheScreen();
    expect(screen.getByText('★ 4.3')).toBeOnTheScreen();
  });

  it('calls onPress with the book id', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<BookCard book={book} onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: /The Midnight Library by Matt Haig/ }));

    expect(onPress).toHaveBeenCalledWith('bk-001');
  });
});

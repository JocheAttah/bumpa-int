import { mulberry32, seedFromString } from './random';
import type { BookDetails, Genre, Review } from '@/features/books/types';

type Seed = readonly [
  title: string,
  author: string,
  genre: Genre,
  year: number,
  priceMinor: number,
];

// prettier-ignore
const SEEDS: readonly Seed[] = [
  ['The Midnight Library', 'Matt Haig', 'Fiction', 2020, 1499],
  ['Project Hail Mary', 'Andy Weir', 'Sci-Fi', 2021, 1899],
  ['The Silent Patient', 'Alex Michaelides', 'Mystery', 2019, 1299],
  ['Circe', 'Madeline Miller', 'Fantasy', 2018, 1599],
  ['Educated', 'Tara Westover', 'Biography', 2018, 1699],
  ['Atomic Habits', 'James Clear', 'Self-Help', 2018, 2099],
  ['The Song of Achilles', 'Madeline Miller', 'Fantasy', 2011, 1399],
  ['Klara and the Sun', 'Kazuo Ishiguro', 'Sci-Fi', 2021, 1799],
  ['The Thursday Murder Club', 'Richard Osman', 'Mystery', 2020, 1199],
  ['Beach Read', 'Emily Henry', 'Romance', 2020, 1099],
  ['SPQR: A History of Ancient Rome', 'Mary Beard', 'History', 2015, 2299],
  ['The Seven Husbands of Evelyn Hugo', 'Taylor Jenkins Reid', 'Fiction', 2017, 1349],
  ['Dune', 'Frank Herbert', 'Sci-Fi', 1965, 1599],
  ['The Name of the Wind', 'Patrick Rothfuss', 'Fantasy', 2007, 1499],
  ['Gone Girl', 'Gillian Flynn', 'Mystery', 2012, 1249],
  ['The Guns of August', 'Barbara Tuchman', 'History', 1962, 1999],
  ['Steve Jobs', 'Walter Isaacson', 'Biography', 2011, 2199],
  ['Deep Work', 'Cal Newport', 'Self-Help', 2016, 1899],
  ['Red, White & Royal Blue', 'Casey McQuiston', 'Romance', 2019, 1149],
  ['A Little Life', 'Hanya Yanagihara', 'Fiction', 2015, 1799],
  ['The Fifth Season', 'N.K. Jemisin', 'Fantasy', 2015, 1549],
  ['Recursion', 'Blake Crouch', 'Sci-Fi', 2019, 1399],
  ['Big Little Lies', 'Liane Moriarty', 'Mystery', 2014, 1299],
  ['The Wright Brothers', 'David McCullough', 'Biography', 2015, 1849],
  ['Salt, Fat, Acid, Heat', 'Samin Nosrat', 'Self-Help', 2017, 2499],
  ['People We Meet on Vacation', 'Emily Henry', 'Romance', 2021, 1199],
  ['1491', 'Charles C. Mann', 'History', 2005, 1949],
  ['Normal People', 'Sally Rooney', 'Fiction', 2018, 1249],
  ['The Ocean at the End of the Lane', 'Neil Gaiman', 'Fantasy', 2013, 1349],
  ['Dark Matter', 'Blake Crouch', 'Sci-Fi', 2016, 1449],
];

const EDITIONS: readonly { suffix: string; priceDeltaMinor: number }[] = [
  { suffix: '', priceDeltaMinor: 0 },
  { suffix: ' — Paperback', priceDeltaMinor: -400 },
  { suffix: ' — Collector’s Edition', priceDeltaMinor: 1500 },
  { suffix: ' (Illustrated)', priceDeltaMinor: 800 },
];

const DESCRIPTIONS: Record<Genre, string> = {
  Fiction: 'A moving story about the choices that shape a life, told with warmth and precision.',
  Mystery: 'A tightly plotted puzzle where every chapter plants a clue — and a doubt.',
  'Sci-Fi': 'A mind-bending journey to the edge of science and what it means to be human.',
  Fantasy: 'An immersive world of myth and consequence, rendered in luminous prose.',
  Romance: 'A sharp, funny, big-hearted love story you will finish in one sitting.',
  Biography: 'An intimate, rigorously researched portrait of a remarkable life.',
  History: 'A sweeping account that makes the past feel urgent and alive.',
  'Self-Help': 'Practical, evidence-backed ideas you can apply the same day you read them.',
};

const REVIEWERS = ['Amara', 'Ben', 'Chidi', 'Dara', 'Efe', 'Femi', 'Gina', 'Hana', 'Ike', 'Jade'];

const COMMENTS = [
  'Could not put it down — finished it in two days.',
  'The kind of book you press into a friend’s hands.',
  'Slow start, but the second half completely won me over.',
  'Beautifully written. The ending stayed with me for weeks.',
  'Solid read, though the hype set my expectations a bit high.',
  'An instant favourite. I have already reordered a copy as a gift.',
  'Sharp, surprising, and shorter than it looks. Loved it.',
  'Good, not great — but the premise alone is worth the price.',
];

function buildReviews(rng: () => number, bookId: string): Review[] {
  const count = 2 + Math.floor(rng() * 3);
  return Array.from({ length: count }, (_, i) => {
    const rating = 3 + Math.floor(rng() * 3);
    return {
      id: `${bookId}-r${i + 1}`,
      reviewer: REVIEWERS[Math.floor(rng() * REVIEWERS.length)] ?? 'Reader',
      rating,
      comment: COMMENTS[Math.floor(rng() * COMMENTS.length)] ?? '',
      date: new Date(Date.UTC(2025, Math.floor(rng() * 12), 1 + Math.floor(rng() * 28)))
        .toISOString()
        .slice(0, 10),
    };
  });
}

function buildBook(seed: Seed, editionIndex: number, ordinal: number): BookDetails {
  const [title, author, genre, year, priceMinor] = seed;
  const edition = EDITIONS[editionIndex] ?? EDITIONS[0]!;
  const id = `bk-${String(ordinal).padStart(3, '0')}`;
  const rng = mulberry32(seedFromString(id));

  return {
    id,
    title: `${title}${edition.suffix}`,
    author,
    genre,
    priceMinor: Math.max(499, priceMinor + edition.priceDeltaMinor),
    currency: 'USD',
    coverUrl: `https://picsum.photos/seed/${id}/300/450`,
    rating: Math.round((3.2 + rng() * 1.7) * 10) / 10,
    ratingCount: 12 + Math.floor(rng() * 900),
    description: `${DESCRIPTIONS[genre]} ${author}’s ${year} ${genre.toLowerCase()} title remains a staff favourite at The Book Nook.`,
    pages: 180 + Math.floor(rng() * 420),
    publishedYear: year,
    isbn: `978-${String(1000000000 + Math.floor(rng() * 8999999999)).slice(0, 10)}`,
    inStock: rng() > 0.06,
    reviews: buildReviews(rng, id),
  };
}

/**
 * 120 deterministic books (30 titles × 4 editions) — large enough to make
 * pagination and list virtualization meaningful, stable across launches.
 */
export const BOOKS: readonly BookDetails[] = SEEDS.flatMap((seed, seedIndex) =>
  EDITIONS.map((_, editionIndex) =>
    buildBook(seed, editionIndex, seedIndex * EDITIONS.length + editionIndex + 1),
  ),
);

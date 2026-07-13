import { useLocalSearchParams } from 'expo-router';

import { BookDetailsScreen } from '@/features/books/components/BookDetailsScreen';

export default function BookDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Typed routes guarantee `id` for in-app navigation; guard for malformed deep links.
  if (!id) {
    return null;
  }

  return <BookDetailsScreen id={id} />;
}

import { useLocalSearchParams } from 'expo-router';

import { EmptyState, Screen } from '@/shared/components';

/** Placeholder — the full details screen lands in Phase 5. */
export default function BookDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <EmptyState title="Book details" subtitle={`Coming in Phase 5 (book ${id})`} />
    </Screen>
  );
}

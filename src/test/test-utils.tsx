import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';

/**
 * Fresh QueryClient per test — no cache bleed between tests, no retries
 * (tests assert on first failure, not after backoff).
 */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
    },
  });
}

export async function renderWithProviders(ui: React.ReactElement) {
  const queryClient = createTestQueryClient();
  const result = await render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
  return { ...result, queryClient };
}

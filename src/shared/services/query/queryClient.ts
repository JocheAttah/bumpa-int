import { QueryClient } from '@tanstack/react-query';

import { isRetryableError } from '@/shared/services/http';

const MAX_RETRIES = 2;

/**
 * Factory (not a module-level singleton) so each test — and each app root in
 * Fast Refresh — gets an isolated cache.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) => isRetryableError(error) && failureCount < MAX_RETRIES,
      },
    },
  });
}

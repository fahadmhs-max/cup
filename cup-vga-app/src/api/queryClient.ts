import { QueryClient } from '@tanstack/react-query';
import { parseApiError } from './parseApiError';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: (failureCount, error) => {
        const parsed = parseApiError(error);

        if (parsed.status && parsed.status >= 400 && parsed.status < 500) {
          return false;
        }

        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

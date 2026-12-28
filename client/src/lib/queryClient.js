import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // a 4xx answer will not change by asking again; network and server errors might
      retry: (count, error) => !(error.status >= 400 && error.status < 500) && count < 2,
    },
  },
});

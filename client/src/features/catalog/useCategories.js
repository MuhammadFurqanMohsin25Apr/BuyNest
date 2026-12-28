import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client.js';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async ({ signal }) => (await api('/categories', { signal })).data.categories,
    staleTime: 5 * 60_000,
  });
}

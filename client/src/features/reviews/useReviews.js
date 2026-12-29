import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useAuthStore } from '../../stores/authStore.js';

export const useProductReviews = (productId) =>
  useQuery({
    queryKey: ['reviews', productId],
    queryFn: async ({ signal }) => (await api('/reviews', { params: { product: productId }, signal })).data.reviews,
  });

export function useMyReviews(enabled) {
  const userId = useAuthStore((s) => s.user?._id);
  return useQuery({
    queryKey: ['reviews', 'mine', userId],
    queryFn: async ({ signal }) => (await api('/reviews/mine', { signal })).data.reviews,
    enabled: enabled && Boolean(userId),
  });
}

// a review changes the list and the product's average, shown on cards too
function useRefreshRatings() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([['reviews'], ['products'], ['product']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

export function useSaveReview(productId) {
  const refresh = useRefreshRatings();
  return useMutation({
    mutationFn: (body) => api(`/reviews/${productId}`, { method: 'PUT', body }),
    onSuccess: refresh,
  });
}

export function useDeleteReview() {
  const refresh = useRefreshRatings();
  return useMutation({ mutationFn: (id) => api(`/reviews/${id}`, { method: 'DELETE' }), onSuccess: refresh });
}

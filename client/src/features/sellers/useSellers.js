import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useAuthStore } from '../../stores/authStore.js';

export function useMyApplication() {
  const userId = useAuthStore((s) => s.user?._id);
  return useQuery({
    queryKey: ['seller', 'me', userId],
    queryFn: async ({ signal }) => (await api('/sellers/me', { signal })).data.seller,
  });
}

export function useApply() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => api('/sellers/apply', { method: 'POST', body }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['seller'] }),
  });
}

export const useSellerList = (status) =>
  useQuery({
    queryKey: ['admin', 'sellers', status],
    queryFn: async ({ signal }) => (await api('/sellers', { params: { status }, signal })).data.sellers,
  });

export function useSetSellerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => api(`/sellers/${id}/status`, { method: 'PATCH', body: { status } }),
    // suspending a shop hides its products
    onSettled: () =>
      Promise.all([['admin'], ['products'], ['product']].map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
}

export const useSellerOrders = (page) =>
  useQuery({
    queryKey: ['seller', 'orders', page],
    queryFn: async ({ signal }) => {
      const res = await api('/orders/seller', { params: { page }, signal });
      return { orders: res.data.orders, meta: res.meta };
    },
    placeholderData: keepPreviousData,
  });

export function useSetSellerOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => api(`/orders/${id}/seller-status`, { method: 'PATCH', body: { status } }),
    onSettled: () =>
      Promise.all([['seller', 'orders'], ['orders']].map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
}

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';

export function useAdminProducts(params) {
  return useQuery({
    queryKey: ['admin', 'products', params],
    queryFn: async ({ signal }) => {
      const res = await api('/products/admin/all', { params, signal });
      return { products: res.data.products, meta: res.meta };
    },
    placeholderData: keepPreviousData,
  });
}

export function useAdminProduct(id) {
  return useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: async ({ signal }) => (await api(`/products/admin/${id}`, { signal })).data.product,
    enabled: Boolean(id),
    staleTime: 0, // always edit the latest stock
    gcTime: 0,
  });
}

export function useAdminOrders(params) {
  return useQuery({
    queryKey: ['admin', 'orders', params],
    queryFn: async ({ signal }) => {
      const res = await api('/orders', { params, signal });
      return { orders: res.data.orders, meta: res.meta };
    },
    placeholderData: keepPreviousData,
  });
}

// Any admin change can affect the shop, so drop every cached list that might show it.
function useAdminMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () =>
      Promise.all(
        [['admin', 'products'], ['admin', 'orders'], ['products'], ['product'], ['orders'], ['cart']].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }))
      ),
  });
}

export const useSaveProduct = (id) =>
  useAdminMutation((body) => api(id ? `/products/${id}` : '/products', { method: id ? 'PATCH' : 'POST', body }));

export const useSetVisibility = () =>
  useAdminMutation(({ id, isActive }) => api(`/products/${id}`, { method: 'PATCH', body: { isActive } }));

export const useSetOrderStatus = () =>
  useAdminMutation(({ id, status }) => api(`/orders/${id}/status`, { method: 'PATCH', body: { status } }));

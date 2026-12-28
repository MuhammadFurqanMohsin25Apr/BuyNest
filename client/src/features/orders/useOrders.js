import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';

const CONFIRM_POLL_MS = 2000;
const CONFIRM_TRIES = 15; // then we stop asking; the webhook or the sweeper will still settle it

export function useMyOrders(page) {
  return useQuery({
    queryKey: ['orders', 'mine', page],
    queryFn: async ({ signal }) => {
      const res = await api('/orders/mine', { params: { page }, signal });
      return { orders: res.data.orders, meta: res.meta };
    },
    placeholderData: keepPreviousData,
  });
}

// `confirming` polls until the Stripe webhook has marked the order as paid.
export function useOrder(id, { confirming = false } = {}) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: async ({ signal }) => (await api(`/orders/${id}`, { signal })).data.order,
    refetchInterval: (query) => {
      const order = query.state.data;
      const waiting = confirming && order?.paymentStatus === 'unpaid' && order.status === 'pending';
      return waiting && query.state.dataUpdateCount < CONFIRM_TRIES ? CONFIRM_POLL_MS : false;
    },
  });
}

// Ordering and cancelling move stock, so product and cart data are stale afterwards.
export function useRefreshShop() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [['cart'], ['orders'], ['products'], ['product']].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }))
    );
}

export const createPaymentUrl = async (orderId) =>
  (await api(`/payments/orders/${orderId}/session`, { method: 'POST' })).data.url;

export function useCancelOrder(id) {
  const refresh = useRefreshShop();
  return useMutation({
    mutationFn: () => api(`/orders/${id}/cancel`, { method: 'POST' }),
    onSettled: refresh, // also after a 409: the order changed under us
  });
}

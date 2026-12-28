import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useAuthStore } from '../../stores/authStore.js';
import { useGuestCartStore } from '../../stores/guestCartStore.js';

const EMPTY = { items: [], itemCount: 0, subtotal: 0, shipping: 0, total: 0 };

// One cart interface for guests (localStorage + preview API) and logged-in users (database).
export function useCart() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.user?._id);
  const guest = useGuestCartStore();
  const queryClient = useQueryClient();

  const authed = status === 'authed';
  const owner = authed ? userId : 'guest';
  const guestEmpty = !authed && guest.items.length === 0;

  const query = useQuery({
    queryKey: authed ? ['cart', userId] : ['cart', 'guest', guest.items],
    queryFn: async ({ signal }) => {
      const res = authed
        ? await api('/cart', { signal })
        : await api('/cart/preview', { method: 'POST', body: { items: guest.items }, signal });
      return res.data.cart;
    },
    enabled: authed || (status === 'guest' && !guestEmpty),
    // keep the old lines on screen while refetching, but never another owner's cart
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === owner ? previous : undefined,
  });

  // the server says these no longer exist, so forget them
  const removed = query.data?.removed;
  const removeGuestItem = guest.remove;
  useEffect(() => {
    if (!authed) removed?.forEach(removeGuestItem);
  }, [authed, removed, removeGuestItem]);

  const useCartAction = (guestAction, request) =>
    useMutation({
      mutationFn: async (item) => {
        if (!authed) return guestAction(item) ?? null;
        return (await request(item)).data.cart;
      },
      onSuccess: (cart) => cart && queryClient.setQueryData(['cart', userId], cart),
      // the cart on screen may be stale (stock changed, item gone), so fetch it again
      onError: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    });

  const add = useCartAction(guest.add, (body) => api('/cart/items', { method: 'POST', body }));
  const setQty = useCartAction(guest.setQty, (body) => api('/cart/items', { method: 'PATCH', body }));
  const remove = useCartAction(guest.remove, ({ productId, sku }) =>
    api(`/cart/items/${productId}/${encodeURIComponent(sku)}`, { method: 'DELETE' }));

  const cart = guestEmpty ? EMPTY : query.data;
  return {
    cart,
    // the badge for guests comes from the browser, so it updates instantly
    count: authed ? (cart?.itemCount ?? 0) : guest.items.reduce((n, i) => n + i.qty, 0),
    error: guestEmpty ? null : query.error,
    refetch: query.refetch,
    add,
    setQty,
    remove,
    busy: add.isPending || setQty.isPending || remove.isPending || query.isPlaceholderData,
  };
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const MAX_QTY = 10; // same limit as the API

const same = (a, b) => a.productId === b.productId && a.sku === b.sku;

// Only ids and quantities are stored. Titles, prices and stock always come from the server.
export const useGuestCartStore = create(
  persist(
    (set) => ({
      items: [],
      add: ({ productId, sku, qty = 1 }) =>
        set(({ items }) => {
          const found = items.find((i) => same(i, { productId, sku }));
          if (!found) return { items: [...items, { productId, sku, qty: Math.min(qty, MAX_QTY) }] };
          return { items: items.map((i) => (i === found ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i)) };
        }),
      setQty: ({ productId, sku, qty }) =>
        set(({ items }) => ({ items: items.map((i) => (same(i, { productId, sku }) ? { ...i, qty } : i)) })),
      remove: (target) => set(({ items }) => ({ items: items.filter((i) => !same(i, target)) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'buynest-cart' }
  )
);

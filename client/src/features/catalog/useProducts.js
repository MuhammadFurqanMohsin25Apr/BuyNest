import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../../api/client.js';

export function useProducts(params) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async ({ signal }) => {
      const res = await api('/products', { params, signal });
      return { products: res.data.products, meta: res.meta };
    },
    placeholderData: keepPreviousData, // no flash of skeletons while changing filters
  });
}

export function useProduct(slug) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async ({ signal }) => (await api(`/products/${encodeURIComponent(slug)}`, { signal })).data,
  });
}

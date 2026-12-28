import { useEffect } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | BuyNest` : 'BuyNest | Everything you need, all in one nest';
  }, [title]);
}

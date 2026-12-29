import { Link } from 'react-router';
import { useCart } from '../cart/useCart.js';
import { useAuthStore } from '../../stores/authStore.js';
import { useUiStore } from '../../stores/uiStore.js';

// one option: add it right here; several: the shopper has to choose on the product page
export default function QuickAdd({ product }) {
  const { add } = useCart();
  const openCart = useUiStore((s) => s.openCart);
  const checkingSession = useAuthStore((s) => s.status === 'loading');
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const style = 'btn btn-outline mt-3 w-full py-1.5 text-sm';
  if (isAdmin) return null;

  if (product.variants.length > 1) {
    return <Link to={`/product/${product.slug}`} className={style}>Choose options<span className="sr-only"> for {product.title}</span></Link>;
  }
  const [only] = product.variants;
  const soldOut = !only || only.stock === 0;
  return (
    <>
      <button
        type="button"
        className={style}
        disabled={soldOut || add.isPending || checkingSession}
        onClick={() => add.mutate({ productId: product._id, sku: only.sku, qty: 1 }, { onSuccess: openCart })}
      >
        {soldOut ? 'Sold out' : add.isPending ? 'Adding…' : 'Add to cart'}
        <span className="sr-only">: {product.title}</span>
      </button>
      {add.error && <p role="alert" className="mt-1 text-sm text-rust">{add.error.message}</p>}
    </>
  );
}

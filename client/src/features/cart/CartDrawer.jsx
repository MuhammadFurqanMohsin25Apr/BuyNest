import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { formatPrice } from '../../lib/money.js';
import { useUiStore } from '../../stores/uiStore.js';
import CartLine from './CartLine.jsx';
import { useCart } from './useCart.js';

// A native <dialog> gives focus trapping, Escape to close and an inert background for free.
export default function CartDrawer() {
  const { cartOpen, closeCart } = useUiStore();
  const { cart, error, refetch, setQty, remove, busy } = useCart();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (cartOpen && !dialog.open) dialog.showModal();
    if (!cartOpen && dialog.open) dialog.close();
  }, [cartOpen]);

  const actionError = setQty.error || remove.error;

  return (
    <dialog
      ref={ref}
      className="cart-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-oat text-bark"
      aria-labelledby="cart-title"
      onClose={closeCart}
      onClick={(e) => e.target === e.currentTarget && closeCart()} // click on the backdrop
    >
      <div className="flex h-full flex-col border-l border-line">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-title" className="text-2xl">Your cart</h2>
          <button type="button" className="underline underline-offset-4" onClick={closeCart}>
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {error && (
            <p className="py-6" role="alert">
              {error.message}{' '}
              <button type="button" className="underline" onClick={() => refetch()}>Try again</button>
            </p>
          )}
          {actionError && <p className="pt-4 text-sm text-terracotta" role="alert">{actionError.message}</p>}
          {!cart && !error && <CartSkeleton />}
          {cart?.items.length === 0 && (
            <div className="py-10">
              <p className="font-display text-xl">Nothing in the nest yet.</p>
              <Link to="/shop" onClick={closeCart} className="mt-3 inline-block underline underline-offset-4">
                Look around the shop
              </Link>
            </div>
          )}
          <ul>
            {cart?.items.map((line) => (
              <CartLine
                key={`${line.productId}:${line.sku}`}
                line={line}
                busy={busy}
                onQty={setQty.mutate}
                onRemove={remove.mutate}
                onNavigate={closeCart}
              />
            ))}
          </ul>
        </div>

        {cart?.items.length > 0 && (
          <div className="border-t border-line px-5 py-4">
            <dl className="space-y-1 tabular-nums">
              <Row label="Subtotal" value={formatPrice(cart.subtotal)} />
              <Row label="Shipping" value={cart.shipping ? formatPrice(cart.shipping) : 'Free'} />
              <Row label="Total" value={formatPrice(cart.total)} strong />
            </dl>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="mt-4 block bg-moss py-3 font-semibold text-center text-oat hover:bg-bark"
            >
              Check out
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between ${strong ? 'pt-1 text-lg font-semibold' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div aria-label="Loading cart" role="status">
      {[0, 1].map((n) => (
        <div key={n} className="flex animate-pulse gap-4 border-b border-line py-4">
          <div className="aspect-[9/11] w-20 bg-line" />
          <div className="flex-1 space-y-3 pt-1">
            <div className="h-4 w-3/4 bg-line" />
            <div className="h-3 w-1/3 bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

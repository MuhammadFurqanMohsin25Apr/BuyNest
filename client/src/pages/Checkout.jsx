import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { api } from '../api/client.js';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Field from '../components/ui/Field.jsx';
import CartLine from '../features/cart/CartLine.jsx';
import { useCart } from '../features/cart/useCart.js';
import { createPaymentUrl, useRefreshShop } from '../features/orders/useOrders.js';
import { useTitle } from '../hooks/useTitle.js';
import { formatPrice } from '../lib/money.js';
import { useAuthStore } from '../stores/authStore.js';

const METHODS = [
  ['stripe', 'Card', 'Pay now on Stripe’s secure page. Your items are held for 35 minutes.'],
  ['cod', 'Cash on delivery', 'Pay the courier when the parcel arrives.'],
];

export default function Checkout() {
  useTitle('Checkout');
  const user = useAuthStore((s) => s.user);
  const { cart, error, refetch, setQty, remove, busy } = useCart();
  const [method, setMethod] = useState('stripe');
  const navigate = useNavigate();
  const refresh = useRefreshShop();

  const place = useMutation({
    mutationFn: async (shippingAddress) => {
      const res = await api('/orders', { method: 'POST', body: { shippingAddress, paymentMethod: method } });
      const { order } = res.data;
      if (order.paymentMethod === 'cod') return { order };
      // the order exists even if Stripe is unreachable: its page has a "Pay now" button
      return createPaymentUrl(order._id).then(
        (url) => ({ order, url }),
        (payError) => ({ order, payError: payError.message })
      );
    },
    onSuccess: ({ order, url, payError }) => {
      // replace: pressing Back on Stripe lands on the order, not on an empty checkout
      navigate(`/orders/${order._id}`, { replace: true, state: { placed: order.paymentMethod === 'cod', payError } });
      refresh();
      if (url) window.location.assign(url);
    },
    onError: refresh, // e.g. stock ran out: show the cart as it is now
  });

  if (place.isSuccess) return <p role="status">Taking you to your order…</p>;
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (!cart) return <p role="status">Loading your cart…</p>;
  if (cart.items.length === 0) {
    return (
      <div>
        <h1 className="text-4xl">Checkout</h1>
        <p className="mt-4">Your cart is empty.</p>
        {place.error && <p role="alert" className="mt-2 text-terracotta">{place.error.message}</p>}
        <Link to="/shop" className="mt-4 inline-block underline underline-offset-4">Go to the shop</Link>
      </div>
    );
  }

  const onSubmit = (e) => {
    e.preventDefault();
    const address = Object.fromEntries(new FormData(e.currentTarget));
    delete address.paymentMethod;
    if (!address.postalCode) delete address.postalCode;
    place.mutate(address);
  };
  // server errors are keyed like "shippingAddress.phone"
  const fieldError = (name) => place.error?.errors?.[`shippingAddress.${name}`]?.[0];
  const blocked = cart.items.some((line) => line.problem);
  const actionError = setQty.error || remove.error;

  return (
    <>
      <h1 className="text-4xl sm:text-5xl">Checkout</h1>
      <div className="mt-10 grid gap-14 md:grid-cols-[3fr_2fr]">
        <form onSubmit={onSubmit} noValidate>
          <h2 className="text-2xl">Where should it go?</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="fullName" autoComplete="name" defaultValue={user.name} error={fieldError('fullName')} />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={fieldError('phone')} />
            <Field className="sm:col-span-2" label="Street address" name="line1" autoComplete="street-address" error={fieldError('line1')} />
            <Field label="City" name="city" autoComplete="address-level2" error={fieldError('city')} />
            <Field label="Postal code (optional)" name="postalCode" autoComplete="postal-code" error={fieldError('postalCode')} />
            <Field label="Country" name="country" autoComplete="country-name" defaultValue="Pakistan" error={fieldError('country')} />
          </div>

          <fieldset className="mt-10">
            <legend className="font-display text-2xl">How would you like to pay?</legend>
            <div className="mt-4 border-t border-line">
              {METHODS.map(([value, title, detail]) => (
                <label key={value} className="flex cursor-pointer gap-3 border-b border-line py-4">
                  <input type="radio" name="paymentMethod" value={value} checked={method === value} onChange={() => setMethod(value)} className="mt-1 accent-moss" />
                  <span>
                    <span className="block font-medium">{title}</span>
                    <span className="text-sm text-bark/70">{detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {place.error && !place.error.errors && <p role="alert" className="mt-4 text-terracotta">{place.error.message}</p>}
          {blocked && <p role="alert" className="mt-4 text-terracotta">Fix the marked items in your order first.</p>}
          <button
            type="submit"
            disabled={place.isPending || busy || blocked}
            className="mt-6 w-full bg-moss py-3 font-semibold text-oat hover:bg-bark disabled:opacity-50"
          >
            {place.isPending ? 'Placing your order…' : method === 'stripe' ? `Pay ${formatPrice(cart.total)}` : 'Place order'}
          </button>
        </form>

        <section aria-label="Order summary" className="md:border-l md:border-line md:pl-10">
          <h2 className="text-2xl">Your order</h2>
          {actionError && <p role="alert" className="mt-2 text-sm text-terracotta">{actionError.message}</p>}
          <ul>
            {cart.items.map((line) => (
              <CartLine key={`${line.productId}:${line.sku}`} line={line} busy={busy || place.isPending} onQty={setQty.mutate} onRemove={remove.mutate} />
            ))}
          </ul>
          <dl className="mt-4 space-y-1 tabular-nums">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{cart.shipping ? formatPrice(cart.shipping) : 'Free'}</dd></div>
            <div className="flex justify-between pt-1 text-lg font-semibold"><dt>Total</dt><dd>{formatPrice(cart.total)}</dd></div>
          </dl>
          {method === 'stripe' && (
            <p className="mt-6 border border-line p-3 text-sm">
              Demo store: use card 4242 4242 4242 4242, any future date and any CVC.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import { formatDate, paymentLabel, STATUS_LABELS } from '../features/orders/labels.js';
import RateItem from '../features/reviews/RateItem.jsx';
import { useMyReviews } from '../features/reviews/useReviews.js';
import OrderProgress from '../features/orders/OrderProgress.jsx';
import { createPaymentUrl, useCancelOrder, useOrder } from '../features/orders/useOrders.js';
import { useTitle } from '../hooks/useTitle.js';
import { sized } from '../lib/image.js';
import { formatPrice } from '../lib/money.js';
import NotFound from './NotFound.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  // the key resets buttons and messages when moving between orders
  return <Order key={id} id={id} />;
}

function Order({ id }) {
  const [params] = useSearchParams();
  const returned = params.get('payment'); // set by Stripe's redirect; never proof of payment
  const { state } = useLocation();
  const { data: order, error, isPending, refetch } = useOrder(id, { confirming: returned === 'success' });
  useTitle(order?.orderNumber);

  const delivered = order?.status === 'delivered';
  const { data: myReviews } = useMyReviews(delivered);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const cancel = useCancelOrder(id);
  const pay = useMutation({
    mutationFn: () => createPaymentUrl(id),
    onSuccess: (url) => window.location.assign(url),
    onError: () => refetch(),
  });
  // coming back with the browser's Back button can restore a frozen "Opening…" button
  const resetPay = pay.reset;
  useEffect(() => {
    const onShow = (e) => e.persisted && resetPay();
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [resetPay]);

  if (isPending) return <p role="status">Loading your order…</p>;
  if (error?.status === 404 || error?.status === 400) return <NotFound />;
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;

  const unpaidOnline = order.paymentMethod === 'stripe' && order.paymentStatus === 'unpaid' && order.status === 'pending';
  const cancellable = ['pending', 'processing'].includes(order.status)
    && !order.items.some((i) => ['shipped', 'delivered'].includes(i.status));
  const marketplace = order.items.some((i) => i.seller); // show who sends what

  let notice = null;
  if (order.status === 'cancelled') {
    notice = order.paymentStatus === 'refund_due'
      ? 'This order was cancelled. Your payment will be refunded.'
      : 'This order was cancelled.';
  } else if (returned === 'success' && order.paymentStatus === 'paid') notice = 'Payment received. Thank you!';
  else if (returned === 'success' && unpaidOnline) notice = 'Confirming your payment. This page updates on its own.';
  else if (state?.placed) notice = 'Thank you, your order is placed.';
  else if (unpaidOnline) {
    notice = `Not paid yet. Your items are held until ${new Date(order.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`;
  }

  return (
    <>
      <Link to="/orders" className="text-sm underline underline-offset-4">All orders</Link>
      <h1 className="mt-3 text-4xl">{order.orderNumber}</h1>
      <p className="mt-2 text-sm">
        {formatDate(order.createdAt)} · {STATUS_LABELS[order.status]} · {paymentLabel(order)}
      </p>
      <OrderProgress order={order} />
      {delivered && <p className="mt-6 border-l-2 border-moss pl-4 text-lg">Delivered. How was it? Rate your items below.</p>}
      {notice && <p role="status" className="mt-6 border-l-2 border-moss pl-4 text-lg">{notice}</p>}
      {state?.payError && unpaidOnline && <p role="alert" className="mt-3 text-rust">{state.payError}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {/* hidden while a fresh payment is being confirmed, so nobody pays twice */}
        {unpaidOnline && returned !== 'success' && (
          <button type="button" onClick={() => pay.mutate()} disabled={pay.isPending || pay.isSuccess} className="btn btn-primary px-6 py-3">
            {pay.isPending || pay.isSuccess ? 'Opening payment…' : 'Pay now'}
          </button>
        )}
        {cancellable && !confirmingCancel && (
          <button type="button" className="underline underline-offset-4" onClick={() => setConfirmingCancel(true)}>
            Cancel order
          </button>
        )}
        {cancellable && confirmingCancel && (
          <>
            <span>Cancel {order.orderNumber}?</span>
            <button type="button" disabled={cancel.isPending} onClick={() => cancel.mutate()} className="btn border-rust py-1 text-rust hover:bg-rust hover:text-oat disabled:opacity-50">
              {cancel.isPending ? 'Cancelling…' : 'Yes, cancel it'}
            </button>
            <button type="button" className="underline underline-offset-4" onClick={() => setConfirmingCancel(false)}>
              Keep it
            </button>
          </>
        )}
      </div>
      {(pay.error || cancel.error) && <p role="alert" className="mt-3 text-rust">{(pay.error || cancel.error).message}</p>}

      <div className="mt-10 grid gap-12 md:grid-cols-[3fr_2fr]">
        <section aria-label="Items">
          <ul className="border-t border-line">
            {order.items.map((item) => (
              <li key={item.sku} className="flex gap-4 border-b border-line py-4">
                <img src={sized(item.image, 160)} alt="" className="aspect-[9/11] w-20 bg-line object-cover" />
                <div className="flex-1">
                  <p className="font-display">{item.title}</p>
                  <p className="text-sm text-bark/70">{item.variantLabel} · {item.qty} × {formatPrice(item.unitPrice)}</p>
                  {marketplace && (
                    <p className="text-sm">
                      Sold by {item.seller?.shopName ?? 'BuyNest'} · <span className="font-semibold">{STATUS_LABELS[item.status ?? order.status]}</span>
                    </p>
                  )}
                  {/* one form per product, even if it was bought in two options */}
                  {delivered && myReviews && order.items.findIndex((i) => i.product === item.product) === order.items.indexOf(item) && (
                    <RateItem productId={item.product} title={item.title} existing={myReviews.find((r) => r.product === item.product)} />
                  )}
                </div>
                <span className="tabular-nums">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 tabular-nums">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping ? formatPrice(order.shipping) : 'Free'}</dd></div>
            <div className="flex justify-between pt-1 text-lg font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>

        <div>
          <h2 className="text-2xl">Delivering to</h2>
          <address className="mt-3 not-italic leading-relaxed">
            {order.shippingAddress.fullName}<br />
            {order.shippingAddress.line1}<br />
            {[order.shippingAddress.city, order.shippingAddress.postalCode].filter(Boolean).join(' ')}<br />
            {order.shippingAddress.country}<br />
            {order.shippingAddress.phone}
          </address>
          <h2 className="mt-8 text-2xl">History</h2>
          <ol className="mt-3 border-l border-line pl-4">
            {order.statusHistory.map((entry) => (
              <li key={`${entry.status}-${entry.at}`} className="py-1">
                {STATUS_LABELS[entry.status]} <span className="text-sm text-bark/70">{formatDate(entry.at)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

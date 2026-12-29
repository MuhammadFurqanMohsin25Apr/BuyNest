import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import { useAdminOrders, useSetOrderStatus } from '../../features/admin/useAdmin.js';
import Pagination from '../../features/catalog/Pagination.jsx';
import { formatDate, paymentLabel, STATUS_LABELS } from '../../features/orders/labels.js';
import { useTitle } from '../../hooks/useTitle.js';
import { formatPrice } from '../../lib/money.js';

// mirrors the API's rules; the API still enforces them
const NEXT = { pending: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] };
const ACTIONS = { processing: 'Start packing', shipped: 'Mark shipped', delivered: 'Mark delivered', cancelled: 'Cancel order' };

export default function AdminOrders() {
  useTitle('Admin · Deliveries');
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const status = Object.hasOwn(STATUS_LABELS, params.get('status') ?? '') ? params.get('status') : '';
  const { data, error, isPending, refetch } = useAdminOrders({ page, status, limit: 20 });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Deliveries</h1>
        <label className="text-sm">
          Status{' '}
          <select value={status} onChange={(e) => setParams(e.target.value ? { status: e.target.value } : {})} className="select min-w-48">
            <option value="">All</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      {isPending && <p role="status" className="mt-6">Loading orders…</p>}
      {error && <ErrorMessage error={error} onRetry={refetch} />}
      {data?.orders.length === 0 && <p className="mt-6">No orders here.</p>}
      {data?.orders.length > 0 && (
        <ul className="mt-6 border-t border-line">
          {data.orders.map((order) => <OrderRow key={order._id} order={order} />)}
        </ul>
      )}
      {data && (
        <Pagination page={page} pages={data.meta.pages} hrefFor={(n) => `?${new URLSearchParams({ ...(status && { status }), ...(n > 1 && { page: n }) })}`} />
      )}
    </>
  );
}

function OrderRow({ order }) {
  const setStatus = useSetOrderStatus();
  const [confirming, setConfirming] = useState(false);
  const unpaidOnline = order.paymentMethod === 'stripe' && order.paymentStatus === 'unpaid';
  const own = order.items.find((i) => !i.seller);
  const ownStatus = own ? (own.status ?? order.status) : null;
  const sent = order.items.some((i) => ['shipped', 'delivered'].includes(i.status));
  const actions = [
    ...(own && order.status !== 'cancelled' && !unpaidOnline ? NEXT[ownStatus].filter((to) => to !== 'cancelled') : []),
    ...(NEXT[order.status].includes('cancelled') && !sent ? ['cancelled'] : []),
  ];
  const address = order.shippingAddress;

  const run = (to) => {
    if (to === 'cancelled' && !confirming) return setConfirming(true);
    setConfirming(false);
    setStatus.mutate({ id: order._id, status: to });
  };

  return (
    <li className="border-b border-line py-4">
      <div className="grid gap-2 sm:grid-cols-4">
        <span>
          <span className="block font-display text-lg">{order.orderNumber}</span>
          <span className="text-sm">{formatDate(order.createdAt)}</span>
        </span>
        <span className="text-sm">
          {order.user?.name ?? 'Deleted account'}
          <span className="block text-bark/70">{order.user?.email}</span>
        </span>
        <span className="text-sm">
          {STATUS_LABELS[order.status]}
          <span className={`block ${order.paymentStatus === 'refund_due' ? 'font-semibold text-rust' : 'text-bark/70'}`}>{paymentLabel(order)}</span>
        </span>
        <span className="tabular-nums sm:text-right">{formatPrice(order.total)}</span>
      </div>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer underline underline-offset-4">Items and address</summary>
        <ul className="mt-2">
          {order.items.map((i) => (
            <li key={i.sku}>
              {i.qty} × {i.title} ({i.variantLabel}) · {i.seller?.shopName ?? 'BuyNest'}: {STATUS_LABELS[i.status ?? order.status]}
            </li>
          ))}
        </ul>
        <p className="mt-2">{address.fullName}, {address.line1}, {address.city}, {address.country}. {address.phone}</p>
      </details>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {actions.map((to) => (
          <button
            key={to}
            type="button"
            disabled={setStatus.isPending}
            onClick={() => run(to)}
            className={`btn py-1 text-sm ${to === 'cancelled' ? 'border-rust text-rust hover:bg-rust hover:text-oat disabled:opacity-40' : 'btn-outline'}`}
          >
            {to === 'cancelled' && confirming ? 'Confirm cancel' : ACTIONS[to]}
          </button>
        ))}
        {confirming && <button type="button" className="text-sm underline" onClick={() => setConfirming(false)}>Keep it</button>}
      </div>
      {setStatus.error && <p role="alert" className="mt-2 text-sm text-rust">{setStatus.error.message}</p>}
    </li>
  );
}

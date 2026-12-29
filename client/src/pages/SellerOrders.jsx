import { useSearchParams } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Pagination from '../features/catalog/Pagination.jsx';
import { formatDate, paymentLabel, STATUS_LABELS } from '../features/orders/labels.js';
import { useSellerOrders, useSetSellerOrderStatus } from '../features/sellers/useSellers.js';
import { useTitle } from '../hooks/useTitle.js';
import { formatPrice } from '../lib/money.js';

const NEXT = { pending: ['processing', 'Start packing'], processing: ['shipped', 'Mark shipped'], shipped: ['delivered', 'Mark delivered'] };

export default function SellerOrders() {
  useTitle('My shop · Orders');
  const [params] = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const { data, error, isPending, refetch } = useSellerOrders(page);

  return (
    <>
      <h1 className="text-3xl">Orders</h1>
      {data && (
        <p className="mt-2">
          Delivered sales: <strong className="tabular-nums">{formatPrice(data.meta.deliveredSales)}</strong> from {data.meta.deliveredItems} {data.meta.deliveredItems === 1 ? 'item' : 'items'}
        </p>
      )}
      {isPending && <p role="status" className="mt-6">Loading orders…</p>}
      {error && <ErrorMessage error={error} onRetry={refetch} />}
      {data?.orders.length === 0 && <p className="mt-6">No orders for your products yet.</p>}
      {data?.orders.length > 0 && (
        <ul className="mt-6 border-t border-line">
          {data.orders.map((order) => <Row key={order._id} order={order} />)}
        </ul>
      )}
      {data && <Pagination page={page} pages={data.meta.pages} hrefFor={(n) => (n > 1 ? `?page=${n}` : '?')} />}
    </>
  );
}

function Row({ order }) {
  const setStatus = useSetSellerOrderStatus();
  const next = NEXT[order.status];
  const address = order.shippingAddress;
  return (
    <li className="border-b border-line py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-lg">{order.orderNumber}</span>
        <span className="text-sm">{formatDate(order.createdAt)} · {STATUS_LABELS[order.status]} · {paymentLabel(order)}</span>
        <span className="tabular-nums">{formatPrice(order.total)}</span>
      </div>
      <ul className="mt-2 text-sm">
        {order.items.map((i) => <li key={i.sku}>{i.qty} × {i.title} ({i.variantLabel})</li>)}
      </ul>
      <p className="mt-2 text-sm">Send to: {address.fullName}, {address.line1}, {address.city}, {address.country}. {address.phone}</p>
      {next && (
        <button type="button" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: order._id, status: next[0] })} className="btn btn-outline mt-3 py-1 text-sm">
          {next[1]}
        </button>
      )}
      {setStatus.error && <p role="alert" className="mt-2 text-sm text-rust">{setStatus.error.message}</p>}
    </li>
  );
}

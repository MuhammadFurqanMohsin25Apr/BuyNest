import { Link, useSearchParams } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Pagination from '../features/catalog/Pagination.jsx';
import { formatDate, paymentLabel, STATUS_LABELS } from '../features/orders/labels.js';
import { useMyOrders } from '../features/orders/useOrders.js';
import { useTitle } from '../hooks/useTitle.js';
import { formatPrice } from '../lib/money.js';

export default function Orders() {
  useTitle('Your orders');
  const [params] = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const { data, error, isPending, refetch } = useMyOrders(page);

  return (
    <>
      <h1 className="text-4xl sm:text-5xl">Your orders</h1>
      <div className="mt-8">
        {isPending && (
          <div role="status" aria-label="Loading orders" className="animate-pulse space-y-3">
            {[0, 1, 2].map((n) => <div key={n} className="h-16 bg-line" />)}
          </div>
        )}
        {error && <ErrorMessage error={error} onRetry={refetch} />}
        {data?.orders.length === 0 && (
          <div>
            <p>No orders yet.</p>
            <Link to="/shop" className="mt-3 inline-block underline underline-offset-4">Find something for the nest</Link>
          </div>
        )}
        {data?.orders.length > 0 && (
          <ul className="border-t border-line">
            {data.orders.map((order) => (
              <li key={order._id} className="border-b border-line">
                <Link to={`/orders/${order._id}`} className="grid grid-cols-2 gap-2 py-5 hover:text-moss sm:grid-cols-4">
                  <span>
                    <span className="block font-display text-lg">{order.orderNumber}</span>
                    <span className="text-sm">{formatDate(order.createdAt)}</span>
                  </span>
                  <span>{STATUS_LABELS[order.status]}</span>
                  <span>{paymentLabel(order)}</span>
                  <span className="tabular-nums sm:text-right">{formatPrice(order.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination page={page} pages={data.meta.pages} hrefFor={(n) => `?page=${n}`} />}
      </div>
    </>
  );
}

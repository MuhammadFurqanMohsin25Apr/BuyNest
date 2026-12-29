import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../../api/client.js';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import { formatDate } from '../../features/orders/labels.js';
import Stars from '../../features/reviews/Stars.jsx';
import { useDeleteReview } from '../../features/reviews/useReviews.js';
import { useTitle } from '../../hooks/useTitle.js';

export default function AdminFeedback() {
  useTitle('Admin · Feedback');
  const { data: reviews, error, isPending, refetch } = useQuery({
    queryKey: ['reviews', 'all'],
    queryFn: async ({ signal }) => (await api('/reviews/all', { signal })).data.reviews,
  });
  const remove = useDeleteReview();

  return (
    <>
      <h1 className="text-3xl">Customer feedback</h1>
      {remove.error && <p role="alert" className="mt-4 text-rust">{remove.error.message}</p>}
      {isPending && <p role="status" className="mt-6">Loading feedback…</p>}
      {error && <ErrorMessage error={error} onRetry={refetch} />}
      {reviews?.length === 0 && <p className="mt-6">No reviews yet. They appear after buyers rate delivered orders.</p>}
      {reviews?.length > 0 && (
        <ul className="mt-6 border-t border-line">
          {reviews.map((r) => (
            <li key={r._id} className="border-b border-line py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars value={r.rating} />
                <span className="text-sm text-bark/70">{formatDate(r.createdAt)}</span>
              </div>
              <p className="mt-1">
                {r.product ? <Link to={`/product/${r.product.slug}`} className="font-display hover:text-moss">{r.product.title}</Link> : 'Removed product'}
                <span className="text-sm"> · {r.product?.seller?.shopName ?? 'BuyNest'}</span>
              </p>
              <p className="text-sm text-bark/70">{r.user?.name} · {r.user?.email}</p>
              {r.comment && <p className="mt-2 max-w-prose whitespace-pre-line">{r.comment}</p>}
              <button type="button" className="mt-2 text-sm underline" disabled={remove.isPending} onClick={() => remove.mutate(r._id)}>
                Remove review
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

import { formatDate } from '../orders/labels.js';
import { useAuthStore } from '../../stores/authStore.js';
import Stars from './Stars.jsx';
import { useDeleteReview, useProductReviews } from './useReviews.js';

export default function ProductReviews({ product }) {
  const { data: reviews, error } = useProductReviews(product._id);
  const user = useAuthStore((s) => s.user);
  const remove = useDeleteReview();

  return (
    <section id="reviews" className="mt-24 border-t border-line pt-10">
      <h2 className="text-3xl">What buyers say</h2>
      {product.ratingCount > 0 && (
        <p className="mt-3">
          <Stars value={product.ratingAvg} className="text-xl" />{' '}
          {product.ratingAvg} out of 5, from {product.ratingCount} {product.ratingCount === 1 ? 'review' : 'reviews'}
        </p>
      )}
      {error && <p role="alert" className="mt-4 text-rust">{error.message}</p>}
      {reviews?.length === 0 && (
        <p className="mt-4">No reviews yet. If you buy it, you can rate it from your order once it is delivered.</p>
      )}
      <ul className="mt-4 divide-y divide-line">
        {reviews?.map((r) => (
          <li key={r._id} className="py-5">
            <Stars value={r.rating} />
            <p className="mt-1 text-sm text-bark/70">{r.author} · Verified buyer · {formatDate(r.createdAt)}</p>
            {r.comment && <p className="mt-2 max-w-prose whitespace-pre-line">{r.comment}</p>}
            {(user?.role === 'admin' || (user && user._id === r.userId)) && (
              <button type="button" className="mt-2 text-sm underline" disabled={remove.isPending} onClick={() => remove.mutate(r._id)}>
                Remove review
              </button>
            )}
          </li>
        ))}
      </ul>
      {remove.error && <p role="alert" className="mt-2 text-rust">{remove.error.message}</p>}
    </section>
  );
}

import { useState } from 'react';
import { useSaveReview } from './useReviews.js';

export default function ReviewForm({ productId, existing, onDone }) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? '');
  const save = useSaveReview(productId);

  const submit = (e) => {
    e.preventDefault();
    save.mutate({ rating: rating || undefined, comment }, { onSuccess: onDone });
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <fieldset>
        <legend className="text-sm">Your rating</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="rounded-md px-1 text-3xl leading-none has-focus-visible:outline-2 has-focus-visible:outline-moss">
              <input type="radio" name={`rating-${productId}`} value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <span aria-hidden="true" className={n <= rating ? 'text-terracotta' : 'text-line'}>★</span>
              <span className="sr-only">{n} {n === 1 ? 'star' : 'stars'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm">
        Your feedback (optional)
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} rows={3} className="mt-1 w-full border border-line bg-transparent px-3 py-2" />
      </label>
      {save.error && (
        <p role="alert" className="text-sm text-rust">{Object.values(save.error.errors ?? {})[0]?.[0] ?? save.error.message}</p>
      )}
      <div className="flex items-center gap-4">
        <button type="submit" disabled={save.isPending} className="btn btn-primary">{save.isPending ? 'Saving…' : existing ? 'Update review' : 'Send review'}</button>
        <button type="button" className="text-sm underline underline-offset-4" onClick={onDone}>Close</button>
      </div>
    </form>
  );
}

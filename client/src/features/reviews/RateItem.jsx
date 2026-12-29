import { useState } from 'react';
import ReviewForm from './ReviewForm.jsx';
import Stars from './Stars.jsx';

// sits under a delivered order line
export default function RateItem({ productId, title, existing }) {
  const [open, setOpen] = useState(false);
  if (open) return <ReviewForm productId={productId} existing={existing} onDone={() => setOpen(false)} />;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
      {existing && <Stars value={existing.rating} />}
      <button type="button" className="btn btn-outline px-3 py-1 text-sm" onClick={() => setOpen(true)}>
        {existing ? 'Edit review' : 'Rate this product'}
        <span className="sr-only">: {title}</span>
      </button>
    </div>
  );
}

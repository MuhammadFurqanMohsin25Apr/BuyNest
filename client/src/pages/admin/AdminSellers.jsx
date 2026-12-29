import { useState } from 'react';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import { useSellerList, useSetSellerStatus } from '../../features/sellers/useSellers.js';
import { useTitle } from '../../hooks/useTitle.js';

const LABELS = { pending: 'Waiting', approved: 'Approved', rejected: 'Not approved' };

export default function AdminSellers() {
  useTitle('Admin · Sellers');
  const [status, setStatus] = useState('');
  const { data: sellers, error, isPending, refetch } = useSellerList(status);
  const change = useSetSellerStatus();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Sellers</h1>
        <label className="text-sm">
          Status{' '}
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="select min-w-48">
            <option value="">All</option>
            {Object.entries(LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      {change.error && <p role="alert" className="mt-4 text-rust">{change.error.message}</p>}
      {isPending && <p role="status" className="mt-6">Loading sellers…</p>}
      {error && <ErrorMessage error={error} onRetry={refetch} />}
      {sellers?.length === 0 && <p className="mt-6">No applications here.</p>}
      {sellers?.length > 0 && (
        <ul className="mt-6 border-t border-line">
          {sellers.map((s) => (
            <li key={s._id} className="flex flex-wrap items-start justify-between gap-4 border-b border-line py-4">
              <div className="min-w-60 flex-1">
                <p className="font-display text-lg">{s.shopName}</p>
                <p className="text-sm text-bark/70">{s.user?.name} · {s.user?.email} · {s.phone} · {s.city}</p>
                <p className="mt-1 max-w-prose text-sm">{s.about}</p>
                <p className="mt-1 text-sm font-semibold">{LABELS[s.status]}</p>
                {s.status !== 'pending' && (
                  <p className="mt-1 text-sm tabular-nums">
                    {s.stats.products} products · {s.stats.waiting} items to deliver · {s.stats.delivered} delivered ·{' '}
                    {s.stats.rating ? `${s.stats.rating} stars from ${s.stats.reviews}` : 'no reviews yet'}
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                {s.status !== 'approved' && (
                  <button type="button" disabled={change.isPending} onClick={() => change.mutate({ id: s._id, status: 'approved' })} className="btn btn-outline py-1 text-sm">
                    Approve
                  </button>
                )}
                {s.status !== 'rejected' && (
                  <button type="button" disabled={change.isPending} onClick={() => change.mutate({ id: s._id, status: 'rejected' })} className="btn border-rust py-1 text-sm text-rust hover:bg-rust hover:text-oat disabled:opacity-40">
                    {s.status === 'approved' ? 'Suspend' : 'Reject'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

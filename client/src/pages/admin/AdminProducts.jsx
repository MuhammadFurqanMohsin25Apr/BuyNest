import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import { useAdminProducts, useSetVisibility } from '../../features/admin/useAdmin.js';
import Pagination from '../../features/catalog/Pagination.jsx';
import { useDashboardBase } from '../../features/sellers/useDashboardBase.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useTitle } from '../../hooks/useTitle.js';
import { sized } from '../../lib/image.js';
import { formatPrice } from '../../lib/money.js';

export default function AdminProducts() {
  useTitle('Products');
  const base = useDashboardBase();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const lowStock = params.get('lowStock') === 'true';
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search.trim());
  const { data, error, isPending, refetch } = useAdminProducts({
    page,
    search: debounced,
    lowStock: lowStock ? 'true' : undefined,
  });
  const visibility = useSetVisibility();

  const href = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    return `?${next}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Products</h1>
        <Link to={`${base}/products/new`} className="btn btn-primary">Add product</Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <input
          type="search"
          value={search}
          maxLength={80}
          onChange={(e) => {
            setSearch(e.target.value);
            if (page > 1) setParams((p) => { p.delete('page'); return p; }, { replace: true });
          }}
          placeholder="Search by title"
          aria-label="Search by title"
          className="w-full border border-line bg-transparent px-3 py-2 sm:w-72"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-moss" checked={lowStock} onChange={(e) => setParams(e.target.checked ? { lowStock: 'true' } : {})} />
          Low stock only
          {data && <span className="text-rust">({data.meta.lowStockCount} to restock)</span>}
        </label>
      </div>

      {visibility.error && <p role="alert" className="mt-4 text-rust">{visibility.error.message}</p>}
      {isPending && <p role="status" className="mt-6">Loading products…</p>}
      {error && <ErrorMessage error={error} onRetry={refetch} />}
      {data?.products.length === 0 && <p className="mt-6">No products match.</p>}

      {data?.products.length > 0 && (
        <ul className="mt-6 border-t border-line">
          {data.products.map((p) => (
            <li key={p._id} className="flex flex-wrap items-center gap-4 border-b border-line py-3">
              <img src={sized(p.images[0], 120)} alt="" className="aspect-[9/11] w-14 bg-line object-cover" />
              <div className="min-w-40 flex-1">
                <p className="font-display">{p.title}</p>
                <p className="text-sm text-bark/70">
                  {p.category?.name} · {formatPrice(p.price)}
                  {!p.isActive && <span className="ml-2 border border-bark px-1.5">Hidden</span>}
                </p>
              </div>
              <ul className="flex flex-wrap gap-2 text-sm">
                {p.variants.map((v) => (
                  <li key={v.sku} className={`border px-2 py-0.5 ${v.stock <= data.meta.lowStockAt ? 'border-terracotta text-rust' : 'border-line'}`}>
                    {v.label}: {v.stock}
                  </li>
                ))}
              </ul>
              <div className="flex gap-4 text-sm">
                <Link to={`${base}/products/${p._id}`} className="underline underline-offset-4">Edit</Link>
                <button
                  type="button"
                  disabled={visibility.isPending}
                  onClick={() => visibility.mutate({ id: p._id, isActive: !p.isActive })}
                  className="underline underline-offset-4 disabled:opacity-40"
                >
                  {p.isActive ? 'Hide' : 'Show'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination page={page} pages={data.meta.pages} hrefFor={(n) => href({ page: n > 1 ? n : '' })} />}
    </>
  );
}

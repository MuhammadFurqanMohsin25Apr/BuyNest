import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Pagination from '../features/catalog/Pagination.jsx';
import ProductGrid, { GridSkeleton } from '../features/catalog/ProductGrid.jsx';
import ShopFilters from '../features/catalog/ShopFilters.jsx';
import { useCategories } from '../features/catalog/useCategories.js';
import { useProducts } from '../features/catalog/useProducts.js';
import { useTitle } from '../hooks/useTitle.js';

const PAGE_SIZE = 12;
// prices are dollars in the URL and cents in the API
const toCents = (value) => (value && Number(value) >= 0 ? Math.round(Number(value) * 100) : undefined);

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const filters = {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    min: params.get('min') ?? '',
    max: params.get('max') ?? '',
    sort: ['price_asc', 'price_desc'].includes(params.get('sort')) ? params.get('sort') : 'newest',
  };
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);

  const withChanges = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === 'newest' || (key === 'page' && value === 1)) next.delete(key);
      else next.set(key, value);
    }
    return next;
  };
  // any filter change starts again from page 1
  const update = (changes, options) => setParams(withChanges({ ...changes, page: 1 }), options);

  const { data, error, isPending, isPlaceholderData, refetch } = useProducts({
    search: filters.q.slice(0, 80),
    category: filters.category,
    min: toCents(filters.min),
    max: toCents(filters.max),
    sort: filters.sort,
    page,
    limit: PAGE_SIZE,
  });

  const { data: categories } = useCategories();
  const heading = categories?.find((c) => c.slug === filters.category)?.name ?? 'Shop all';
  useTitle(heading);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <h1 className="text-4xl sm:text-5xl">{heading}</h1>
        {data && (
          <p className="text-sm" role="status">
            {data.meta.total} {data.meta.total === 1 ? 'item' : 'items'}
          </p>
        )}
      </div>
      <ShopFilters filters={filters} update={update} />

      <div className={`mt-10 transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
        {isPending && <GridSkeleton count={PAGE_SIZE} />}
        {error && <ErrorMessage error={error} onRetry={refetch} />}
        {data?.products.length === 0 && (
          <div className="py-10">
            <p className="font-display text-2xl">Nothing matches those filters.</p>
            <Link to="/shop" className="mt-3 inline-block underline underline-offset-4">Clear filters</Link>
          </div>
        )}
        {data?.products.length > 0 && (
          <>
            <h2 className="sr-only">Products</h2>
            <ProductGrid products={data.products} priority={4} />
            <Pagination page={page} pages={data.meta.pages} hrefFor={(n) => `?${withChanges({ page: n })}`} />
          </>
        )}
      </div>
    </>
  );
}

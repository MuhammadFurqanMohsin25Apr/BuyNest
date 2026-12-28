import { useState } from 'react';
import { useCategories } from './useCategories.js';

const SORTS = [
  ['newest', 'Newest'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
];

// The URL is the source of truth; `update` writes changes back to it.
export default function ShopFilters({ filters, update }) {
  const { data: categories = [] } = useCategories();
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-0 z-10 border-y border-line bg-oat py-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only sm:not-sr-only">Sort</span>
          <select className="select min-w-48" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn btn-outline sm:hidden"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Hide filters' : 'Filters'}
        </button>
      </div>

      <div className={`${open ? 'flex' : 'hidden'} filter-panel mt-3 flex-wrap items-center justify-between gap-3 sm:flex`}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          {[{ slug: '', name: 'All' }, ...categories].map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={filters.category === c.slug}
              onClick={() => update({ category: c.slug })}
              className="chip"
            >
              {c.name}
            </button>
          ))}
        </div>
        {/* the key resets the inputs when the URL changes, e.g. on Back or "Clear filters" */}
        <PriceRange key={`${filters.min}-${filters.max}`} min={filters.min} max={filters.max} update={update} />
      </div>
    </div>
  );
}

function PriceRange({ min, max, update }) {
  const apply = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    let [from, to] = [form.get('min'), form.get('max')];
    if (from && to && Number(from) > Number(to)) [from, to] = [to, from];
    update({ min: from, max: to });
  };
  const input = 'w-20 border border-line bg-transparent px-2.5 py-1.5';

  return (
    <form onSubmit={apply} className="flex items-center gap-2 text-sm">
      <span>Price Rs</span>
      <input name="min" type="number" min="0" step="1" defaultValue={min} placeholder="min" aria-label="Minimum price" className={input} />
      <span>to</span>
      <input name="max" type="number" min="0" step="1" defaultValue={max} placeholder="max" aria-label="Maximum price" className={input} />
      <button type="submit" className="btn btn-outline py-1.5">Apply</button>
    </form>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { useDebounce } from '../../hooks/useDebounce.js';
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
  const field = 'border border-line bg-transparent px-3 py-2';

  return (
    <div className="sticky top-0 z-10 border-y border-line bg-oat py-3">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={filters.q} onSearch={(q) => update({ q }, { replace: true })} />
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only sm:not-sr-only">Sort</span>
          <select className={field} value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="underline underline-offset-4 sm:hidden"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Hide filters' : 'Filters'}
        </button>
      </div>

      <div className={`${open ? 'flex' : 'hidden'} mt-3 flex-wrap items-center justify-between gap-3 sm:flex`}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          {[{ slug: '', name: 'All' }, ...categories].map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={filters.category === c.slug}
              onClick={() => update({ category: c.slug })}
              className={`border px-3 py-1 text-sm ${
                filters.category === c.slug ? 'border-moss bg-moss text-oat' : 'border-line hover:border-bark'
              }`}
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

function SearchBox({ value, onSearch }) {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  // the header's "Search" link asks for the cursor to land here
  const { state, key } = useLocation();
  const input = useRef(null);
  useEffect(() => {
    if (state?.focusSearch) input.current.focus();
  }, [state, key]);
  // the URL changed from outside (Back button, a header link): show what it says
  if (value !== seen) {
    setSeen(value);
    if (value !== text.trim()) setText(value);
  }

  const debounced = useDebounce(text);
  useEffect(() => {
    // `debounced === text` skips stale values left over from before an outside change
    if (debounced === text && debounced.trim() !== value) onSearch(debounced.trim());
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <input
      ref={input}
      type="search"
      value={text}
      maxLength={80}
      onChange={(e) => setText(e.target.value)}
      placeholder="Search, e.g. notebook"
      aria-label="Search products"
      className="w-full min-w-0 border border-line bg-transparent px-3 py-2 sm:w-auto sm:flex-1"
    />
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
  const input = 'w-20 border border-line bg-transparent px-2 py-1';

  return (
    <form onSubmit={apply} className="flex items-center gap-2 text-sm">
      <span>Price $</span>
      <input name="min" type="number" min="0" step="1" defaultValue={min} placeholder="min" aria-label="Minimum price" className={input} />
      <span>to</span>
      <input name="max" type="number" min="0" step="1" defaultValue={max} placeholder="max" aria-label="Maximum price" className={input} />
      <button type="submit" className="border border-bark px-3 py-1 hover:bg-bark hover:text-oat">Apply</button>
    </form>
  );
}

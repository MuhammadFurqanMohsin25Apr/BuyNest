import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useDebounce } from '../../hooks/useDebounce.js';

// On the shop page results follow the typing; elsewhere Enter takes you to the shop.
export default function HeaderSearch() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const onShop = pathname === '/shop';
  const value = onShop ? (params.get('q') ?? '') : '';

  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  // the URL changed from outside (Back button, a category link): show what it says
  if (value !== seen) {
    setSeen(value);
    if (value !== text.trim()) setText(value);
  }

  const search = (q) => {
    if (!onShop) return navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    const next = new URLSearchParams(params);
    if (q) next.set('q', q);
    else next.delete('q');
    next.delete('page');
    setParams(next, { replace: true });
  };

  const debounced = useDebounce(text);
  useEffect(() => {
    // `debounced === text` skips stale values left over from before an outside change
    if (onShop && debounced === text && debounced.trim() !== value) search(debounced.trim());
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        search(text.trim());
      }}
      className="flex w-full overflow-hidden rounded-md border border-bark/35 focus-within:border-moss"
    >
      <input
        type="search"
        value={text}
        maxLength={80}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search for a mug, notebook, backpack…"
        aria-label="Search products"
        className="min-w-0 flex-1 rounded-none bg-transparent px-4 py-2.5"
      />
      <button type="submit" className="bg-moss px-5 text-sm font-semibold text-oat hover:bg-bark">Search</button>
    </form>
  );
}

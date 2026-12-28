import { Link } from 'react-router';

export default function Pagination({ page, pages, hrefFor }) {
  if (pages <= 1) return null;
  const item = 'min-w-10 rounded-md border px-3 py-2 text-center';

  return (
    <nav aria-label="Pages" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link to={hrefFor(page - 1)} className={`${item} border-line hover:border-bark`}>Previous</Link>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          to={hrefFor(n)}
          aria-current={n === page ? 'page' : undefined}
          className={`${item} tabular-nums ${n === page ? 'border-bark bg-bark text-oat' : 'border-line hover:border-bark'}`}
        >
          {n}
        </Link>
      ))}
      {page < pages && <Link to={hrefFor(page + 1)} className={`${item} border-line hover:border-bark`}>Next</Link>}
    </nav>
  );
}

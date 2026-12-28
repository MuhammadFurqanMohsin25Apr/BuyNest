import ProductCard from './ProductCard.jsx';

const GRID = 'grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4';

export default function ProductGrid({ products, priority = 0 }) {
  return (
    <ul className={GRID}>
      {products.map((p, i) => (
        <li key={p._id}>
          <ProductCard product={p} priority={i < priority} />
        </li>
      ))}
    </ul>
  );
}

export function GridSkeleton({ count = 8 }) {
  return (
    <div className={GRID} role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[9/11] bg-line" />
          <div className="mt-3 h-4 w-3/4 bg-line" />
          <div className="mt-2 h-4 w-1/4 bg-line" />
        </div>
      ))}
    </div>
  );
}

import { Link } from 'react-router';
import { sized, srcSet } from '../../lib/image.js';
import Stars from '../reviews/Stars.jsx';
import Price from './Price.jsx';
import QuickAdd from './QuickAdd.jsx';

const WIDTHS = [240, 360, 480, 600];
const SIZES = '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw';

// priority: the card is likely visible on arrival, so its photo must not wait
export default function ProductCard({ product, priority = false }) {
  const [first, second] = product.images;
  const soldOut = product.inStock === false;

  const off = product.compareAtPrice > product.price ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  return (
    <div className="flex h-full flex-col">
    <Link to={`/product/${product.slug}`} className="group block flex-1">
      <div className="relative aspect-[9/11] overflow-hidden bg-line">
        <img
          src={sized(first, 600)}
          srcSet={srcSet(first, WIDTHS)}
          sizes={SIZES}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        {second && (
          <img
            src={sized(second, 600)}
            srcSet={srcSet(second, WIDTHS)}
            sizes={SIZES}
            alt=""
            loading="lazy"
            className="absolute inset-0 hidden h-full [@media(hover:hover)]:block w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:group-hover:scale-105"
          />
        )}
        {off > 0 && <span className="absolute left-0 top-3 bg-rust px-2 py-0.5 text-xs font-semibold text-oat">{off}% off</span>}
        {soldOut && <span className="absolute bottom-0 left-0 bg-oat px-3 py-1 text-sm">Sold out</span>}
      </div>
      {product.category?.name && (
        <p className="mt-4 text-xs font-medium uppercase tracking-widest text-moss">{product.category.name}</p>
      )}
      <h3 className="mt-1 text-lg leading-snug group-hover:text-moss">{product.title}</h3>
      {product.ratingCount > 0 && <Stars value={product.ratingAvg} count={product.ratingCount} className="mt-1 text-sm" />}
      <p className="mt-1">
        <Price price={product.price} compareAtPrice={product.compareAtPrice} />
      </p>
    </Link>
    <QuickAdd product={product} />
    </div>
  );
}

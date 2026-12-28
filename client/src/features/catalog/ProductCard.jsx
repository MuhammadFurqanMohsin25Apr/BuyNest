import { Link } from 'react-router';
import { sized } from '../../lib/image.js';
import Price from './Price.jsx';

export default function ProductCard({ product }) {
  const [first, second] = product.images;
  const soldOut = product.inStock === false;

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[9/11] overflow-hidden bg-line">
        <img src={sized(first, 600)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        {second && (
          <img
            src={sized(second, 600)}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:group-hover:scale-105"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-x-3 bottom-3 hidden translate-y-2 bg-oat py-2 text-center text-sm font-semibold opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block"
        >
          View details
        </span>
        {soldOut && <span className="absolute bottom-0 left-0 bg-oat px-3 py-1 text-sm">Sold out</span>}
      </div>
      {product.category?.name && (
        <p className="mt-4 text-xs font-medium uppercase tracking-widest text-moss">{product.category.name}</p>
      )}
      <h3 className="mt-1 text-lg leading-snug group-hover:underline">{product.title}</h3>
      <p className="mt-1">
        <Price price={product.price} compareAtPrice={product.compareAtPrice} />
      </p>
    </Link>
  );
}

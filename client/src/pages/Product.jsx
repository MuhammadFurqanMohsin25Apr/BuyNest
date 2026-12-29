import { useState } from 'react';
import { Link, useParams } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import { useCart } from '../features/cart/useCart.js';
import Price from '../features/catalog/Price.jsx';
import ProductReviews from '../features/reviews/ProductReviews.jsx';
import Stars from '../features/reviews/Stars.jsx';
import ProductGrid from '../features/catalog/ProductGrid.jsx';
import { useProduct } from '../features/catalog/useProducts.js';
import { useTitle } from '../hooks/useTitle.js';
import { sized, srcSet } from '../lib/image.js';
import { FLAT_SHIPPING, FREE_SHIPPING_OVER, formatPrice } from '../lib/money.js';
import { useAuthStore } from '../stores/authStore.js';
import { MAX_QTY } from '../stores/guestCartStore.js';
import { useUiStore } from '../stores/uiStore.js';
import NotFound from './NotFound.jsx';

export default function Product() {
  const { slug } = useParams();
  const { data, error, isPending, refetch } = useProduct(slug);
  useTitle(data?.product.title);

  if (isPending) return <ProductSkeleton />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;

  const { product, related } = data;
  return (
    <>
      {/* the key resets gallery, variant and quantity when moving to another product */}
      <ProductDetail key={product._id} product={product} />
      <ProductReviews product={product} />
      {related.length > 0 && (
        <section className="mt-24 border-t border-line pt-10">
          <h2 className="mb-8 text-3xl">More from {product.category.name}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}

function ProductDetail({ product }) {
  const [image, setImage] = useState(0);
  const [sku, setSku] = useState(() => (product.variants.find((v) => v.stock > 0) ?? product.variants[0]).sku);
  const [qty, setQty] = useState(1);
  const { cart, add } = useCart();
  const openCart = useUiStore((s) => s.openCart);
  const checkingSession = useAuthStore((s) => s.status === 'loading');
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');

  const variant = product.variants.find((v) => v.sku === sku);
  const inCart = cart?.items.find((i) => i.productId === product._id && i.sku === sku)?.qty ?? 0;
  const room = Math.max(0, Math.min(MAX_QTY, variant.stock) - inCart); // how many more can be added
  const chosenQty = Math.min(qty, Math.max(room, 1));

  const addToCart = () =>
    add.mutate({ productId: product._id, sku, qty: chosenQty }, { onSuccess: () => { setQty(1); openCart(); } });

  let label = 'Add to cart';
  if (variant.stock === 0) label = 'Sold out';
  else if (room === 0) label = 'All available are in your cart';
  else if (add.isPending) label = 'Adding…';

  return (
    <>
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-bark/70">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className="hover:text-moss">Home</Link></li>
        <li aria-hidden="true">/</li>
        <li><Link to={`/shop?category=${product.category.slug}`} className="hover:text-moss">{product.category.name}</Link></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-bark">{product.title}</li>
      </ol>
    </nav>
    <article className="grid gap-10 md:grid-cols-[3fr_2fr]">
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        {product.images.length > 1 && (
          <ul className="flex gap-3 sm:w-20 sm:flex-col">
            {product.images.map((src, i) => (
              <li key={src}>
                <button
                  type="button"
                  onClick={() => setImage(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={image === i}
                  className={`block w-16 border sm:w-20 ${image === i ? 'border-bark' : 'border-transparent'}`}
                >
                  <img src={sized(src, 160)} alt="" className="aspect-[9/11] object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <img
          src={sized(product.images[image], 900)}
          srcSet={srcSet(product.images[image], [400, 600, 900])}
          sizes="(min-width: 768px) 55vw, 100vw"
          fetchPriority="high"
          alt={product.title}
          className="aspect-[9/11] min-w-0 flex-1 bg-line object-cover"
        />
      </div>

      <div className="md:pt-4">
        <h1 className="text-4xl leading-tight">{product.title}</h1>
        {product.ratingCount > 0 && (
          <a href="#reviews" className="mt-2 inline-block text-sm"><Stars value={product.ratingAvg} count={product.ratingCount} /></a>
        )}
        <p className="mt-3 text-2xl">
          <Price price={product.price} compareAtPrice={product.compareAtPrice} />
        </p>
        <p className="mt-1 text-sm text-bark/70">Sold by {product.seller?.shopName ?? 'BuyNest'}</p>
        <p className="mt-6 max-w-prose leading-relaxed">{product.description}</p>

        <fieldset className="mt-8">
          <legend className="text-sm">Option: {variant.label}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label
                key={v.sku}
                className={`rounded-md border px-4 py-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-moss ${
                  v.sku === sku ? 'border-bark bg-bark text-oat' : 'border-line hover:border-bark'
                } ${v.stock === 0 ? 'line-through opacity-50' : ''}`}
              >
                <input type="radio" name="variant" value={v.sku} checked={v.sku === sku} onChange={() => setSku(v.sku)} className="sr-only" />
                {v.label}
              </label>
            ))}
          </div>
        </fieldset>
        {variant.stock > 0 && variant.stock <= 5 && (
          <p className="mt-3 text-sm text-rust">Only {variant.stock} left</p>
        )}

        {isAdmin ? (
          <Link to={`/admin/products/${product._id}`} className="btn btn-outline mt-6 w-full py-3">Edit this product</Link>
        ) : (
        <div className="mt-6 flex gap-3">
          <label>
            <span className="sr-only">Quantity</span>
            <select
              value={chosenQty}
              onChange={(e) => setQty(Number(e.target.value))}
              disabled={room === 0}
              className="select h-full disabled:opacity-40"
            >
              {Array.from({ length: Math.max(room, 1) }, (_, i) => i + 1).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={addToCart}
            disabled={room === 0 || add.isPending || checkingSession}
            className="btn btn-primary flex-1 py-3"
          >
            {label}
          </button>
        </div>
        )}
        {add.error && <p role="alert" className="mt-3 text-sm text-rust">{add.error.message}</p>}

        <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
          {[
            ['Delivery', `Free over ${formatPrice(FREE_SHIPPING_OVER)}, otherwise ${formatPrice(FLAT_SHIPPING)}`],
            ['Payment', 'Cash on delivery or card'],
            ['Changed your mind?', 'Cancel free any time before it ships'],
          ].map(([term, text]) => (
            <div key={term} className="flex flex-wrap justify-between gap-x-6 py-3">
              <dt className="font-semibold">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid animate-pulse gap-10 md:grid-cols-[3fr_2fr]" role="status" aria-label="Loading product">
      <div className="aspect-[9/11] bg-line" />
      <div className="space-y-4 pt-4">
        <div className="h-9 w-3/4 bg-line" />
        <div className="h-6 w-1/4 bg-line" />
        <div className="h-24 bg-line" />
      </div>
    </div>
  );
}

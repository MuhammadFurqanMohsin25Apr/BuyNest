import { Link } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import CategoryMosaic from '../features/catalog/CategoryMosaic.jsx';
import ProductGrid, { GridSkeleton } from '../features/catalog/ProductGrid.jsx';
import { useProduct, useProducts } from '../features/catalog/useProducts.js';
import { useTitle } from '../hooks/useTitle.js';
import { useAuthStore } from '../stores/authStore.js';
import { sized, srcSet } from '../lib/image.js';

const HERO = 'everyday-backpack-18l';
const HERO_SMALL = 'double-wall-glass-mugs-set-of-2';

export default function Home() {
  useTitle();
  const canSell = useAuthStore((s) => !s.user || s.user.role === 'customer');
  const newest = useProducts({ limit: 8 });
  // the hero still reads fine if either product is gone
  const big = useProduct(HERO).data?.product;
  const small = useProduct(HERO_SMALL).data?.product;
  const total = newest.data?.meta.total;

  return (
    <>
      <section className="grid items-center gap-12 pb-20 md:grid-cols-2">
        <div>
          <h1 className="text-wrap text-[2.75rem] leading-[1.05] sm:text-6xl lg:text-7xl">
            Everything you need, all in one <em className="text-terracotta">nest</em>.
          </h1>
          <p className="mt-7 max-w-md text-lg">
            A small shop for the things you reach for every day: a good mug, a notebook that lies flat, a
            bag that takes the laptop and the groceries.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-7">
            <Link to="/shop" className="btn btn-primary px-8 py-4">
              Shop the collection
            </Link>
            <Link to="/shop?category=home-and-kitchen" className="border-b border-bark pb-0.5 font-medium hover:text-moss">
              Start in the kitchen
            </Link>
          </div>
        </div>

        {/* two overlapping photos instead of one centred banner */}
        <div className="relative h-[420px] md:h-[600px]">
          <HeroPhoto product={big} widths={[400, 600, 800]} sizes="(min-width: 768px) 38vw, 70vw" priority className="absolute right-0 top-0 h-full w-[76%]" />
          <HeroPhoto product={small} widths={[250, 350, 500]} sizes="(min-width: 768px) 21vw, 40vw" className="absolute -bottom-8 left-0 h-[52%] w-[42%] border-8 border-oat" />
        </div>
      </section>

      <ul className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-y border-line py-5 text-sm">
        <li>{total ? `${total} things, chosen one by one` : 'A short list, chosen one by one'}</li>
        <li>Cash on delivery or card</li>
        <li>Cancel any time before it ships</li>
      </ul>

      <section className="mt-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl">New on the shelf</h2>
          <Link to="/shop" className="shrink-0 whitespace-nowrap border-b border-bark pb-0.5 font-medium hover:text-moss">See everything</Link>
        </div>
        {newest.isPending && <GridSkeleton />}
        {newest.error && <ErrorMessage error={newest.error} onRetry={newest.refetch} />}
        {newest.data && <ProductGrid products={newest.data.products} />}
      </section>

      <section className="mt-24">
        <h2 className="mb-8 text-3xl sm:text-4xl">Five shelves, nothing extra</h2>
        <CategoryMosaic />
      </section>

      {canSell && (
        <section className="mt-24 flex flex-wrap items-center justify-between gap-6 border-y border-line py-10">
          <div>
            <h2 className="text-3xl sm:text-4xl">Make something good? Sell it here.</h2>
            <p className="mt-3 max-w-xl">Apply for a shop, list your products once approved, and send your own orders.</p>
          </div>
          <Link to="/sell" className="btn btn-primary px-8 py-4">Become a seller</Link>
        </section>
      )}
    </>
  );
}

function HeroPhoto({ product, widths, sizes, priority, className }) {
  if (!product) return <div className={`bg-line ${className}`} />;
  return (
    <Link to={`/product/${product.slug}`} className={`block ${className}`}>
      <img
        src={sized(product.images[0], widths.at(-1))}
        srcSet={srcSet(product.images[0], widths)}
        sizes={sizes}
        fetchPriority={priority ? 'high' : undefined}
        alt={product.title}
        className="h-full w-full object-cover"
      />
    </Link>
  );
}

import { Link } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import ProductGrid, { GridSkeleton } from '../features/catalog/ProductGrid.jsx';
import { useCategories } from '../features/catalog/useCategories.js';
import { useProduct, useProducts } from '../features/catalog/useProducts.js';
import { useTitle } from '../hooks/useTitle.js';
import { sized } from '../lib/image.js';

const FEATURED = 'walnut-serving-board';

export default function Home() {
  useTitle();
  const newest = useProducts({ limit: 8 });
  const featured = useProduct(FEATURED).data?.product; // the hero still works without it
  const { data: categories = [] } = useCategories();

  return (
    <>
      <section className="grid items-end gap-10 md:grid-cols-[7fr_5fr]">
        <div className="md:pb-12">
          <h1 className="text-[2.5rem] leading-tight sm:text-5xl lg:text-6xl">
            Everything you need,
            <br />
            all in one <em className="text-terracotta">nest</em>.
          </h1>
          <p className="mt-6 max-w-md text-lg">
            A small shop for the things you reach for every day: a good mug, a notebook that lies flat, a
            bag that takes the laptop and the groceries.
          </p>
          <Link to="/shop" className="mt-8 inline-block bg-moss px-6 py-3 text-oat hover:bg-bark">
            Shop the collection
          </Link>
        </div>
        {featured ? (
          <Link to={`/product/${featured.slug}`} className="group block">
            <img src={sized(featured.images[0], 800)} alt={featured.title} className="aspect-[9/11] w-full bg-line object-cover" />
            <p className="mt-2 text-sm group-hover:underline">{featured.title}</p>
          </Link>
        ) : (
          <div className="aspect-[9/11] bg-line" />
        )}
      </section>

      <section className="mt-24">
        <div className="mb-8 flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="text-3xl">New on the shelf</h2>
          <Link to="/shop" className="underline underline-offset-4">See everything</Link>
        </div>
        {newest.isPending && <GridSkeleton />}
        {newest.error && <ErrorMessage error={newest.error} onRetry={newest.refetch} />}
        {newest.data && <ProductGrid products={newest.data.products} />}
      </section>

      <section className="mt-24 grid gap-8 md:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl">Five shelves, nothing extra</h2>
        <ul className="border-t border-line">
          {categories.map((c) => (
            <li key={c._id} className="border-b border-line">
              <Link to={`/shop?category=${c.slug}`} className="block py-5 font-display text-2xl hover:text-moss">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

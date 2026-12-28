import { Link } from 'react-router';
import { useCategories } from '../../features/catalog/useCategories.js';

export default function Footer() {
  const { data: categories = [] } = useCategories();
  return (
    <footer className="mt-28 bg-bark text-oat">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[2fr_1fr]">
        <div>
          <p className="max-w-2xl text-balance font-display text-3xl leading-tight sm:text-4xl">
            Buy less, pick well, use it every day.
          </p>
          <p className="mt-4 max-w-sm text-oat/75">
            Things for your kitchen, desk and bag, picked because we would use them ourselves.
          </p>
        </div>
        <ul className="space-y-2">
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/shop?category=${c.slug}`} className="hover:underline">{c.name}</Link>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-oat/20 px-5 py-4 text-center text-sm text-oat/75">
        BuyNest is a portfolio project. Payments run in Stripe test mode, so nothing is charged or shipped.
      </p>
    </footer>
  );
}

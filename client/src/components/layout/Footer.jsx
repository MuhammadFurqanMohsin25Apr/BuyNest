import { Link } from 'react-router';
import { useCategories } from '../../features/catalog/useCategories.js';

export default function Footer() {
  const { data: categories = [] } = useCategories();
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-[2fr_1fr]">
        <div>
          <p className="font-display text-3xl">BuyNest</p>
          <p className="mt-2 max-w-sm">
            Two dozen things for your kitchen, desk and bag, picked because we would use them ourselves.
          </p>
        </div>
        <ul className="space-y-1 text-sm">
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/shop?category=${c.slug}`} className="hover:underline">{c.name}</Link>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-line px-5 py-4 text-center text-sm">
        A portfolio project. Payments run in Stripe test mode, so nothing is charged or shipped.
      </p>
    </footer>
  );
}

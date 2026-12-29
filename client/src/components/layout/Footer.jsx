import { Link } from 'react-router';
import { useCategories } from '../../features/catalog/useCategories.js';
import { FREE_SHIPPING_OVER, formatPrice } from '../../lib/money.js';

export default function Footer() {
  const { data: categories = [] } = useCategories();
  return (
    <footer className="mt-28 bg-bark text-oat">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <p className="max-w-2xl text-balance font-display text-3xl leading-tight sm:text-4xl">
            Buy less, pick well, use it every day.
          </p>
          <p className="mt-4 max-w-sm text-oat/75">
            Things for your kitchen, desk and bag, picked because we would use them ourselves.
          </p>
        </div>
        <FooterColumn title="Shop">
          <li><Link to="/shop" className="hover:text-terracotta">All products</Link></li>
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/shop?category=${c.slug}`} className="hover:text-terracotta">{c.name}</Link>
            </li>
          ))}
        </FooterColumn>
        <FooterColumn title="Your account">
          <li><Link to="/login" className="hover:text-terracotta">Log in</Link></li>
          <li><Link to="/register" className="hover:text-terracotta">Create account</Link></li>
          <li><Link to="/orders" className="hover:text-terracotta">Your orders</Link></li>
          <li><Link to="/sell" className="hover:text-terracotta">Sell on BuyNest</Link></li>
        </FooterColumn>
        <FooterColumn title="Good to know">
          <li>Free delivery over {formatPrice(FREE_SHIPPING_OVER)}</li>
          <li>Cash on delivery or card</li>
          <li>Cancel before it ships</li>
        </FooterColumn>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-oat/60">{title}</p>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

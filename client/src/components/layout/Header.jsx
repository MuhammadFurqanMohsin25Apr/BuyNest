import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useCart } from '../../features/cart/useCart.js';
import { useCategories } from '../../features/catalog/useCategories.js';
import { useAuthStore } from '../../stores/authStore.js';
import { useUiStore } from '../../stores/uiStore.js';

export default function Header() {
  const { user, logout } = useAuthStore();
  const openCart = useUiStore((s) => s.openCart);
  const { count } = useCart();
  const { data: categories = [] } = useCategories();
  const location = useLocation();
  // remembering where the menu was opened closes it on any navigation
  const [menuKey, setMenuKey] = useState(null);
  const menuOpen = menuKey === location.key;
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = () => {
    setLogoutError('');
    logout().catch((err) => setLogoutError(err.message));
  };

  const account = user ? (
    <>
      {user.role === 'admin' && <Link to="/admin" className="hover:underline">Admin</Link>}
      <Link to="/orders" className="hover:underline">Orders</Link>
      <button type="button" onClick={handleLogout} className="hover:underline">Log out</button>
    </>
  ) : (
    <Link to="/login" className="hover:underline">Log in</Link>
  );

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4">
        <button
          type="button"
          className="sm:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuKey(menuOpen ? null : location.key)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <Link to="/" className="font-display text-2xl">BuyNest</Link>
        <Link to="/shop" className="hidden hover:underline sm:block">Shop all</Link>
        <div className="ml-auto flex items-center gap-5">
          <div className="hidden items-center gap-5 sm:flex">{account}</div>
          <button type="button" onClick={openCart} className="border border-bark px-3 py-1 hover:bg-bark hover:text-oat">
            Cart <span className="tabular-nums">({count})</span>
          </button>
        </div>
      </div>

      {logoutError && <p role="alert" className="px-5 pb-2 text-right text-sm text-terracotta">{logoutError}</p>}

      <nav aria-label="Categories" className="hidden border-t border-line sm:block">
        <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-1 px-5 py-2 text-sm">
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/shop?category=${c.slug}`} className="hover:text-moss hover:underline">{c.name}</Link>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Menu" className="border-t border-line px-5 py-4 sm:hidden">
          <ul className="space-y-3">
            <li><Link to="/shop">Shop all</Link></li>
            {categories.map((c) => (
              <li key={c._id}><Link to={`/shop?category=${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
          <div className="mt-4 flex gap-5 border-t border-line pt-4">{account}</div>
        </nav>
      )}
    </header>
  );
}

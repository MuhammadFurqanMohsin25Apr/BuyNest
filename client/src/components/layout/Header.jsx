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
  const search = (
    <Link to="/shop" state={{ focusSearch: true }} className="hover:underline">Search</Link>
  );

  return (
    <header className="border-b border-line">
      <p className="bg-moss px-4 py-1.5 text-center text-sm text-oat">Free shipping on orders over $50</p>

      {/* equal side columns keep the logo in the true centre */}
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuKey(menuOpen ? null : location.key)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
          <Link to="/shop" className="hidden hover:underline md:block">Shop all</Link>
          <span className="hidden md:block">{search}</span>
        </div>
        <Link to="/" className="font-display text-3xl tracking-tight">BuyNest</Link>
        <div className="flex items-center justify-end gap-6">
          <div className="hidden items-center gap-6 md:flex">{account}</div>
          <button type="button" onClick={openCart} className="border border-bark px-4 py-1.5 hover:bg-bark hover:text-oat">
            Cart <span className="tabular-nums">({count})</span>
          </button>
        </div>
      </div>

      {logoutError && <p role="alert" className="px-5 pb-2 text-right text-sm text-terracotta">{logoutError}</p>}

      <nav aria-label="Categories" className="hidden border-t border-line md:block">
        <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-10 gap-y-1 px-8 py-2.5 text-sm">
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/shop?category=${c.slug}`} className="hover:text-moss hover:underline">{c.name}</Link>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Menu" className="border-t border-line px-5 py-4 md:hidden">
          <ul className="space-y-3">
            <li><Link to="/shop">Shop all</Link></li>
            <li>{search}</li>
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

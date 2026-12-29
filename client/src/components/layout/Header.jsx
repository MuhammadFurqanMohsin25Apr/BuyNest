import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useCart } from '../../features/cart/useCart.js';
import { useCategories } from '../../features/catalog/useCategories.js';
import { FREE_SHIPPING_OVER, formatPrice } from '../../lib/money.js';
import { useAuthStore } from '../../stores/authStore.js';
import { useUiStore } from '../../stores/uiStore.js';
import HeaderSearch from './HeaderSearch.jsx';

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

  // shoppers and visitors can open a shop; sellers have one, and the admin reviews them
  const canSell = !user || user.role === 'customer';

  const account = user ? (
    <>
      {user.role === 'admin' && <Link to="/admin" className="hover:text-moss">Admin</Link>}
      {user.role === 'seller' && <Link to="/seller" className="hover:text-moss">My shop</Link>}
      <Link to="/orders" className="hover:text-moss">Orders</Link>
      <button type="button" onClick={handleLogout} className="hover:text-moss">Log out</button>
    </>
  ) : (
    <Link to="/login" className="hover:text-moss">Log in</Link>
  );
  return (
    <header className="border-b border-line">
      <div className="bg-moss px-4 py-1.5 text-sm text-oat">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 sm:justify-between sm:px-4">
          <p>Free delivery on orders over {formatPrice(FREE_SHIPPING_OVER)} · Cash on delivery available</p>
          {canSell && <Link to="/sell" className="hidden rounded-md bg-oat px-3 py-0.5 font-semibold text-moss hover:bg-line md:block">Sell on BuyNest</Link>}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
        <button
          type="button"
          className="md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuKey(menuOpen ? null : location.key)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <Link to="/" className="font-display text-3xl tracking-tight">BuyNest</Link>
        {/* its own full row on phones, between logo and account on wider screens */}
        <div className="order-last w-full md:order-none md:w-auto md:flex-1">
          <HeaderSearch />
        </div>
        <div className="ml-auto flex items-center gap-6">
          <div className="hidden items-center gap-6 md:flex">{account}</div>
          {user?.role !== 'admin' && (
            <button type="button" onClick={openCart} className="btn btn-outline px-4 py-1.5 font-normal">
              <span>Cart <span className="tabular-nums">({count})</span></span>
            </button>
          )}
        </div>
      </div>

      {logoutError && <p role="alert" className="px-5 pb-2 text-right text-sm text-rust">{logoutError}</p>}

      <nav aria-label="Categories" className="hidden border-t border-line md:block">
        <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-10 gap-y-1 px-8 py-2.5 text-sm">
          <li><Link to="/shop" className="font-semibold hover:text-moss">Shop all</Link></li>
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/shop?category=${c.slug}`} className="hover:text-moss">{c.name}</Link>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Menu" className="border-t border-line px-5 py-4 md:hidden">
          <ul className="space-y-3">
            <li><Link to="/shop">Shop all</Link></li>
            {categories.map((c) => (
              <li key={c._id}><Link to={`/shop?category=${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
          {canSell && <Link to="/sell" className="btn btn-primary mt-4 w-full">Sell on BuyNest</Link>}
          <div className="mt-4 flex gap-5 border-t border-line pt-4">{account}</div>
        </nav>
      )}
    </header>
  );
}

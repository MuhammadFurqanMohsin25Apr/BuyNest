import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import CartDrawer from '../../features/cart/CartDrawer.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0); // new page starts at the top (no return: newer browsers give back a Promise)
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-oat focus:p-3">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 outline-none sm:px-8">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

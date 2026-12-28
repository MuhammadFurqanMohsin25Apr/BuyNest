import { Route, Routes } from 'react-router';
import Layout from './components/layout/Layout.jsx';
import RequireAuth from './components/routing/RequireAuth.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Product from './pages/Product.jsx';
import Shop from './pages/Shop.jsx';

const soon = (title) => <ComingSoon title={title} />;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="login" element={soon('Log in')} />
        <Route path="register" element={soon('Create account')} />

        <Route element={<RequireAuth />}>
          <Route path="checkout" element={soon('Checkout')} />
          <Route path="orders" element={soon('Your orders')} />
          <Route path="orders/:id" element={soon('Order')} />
        </Route>
        <Route element={<RequireAuth role="admin" />}>
          <Route path="admin" element={soon('Admin')} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

import { Route, Routes } from 'react-router';
import Layout from './components/layout/Layout.jsx';
import RequireAuth from './components/routing/RequireAuth.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Checkout from './pages/Checkout.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Orders from './pages/Orders.jsx';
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
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="register" element={<AuthPage mode="register" />} />

        <Route element={<RequireAuth />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
        </Route>
        <Route element={<RequireAuth role="admin" />}>
          <Route path="admin" element={soon('Admin')} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

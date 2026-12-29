import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/layout/Layout.jsx';
import RequireAuth from './components/routing/RequireAuth.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Checkout from './pages/Checkout.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Orders from './pages/Orders.jsx';
import Product from './pages/Product.jsx';
import Sell from './pages/Sell.jsx';
import Shop from './pages/Shop.jsx';

// admin code is downloaded only when an admin opens these pages
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts.jsx'));
const ProductForm = lazy(() => import('./pages/admin/ProductForm.jsx'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'));
const AdminSellers = lazy(() => import('./pages/admin/AdminSellers.jsx'));
const SellerOrders = lazy(() => import('./pages/SellerOrders.jsx'));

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
          <Route path="sell" element={<Sell />} />
        </Route>
        <Route element={<RequireAuth role="admin" />}>
          <Route path="admin" element={<Suspense fallback={<p role="status">Loading…</p>}><AdminLayout /></Suspense>}>
            <Route index element={<Navigate to="products" replace />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:id" element={<ProductForm />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="sellers" element={<AdminSellers />} />
          </Route>
        </Route>
        <Route element={<RequireAuth role="seller" />}>
          <Route path="seller" element={<Suspense fallback={<p role="status">Loading…</p>}><AdminLayout /></Suspense>}>
            <Route index element={<Navigate to="products" replace />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:id" element={<ProductForm />} />
            <Route path="orders" element={<SellerOrders />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

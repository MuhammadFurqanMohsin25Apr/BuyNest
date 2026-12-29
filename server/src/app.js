import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import categoryRoutes from './modules/categories/category.routes.js';
import productRoutes from './modules/products/product.routes.js';
import reviewRoutes from './modules/reviews/review.routes.js';
import sellerRoutes from './modules/sellers/seller.routes.js';
import cartRoutes from './modules/cart/cart.routes.js';
import orderRoutes from './modules/orders/order.routes.js';
import uploadRoutes from './modules/uploads/upload.routes.js';
import paymentRoutes from './modules/payments/payment.routes.js';
import { webhook } from './modules/payments/payment.controller.js';
const app = express();
app.set('trust proxy', env.TRUST_PROXY); // required behind Render's proxy for rate limiting

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
// 'combined' logs the client IP, which is how TRUST_PROXY gets checked on the live server
if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Stripe webhook must stay above express.json(): signature verification needs the raw bytes
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), webhook);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
// above the rate limit, so uptime pings never use up anyone's allowance
app.get('/api/health', (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database unavailable', errors: null });
  }
  res.json({ success: true, data: { status: 'ok' } });
});
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));


// modules get mounted here as we build them:
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/sellers', sellerRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
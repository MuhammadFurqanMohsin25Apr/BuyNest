import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const DAYS = 7;
export const COOKIE_NAME = 'token';

export const signToken = (userId) =>
  jwt.sign({ id: userId }, env.JWT_SECRET, { expiresIn: `${DAYS}d` });

const isProd = env.NODE_ENV === 'production';

export const cookieOptions = {
  httpOnly: true,                         // JS cannot read it (XSS protection)
  secure: isProd,                         // HTTPS only in production
  // the browser only talks to the client's origin (Vite proxy locally, Vercel rewrite live),
  // so the cookie never has to travel cross-site
  sameSite: 'lax',
  maxAge: DAYS * 24 * 60 * 60 * 1000,
  path: '/',
};
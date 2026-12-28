import Stripe from 'stripe';
import { env } from '../config/env.js';

export const stripe = new Stripe(env.STRIPE_SECRET_KEY);

// Best effort: stops a cancelled order from being paid through a payment page that is still open.
export async function expireCheckoutSession(sessionId) {
  if (!sessionId) return;
  try {
    await stripe.checkout.sessions.expire(sessionId);
  } catch (err) {
    console.warn(`Could not expire Stripe session ${sessionId}: ${err.message}`);
  }
}

import mongoose from 'mongoose';
import { Order } from '../orders/order.model.js';
import { cancelUnpaidOrder } from '../orders/order.service.js';
import { env } from '../../config/env.js';
import { stripe, expireCheckoutSession } from '../../utils/stripe.js';
import { ApiError } from '../../utils/ApiError.js';

const CURRENCY = 'pkr';
const STRIPE_MIN_SESSION_SECONDS = 30 * 60; // Stripe rejects sessions shorter than this

function sessionParams(order, email) {
  const orderId = String(order._id);
  return {
    mode: 'payment',
    allowed_payment_method_types: ['card'], // cards confirm instantly, no delayed "async" payments
    adaptive_pricing: { enabled: false }, // always charge in the currency the order was priced in
    customer_email: email,
    client_reference_id: orderId,
    metadata: { orderId },
    // amounts come from the saved order, never from the client
    line_items: order.items.map((i) => ({
      quantity: i.qty,
      price_data: {
        currency: CURRENCY,
        unit_amount: i.unitPrice,
        product_data: { name: `${i.title} (${i.variantLabel})`, images: [i.image] },
      },
    })),
    shipping_options: [
      {
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: order.shipping ? 'Standard shipping' : 'Free shipping',
          fixed_amount: { amount: order.shipping, currency: CURRENCY },
        },
      },
    ],
    // the payment page closes at the same moment the stock reservation ends
    expires_at: Math.floor(order.expiresAt.getTime() / 1000),
    success_url: `${env.CLIENT_URL}/orders/${orderId}?payment=success`,
    cancel_url: `${env.CLIENT_URL}/orders/${orderId}?payment=cancelled`,
  };
}

// Used both right after checkout and by the "Pay now" button.
export async function getPaymentUrl(orderId, user) {
  const order = await Order.findOne({ _id: orderId, user: user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'stripe') throw new ApiError(409, 'This order is not paid online');
  if (order.paymentStatus !== 'unpaid' || order.status !== 'pending') {
    throw new ApiError(409, 'This order is not awaiting payment');
  }

  const expired = 'The payment window has expired, please place the order again';

  if (order.stripeSessionId) {
    const existing = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
    if (existing.status === 'open') return existing.url;
    if (existing.status === 'complete') throw new ApiError(409, 'Payment received, waiting for confirmation');
    throw new ApiError(409, expired);
  }

  const secondsLeft = (order.expiresAt.getTime() - Date.now()) / 1000;
  if (secondsLeft <= STRIPE_MIN_SESSION_SECONDS + 30) throw new ApiError(409, expired);

  // same key + same params = same session, so a double click cannot create two payment pages
  const session = await stripe.checkout.sessions.create(sessionParams(order, user.email), {
    idempotencyKey: `checkout-${order._id}`,
  });

  const saved = await Order.updateOne(
    { _id: order._id, status: 'pending', paymentStatus: 'unpaid' },
    { $set: { stripeSessionId: session.id } }
  );
  if (!saved.matchedCount) {
    await expireCheckoutSession(session.id); // cancelled while we were talking to Stripe
    throw new ApiError(409, 'This order is not awaiting payment');
  }
  return session.url;
}

// Safe to call any number of times: every update is conditional on the order still being unpaid.
export async function markPaid(session) {
  if (session.payment_status !== 'paid') return;
  const orderId = session.metadata?.orderId;
  if (!mongoose.isValidObjectId(orderId)) return; // not one of ours (e.g. `stripe trigger`)

  const order = await Order.findById(orderId);
  if (!order) return;
  if (session.amount_total !== order.total || session.currency !== CURRENCY) {
    console.error(
      `Payment mismatch for ${order.orderNumber}: got ${session.amount_total} ${session.currency}, expected ${order.total}`
    );
    return;
  }

  const paid = { paymentStatus: 'paid', paidAt: new Date(), stripePaymentIntentId: session.payment_intent };
  const result = await Order.updateOne(
    { _id: order._id, status: 'pending', paymentStatus: 'unpaid' },
    { $set: paid, $unset: { expiresAt: 1 } }
  );
  if (result.matchedCount) return;

  // money arrived for an order that was already cancelled: flag it for a refund
  await Order.updateOne(
    { _id: order._id, status: 'cancelled', paymentStatus: 'unpaid' },
    { $set: { ...paid, paymentStatus: 'refund_due' } }
  );
}

export async function handleEvent(event) {
  const session = event.data.object;
  if (event.type === 'checkout.session.completed') await markPaid(session);
  if (event.type === 'checkout.session.expired' && mongoose.isValidObjectId(session.metadata?.orderId)) {
    await cancelUnpaidOrder(session.metadata.orderId);
  }
}

// Safety net for webhooks that never arrive (server asleep, network trouble, abandoned checkout).
export async function sweepExpiredOrders() {
  const stale = await Order.find({
    paymentMethod: 'stripe',
    paymentStatus: 'unpaid',
    status: 'pending',
    expiresAt: { $lte: new Date() },
  }).limit(50);

  for (const order of stale) {
    try {
      if (order.stripeSessionId) {
        const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
        if (session.payment_status === 'paid') {
          await markPaid(session); // paid, but we missed the webhook
          continue;
        }
        if (session.status === 'open') await expireCheckoutSession(session.id);
      }
      await cancelUnpaidOrder(order._id);
    } catch (err) {
      console.error(`Sweep failed for ${order.orderNumber}: ${err.message}`); // retried next round
    }
  }
}

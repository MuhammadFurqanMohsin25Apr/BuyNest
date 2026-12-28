import mongoose from 'mongoose';
import { Order } from './order.model.js';
import { Cart } from '../cart/cart.model.js';
import { Product } from '../products/product.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { calcTotals } from '../../utils/pricing.js';
import { expireCheckoutSession } from '../../utils/stripe.js';

const CUSTOMER_CANCELLABLE = ['pending', 'processing'];
// Stripe needs at least 30 minutes; the extra 5 leave time to open the payment page
const RESERVATION_MS = 35 * 60 * 1000;

const TRANSITIONS = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

// Everything inside `work` commits together or not at all.
// withTransaction also re-runs `work` when MongoDB reports a write conflict.
async function inTransaction(work) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => work(session));
  } finally {
    await session.endSession();
  }
}

export async function placeOrder(userId, { shippingAddress, paymentMethod }) {
  return inTransaction(async (session) => {
    const cart = await Cart.findOne({ user: userId }).session(session);
    if (!cart?.items.length) throw new ApiError(400, 'Your cart is empty');

    const items = [];
    // one at a time: a transaction session must not run operations in parallel
    for (const { product: productId, sku, qty } of cart.items) {
      // the stock check and the decrement are one atomic operation, so stock can never go negative
      const product = await Product.findOneAndUpdate(
        { _id: productId, isActive: true, variants: { $elemMatch: { sku, stock: { $gte: qty } } } },
        { $inc: { 'variants.$.stock': -qty } },
        { session, returnDocument: 'after' }
      );

      if (!product) {
        const current = await Product.findById(productId).session(session);
        const variant = current?.isActive && current.variants.find((v) => v.sku === sku);
        if (!variant) throw new ApiError(409, 'An item in your cart is no longer available');
        throw new ApiError(409, `Not enough stock for ${current.title} (${variant.label}): ${variant.stock} left`);
      }

      items.push({
        product: product._id,
        sku,
        title: product.title,
        variantLabel: product.variants.find((v) => v.sku === sku).label,
        image: product.images[0],
        unitPrice: product.price,
        qty,
        lineTotal: product.price * qty,
      });
    }

    const totals = calcTotals(items.reduce((sum, i) => sum + i.lineTotal, 0));
    const expiresAt = paymentMethod === 'stripe' ? new Date(Date.now() + RESERVATION_MS) : undefined;
    const [order] = await Order.create(
      [{ user: userId, items, shippingAddress, paymentMethod, expiresAt, ...totals, statusHistory: [{ status: 'pending' }] }],
      { session }
    );

    // emptying the cart in the same transaction also stops a double-click from ordering twice
    cart.items = [];
    await cart.save({ session });
    return order;
  });
}

async function paginate(filter, { page, limit }, populate) {
  const query = Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
  if (populate) query.populate(...populate);
  const [orders, total] = await Promise.all([query, Order.countDocuments(filter)]);
  return { orders, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export const listMyOrders = (userId, q) => paginate({ user: userId }, q);

export const listAllOrders = (q) =>
  paginate(q.status ? { status: q.status } : {}, q, ['user', 'name email']);

export async function getOrder(orderId, user) {
  const filter = { _id: orderId };
  // someone else's order looks exactly like a missing one, so ids can't be probed
  if (user.role !== 'admin') filter.user = user._id;
  const order = await Order.findOne(filter);
  if (!order) throw new ApiError(404, 'Order not found');
  return order;
}

// Moves an order to a new status only if it is still in one of the `from` states.
// The condition is part of the update, so two requests cannot both cancel (and restock twice).
async function changeStatus(filter, from, to, session, extra = {}) {
  return Order.findOneAndUpdate(
    { ...filter, status: { $in: from } },
    { $set: { status: to, ...extra }, $push: { statusHistory: { status: to } } },
    { session, returnDocument: 'after' }
  );
}

async function restock(order, session) {
  for (const { product, sku, qty } of order.items) {
    await Product.updateOne(
      { _id: product, 'variants.sku': sku },
      { $inc: { 'variants.$.stock': qty } },
      { session }
    );
  }
}

async function cancelWithRestock(filter, from, session) {
  const order = await changeStatus(filter, from, 'cancelled', session);
  if (!order) return null;
  await restock(order, session);
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refund_due'; // refunds are handled manually for now
    await order.save({ session });
  }
  return order;
}

// after a cancel is committed, close any payment page that is still open
async function closePaymentPage(order) {
  if (order.paymentStatus === 'unpaid') await expireCheckoutSession(order.stripeSessionId);
  return order;
}

// used by the webhook and the sweeper: does nothing if the order was paid or already cancelled
export async function cancelUnpaidOrder(orderId) {
  return inTransaction((session) =>
    cancelWithRestock({ _id: orderId, paymentStatus: 'unpaid' }, ['pending'], session));
}

export async function cancelMyOrder(orderId, userId) {
  const cancelled = await inTransaction(async (session) => {
    const filter = { _id: orderId, user: userId };
    const order = await cancelWithRestock(filter, CUSTOMER_CANCELLABLE, session);
    if (order) return order;

    const existing = await Order.findOne(filter).session(session);
    if (!existing) throw new ApiError(404, 'Order not found');
    throw new ApiError(409, `A ${existing.status} order cannot be cancelled`);
  });
  return closePaymentPage(cancelled);
}

export async function updateStatus(orderId, to) {
  const updated = await inTransaction(async (session) => {
    const current = await Order.findById(orderId).session(session);
    if (!current) throw new ApiError(404, 'Order not found');
    if (!TRANSITIONS[current.status].includes(to)) {
      throw new ApiError(409, `Cannot change status from ${current.status} to ${to}`);
    }
    if (current.paymentMethod === 'stripe' && current.paymentStatus === 'unpaid' && to !== 'cancelled') {
      throw new ApiError(409, 'This order has not been paid yet');
    }

    if (to === 'cancelled') return cancelWithRestock({ _id: orderId }, [current.status], session);

    // cash on delivery is collected when the parcel arrives
    const extra = to === 'delivered' && current.paymentMethod === 'cod' ? { paymentStatus: 'paid' } : {};
    return changeStatus({ _id: orderId }, [current.status], to, session, extra);
  });
  return to === 'cancelled' ? closePaymentPage(updated) : updated;
}

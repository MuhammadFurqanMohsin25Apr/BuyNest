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
        seller: product.seller ?? null,
        status: 'pending',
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
  paginate(q.status ? { status: q.status } : {}, q, [[{ path: 'user', select: 'name email' }, { path: 'items.seller', select: 'shopName' }]]);

export async function getOrder(orderId, user) {
  const filter = { _id: orderId };
  // someone else's order looks exactly like a missing one, so ids can't be probed
  if (user.role !== 'admin') filter.user = user._id;
  const order = await Order.findOne(filter).populate('items.seller', 'shopName');
  if (!order) throw new ApiError(404, 'Order not found');
  return order;
}

// Moves an order to a new status only if it is still in one of the `from` states.
// The condition is part of the update, so two requests cannot both cancel (and restock twice).
async function changeStatus(filter, from, to, session, extra = {}) {
  return Order.findOneAndUpdate(
    { ...filter, status: { $in: from } },
    {
      $set: { status: to, ...(to === 'cancelled' && { 'items.$[].status': 'cancelled' }), ...extra },
      $push: { statusHistory: { status: to } },
    },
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

// once any shop has sent its parcel, the order can no longer be called off
const NOTHING_SENT = { 'items.status': { $nin: ['shipped', 'delivered'] } };

async function cancelWithRestock(filter, from, session) {
  const order = await changeStatus({ ...filter, ...NOTHING_SENT }, from, 'cancelled', session);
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
    if (existing.items.some((i) => ['shipped', 'delivered'].includes(i.status))) {
      throw new ApiError(409, 'Part of this order has already been sent, so it cannot be cancelled');
    }
    throw new ApiError(409, `A ${existing.status} order cannot be cancelled`);
  });
  return closePaymentPage(cancelled);
}

const PROGRESS = ['pending', 'processing', 'shipped', 'delivered'];
const itemStatus = (order, item) => item.status ?? order.status;
const belongsTo = (item, sellerId) => String(item.seller ?? '') === String(sellerId ?? '');

// The order is only as far along as its slowest parcel, but "being packed" starts with the first one.
function overallStatus(order) {
  const ranks = order.items.map((i) => PROGRESS.indexOf(itemStatus(order, i)));
  const slowest = Math.min(...ranks);
  if (slowest >= 2) return PROGRESS[slowest];
  return Math.max(...ranks) >= 1 ? 'processing' : 'pending';
}

// Moves one shop's items (sellerId null = BuyNest's own) a step forward.
async function advanceItems(orderId, sellerId, to, session) {
  const order = await Order.findById(orderId).session(session);
  const own = order?.items.filter((i) => belongsTo(i, sellerId)) ?? [];
  // another shop's order looks like a missing one to a seller
  if (!order || (sellerId && !own.length)) throw new ApiError(404, 'Order not found');
  if (!own.length) throw new ApiError(409, 'This order has no BuyNest items; its sellers update it');

  const current = itemStatus(order, own[0]);
  if (order.status === 'cancelled' || !TRANSITIONS[current].includes(to)) {
    throw new ApiError(409, `Cannot change status from ${current} to ${to}`);
  }
  if (order.paymentMethod === 'stripe' && order.paymentStatus === 'unpaid') {
    throw new ApiError(409, 'This order has not been paid yet');
  }

  for (const item of order.items) item.status = belongsTo(item, sellerId) ? to : itemStatus(order, item);
  const overall = overallStatus(order);
  if (overall !== order.status) {
    order.status = overall;
    order.statusHistory.push({ status: overall });
    // cash on delivery is complete once the last parcel has arrived
    if (overall === 'delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'paid';
  }
  await order.save({ session });
  return order;
}

// Admin: cancels the whole order, or advances the store's own items.
export async function updateStatus(orderId, to) {
  if (to !== 'cancelled') return inTransaction((session) => advanceItems(orderId, null, to, session));

  const cancelled = await inTransaction(async (session) => {
    const current = await Order.findById(orderId).session(session);
    if (!current) throw new ApiError(404, 'Order not found');
    const order = TRANSITIONS[current.status].includes(to)
      && (await cancelWithRestock({ _id: orderId }, [current.status], session));
    if (!order) throw new ApiError(409, `This order can no longer be cancelled`);
    return order;
  });
  return closePaymentPage(cancelled);
}

// What a seller may know: their own items and where to send them.
function sellerView(order, sellerId) {
  const items = order.items.filter((i) => belongsTo(i, sellerId));
  return {
    _id: order._id,
    orderNumber: order.orderNumber,
    createdAt: order.createdAt,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status === 'cancelled' ? 'cancelled' : itemStatus(order, items[0]),
    items,
    total: items.reduce((sum, i) => sum + i.lineTotal, 0),
    shippingAddress: order.shippingAddress,
  };
}

export async function listSellerOrders(sellerId, { page, limit }) {
  // a card order reaches the seller only once it is paid
  const filter = { 'items.seller': sellerId, $or: [{ paymentMethod: 'cod' }, { paymentStatus: { $ne: 'unpaid' } }] };
  const { orders, meta } = await paginate(filter, { page, limit });
  const [sales] = await Order.aggregate([
    { $match: { 'items.seller': sellerId, status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $match: { 'items.seller': sellerId, 'items.status': 'delivered' } },
    { $group: { _id: null, total: { $sum: '$items.lineTotal' }, qty: { $sum: '$items.qty' } } },
  ]);
  return {
    orders: orders.map((o) => sellerView(o, sellerId)),
    meta: { ...meta, deliveredSales: sales?.total ?? 0, deliveredItems: sales?.qty ?? 0 },
  };
}

export async function updateSellerStatus(orderId, sellerId, to) {
  const order = await inTransaction((session) => advanceItems(orderId, sellerId, to, session));
  return sellerView(order, sellerId);
}

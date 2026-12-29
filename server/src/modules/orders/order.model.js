import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
export const PAYMENT_METHODS = ['cod', 'stripe'];

// A snapshot of the product at the time of purchase: later edits never change old orders.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true },
    title: { type: String, required: true },
    variantLabel: { type: String, required: true },
    image: { type: String, required: true },
    unitPrice: { type: Number, required: true, validate: Number.isInteger },
    qty: { type: Number, required: true, min: 1, validate: Number.isInteger },
    lineTotal: { type: Number, required: true, validate: Number.isInteger },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', default: null }, // null = BuyNest
    // orders placed before sellers existed have none: the order's own status applies
    status: { type: String, enum: ORDER_STATUSES },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String },
    country: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      default: () => `BN-${randomBytes(4).toString('hex').toUpperCase()}`,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    shippingAddress: { type: shippingAddressSchema, required: true },
    subtotal: { type: Number, required: true, validate: Number.isInteger },
    shipping: { type: Number, required: true, validate: Number.isInteger },
    total: { type: Number, required: true, validate: Number.isInteger },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refund_due'], default: 'unpaid' },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
    // online payments only: stock stays reserved until expiresAt
    expiresAt: { type: Date },
    paidAt: { type: Date },
    stripeSessionId: { type: String },
    stripePaymentIntentId: { type: String },
    statusHistory: [
      {
        _id: false,
        status: { type: String, enum: ORDER_STATUSES, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_d, ret) => {
        delete ret.__v;
        delete ret.stripeSessionId;
        delete ret.stripePaymentIntentId;
        return ret;
      },
    },
  }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, expiresAt: 1 });
orderSchema.index({ 'items.seller': 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);

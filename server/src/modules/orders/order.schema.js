import { z } from 'zod';
import { ORDER_STATUSES, PAYMENT_METHODS } from './order.model.js';

const shippingAddress = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(60),
  phone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number'),
  line1: z.string().trim().min(5, 'Enter your house number and street').max(120),
  city: z.string().trim().min(2, 'Enter your city').max(60),
  postalCode: z.string().trim().max(12).optional(),
  country: z.string().trim().min(2, 'Enter your country').max(60).default('Pakistan'),
});

// No items or prices here on purpose: the server builds the order from the saved cart.
export const placeOrderSchema = z.object({
  shippingAddress,
  paymentMethod: z.enum(PAYMENT_METHODS),
});

export const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const sellerStatusSchema = z.object({
  status: z.enum(['processing', 'shipped', 'delivered']), // sellers cannot cancel
});

const page = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

export const myOrdersQuerySchema = z.object(page);
export const allOrdersQuerySchema = z.object({ ...page, status: z.enum(ORDER_STATUSES).optional() });

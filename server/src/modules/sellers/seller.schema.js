import { z } from 'zod';

export const applySchema = z.object({
  shopName: z.string().trim().min(3, 'Use at least 3 characters').max(40),
  phone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number'),
  city: z.string().trim().min(2, 'Enter your city').max(60),
  about: z.string().trim().min(10, 'Tell us a little about what you sell').max(500),
});

export const reviewApplicationSchema = z.object({ status: z.enum(['approved', 'rejected']) });
export const listSellersSchema = z.object({ status: z.enum(['pending', 'approved', 'rejected']).optional() });

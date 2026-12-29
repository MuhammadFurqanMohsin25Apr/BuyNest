import { z } from 'zod';

const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

export const saveReviewSchema = z.object({
  rating: z.number('Choose a rating').int().min(1, 'Choose a rating').max(5),
  comment: z.string().trim().max(1000, 'Keep it under 1000 characters').default(''),
});

export const listReviewsSchema = z.object({ product: id });

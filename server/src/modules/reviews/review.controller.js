import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from './review.service.js';

export const list = asyncHandler(async (req, res) =>
  res.json({ success: true, data: { reviews: await svc.listReviews(res.locals.query.product) } }));
export const all = asyncHandler(async (req, res) =>
  res.json({ success: true, data: { reviews: await svc.listAllReviews() } }));
export const mine = asyncHandler(async (req, res) =>
  res.json({ success: true, data: { reviews: await svc.listMyReviews(req.user._id) } }));
export const save = asyncHandler(async (req, res) =>
  res.json({ success: true, data: { review: await svc.saveReview(req.user._id, req.params.productId, req.body) } }));
export const remove = asyncHandler(async (req, res) => {
  await svc.deleteReview(req.user, req.params.id);
  res.json({ success: true, data: null });
});

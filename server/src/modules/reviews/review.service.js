import mongoose from 'mongoose';
import { Review } from './review.model.js';
import { Order } from '../orders/order.model.js';
import { Product } from '../products/product.model.js';
import { ApiError } from '../../utils/ApiError.js';

// shoppers see a first name only
const publicReview = (r) => ({
  _id: r._id,
  rating: r.rating,
  comment: r.comment,
  createdAt: r.createdAt,
  author: r.user?.name?.split(' ')[0] ?? 'A customer',
  userId: r.user?._id ?? null,
});

export async function listReviews(product) {
  const reviews = await Review.find({ product }).sort({ createdAt: -1 }).limit(50).populate('user', 'name');
  return reviews.map(publicReview);
}

// admin: the latest feedback across every shop
export const listAllReviews = () =>
  Review.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('user', 'name email')
    .populate({ path: 'product', select: 'title slug seller', populate: { path: 'seller', select: 'shopName' } });

export const listMyReviews = (userId) => Review.find({ user: userId }).select('product rating comment');

// Recounted from the reviews themselves, so the numbers can never drift.
async function refreshRating(productId) {
  const [stats] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(productId)) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  // timestamps off: a new review must not make an admin's open edit form look out of date
  await Product.updateOne(
    { _id: productId },
    { ratingAvg: stats ? Math.round(stats.avg * 10) / 10 : 0, ratingCount: stats?.count ?? 0 },
    { timestamps: false }
  );
}

export async function saveReview(userId, productId, data) {
  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, 'Invalid ID');
  if (!(await Order.exists({ user: userId, status: 'delivered', 'items.product': productId }))) {
    throw new ApiError(403, 'You can review a product after it has been delivered to you');
  }
  const product = await Product.findById(productId).populate('seller', 'user');
  if (String(product?.seller?.user) === String(userId)) throw new ApiError(403, 'You cannot review your own product');
  const review = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    data,
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true }
  );
  await refreshRating(productId);
  return review;
}

export async function deleteReview(user, reviewId) {
  const filter = user.role === 'admin' ? { _id: reviewId } : { _id: reviewId, user: user._id };
  const review = await Review.findOneAndDelete(filter);
  if (!review) throw new ApiError(404, 'Review not found');
  await refreshRating(review.product);
}

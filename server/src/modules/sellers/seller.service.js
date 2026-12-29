import { Seller } from './seller.model.js';
import { User } from '../users/user.model.js';
import { Order } from '../orders/order.model.js';
import { Product } from '../products/product.model.js';
import { ApiError } from '../../utils/ApiError.js';

export const getMine = (userId) => Seller.findOne({ user: userId });

export async function apply(userId, data) {
  const existing = await Seller.findOne({ user: userId });
  if (existing && existing.status !== 'rejected') {
    throw new ApiError(409, existing.status === 'pending' ? 'Your application is already waiting for review' : 'You are already a seller');
  }
  if (!existing) return Seller.create({ ...data, user: userId });
  existing.set({ ...data, status: 'pending' }); // applying again after a rejection
  return existing.save();
}

// how each shop is doing: what it lists, what is still to be delivered, what buyers say
async function shopStats(ids) {
  const [products, items] = await Promise.all([
    Product.aggregate([
      { $match: { seller: { $in: ids } } },
      { $group: {
        _id: '$seller',
        products: { $sum: 1 },
        reviews: { $sum: '$ratingCount' },
        stars: { $sum: { $multiply: ['$ratingAvg', '$ratingCount'] } },
      } },
    ]),
    Order.aggregate([
      { $match: { 'items.seller': { $in: ids }, status: { $ne: 'cancelled' } } },
      // an unpaid card order is not waiting on the seller yet
      { $match: { $or: [{ paymentMethod: 'cod' }, { paymentStatus: { $ne: 'unpaid' } }] } },
      { $unwind: '$items' },
      { $match: { 'items.seller': { $in: ids } } },
      { $group: {
        _id: '$items.seller',
        delivered: { $sum: { $cond: [{ $eq: ['$items.status', 'delivered'] }, 1, 0] } },
        waiting: { $sum: { $cond: [{ $eq: ['$items.status', 'delivered'] }, 0, 1] } },
      } },
    ]),
  ]);
  return (id) => {
    const p = products.find((x) => x._id.equals(id));
    const o = items.find((x) => x._id.equals(id));
    return {
      products: p?.products ?? 0,
      reviews: p?.reviews ?? 0,
      rating: p?.reviews ? Math.round((p.stars / p.reviews) * 10) / 10 : null,
      delivered: o?.delivered ?? 0,
      waiting: o?.waiting ?? 0,
    };
  };
}

export async function listSellers(status) {
  const sellers = await Seller.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(200).populate('user', 'name email');
  const statsFor = await shopStats(sellers.map((s) => s._id));
  return sellers.map((s) => ({ ...s.toJSON(), stats: statsFor(s._id) }));
}

export async function setStatus(sellerId, status) {
  const seller = await Seller.findByIdAndUpdate(sellerId, { status }, { returnDocument: 'after' });
  if (!seller) throw new ApiError(404, 'Seller not found');
  // the role follows the application; an admin account is never changed
  await User.updateOne(
    { _id: seller.user, role: { $ne: 'admin' } },
    { role: status === 'approved' ? 'seller' : 'customer' }
  );
  // a suspended shop's products leave the store at once
  if (status === 'rejected') await Product.updateMany({ seller: seller._id }, { isActive: false });
  return seller;
}

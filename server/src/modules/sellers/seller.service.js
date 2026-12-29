import { Seller } from './seller.model.js';
import { User } from '../users/user.model.js';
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

export const listSellers = (status) =>
  Seller.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(200).populate('user', 'name email');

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

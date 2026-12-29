import { Seller } from '../modules/sellers/seller.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// after protect: a seller only ever works on their own shop; admins pass through unscoped
export const attachSeller = asyncHandler(async (req, res, next) => {
  if (req.user.role === 'seller') {
    const seller = await Seller.findOne({ user: req.user._id, status: 'approved' });
    if (!seller) throw new ApiError(403, 'Your shop is not approved');
    req.sellerId = seller._id;
  }
  next();
});

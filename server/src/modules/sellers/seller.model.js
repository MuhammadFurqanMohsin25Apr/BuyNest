import mongoose from 'mongoose';

export const SELLER_STATUSES = ['pending', 'approved', 'rejected']; // "rejected" also covers a later suspension

const sellerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    shopName: { type: String, required: true, trim: true, unique: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    about: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: SELLER_STATUSES, default: 'pending' },
  },
  { timestamps: true }
);

export const Seller = mongoose.model('Seller', sellerSchema);

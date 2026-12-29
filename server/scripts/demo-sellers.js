// Creates two approved demo shops and gives them the products that have no seller yet.
// usage: npm run demo-sellers               (database from .env)
//        npm run demo-sellers -- <env file>
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { parse } from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../src/modules/users/user.model.js';
import { Seller } from '../src/modules/sellers/seller.model.js';
import { Product } from '../src/modules/products/product.model.js';
import { Category } from '../src/modules/categories/category.model.js';

const env = parse(readFileSync(process.argv[2] ?? '.env'));
const password = process.env.DEMO_SELLER_PASSWORD ?? `Shop-${randomBytes(6).toString('hex')}1`;

const SHOPS = [
  { email: 'seller.home@buynest.test', name: 'Ayesha Khan', shopName: 'Nest Home Co.', city: 'Lahore',
    about: 'Kitchen pieces and everyday care, chosen to be used.', categories: ['home-and-kitchen', 'personal-care'] },
  { email: 'seller.desk@buynest.test', name: 'Bilal Ahmed', shopName: 'Desk & Carry Studio', city: 'Karachi',
    about: 'Stationery, tech accessories and bags for working days.', categories: ['desk-and-stationery', 'tech-accessories', 'bags-and-carry'] },
];

// a generated password would be lost unless it is shown once
if (!process.env.DEMO_SELLER_PASSWORD) console.log(`Password for new seller accounts: ${password}`);

await mongoose.connect(env.MONGO_URI);
for (const shop of SHOPS) {
  let user = await User.findOne({ email: shop.email });
  if (!user) {
    user = await User.create({ name: shop.name, email: shop.email, role: 'seller', passwordHash: await bcrypt.hash(password, 12) });
    console.log('created account', shop.email);
  }
  const seller = await Seller.findOneAndUpdate(
    { user: user._id },
    { $setOnInsert: { shopName: shop.shopName, phone: '0300 0000000', city: shop.city, about: shop.about, status: 'approved' } },
    { upsert: true, returnDocument: 'after' }
  );
  const categories = await Category.find({ slug: { $in: shop.categories } }).distinct('_id');
  // only products nobody owns, so running this again changes nothing
  const moved = await Product.updateMany({ seller: null, category: { $in: categories } }, { seller: seller._id }, { timestamps: false });
  console.log(shop.shopName, '- products given:', moved.modifiedCount, '| total:', await Product.countDocuments({ seller: seller._id }));
}
console.log('products still without a seller:', await Product.countDocuments({ seller: null }));
await mongoose.disconnect();

import { Product } from './product.model.js';
import { Category } from '../categories/category.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { uniqueSlug } from '../../utils/slug.js';

// _id breaks ties: without a unique last key, pages can repeat or skip products
const SORTS = {
  newest: { createdAt: -1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  rating: { ratingAvg: -1, ratingCount: -1, _id: 1 },
};

// a seller is limited to their own products; admins (no sellerId) see everything
const ownedBy = (sellerId) => (sellerId ? { seller: sellerId } : {});

export async function listProducts(q) {
  const filter = { isActive: true };
  const meta = (total) => ({ page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) });

  if (q.category) {
    const cat = await Category.findOne({ slug: q.category }).select('_id');
    if (!cat) return { products: [], meta: meta(0) };
    filter.category = cat._id;
  }
  if (q.min != null || q.max != null) {
    filter.price = {};
    if (q.min != null) filter.price.$gte = q.min;
    if (q.max != null) filter.price.$lte = q.max;
  }
  if (q.search) filter.$text = { $search: q.search };

  // with a search term and the default sort, rank by relevance instead
  const byRelevance = q.search && q.sort === 'newest';
  const sort = byRelevance ? { score: { $meta: 'textScore' }, _id: 1 } : SORTS[q.sort];
  const projection = byRelevance ? { score: { $meta: 'textScore' } } : {};

  const [products, total] = await Promise.all([
    Product.find(filter, projection)
      .sort(sort)
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .populate('category', 'name slug'),
    Product.countDocuments(filter),
  ]);
  return { products, meta: meta(total) };
}

export async function getProductBySlug(slug) {
  const product = await Product.findOne({ slug, isActive: true }).populate('category', 'name slug').populate('seller', 'shopName');
  if (!product) throw new ApiError(404, 'Product not found');

  const related = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    isActive: true,
  })
    .limit(4)
    .select('title slug price compareAtPrice images variants ratingAvg ratingCount'); // variants are needed for inStock
  return { product, related };
}

async function assertCategory(id) {
  if (!(await Category.exists({ _id: id }))) throw new ApiError(400, 'Category does not exist');
}

export async function createProduct({ compareAtPrice, ...rest }, sellerId) {
  // "no sale" arrives as null, which the model's validator would reject: leave the field out instead
  const data = compareAtPrice ? { ...rest, compareAtPrice } : rest;
  await assertCategory(data.category);
  const slug = await uniqueSlug(Product, data.title);
  return Product.create({ ...data, slug, seller: sellerId ?? null });
}

export async function updateProduct(id, { updatedAt, ...data }, sellerId) {
  if (data.category) await assertCategory(data.category);
  // every order changes stock and therefore updatedAt, so an out-of-date form matches nothing
  const owned = { _id: id, ...ownedBy(sellerId) };
  const filter = updatedAt ? { ...owned, updatedAt } : owned;
  const { compareAtPrice, ...rest } = data;
  let changes = data;
  if (compareAtPrice === null) changes = { ...rest, $unset: { compareAtPrice: 1 } }; // the sale is over
  const product = await Product.findOneAndUpdate(filter, changes, { returnDocument: 'after', runValidators: true });
  if (!product) {
    if (updatedAt && (await Product.exists(owned))) {
      throw new ApiError(409, 'This product changed since you opened it (an order or another edit). Reload and try again.');
    }
    throw new ApiError(404, 'Product not found');
  }
  return product; // slug is not regenerated, so existing links keep working
}

export const LOW_STOCK = 5;

// The admin list includes hidden products, which the public list never shows.
export async function listAllProducts({ search, lowStock, page, limit }, sellerId) {
  const filter = ownedBy(sellerId);
  // a partial, case-insensitive title match; the input is escaped so it cannot act as a pattern
  if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (lowStock) filter['variants.stock'] = { $lte: LOW_STOCK };

  const [products, total, lowStockCount] = await Promise.all([
    Product.find(filter).sort({ title: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).populate('category', 'name'),
    Product.countDocuments(filter),
    Product.countDocuments({ ...ownedBy(sellerId), isActive: true, 'variants.stock': { $lte: LOW_STOCK } }),
  ]);
  return { products, meta: { page, limit, total, pages: Math.ceil(total / limit), lowStockCount, lowStockAt: LOW_STOCK } };
}

export async function getProductById(id, sellerId) {
  const product = await Product.findOne({ _id: id, ...ownedBy(sellerId) });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
}

export async function deactivateProduct(id, sellerId) {
  const product = await Product.findOneAndUpdate({ _id: id, ...ownedBy(sellerId) }, { isActive: false }, { returnDocument: 'after' });
  if (!product) throw new ApiError(404, 'Product not found');
}
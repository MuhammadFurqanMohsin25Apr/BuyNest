import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from './product.service.js';

export const list = asyncHandler(async (req, res) => {
  const { products, meta } = await svc.listProducts(res.locals.query);
  res.json({ success: true, data: { products }, meta });
});
export const getOne = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await svc.getProductBySlug(req.params.slug) });
});
export const listAll = asyncHandler(async (req, res) => {
  const { products, meta } = await svc.listAllProducts(res.locals.query, req.sellerId);
  res.json({ success: true, data: { products }, meta });
});
export const getById = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { product: await svc.getProductById(req.params.id, req.sellerId) } });
});
export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: { product: await svc.createProduct(req.body, req.sellerId) } });
});
export const update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { product: await svc.updateProduct(req.params.id, req.body, req.sellerId) } });
});
export const remove = asyncHandler(async (req, res) => {
  await svc.deactivateProduct(req.params.id, req.sellerId);
  res.json({ success: true, data: null });
});
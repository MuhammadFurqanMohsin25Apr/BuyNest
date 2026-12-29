import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from './order.service.js';

const sendOrder = (res, order, status = 200) =>
  res.status(status).json({ success: true, data: { order } });

const sendList = (res, { orders, meta }) => res.json({ success: true, data: { orders }, meta });

export const place = asyncHandler(async (req, res) =>
  sendOrder(res, await svc.placeOrder(req.user._id, req.body), 201));
export const mine = asyncHandler(async (req, res) =>
  sendList(res, await svc.listMyOrders(req.user._id, res.locals.query)));
export const all = asyncHandler(async (req, res) =>
  sendList(res, await svc.listAllOrders(res.locals.query)));
export const getOne = asyncHandler(async (req, res) =>
  sendOrder(res, await svc.getOrder(req.params.id, req.user)));
export const cancel = asyncHandler(async (req, res) =>
  sendOrder(res, await svc.cancelMyOrder(req.params.id, req.user._id)));
export const setStatus = asyncHandler(async (req, res) =>
  sendOrder(res, await svc.updateStatus(req.params.id, req.body.status)));

export const sellerOrders = asyncHandler(async (req, res) =>
  sendList(res, await svc.listSellerOrders(req.sellerId, res.locals.query)));
export const setSellerStatus = asyncHandler(async (req, res) =>
  sendOrder(res, await svc.updateSellerStatus(req.params.id, req.sellerId, req.body.status)));

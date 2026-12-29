import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from './seller.service.js';

const send = (res, seller, status = 200) => res.status(status).json({ success: true, data: { seller } });

export const mine = asyncHandler(async (req, res) => send(res, await svc.getMine(req.user._id)));
export const apply = asyncHandler(async (req, res) => send(res, await svc.apply(req.user._id, req.body), 201));
export const list = asyncHandler(async (req, res) =>
  res.json({ success: true, data: { sellers: await svc.listSellers(res.locals.query.status) } }));
export const setStatus = asyncHandler(async (req, res) => send(res, await svc.setStatus(req.params.id, req.body.status)));

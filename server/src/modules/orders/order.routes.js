import { Router } from 'express';
import { protect, restrictTo } from '../../middleware/auth.js';
import { attachSeller } from '../../middleware/seller.js';
import { validate } from '../../middleware/validate.js';
import {
  placeOrderSchema,
  updateStatusSchema,
  myOrdersQuerySchema,
  allOrdersQuerySchema,
  sellerStatusSchema,
} from './order.schema.js';
import { place, mine, all, getOne, cancel, setStatus, sellerOrders, setSellerStatus } from './order.controller.js';

const router = Router();
router.use(protect);

router.post('/', validate(placeOrderSchema), place);
router.get('/', restrictTo('admin'), validate(allOrdersQuerySchema, 'query'), all);
router.get('/mine', validate(myOrdersQuerySchema, 'query'), mine); // must stay above '/:id'
router.get('/seller', restrictTo('seller'), attachSeller, validate(myOrdersQuerySchema, 'query'), sellerOrders); // above '/:id'
router.get('/:id', getOne);
router.patch('/:id/seller-status', restrictTo('seller'), attachSeller, validate(sellerStatusSchema), setSellerStatus);
router.post('/:id/cancel', cancel);
router.patch('/:id/status', restrictTo('admin'), validate(updateStatusSchema), setStatus);

export default router;

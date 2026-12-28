import { Router } from 'express';
import { protect, restrictTo } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  placeOrderSchema,
  updateStatusSchema,
  myOrdersQuerySchema,
  allOrdersQuerySchema,
} from './order.schema.js';
import { place, mine, all, getOne, cancel, setStatus } from './order.controller.js';

const router = Router();
router.use(protect);

router.post('/', validate(placeOrderSchema), place);
router.get('/', restrictTo('admin'), validate(allOrdersQuerySchema, 'query'), all);
router.get('/mine', validate(myOrdersQuerySchema, 'query'), mine); // must stay above '/:id'
router.get('/:id', getOne);
router.post('/:id/cancel', cancel);
router.patch('/:id/status', restrictTo('admin'), validate(updateStatusSchema), setStatus);

export default router;

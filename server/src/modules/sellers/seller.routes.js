import { Router } from 'express';
import { protect, restrictTo } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { applySchema, reviewApplicationSchema, listSellersSchema } from './seller.schema.js';
import { mine, apply, list, setStatus } from './seller.controller.js';

const router = Router();
router.use(protect);
router.get('/me', mine);
router.post('/apply', restrictTo('customer'), validate(applySchema), apply);
router.get('/', restrictTo('admin'), validate(listSellersSchema, 'query'), list);
router.patch('/:id/status', restrictTo('admin'), validate(reviewApplicationSchema), setStatus);
export default router;

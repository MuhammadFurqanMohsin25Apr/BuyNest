import { Router } from 'express';
import { protect } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { saveReviewSchema, listReviewsSchema } from './review.schema.js';
import { list, mine, save, remove } from './review.controller.js';

const router = Router();
router.get('/', validate(listReviewsSchema, 'query'), list);
router.get('/mine', protect, mine);
router.put('/:productId', protect, validate(saveReviewSchema), save); // create or edit my review
router.delete('/:id', protect, remove); // author or admin
export default router;

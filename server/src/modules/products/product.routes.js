import { Router } from 'express';
import { protect, restrictTo } from '../../middleware/auth.js';
import { attachSeller } from '../../middleware/seller.js';
import { validate } from '../../middleware/validate.js';
import { createProductSchema, updateProductSchema, listQuerySchema, adminListQuerySchema } from './product.schema.js';
import { list, listAll, getById, getOne, create, update, remove } from './product.controller.js';

const router = Router();
// listing is the sellers' job; the admin oversees shops and suspends the ones that misbehave
const manage = [protect, restrictTo('seller'), attachSeller];
router.get('/', validate(listQuerySchema, 'query'), list);
router.get('/admin/all', ...manage, validate(adminListQuerySchema, 'query'), listAll);
router.get('/admin/:id', ...manage, getById);
router.get('/:slug', getOne);
router.post('/', ...manage, validate(createProductSchema), create);
router.patch('/:id', ...manage, validate(updateProductSchema), update);
router.delete('/:id', ...manage, remove);
export default router;
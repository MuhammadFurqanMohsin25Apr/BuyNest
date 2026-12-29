import { Router } from 'express';
import { attachSeller } from '../../middleware/seller.js';
import { protect, restrictTo } from '../../middleware/auth.js';
import { createUploadSignature } from './upload.service.js';

const router = Router();
router.post('/signature', protect, restrictTo('admin', 'seller'), attachSeller, (req, res) =>
  res.json({ success: true, data: createUploadSignature() }));
export default router;

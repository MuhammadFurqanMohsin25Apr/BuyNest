import { Router } from 'express';
import { protect } from '../../middleware/auth.js';
import { createSession } from './payment.controller.js';

// The webhook is not here: it needs the raw body, so app.js mounts it before express.json().
const router = Router();
router.post('/orders/:orderId/session', protect, createSession);
export default router;

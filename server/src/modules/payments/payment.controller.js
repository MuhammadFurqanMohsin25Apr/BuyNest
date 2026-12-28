import { asyncHandler } from '../../utils/asyncHandler.js';
import { env } from '../../config/env.js';
import { stripe } from '../../utils/stripe.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPaymentUrl, handleEvent } from './payment.service.js';

export const createSession = asyncHandler(async (req, res) => {
  const url = await getPaymentUrl(req.params.orderId, req.user);
  res.json({ success: true, data: { url } });
});

// req.body is the raw Buffer here: the signature is computed over the exact bytes Stripe sent.
export const webhook = asyncHandler(async (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new ApiError(400, 'Invalid webhook signature');
  }
  await handleEvent(event); // an error here returns 500, so Stripe delivers the event again
  res.json({ received: true });
});

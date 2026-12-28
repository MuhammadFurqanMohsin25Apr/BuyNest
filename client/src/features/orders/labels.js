export const STATUS_LABELS = {
  pending: 'Order placed',
  processing: 'Being packed',
  shipped: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function paymentLabel({ paymentMethod, paymentStatus }) {
  if (paymentStatus === 'paid') return 'Paid';
  if (paymentStatus === 'refund_due') return 'Refund due';
  return paymentMethod === 'cod' ? 'Pay on delivery' : 'Awaiting payment';
}

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

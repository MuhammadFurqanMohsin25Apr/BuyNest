const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// The API stores money as integer cents; convert only when showing it.
export const formatPrice = (cents) => usd.format(cents / 100);

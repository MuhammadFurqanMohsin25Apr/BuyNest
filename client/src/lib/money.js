const pkr = new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

// The API stores money as integer paisa (1/100 rupee); convert only when showing it.
export const formatPrice = (paisa) => pkr.format(paisa / 100);

// shown to shoppers only; the server decides what is actually charged (server/src/utils/pricing.js)
export const FREE_SHIPPING_OVER = 500000;
export const FLAT_SHIPPING = 25000;

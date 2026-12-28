export const FREE_SHIPPING_OVER = 500000; // Rs 5,000 (all money is stored in paisa)
export const FLAT_SHIPPING = 25000;     // Rs 250

export function calcTotals(subtotal) {
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING;
  return { subtotal, shipping, total: subtotal + shipping };
}
export const SHIPPING_COST = 25;
export const TAX_RATE = 0.05;

export type OrderPricingSummary = {
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
};

export const calculateOrderPricing = (
  subtotal: number,
): OrderPricingSummary => {
  const safeSubtotal = Number(subtotal) || 0;
  const shippingCost = SHIPPING_COST;
  const tax = safeSubtotal * TAX_RATE;
  const total = safeSubtotal + shippingCost + tax;

  return {
    subtotal: safeSubtotal,
    shippingCost,
    tax,
    total,
  };
};

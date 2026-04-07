/**
 * Calculate discount amount.
 * type: 'percentage' | 'fixed'
 */
export function calculateDiscount(subtotal, discountType, discountValue) {
  if (!discountValue || discountValue === 0) return 0;
  if (discountType === "percentage") {
    return subtotal * (discountValue / 100);
  }
  return Math.min(discountValue, subtotal); // can't discount more than subtotal
}

/**
 * Calculate tax amount from a subtotal.
 * If tax-inclusive, extract tax from total; otherwise add on top.
 */
export function calculateTax(subtotal, taxRate, taxInclusive = true) {
  if (!taxRate || taxRate === 0) return 0;
  if (taxInclusive) {
    // Tax is already included in price — extract it
    return subtotal - subtotal / (1 + taxRate / 100);
  }
  return subtotal * (taxRate / 100);
}

/**
 * Get the pre-tax subtotal from an inclusive price.
 */
export function getPreTaxAmount(total, taxRate) {
  if (!taxRate || taxRate === 0) return total;
  return total / (1 + taxRate / 100);
}

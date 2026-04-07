/**
 * Format a number as LKR currency.
 * e.g. 1500 → "Rs. 1,500.00"
 */
export function formatCurrency(amount, currency = "LKR") {
  if (currency === "LKR") {
    return `Rs. ${Number(amount).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Format a date string to a readable format.
 * e.g. "2024-01-15" → "15 Jan 2024"
 */
export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format a datetime to a readable format with time.
 */
export function formatDateTime(date) {
  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const PLAN_LIMITS = {
  starter: {
    max_products: 500,
    max_staff: 5,
    max_locations: 1,
    storefront_allowed: true,
    quotation_allowed: true,
    monthly_price: 1490,
  },
  pro: {
    max_products: 5000,
    max_staff: 20,
    max_locations: 3,
    storefront_allowed: true,
    quotation_allowed: true,
    monthly_price: 3999,
  },
  enterprise: {
    max_products: null,
    max_staff: 50,
    max_locations: 10,
    storefront_allowed: true,
    quotation_allowed: true,
    monthly_price: 9999,
  },
};

export const TRIAL_DAYS = 3;
export const planPrice = (plan) =>
  "Rs. " + PLAN_LIMITS[plan].monthly_price.toLocaleString("en-US");

export function deletionDeadline(value) {
  if (!value) return null;
  return (
    new Date(value).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Colombo",
    }) + " (Sri Lanka time)"
  );
}

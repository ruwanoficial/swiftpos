export const PLAN_LIMITS = {
  starter: {
    max_products: 500,
    max_staff: 5,
    max_locations: 1,
    storefront_allowed: true,
    quotation_allowed: true,
    monthly_price: 2490,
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

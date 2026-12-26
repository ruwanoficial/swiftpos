export const PLAN_LIMITS = {
  trial: {
    maxProducts: 50,
    maxStaff: 2,
    maxLocations: 1,
    storefrontAllowed: false,
    quotationAllowed: false,
  },
  starter: {
    maxProducts: 500,
    maxStaff: 5,
    maxLocations: 1,
    storefrontAllowed: false,
    quotationAllowed: true,
  },
  pro: {
    maxProducts: Infinity,
    maxStaff: 20,
    maxLocations: 5,
    storefrontAllowed: true,
    quotationAllowed: true,
  },
  enterprise: {
    maxProducts: Infinity,
    maxStaff: Infinity,
    maxLocations: Infinity,
    storefrontAllowed: true,
    quotationAllowed: true,
  },
};

export const STOREFRONT_THEMES = ["breeze","luxe","fresh","bold","bistro","newline"];

export const TAX_DEFAULT_RATE = 0;

export const CURRENCY = "LKR";

export const ORDER_STATUSES = {
  draft: "Draft",
  completed: "Completed",
  refunded: "Refunded",
  partially_refunded: "Partially Refunded",
  voided: "Voided",
};

export const INVOICE_STATUSES = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  partially_paid: "Partially Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
};

export const QUOTATION_STATUSES = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  rejected: "Rejected",
  expired: "Expired",
  converted: "Converted",
};

export const PAYMENT_METHODS = {
  cash: "Cash",
  card: "Card",
  bank_transfer: "Bank Transfer",
  online: "Online",
  split: "Split",
};

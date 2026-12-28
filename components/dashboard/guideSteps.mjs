// Each step points to a control on this page. Text targets match static labels only.
const menu = 'aside nav, [aria-label="Open navigation"]';
const first = "main h1, main h2";
const search =
  'main input[placeholder*="search" i],main input[aria-label*="search" i]';
const list = "main thead,main table";
const save = [
  "Save your changes",
  "Review the values in this section, then save before leaving the tab.",
  "main button[type=submit]",
];
const start = [
  [
    "Find your way around",
    "Use the menu to move between your catalogue, sales and shop settings. On small screens, open the menu at the top left.",
    menu,
  ],
  [
    "Set up your shop",
    "Start in Settings. Enter your store name and contact details, then check tax, currency and receipt preferences.",
    "/settings",
  ],
  [
    "Organise your catalogue",
    "Create categories first. They group products in the register and on your website. Add brands if you use them.",
    "/categories",
  ],
  [
    "Add your first product",
    "Choose Add product. Enter a selling price and opening quantity. Add a SKU or barcode for faster checkout.",
    "/products",
  ],
  [
    "Check available stock",
    "Use Inventory to check quantities and record stock corrections with a reason. Use the POS for sales.",
    "/inventory",
  ],
  [
    "Ring up a sale",
    "Open POS, search or scan a product and review the cart. Confirm payment only when you are recording a real sale.",
    '[data-guide="register"]',
  ],
  [
    "Find the receipt",
    "Open Orders to check a completed sale. Use Reports to review totals for the same date range.",
    "/orders",
  ],
  [
    "Set up your website",
    "In Settings, open Storefront. Pick a theme, preview your catalogue and check the public contact and ordering options before publishing.",
    "/settings?tab=storefront",
  ],
  [
    "Handle website orders",
    "Online Orders is where you review customer requests and payments. Check the notification bell for new activity.",
    '[data-guide="alerts"]',
  ],
];
const product = [
  [
    "Name the product",
    "Use a name your staff and customers will recognise. Choose a category to group related items.",
    "main [name=name]",
  ],
  [
    "Set the price",
    "Selling price is what customers pay. Enter your cost separately so profit reports have the right figures.",
    "main [name=selling_price]",
  ],
  [
    "Identify the item",
    "Give each item a unique SKU. Add a barcode if you want to scan it at checkout.",
    "main [name=sku]",
  ],
  [
    "Check inventory",
    "Set the starting quantity for tracked stock. If you sell variants, check the stock and price for each option.",
    "main [name=stock_quantity]",
  ],
  [
    "Review and save",
    "Check the images, price and visibility, then save. Confirm the listing in Products before making a sale.",
    "main button[type=submit]",
  ],
];
const settings = {
  storefront: [
    [
      "Choose a storefront",
      "Select a design to open the editor. Each theme keeps its own content. Your catalogue comes from Products.",
      ".sf-overview .sf-primary, .sf-navigation select",
    ],
    [
      "Personalise your theme",
      "Edit the banners, menu and promotions available for this design. Sample items are for display only.",
      "[data-destination=design], .sf-navigation select",
    ],
    [
      "Set your selling options",
      "Enable the website under Themes. Open Checkout or Catalogue to review prices, ordering options and payment details.",
      "[data-destination=sales], .sf-navigation select",
    ],
    [
      "Help people find you",
      "Set your search title, description and browser icon for pages shared with customers.",
      "[data-destination=search], .sf-navigation select",
    ],
    [
      "Complete the inner pages",
      "Set the About story, contact details, opening hours and map. Check the phone number customers will use.",
      "[data-destination=pages], .sf-navigation select",
    ],
    [
      "Preview and publish",
      "Check the desktop and mobile views in the editor. Save the design when ready. Saving an enabled storefront updates the public website.",
      ".studio-publish, #store-design button[type=submit], .sf-overview .sf-primary",
    ],
  ],
  billing: [
    [
      "Check your plan",
      "Review your subscription status and dates before choosing a renewal.",
      "=Current Plan",
    ],
    [
      "Make a payment",
      "Choose your plan and period. Use the bank details and amount shown for this payment.",
      "=Make a payment",
    ],
    [
      "Follow the review",
      "Submit the transfer receipt once, then check the payment status here. A submitted receipt still needs review.",
    ],
  ],
  store: [
    [
      "Business details",
      "Set the shop identity and public contact details. Check the spelling and phone number before saving.",
      "=Business Information",
    ],
    [
      "Store address",
      "Check the address customers and staff use. Storefront contact details can also be customised separately.",
      'main input[placeholder*="Main Street"]',
    ],
    save,
  ],
  tax: [
    [
      "Tax and currency",
      "Confirm the currency used for prices and receipts. Check the tax settings before recording sales.",
      "=Tax & Currency",
    ],
    save,
  ],
  receipt: [
    [
      "Customise receipts",
      "Choose what appears on customer receipts. Check the logo size and shop information.",
      "=Receipt Customization",
    ],
    [
      "Test your printer",
      "Save the layout and print a test receipt before using it at the counter. Check the paper width and totals.",
      "main button[type=submit]",
    ],
  ],
  pos: [
    [
      "Set up the register",
      "Review the checkout preferences and keyboard shortcuts used by your cashiers.",
      "main h2",
    ],
    save,
    [
      "Check the terminal",
      "Open the terminal and use its shortcut help to review the keys for this register.",
      '[data-guide="register"]',
    ],
  ],
  payhere: [
    [
      "Payment credentials",
      "Enter the merchant details for the correct account. Keep credentials private.",
      "=Credentials",
    ],
    [
      "Review options",
      "Check whether the account uses test or live settings before accepting payments.",
      "=Options",
    ],
    save,
  ],
};
const pages = {
  dashboard: [
    [
      "Your shop at a glance",
      "Review the sales and stock totals. Open the linked figures to inspect the records behind them.",
      'main a[href="/orders"]',
    ],
    [
      "Watch stock",
      "Check which products need attention, then open Inventory to verify their quantities.",
      'main a[href="/inventory"]',
    ],
    [
      "Review website activity",
      "Open pending orders to check payment and fulfilment details.",
      'main a[href="/online-orders"]',
    ],
    [
      "Check the last sale",
      "Use recent sales to find a transaction. Open Orders for the full history.",
      "=Recent POS sales",
    ],
  ],
  pos: [
    [
      "Start a sale",
      "Search for an item or scan its barcode. Select the right variant before adding it to the cart.",
      search,
    ],
    [
      "Review the cart",
      "Check quantities, customer and discounts. On mobile use the cart button to open the order.",
      '[data-guide="cart"]',
    ],
    [
      "Pause a sale",
      "Hold an unfinished cart if you need to serve someone else. Reopen it from Held orders.",
      'main [title^="Held orders"]',
    ],
    [
      "Take payment",
      "Review the total, choose the payment method and confirm only after receiving payment. Check Orders for the saved sale.",
      '[data-guide="cart"]',
    ],
    [
      "Learn the register keys",
      "Open shortcut help for the keys configured for this shop.",
      'main [title^="Shortcut help"]',
    ],
  ],
  products: [
    [
      "Find an item",
      "Search your catalogue by name or identifier. Clear the search to see everything.",
      search,
    ],
    [
      "Narrow the list",
      "Choose a category and apply the filter to check a specific product group.",
      "main select",
    ],
    [
      "Add a product",
      "Set a price, stock quantity and category. Use variants for options like size or colour.",
      'main a[href="/products/new"]',
    ],
    [
      "Update existing items",
      "Open a product to edit its details or visibility. For a stock correction use Inventory.",
      list,
    ],
  ],
  inventory: [
    [
      "Check stock",
      "Find the item and verify its current quantity against the physical count.",
      search,
    ],
    [
      "Adjust a quantity",
      "Select Adjust Stock, choose Add or Remove and enter the difference, not the final count.",
      "=Adjust Stock",
    ],
    [
      "Keep a record",
      "Choose the reason and enter a note before saving. Check the updated quantity afterwards.",
      list,
    ],
  ],
  "online-orders": [
    [
      "Review the queue",
      "Filter by status to see which website orders need action.",
      'main [aria-label="Order status filter"]',
    ],
    [
      "Find a customer request",
      "Search for an order or enquiry, then open it to review items and contact details.",
      search,
    ],
    [
      "Confirm the payment",
      "For bank transfers, verify the deposit in your bank account before marking it paid. A slip alone does not confirm payment.",
    ],
    [
      "Complete fulfilment",
      "Check the address and items before dispatch. Add tracking for shipments, or follow the pickup steps for collection orders.",
    ],
  ],
  orders: [
    [
      "Locate a sale",
      "Search for the sale or narrow the list by date and status.",
      search,
    ],
    [
      "Inspect the receipt",
      "Open the sale and check its items, discounts and payment details.",
      list,
    ],
    [
      "Review before changing it",
      "Confirm the order reference and quantities before processing any refund.",
    ],
  ],
  reports: [
    [
      "Choose a period",
      "Set the reporting range before comparing totals. Use the same dates when checking individual orders.",
      "main select,main input[type=date]",
    ],
    [
      "Read sales trends",
      "Review revenue over time and compare the products, categories and payment methods below.",
      "=Revenue Over Time",
    ],
    [
      "Take a copy",
      "Use the CSV control beside a report to download its data.",
      "=CSV",
    ],
  ],
};
const tools = {
  categories: [
    "Add Category",
    "Group related products under a clear name. Choose an icon where available.",
    "Check the active and storefront settings to control where a category appears.",
  ],
  brands: [
    "Add Brand",
    "Create a brand using the name customers recognise.",
    "Assign the brand in Products so shoppers can filter the catalogue.",
  ],
  suppliers: [
    "Add Supplier",
    "Record the supplier name and contact details.",
    "Select the supplier when preparing a purchase order.",
  ],
  "purchase-orders": [
    "New PO",
    "Choose a supplier and expected date. Add the items and quantities you intend to buy.",
    "Check delivered quantities before recording the receipt of stock.",
  ],
  "barcode-labels": [
    "Barcode Labels",
    "Choose label size and barcode or QR format.",
    "Select products with an identifier and check the label preview before printing.",
  ],
  customers: [
    "Add Customer",
    "Search by phone before adding a customer to avoid duplicate records.",
    "Check contact details before linking the customer to a sale.",
  ],
  staff: [
    "Invite Member",
    "Invite a staff member with their own email and the role they need.",
    "Review assigned roles and remove access when someone leaves.",
  ],
  loyalty: [
    "Enable Loyalty Program",
    "Set how much a customer spends to earn a point.",
    "Review tier thresholds, redemption and expiry before saving.",
  ],
  expenses: [
    "Add Expense",
    "Enter the cost, date, description and category.",
    "Compare expenses against revenue for the same period.",
  ],
  "profit-loss": [
    "Apply",
    "Choose the dates to include and apply the range.",
    "Check revenue, product costs and recorded expenses before exporting.",
  ],
  promotions: [
    "New Promotion",
    "Choose the discount type and eligible items.",
    "Review quantities and dates before making the promotion active.",
  ],
  coupons: [
    "New Coupon",
    "Set a code and discount customers can use.",
    "Check expiry and usage limits before sharing the code.",
  ],
  installments: [
    "New Plan",
    "Select a customer, enter the total and deposit, then check the payment schedule.",
    "Open a plan to check the balance before recording a payment.",
  ],
  quotations: [
    "New Quotation",
    "Select the customer, add items and set a validity date.",
    "Check prices and status before sharing the quotation.",
  ],
  invoices: [
    "New Invoice",
    "Add the customer, items and due date. Review the total before issuing the invoice.",
    "Check the payment status before printing or sharing a copy.",
  ],
};
export function guideFor(path, tab) {
  const [, key, detail] = path.split("/");
  if (key === "products" && detail) return product;
  if (key === "orders" && detail)
    return [
      [
        "Check the sale",
        "Match the order reference and customer before reviewing the receipt.",
        first,
      ],
      [
        "Verify the total",
        "Review the item quantities and payment details before printing or making changes.",
        list,
      ],
    ];
  if (key === "settings")
    return [
      [
        "Choose a settings tab",
        "Each tab has its own controls. Open Guide again after switching tabs for instructions specific to that section.",
        "main [data-guide-tab][aria-pressed=true]",
      ],
      ...(settings[tab] || settings.store),
    ];
  if (tools[key]) {
    const [action, description, review] = tools[key];
    return [
      ["Open " + action, description, "=" + action],
      ["Review your records", review, list],
      [
        "Find this tool again",
        "Return here from the shop menu. Open Guide on any other page for instructions specific to that tool.",
        menu,
      ],
    ];
  }
  return pages[key] || start;
}
export { start };

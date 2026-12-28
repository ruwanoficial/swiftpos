const explanations = {
  "/dashboard":
    "Start here each day. Check sales, low stock and pending online orders, then open a figure to see what needs attention.",
  "/pos":
    "Use the terminal for in-store sales. Open a cashier session, scan or search for items, review the cart and record payment.",
  "/products":
    "Create the items you sell. Set prices, images, barcodes and variants here. Check storefront visibility before publishing an item online.",
  "/categories":
    "Group products into departments, such as Tyres or Filters. Assign each product to its category so staff and customers can browse it.",
  "/brands":
    "Add the makers you stock, then choose a brand when editing a product. This helps customers narrow their search.",
  "/inventory":
    "Check quantities on hand. After a physical count, record the difference as an adjustment and enter the reason.",
  "/barcode-labels":
    "Choose products, set the label size and print barcodes or QR labels. Try one label before printing a full sheet.",
  "/suppliers":
    "Keep the contact details of businesses you buy from. Add a supplier here before raising a purchase order.",
  "/purchase-orders":
    "Order stock from a supplier. Add the products and quantities, then check the goods against the order when they arrive.",
  "/orders":
    "Look up a completed counter sale. Check the receipt and payment details before reprinting or handling a return.",
  "/quotations":
    "Send a price estimate before a customer commits. Add items, quantities and a validity date, then check whether the quote was accepted.",
  "/invoices":
    "Bill a customer for goods or services. Review line items, set a due date and track whether the invoice has been paid.",
  "/customers":
    "Find a customer by phone or add a new profile. Select that customer at checkout to link the sale to their record.",
  "/promotions":
    "Set up an offer for selected products. Choose the discount, qualifying quantities and dates, then check the offer before activating it.",
  "/coupons":
    "Create a code to share with customers. Set the discount, expiry and usage limits, then apply the code at payment.",
  "/loyalty":
    "Reward returning customers. Choose how much spending earns a point and review the rewards before switching the program on.",
  "/expenses":
    "Record costs such as rent and utilities. Enter the date, amount and category so you can review spending by period.",
  "/profit-loss":
    "See how much the shop earned after costs. Choose a date range and check that product costs and expenses are up to date.",
  "/installments":
    "Set up a payment schedule for a customer. Enter the deposit and balance, then record payments against the plan.",
  "/reports":
    "Review sales by date, product and payment method. Use this when you need a summary instead of an individual receipt.",
  "/online-orders":
    "Handle website orders and enquiries here. Verify deposits before packing, then update dispatch or collection progress as appropriate.",
  "/staff":
    "Invite team members by email. Choose a role for each person and review their access when their responsibilities change.",
  "/settings":
    "Set up shop details, register preferences, receipts and taxes. Use the Billing tab to review your plan and submit a payment.",
  "/billing":
    "Check your trial or plan dates and choose a subscription. Follow the payment instructions and track your submission here.",
  "/settings?tab=storefront":
    "This shortcut opens Settings → Storefront. Pick a website theme, preview it on desktop and mobile, and save your changes when ready.",
};
export function panelSteps(links) {
  return links.flatMap(({ href, label }) =>
    explanations[href]
      ? [
          [
            href.includes("?tab=storefront")
              ? "Storefront"
              : href === "/billing"
                ? "Billing"
                : label,
            explanations[href],
            href,
          ],
        ]
      : [],
  );
}

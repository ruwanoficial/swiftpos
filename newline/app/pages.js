import {
  categories,
  categorySlugs,
  products,
  productSlugs,
  hours,
  closures,
} from "./catalog";
export const pages = {
  about: [
    "About Newline Computers",
    [
      "Computers for work and play",
      "Explore complete desktops, laptops, displays and individual components. Each product page lists key specifications and the current item price in Sri Lankan rupees.",
    ],
    [
      "Need a second opinion?",
      "Send us your budget, the programs or games you use, and the model of any hardware you want to keep. We can help check compatibility before you order.",
    ],
    ["Shop hours", hours + ". " + closures + "."],
  ],
  delivery: [
    "Delivery information",
    [
      "01   Place your order",
      "Enter your full street address, town and a phone number where the courier can reach you. Select a location where someone can accept the parcel and pay in cash.",
    ],
    [
      "02   Confirm the courier fee",
      "We use Prompt Express. The buyer pays for delivery in addition to the product subtotal. We’ll call to confirm stock, delivery coverage, the fee and estimated arrival before dispatch.",
    ],
    [
      "03   Pay on delivery",
      "Have the confirmed total ready in cash when Prompt Express arrives. Keep your receipt and order reference for support.",
    ],
    [
      "Need to change the address?",
      "Send your reference and corrected details through Contact us as soon as possible. Changes after dispatch depend on the courier.",
    ],
  ],
  returns: [
    "Returns & warranty",
    [
      "Report a problem",
      "Contact us with your order reference, item name and a description of the issue. If the parcel arrives damaged, keep the packaging and take photos of the parcel and item.",
    ],
    [
      "Before sending an item back",
      "Wait for return instructions so we can confirm where to send the item, any transport costs and the next steps. Keep the invoice, accessories and serial number available.",
    ],
    [
      "Product warranty",
      "Coverage and duration vary by item. Ask us to confirm the applicable warranty before ordering. Back up your data before handing over a device for service.",
    ],
  ],
  terms: [
    "Terms of service",
    [
      "Ordering",
      "Submitting checkout sends an order to Newline Computers for confirmation. We check availability, price and delivery details by phone before dispatch. Please supply accurate contact and delivery information.",
    ],
    [
      "Prices and payment",
      "Prices are in Sri Lankan rupees. Product subtotals exclude delivery. The buyer pays the confirmed total in cash on delivery. We do not collect online payments.",
    ],
    [
      "Changes and cancellations",
      "Contact us promptly with your order reference to request a change or cancellation. If an item or price changes before confirmation, we will ask whether you want to proceed.",
    ],
    [
      "Product details",
      "Images are illustrative. Confirm specific model numbers, compatibility and warranty terms with us if these affect your purchase. See Returns & warranty for help with a problem.",
    ],
  ],
  privacy: [
    "Privacy policy",
    [
      "Information you provide",
      "Orders include your name, phone number, delivery address, selected products and notes. Quote and repair requests may include your company name, equipment needs or device details. We use these details to respond to your enquiry. Please leave passwords and payment card details out of these forms.",
    ],
    [
      "How we use it",
      "We use these records to confirm and fulfil orders, arrange delivery and respond to support requests. Delivery details needed for shipping are shared with our courier.",
    ],
    [
      "Storage",
      "Order and support records are stored on the shop server for staff access. Your cart and wishlist are stored in this browser until you remove them or clear site data.",
    ],
    [
      "Your information",
      "To ask about a record or request a correction or deletion, send a message through Contact us with your reference.",
    ],
  ],
  faq: [
    "Frequently asked questions",
    [
      "Can I pay online?",
      "We accept cash on delivery only. You will not be asked for card information or an advance payment.",
    ],
    [
      "How much does delivery cost?",
      "You pay the courier fee. We confirm the amount for your order and destination before dispatch.",
    ],
    [
      "How do I check my order?",
      "Use the contact form with the reference shown after checkout. We can check your order and call you back during shop hours.",
    ],
    ["When are you open?", hours + ". " + closures + "."],
  ],
};
export const titles = {
  brands: "Brands",
  business: "Business sales",
  repairs: "Repairs",
  shop: "All products",
  deals: "Deals",
  wishlist: "Wishlist",
  cart: "Shopping cart",
  checkout: "Checkout",
  contact: "Contact us",
  ...Object.fromEntries(Object.entries(pages).map(([k, [name]]) => [k, name])),
  ...Object.fromEntries(categorySlugs.map((s, i) => [s, categories[i]])),
  ...Object.fromEntries(productSlugs.map((s, i) => [s, products[i][1]])),
};

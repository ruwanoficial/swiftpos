export function infoPages(shop) {
  const hours = shop.ts.contact?.hours || "Contact us for current hours",
    courier = shop.ts.newline?.courier || "our delivery service";
  return {
    about: [
      "About " + shop.name,
      [
        "Computers for work and play",
        "Explore complete desktops, laptops, displays and individual components. Each product page lists key specifications and the current item price in " +
          (shop.currency === "LKR" ? "Sri Lankan rupees" : shop.currency) +
          ".",
      ],
      [
        "Need a second opinion?",
        "Send us your budget, the programs or games you use, and the model of any hardware you want to keep. We can help check compatibility before you order.",
      ],
      ["Shop hours", hours],
    ],
    delivery: [
      "Delivery information",
      [
        "01   Place your order",
        "Sign in and enter the delivery address and phone number where the courier can reach you.",
      ],
      [
        "02   Transfer the product total",
        "Use the bank details and reference on your order. Upload your transfer receipt at checkout or in My account. We verify payment before packing. Leave courier charges out of the transfer.",
      ],
      [
        "03   Pay the courier on arrival",
        "We send parcels via " +
          courier +
          ". The courier sets the delivery fee and collects it from you when the parcel arrives.",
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
        "Submitting checkout sends an order to " +
          shop.name +
          ". We pack your order once the bank transfer has been verified.",
      ],
      [
        "Prices and payment",
        "Prices are in " +
          (shop.currency === "LKR" ? "Sri Lankan rupees" : shop.currency) +
          ". Pay for products by bank transfer before packing. The courier collects delivery charges separately on arrival.",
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
        "Orders include your name, email, phone number, delivery address, selected products, notes and bank transfer receipt. Shop managers review receipts to verify deposits. Upload only the receipt and hide unrelated bank information. Quote and repair requests may include your company name, equipment needs or device details. We use these details to respond to your enquiry. Please leave passwords and payment card details out of these forms.",
      ],
      [
        "How we use it",
        "We use these records to confirm and fulfil orders, arrange delivery and respond to support requests. Delivery details needed for shipping are shared with our courier.",
      ],
      [
        "Storage",
        "Order and support records are stored in our store database for staff access. Your cart and wishlist are stored in this browser until you remove them or clear site data.",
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
        "Transfer the order subtotal to our bank using your order reference. We verify receipt before packing.",
      ],
      [
        "How much does delivery cost?",
        "The courier sets and collects the delivery fee at your door.",
      ],
      [
        "How do I check my order?",
        "Use the contact form with the reference shown after checkout. We can check your order and call you back during shop hours.",
      ],
      ["When are you open?", hours],
    ],
  };
}

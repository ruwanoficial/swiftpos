import { message } from "./message.mjs";
export function orderConfirmationEmail({
  shopName,
  orderNumber,
  customerName,
  items,
  subtotal,
  deliveryFee,
  total,
  deliveryMethod,
  address,
  paymentMethod,
}) {
  const fmt = (v) =>
    "Rs. " +
    Number(v).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  return message({
    section: "Order confirmation",
    brand: shopName,
    title: "Order #" + orderNumber + " received",
    body:
      "Thank you, " +
      customerName +
      ". Keep this summary for your records and quote your order number when contacting the shop.",
    rows: [
      ...items.map((i) => {
        const price = i.unit_price ?? i.price;
        return [
          [
            i.product_name ?? i.name,
            i.variant_name,
            i.quantity + " × " + fmt(price),
          ]
            .filter(Boolean)
            .join(" · "),
          fmt(i.total ?? price * i.quantity),
        ];
      }),
      ["Subtotal", fmt(subtotal)],
      ["Delivery fee", deliveryFee ? fmt(deliveryFee) : null],
      ["Total", fmt(total)],
      [
        "Payment",
        {
          payhere: "PayHere",
          bank_transfer: "Bank transfer",
          cod: "Cash on delivery",
          cash_on_delivery: "Cash on delivery",
        }[paymentMethod] ?? paymentMethod,
      ],
      [
        "Collection",
        deliveryMethod === "pickup"
          ? "Store pickup"
          : address || "Courier delivery",
      ],
    ],
    footer: "Powered by Ceylonra",
  });
}

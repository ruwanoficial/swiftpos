import { printLogo } from "./print-logo.mjs";
const text = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const money = (v) =>
  "Rs. " +
  Number(v || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export function buildReceiptHtml(order, items, payments, shop = {}) {
  const row = (label, value, style = "") =>
    '<div class="row ' +
    style +
    '"><span>' +
    text(label) +
    "</span><b>" +
    text(value) +
    "</b></div>";
  const line = (v) => (v ? "<p>" + text(v) + "</p>" : "");
  const date = new Date(order.completed_at || order.created_at).toLocaleString(
    "en-GB",
    {
      timeZone: shop.timezone || "Asia/Colombo",
      dateStyle: "medium",
      timeStyle: "short",
    },
  );
  const refund = Number(order.refund_amount || 0);
  return `<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${shop.receipt_show_order_number === false ? "" : text(order.order_number)}</title>
 <style>
 @page{margin:0}*{box-sizing:border-box}body{font:12px/1.45 monospace;max-width:80mm;margin:0 auto;padding:4mm;color:#000;overflow-wrap:anywhere}
 header,footer{text-align:center;white-space:pre-line}h1{font:bold 17px sans-serif;margin:4px 0}p{margin:2px 0}section,footer{border-top:1px dashed #555;margin-top:8px;padding-top:8px}
 .row{display:flex;justify-content:space-between;gap:4px}.row b{text-align:right;font-weight:normal}.total,.total b{font-size:15px;font-weight:bold}.item{break-inside:avoid;margin-bottom:5px}
 </style></head><body><header>${printLogo(shop, true)}<h1>${text(shop.name || "Receipt")}</h1>${line([shop.address_line1, shop.city].filter(Boolean).join(", "))}${line(shop.phone)}${line(shop.receipt_header)}</header>
 <section>${shop.receipt_show_order_number === false ? "" : row("Order", order.order_number)}${line(date)}
 ${shop.receipt_show_cashier !== false && order.users?.full_name ? row("Cashier", order.users.full_name) : ""}
 ${order.customers?.name ? row("Customer", order.customers.name) : ""}
 ${order.status && order.status !== "completed" ? line(order.status.replaceAll("_", " ").toUpperCase()) : ""}</section>
 <section>${(items || []).map((i) => '<div class="item">' + line([i.product_name, i.variant_name].filter(Boolean).join(" · ")) + row(i.quantity + " × " + money(i.unit_price), money(i.total)) + "</div>").join("")}</section>
 <section>${row("Subtotal", money(order.subtotal))}
 ${Number(order.discount_amount) > 0 ? row("Discount", "−" + money(order.discount_amount)) : ""}
 ${shop.receipt_show_tax !== false && Number(order.tax_amount) > 0 ? row(shop.tax_name || "Tax", money(order.tax_amount)) : ""}
 ${row("TOTAL", money(order.total), "total")}
 ${refund > 0 ? row("Refund", money(refund)) + row("Net total", money(order.total - refund), "total") : ""}</section>
 <section>${(payments || [])
   .map((p) =>
     row(
       String(p.method || "Payment")
         .replaceAll("_", " ")
         .toUpperCase(),
       money(p.amount),
     ),
   )
   .join("")}
 ${Number(order.change_amount) > 0 ? row("Change", money(order.change_amount)) : ""}</section>
 <footer>${line(shop.receipt_footer)}<small>Powered by Ceylonra</small></footer></body></html>`;
}

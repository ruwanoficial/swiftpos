import {escapeHtml as safe} from "./message.mjs"
/**
 * Order confirmation email for storefront customers.
 */
export function orderConfirmationEmail({ shopName, orderNumber, customerName, items, subtotal, deliveryFee, total, deliveryMethod, address, paymentMethod }) {
  const fmt = (v) => `Rs. ${Number(v).toLocaleString("en-LK", { minimumFractionDigits: 2 })}`;
  const itemRows = items.map(i => `
    <tr>
      <td style="padding:10px 0; border-bottom:1px solid #f0f0f0;">
        <p style="margin:0;font-size:14px;color:#111;font-weight:600;">${safe(i.product_name ?? i.name)}${i.variant_name ? ` <span style="color:#888;font-weight:400;">(${safe(i.variant_name)})</span>` : ""}</p>
        <p style="margin:4px 0 0;font-size:12px;color:#888;">Qty ${safe(i.quantity)} × ${fmt(i.unit_price ?? i.price)}</p>
      </td>
      <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;text-align:right;font-size:14px;font-weight:600;color:#111;white-space:nowrap;">
        ${fmt(i.total ?? (Number(i.unit_price ?? i.price) * i.quantity))}
      </td>
    </tr>
  `).join("");

  const methodLabel = paymentMethod === "payhere" ? "Online Payment (PayHere)" : "Cash on Delivery";
  const deliveryLabel = deliveryMethod === "pickup" ? "Store Pickup" : `Home Delivery${address ? ` — ${safe(address)}` : ""}`;

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:560px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#7C3AED,#6D28D9);padding:32px 32px 24px;">
      <p style="margin:0 0 8px;font-size:13px;color:rgba(255,255,255,0.7);font-weight:600;letter-spacing:0.08em;text-transform:uppercase;">Order Confirmed</p>
      <h1 style="margin:0;font-size:28px;color:#fff;font-weight:700;">#${safe(orderNumber)}</h1>
      <p style="margin:8px 0 0;font-size:15px;color:rgba(255,255,255,0.85);">Thank you, ${safe(customerName)}!</p>
    </div>

    <!-- Body -->
    <div style="padding:24px 32px;">
      <p style="margin:0 0 20px;font-size:14px;color:#555;line-height:1.6;">
        Your order has been received by <strong style="color:#111;">${safe(shopName)}</strong>.
        We'll be in touch shortly to confirm and arrange ${deliveryMethod === "pickup" ? "pickup" : "delivery"}.
      </p>

      <!-- Order details -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">${itemRows}</table>

      <!-- Totals -->
      <table style="width:100%;border-collapse:collapse;background:#fafafa;border-radius:12px;padding:16px;margin-bottom:20px;">
        <tr>
          <td style="padding:6px 16px;font-size:13px;color:#666;">Subtotal</td>
          <td style="padding:6px 16px;font-size:13px;color:#666;text-align:right;">${fmt(subtotal)}</td>
        </tr>
        ${Number(deliveryFee) > 0 ? `
        <tr>
          <td style="padding:6px 16px;font-size:13px;color:#666;">Delivery fee</td>
          <td style="padding:6px 16px;font-size:13px;color:#666;text-align:right;">${fmt(deliveryFee)}</td>
        </tr>` : ""}
        <tr style="border-top:1px solid #eee;">
          <td style="padding:12px 16px;font-size:16px;font-weight:700;color:#111;">Total</td>
          <td style="padding:12px 16px;font-size:16px;font-weight:700;color:#7C3AED;text-align:right;">${fmt(total)}</td>
        </tr>
      </table>

      <!-- Info blocks -->
      <table style="width:100%;border-collapse:collapse;gap:12px;margin-bottom:24px;">
        <tr>
          <td style="width:50%;padding-right:6px;vertical-align:top;">
            <div style="background:#f5f3ff;border-radius:12px;padding:14px;">
              <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#7C3AED;text-transform:uppercase;letter-spacing:0.06em;">Fulfillment</p>
              <p style="margin:0;font-size:13px;color:#111;">${deliveryLabel}</p>
            </div>
          </td>
          <td style="width:50%;padding-left:6px;vertical-align:top;">
            <div style="background:#f5f3ff;border-radius:12px;padding:14px;">
              <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#7C3AED;text-transform:uppercase;letter-spacing:0.06em;">Payment</p>
              <p style="margin:0;font-size:13px;color:#111;">${methodLabel}</p>
            </div>
          </td>
        </tr>
      </table>

      <p style="margin:0;font-size:13px;color:#888;line-height:1.6;">
        Questions? Contact ${safe(shopName)} directly and reference order <strong>#${safe(orderNumber)}</strong>.
      </p>
    </div>

    <!-- Footer -->
    <div style="padding:16px 32px;background:#fafafa;border-top:1px solid #f0f0f0;">
      <p style="margin:0;font-size:11px;color:#bbb;text-align:center;">Powered by Ceylonra</p>
    </div>
  </div>
</body>
</html>`;
}

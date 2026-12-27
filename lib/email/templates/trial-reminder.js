const safeText = v => String(v ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
/**
 * Trial reminder email sent on Day 2 (1 day left).
 * @param {{ firstName: string, shopName: string, shopSlug: string, daysLeft: number, billingUrl: string }} opts
 */
export function trialReminderEmail({ firstName, shopName, shopSlug, daysLeft, billingUrl }) {
  const isLastDay = daysLeft <= 1;
  const urgencyColor = isLastDay ? "#DC2626" : "#D97706";
  const urgencyBg = isLastDay ? "#FEF2F2" : "#FFFBEB";
  const urgencyBorder = isLastDay ? "#FECACA" : "#FDE68A";

  const waExtendLink = `https://wa.me/94773705634?text=${encodeURIComponent(
    `Hi! I'd like to extend my SwiftPOS trial.\n\nShop: ${shopName}\nSlug: ${shopSlug}\n\nCan I get a 7-day extension please?`
  )}`;

  return {
    subject: isLastDay
      ? `⚠️ Last day of your SwiftPOS trial — ${safeText(shopName)}`
      : `Your SwiftPOS trial ends tomorrow — ${safeText(shopName)}`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Trial Reminder</title></head>
<body style="margin:0;padding:0;background:#F8F7FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E8E4FF;">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e1040,#5b21b6);padding:32px 40px;text-align:center;">
            <div style="display:inline-flex;align-items:center;gap:10px;">
              <span style="color:#fff;font-weight:800;font-size:20px;">SwiftPOS</span>
            </div>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">

            <!-- Urgency badge -->
            <div style="background:${urgencyBg};border:1px solid ${urgencyBorder};border-radius:12px;padding:18px 24px;margin-bottom:24px;text-align:center;">
              <p style="margin:0;font-size:13px;font-weight:700;color:${urgencyColor};text-transform:uppercase;letter-spacing:1px;">
                ${isLastDay ? "⚠️ Last Day" : "🕐 1 Day Left"}
              </p>
              <p style="margin:6px 0 0;font-size:15px;color:${urgencyColor};">
                Your free trial for <strong>${safeText(shopName)}</strong> ends ${isLastDay ? "today" : "tomorrow"}.
              </p>
            </div>

            <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
              Hi ${safeText(firstName)}, your SwiftPOS free trial is almost up. Don't lose access to:
            </p>

            <ul style="color:#374151;font-size:14px;line-height:2;padding-left:20px;margin:0 0 24px;">
              <li>Your POS terminal & sales history</li>
              <li>Your inventory & product catalog</li>
              <li>Your online storefront</li>
              <li>All your customer records</li>
            </ul>

            <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 8px;font-weight:600;">
              Your options:
            </p>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="padding:4px;">
                  <a href="${billingUrl}" style="display:block;background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;font-weight:700;font-size:14px;padding:14px 20px;border-radius:12px;text-decoration:none;text-align:center;">
                    Choose a plan → from Rs. 2,490/month
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding:4px;">
                  <a href="${waExtendLink}" style="display:block;background:#25D366;color:#fff;font-weight:700;font-size:14px;padding:14px 20px;border-radius:12px;text-decoration:none;text-align:center;">
                    💬 Request free 7-day extension via WhatsApp
                  </a>
                </td>
              </tr>
            </table>

            <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:0;">
              Your data will not be deleted — we keep it for 30 days after trial ends. But you won't be able to process new sales until you upgrade.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:20px 40px;background:#FAFAFA;border-top:1px solid #F3F4F6;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9CA3AF;">
              © ${new Date().getFullYear()} SwiftPOS · Built for Sri Lanka
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `.trim(),
  };
}

/**
 * Trial expired email.
 * @param {{ firstName: string, shopName: string, shopSlug: string, billingUrl: string }} opts
 */
export function trialExpiredEmail({ firstName, shopName, shopSlug, billingUrl }) {
  const waExtendLink = `https://wa.me/94773705634?text=${encodeURIComponent(
    `Hi! My SwiftPOS trial expired.\n\nShop: ${shopName}\nSlug: ${shopSlug}\n\nCan I get a 7-day extension please?`
  )}`;

  return {
    subject: `Your SwiftPOS trial has ended — ${shopName}`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Trial Expired</title></head>
<body style="margin:0;padding:0;background:#F8F7FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E8E4FF;">
        <tr>
          <td style="background:linear-gradient(135deg,#1e1040,#5b21b6);padding:32px 40px;text-align:center;">
            <span style="color:#fff;font-weight:800;font-size:20px;">SwiftPOS</span>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px;">
            <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:12px;padding:18px 24px;margin-bottom:24px;text-align:center;">
              <p style="margin:0;font-size:16px;font-weight:700;color:#DC2626;">Trial Ended</p>
              <p style="margin:6px 0 0;font-size:14px;color:#B91C1C;">
                Your free trial for <strong>${safeText(shopName)}</strong> has expired.
              </p>
            </div>

            <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
              Hi ${safeText(firstName)}, your account is currently paused. You can still log in and view your data, but processing new sales is locked.
            </p>
            <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 20px;font-weight:600;">Don't worry — your data is safe and won't be deleted.</p>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="padding:4px;">
                  <a href="${billingUrl}" style="display:block;background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;font-weight:700;font-size:14px;padding:14px 20px;border-radius:12px;text-decoration:none;text-align:center;">
                    Upgrade now → from Rs. 2,490/month
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding:4px;">
                  <a href="${waExtendLink}" style="display:block;background:#25D366;color:#fff;font-weight:700;font-size:14px;padding:14px 20px;border-radius:12px;text-decoration:none;text-align:center;">
                    💬 Request free 7-day extension via WhatsApp
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 40px;background:#FAFAFA;border-top:1px solid #F3F4F6;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9CA3AF;">© ${new Date().getFullYear()} SwiftPOS</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `.trim(),
  };
}

/**
 * Renewal reminder email sent 3 days before monthly renewal.
 * @param {{ firstName: string, shopName: string, planName: string, price: string, renewalDate: string, billingUrl: string }} opts
 */
export function renewalReminderEmail({ firstName, shopName, planName, price, renewalDate, billingUrl }) {
  return {
    subject: `Your SwiftPOS subscription renews in 3 days — ${shopName}`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Renewal Reminder</title></head>
<body style="margin:0;padding:0;background:#F8F7FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E8E4FF;">
        <tr>
          <td style="background:linear-gradient(135deg,#1e1040,#5b21b6);padding:32px 40px;text-align:center;">
            <span style="color:#fff;font-weight:800;font-size:20px;">SwiftPOS</span>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px;">
            <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
              Hi ${safeText(firstName)}, this is a friendly reminder that your <strong>${planName}</strong> plan for <strong>${safeText(shopName)}</strong> renews on <strong>${renewalDate}</strong>.
            </p>

            <div style="background:#F0EBFF;border:1px solid #DDD6FE;border-radius:12px;padding:20px 24px;margin-bottom:24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-size:14px;color:#5B21B6;font-weight:600;">${planName} Plan</td>
                  <td style="font-size:16px;font-weight:800;color:#5B21B6;text-align:right;">${price}/month</td>
                </tr>
                <tr>
                  <td style="font-size:12px;color:#7C3AED;padding-top:4px;">Renewal date</td>
                  <td style="font-size:12px;color:#7C3AED;text-align:right;padding-top:4px;">${renewalDate}</td>
                </tr>
              </table>
            </div>

            <p style="color:#6B7280;font-size:14px;line-height:1.6;margin:0 0 20px;">
              To renew, open Settings → Billing, transfer the amount shown and upload your payment slip for review.
            </p>

            <a href="${billingUrl}" style="display:inline-block;background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;font-weight:700;font-size:14px;padding:14px 28px;border-radius:12px;text-decoration:none;">
              View billing details →
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 40px;background:#FAFAFA;border-top:1px solid #F3F4F6;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9CA3AF;">© ${new Date().getFullYear()} SwiftPOS · Built for Sri Lanka</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `.trim(),
  };
}

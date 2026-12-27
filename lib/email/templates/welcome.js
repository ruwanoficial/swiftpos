const safeText = v => String(v ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
/**
 * Welcome email sent after registration.
 * @param {{ firstName: string, shopName: string, trialDays: number, dashboardUrl: string, storefrontUrl: string }} opts
 */
export function welcomeEmail({ firstName, shopName, trialDays, dashboardUrl, storefrontUrl }) {
  const base = new URL(dashboardUrl).origin;
  return {
    subject: `Welcome to SwiftPOS, ${firstName}! Your 3-day trial is live 🎉`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Welcome to SwiftPOS</title></head>
<body style="margin:0;padding:0;background:#F8F7FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E8E4FF;">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e1040,#5b21b6);padding:36px 40px;text-align:center;">
            <div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:16px;">
              <div style="width:36px;height:36px;background:rgba(255,255,255,0.2);border-radius:10px;display:inline-flex;align-items:center;justify-content:center;">
                <span style="color:#fff;font-weight:800;font-size:16px;">C</span>
              </div>
              <span style="color:#fff;font-weight:700;font-size:18px;">SwiftPOS</span>
            </div>
            <h1 style="color:#fff;margin:0;font-size:28px;font-weight:700;">Welcome, ${safeText(firstName)}!</h1>
            <p style="color:rgba(255,255,255,0.7);margin:8px 0 0;font-size:15px;">Your shop <strong style="color:#fff;">${safeText(shopName)}</strong> is ready. After the trial ends, upgrade within seven days to avoid permanent shop deletion. A pending payment pauses deletion.</p>
          </td>
        </tr>

        <!-- Trial badge -->
        <tr>
          <td style="padding:0 40px;">
            <div style="background:#F0EBFF;border-radius:12px;padding:20px 24px;margin:28px 0 0;text-align:center;">
              <p style="margin:0;font-size:13px;color:#7C3AED;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Free Trial Active</p>
              <p style="margin:4px 0 0;font-size:32px;font-weight:800;color:#5B21B6;">${trialDays} Days</p>
              <p style="margin:4px 0 0;font-size:13px;color:#8B5CF6;">Full access to all features — no credit card required</p>
            </div>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:28px 40px;">
            <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 20px;">
              Here's what you can do right now:
            </p>

            <table width="100%" cellpadding="0" cellspacing="0">
              ${[
                ["🛍️", "Open the POS terminal", "Ring up a test sale to see how smooth checkout is.", base + "/pos"],
                ["📦", "Add your first product", "Upload products with photos, prices, and stock.", base + "/products/new"],
                ["🌐", "View your online store", "Your public storefront is already live at this URL.", storefrontUrl],
                ["⚙️", "Customize your shop", "Set your logo, colors, and contact info.", base + "/settings"],
              ].map(([icon, title, desc, link]) => `
              <tr>
                <td style="padding:8px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAFA;border:1px solid #F3F4F6;border-radius:12px;overflow:hidden;">
                    <tr>
                      <td style="padding:14px 16px;width:40px;vertical-align:top;font-size:22px;">${icon}</td>
                      <td style="padding:14px 12px;vertical-align:top;">
                        <p style="margin:0;font-size:14px;font-weight:600;color:#111827;">${title}</p>
                        <p style="margin:2px 0 0;font-size:13px;color:#6B7280;">${desc}</p>
                      </td>
                      <td style="padding:14px 16px;vertical-align:middle;white-space:nowrap;">
                        <a href="${link}" style="font-size:12px;font-weight:600;color:#7C3AED;text-decoration:none;">Go →</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              `).join("")}
            </table>

            <div style="margin:28px 0;text-align:center;">
              <a href="${dashboardUrl}" style="display:inline-block;background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;font-weight:700;font-size:15px;padding:14px 36px;border-radius:12px;text-decoration:none;">
                Go to your dashboard →
              </a>
            </div>

            <hr style="border:none;border-top:1px solid #F3F4F6;margin:24px 0;">

            <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:0;">
              Need help? WhatsApp us or reply to this email — we usually respond in under 30 minutes.
              <br>
              <a href="https://wa.me/94773705634" style="color:#7C3AED;font-weight:600;">Chat on WhatsApp →</a>
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:20px 40px;background:#FAFAFA;border-top:1px solid #F3F4F6;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9CA3AF;">
              © ${new Date().getFullYear()} SwiftPOS · Built for Sri Lanka<br>
              <a href="${base}/settings" style="color:#9CA3AF;">Shop settings</a>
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

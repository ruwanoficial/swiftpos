# Ceylonra mail and search setup

## Registration prerequisites

Before deployment, run database/migrations/phase23_signup_verification.sql in the Supabase SQL editor. Configure the Resend sender below. Create a Cloudflare Turnstile widget in Managed mode for ceylonra.com. Add both production hostnames if needed. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY in production, then rebuild. Never expose the secret key in the browser. For additional trusted registration hosts, add them to the widget and list them in TURNSTILE_HOSTNAMES separated by commas.

New shop registration requires a valid Turnstile check before the app sends a six-digit email code. Both shops and buyers must enter a code before account creation. Custom storefront buyer registrations use the email check and rate limits without requiring shops to configure Cloudflare. A code is tied to one form and email, expires after ten minutes and allows five attempts. Resending invalidates the previous code. Requests are capped at one per minute and five per hour per address, plus 25 per hour per source IP.

Keep Confirm email enabled under Supabase Authentication. Once the new flow is deployed, disable direct public Supabase signups if all registrations use Ceylonra. The application provisions verified accounts server-side. Existing accounts are unchanged. Keep recovery and legacy confirmation templates installed.

## 1. Sending domain

Verify your sending domain in Resend. Add the exact mail DNS records shown there without replacing website records or existing inbound mail records. Configure a monitored reply mailbox separately. Disable click tracking on authentication emails. Never put tokens in public variables, source control, screenshots or messages.

## 2. Production environment

| Variable | Purpose |
| --- | --- |
| RESEND_API_KEY | Server-only Resend sending key |
| EMAIL_FROM | A verified sender, for example Ceylonra <hello@ceylonra.com> |
| EMAIL_REPLY_TO | An existing monitored address |
| SUPER_ADMIN_EMAIL | Existing superadmin login and default alert recipient |
| ALERT_EMAIL | Optional alternate private address for operational alerts |
| ALERT_SHOP_ORDERS | Set to false to disable platform copies of shop order alerts. Shop owners still receive their own orders. |
| TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID | Optional server-only credentials for a private admin chat. Start the bot in that chat first. |
| CRON_SECRET | Private random secret for daily trial and renewal reminders |
| NEXT_PUBLIC_APP_URL | https://ceylonra.com |
| NEXT_PUBLIC_APP_DOMAIN | ceylonra.com |
| GOOGLE_SITE_VERIFICATION | Optional HTML verification token from Google Search Console, without the surrounding tag |

Redeploy after updating variables. Under Super Admin → Email, check the sender and send a test to yourself. Check actual inbox delivery and Resend logs. The test does not check Supabase SMTP.

## 3. Authentication

In Supabase Authentication set Site URL to https://www.ceylonra.com and enable email confirmation. Add the following redirect URLs. Repeat the three callback paths for each trusted POS hostname. Use the same browser and hostname to request and open a link.

- https://www.ceylonra.com/auth/callback/signup
- https://www.ceylonra.com/auth/callback/login
- https://www.ceylonra.com/auth/callback/recovery
- https://ceylonra.com/auth/callback/signup
- https://ceylonra.com/auth/callback/login
- https://ceylonra.com/auth/callback/recovery
- https://ceylonra.com/auth/buyer

The last address identifies storefront code messages. It is used only in template selection. Install the templates before enabling buyer recovery. In Super Admin → Email copy each of the six subjects and HTML bodies into its matching Supabase email template. Keep the conditional instructions intact. The shop signup and reset branches display a one-time code instead of redirecting a customer into the POS.

In Supabase custom SMTP use smtp.resend.com, port 465, username resend and a Resend API key for the password. Set sender name Ceylonra and use a verified sender email. Consider a dedicated sending key for Supabase. Review authentication email rate limits before launch.

- [Resend SMTP settings](https://resend.com/docs/send-with-smtp)
- [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
- [Authentication templates](https://supabase.com/docs/guides/auth/auth-email-templates)

## 4. Checks with authorized test accounts

1. Register a test shop. Check that no account, shop or trial exists until a valid code is submitted. Verify welcome, admin notification and onboarding. Check magic link, password login notification and recovery in separate sessions.
2. Register a shop buyer. Enter the code in the registration form. Sign in, sign out and use Forgot password to verify the code-based reset.
3. Test an online order, payment receipt and shipping update. Check the owner and customer mailboxes. For grocery pickup check the slot and status. Platform alerts omit buyer details.
4. Submit a domain request. Check the admin alert and publish test records. Confirm the shop owner receives the settings link. Test subscription payment review with a non-production shop.
5. Check the private Telegram chat if configured. Delivery runs after the response and does not block orders. Failed deliveries are logged. There is no durable retry queue.
6. Set a square favicon under Super Admin → Branding. Confirm storefront icons are unchanged. Verify the domain in Search Console and submit https://www.ceylonra.com/sitemap.xml. Inspect the home, hardware, about and contact URLs. Indexing and ranking are controlled by search engines.

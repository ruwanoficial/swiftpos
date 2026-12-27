# SwiftPOS email and sign-in

## Temporary setup with Supabase email only

Keep custom SMTP off in Supabase and leave RESEND_API_KEY unset in Vercel. Configure the site URL and redirects below. Test with an existing Supabase project team member's email address. The [built-in sender](https://supabase.com/docs/guides/auth/auth-smtp) currently allows two messages per hour and only delivers to project team addresses. Keep email confirmation enabled and postpone public signups until custom SMTP is ready.

Password login for confirmed accounts works without sending mail. Welcome messages, billing reminders and application order emails are skipped while Resend is unconfigured. The admin test button tests Resend only.

## Supabase Auth

Use https://ceylonra.eu.cc as the production Site URL. Under Authentication → URL Configuration, allow these exact redirects.

- https://ceylonra.eu.cc/auth/callback/signup
- https://ceylonra.eu.cc/auth/callback/login
- https://ceylonra.eu.cc/auth/callback/recovery

Keep any required existing redirects. If staff use a separate POS hostname, repeat the three paths for that trusted hostname. Use the same browser and hostname to request and open a link. Supabase's standard ConfirmationURL templates use the code exchange flow. Keep the email provider enabled. Enable email confirmation to require verification before first sign-in.

Before public signups, configure a verified sender under Authentication → SMTP Settings. You can use another domain you own for sending and keep ceylonra.eu.cc for the website and callbacks. Use the credentials in the email provider dashboard. Disable link tracking for authentication mail. Check [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp) and [redirect URL settings](https://supabase.com/docs/guides/auth/redirect-urls).

## Application mail

Set these production variables in Vercel and redeploy. Keep credentials out of source control. Supabase SMTP and the application's Resend API are separate connections.

| Variable | Value |
| --- | --- |
| NEXT_PUBLIC_APP_URL | https://ceylonra.eu.cc |
| NEXT_PUBLIC_APP_DOMAIN | ceylonra.eu.cc |
| RESEND_API_KEY | Server-side Resend sending key |
| EMAIL_FROM | SwiftPOS sender address on a verified sending domain |
| EMAIL_REPLY_TO | Optional monitored support mailbox |
| CRON_SECRET | Private random value for the daily reminder endpoint |
| SUPER_ADMIN_EMAIL | Email of the SwiftPOS administrator |

Verify the sending domain with Resend using its DNS records. Keep the existing website records intact. The app retains the old hello@swiftpos.lk fallback until EMAIL_FROM is set. Confirm the sender before sending mail.

## Acceptance checks

1. Sign in as the super admin and open /admin/email. Send a test to your own address and check the inbox. Acceptance by the service alone does not confirm inbox delivery.
2. Register a test shop with a mailbox you control. Check the confirmation and welcome messages. Confirmation should take you to onboarding. Verify the POS, products and settings links.
3. Sign out. Request a magic link and check that it takes you to the dashboard. Sign out again and use Forgot password. Set a new password and check a fresh sign-in.
4. Check the billing reminder link opens /settings?tab=billing. The scheduled job runs at 03:00 UTC. Do not trigger it manually against production as it contacts eligible shops.
5. Check printed receipts with the actual thermal printer paper size selected and browser headers and footers disabled.

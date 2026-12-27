# Opening Newline Computers on SwiftPOS

## Prepare SwiftPOS

1. Use the SwiftPOS repository root for the Vercel project. The separate newline/ prototype is unnecessary for deployment. Keep public/themes/newline/ in the app.
2. Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Keep SUPABASE_SERVICE_ROLE_KEY server-only.
3. Back up the database. Test database/migrations/phase14_newline.sql on staging with the preceding SwiftPOS migrations installed. For bank transfers, apply database/migrations/phase15_prepaid.sql after phase 14. Phase 15 replaces the checkout function. If phase 14 is rerun, rerun phase 15 immediately afterwards. Test both migrations before enabling bank transfers.
4. Before deploying this build, apply database/migrations/phase16_pos.sql after phase 4 for all shops. The POS terminal requires the new pos_register function regardless of storefront theme. This migration does not reconcile previous sales.
5. Apply database/migrations/phase17_pc_mart.sql after phases 12, 13 and 14 to default new shops to PC Mart and protect root and www aliases.
6. Apply database/migrations/phase18_billing.sql for SwiftPOS subscriptions. Verify SUPER_ADMIN_EMAIL and the server-only service role key.
7. Apply database/migrations/phase19_trial_lifecycle.sql after phase 18. This updates the recurring Starter rate to LKR 1,490 and schedules only new trial subscriptions for deletion. Existing payment amounts are retained.
8. Apply database/migrations/phase20_online_orders.sql after phases 9, 14 and 15. Run phase 20 again if you repeat phases 9, 14 or 15. PC Mart requires this migration before accepting new purchases. It creates the private transfer receipt table, updates notifications and enforces bank transfer checkout.
9. Deploy the root application. Verify the marketing homepage, sign-in, dashboard and an existing shop before opening the new shop.

If stock decreased but a receipt is missing, check the shop slug in database/diagnostics/pos_sales.sql and run that read-only query in the Supabase SQL editor. Compare the order number, time and stock movements before entering the sale again.

## Automatic trial cleanup

New trials last 72 hours. Sales stop at expiry. The database sets a deletion deadline 168 hours later. The existing Vercel job at /api/cron/trial-reminders runs daily at 03:00 UTC (08:30 Sri Lanka time). Set CRON_SECRET in production and redeploy. Check job logs for cleanup errors. Running the job manually can permanently delete shops and send customer emails.

The first scheduled run after the deadline removes eligible unpaid trial shops and their dependent records. Auth accounts remain. Pending transfers hold deletion until review. Approval removes the deadline. A rejection after the original deadline makes the shop eligible at the next run. Older subscriptions have no deadline. Use this read-only query to inspect scheduled trials before deployment.

```sql
select s.shop_id, s.trial_ends_at, s.trial_delete_at,
       exists (select from public.billing_transfers b where b.shop_id=s.shop_id
               and b.status in ('pending','approved')) as payment_protected
from public.subscriptions s
where s.plan='trial' and s.trial_delete_at is not null
order by s.trial_delete_at;
```

## SwiftPOS subscription payments

Under Admin → Billing, enter the platform bank details and enable transfers. These are separate from the shop bank details used at PC Mart checkout.

An active owner opens Settings → Billing, selects a plan, transfers the displayed amount and submits a reference and a JPG, PNG or PDF slip up to 2 MB. Each shop can have one pending payment. Slips are stored privately in the database and are included in database backups.

Under Admin → Billing, open the slip and match the reference and amount to the bank statement. Approve only after verifying receipt. Reject with a reason to allow resubmission. You can record cash or a bank transfer manually and approve it through the same queue. Approving a renewal extends the current paid period by one calendar month. Changing plans starts a new month immediately and replaces remaining time.

## Connect the platform first

Add the main SwiftPOS domain to the Vercel project and follow its assigned DNS records. Set NEXT_PUBLIC_APP_URL to the HTTPS origin, NEXT_PUBLIC_APP_DOMAIN to the bare hostname and APP_DOMAINS to any comma-separated platform aliases. Redeploy after changing build-time variables. Check Supabase Auth site and redirect URLs, email links and any old domain references before switching traffic.

## Set up the merchant account

1. Sign up through the normal SwiftPOS customer flow and activate the purchased plan for Newline Computers. Use that account for inventory and settings.
2. In Settings → Storefront choose PC Mart, then save changes. Configure the logo, promotions, repairs, policies and contact details. Set up bank transfers using the steps below before publishing.
3. Use 077 111 0207 for calls and WhatsApp, Divulapitiya Rd, Minuwangoda for the address and 8 am–6 pm Monday through Saturday, closed Sundays and Poya days. Enter Prompt Express and buyer-paid shipping on the delivery page. The buyer pays the courier directly on arrival. Bank transfer checkout ignores the merchant delivery fee.
4. Enter approved reviews manually. The supplied listing is https://share.google/ARrb3Jp2xiFJ1T4MC. Add brands, categories and products in the POS. Activate products and enable storefront visibility. Check category visibility too.
5. Open the actual store link in Settings → Storefront. Check a product addition, price change and removal in a second tab. Open shops check for updates every 12 seconds and on focus.
6. Place a test order on staging. Verify the stock change in the register and the order in Online Orders. Cancel it and verify tracked stock returns once. Web orders use storefront_orders and storefront_order_items and remain separate from register sales reports. Ringing up the same order again would deduct stock twice.

## PC Mart bank transfers

1. Enable Supabase email and password authentication. Use a test customer to check the confirmation email and sign-in flow. Customers use Supabase Auth with a separate storefront session cookie. A customer account does not create a SwiftPOS shop or staff profile.
2. In Settings → Storefront find PC Mart checkout. Fill in the receiving bank, branch, account holder and account number. Use only details intended for customers. Save with Store Online, Show Prices and Accept Online Orders enabled. All PC Mart shops require bank transfers for new orders. Check the phone and WhatsApp fields before opening checkout.
3. Review custom announcements and policies for outdated payment text. Check a test order from a phone. Verify that the amount equals the product subtotal even with a nonzero delivery fee configured. The buyer can upload a bank receipt (JPG, PNG or PDF up to 2 MB) after checkout or later in My account. The shop receives notifications for the reservation and the receipt. Unpaid reservations hold inventory until cancelled.
4. In Online Orders download the receipt and match the order reference and full amount to a settled deposit in your bank account. Click Verify bank payment only after checking receipt. Start packing, mark packed, enter the tracking number and mark as shipped. The buyer pays the courier separately on arrival.
5. An unpaid order reserves stock until staff cancel it. Cancel unpaid orders manually to release stock. The current workflow does not automate refunds or bank reconciliation.

## Merchant controls

PC Mart is the only selectable layout. The internal ID remains newline to preserve merchant data. Existing classic shops retain their current design until they select PC Mart.

Upload the shop logo under Settings → Storefront → Content and save. Invoices use this logo automatically. Settings → Receipt controls whether receipts also show it. The shop-logos bucket and policies are defined in database/rls_policies.sql.

Under Settings → Storefront, enter a map location (place and town or decimal coordinates) and a Google Maps share link for directions. A blank location falls back to the contact address.

Settings → Storefront controls the menu, category links, slide destinations, homepage order, promotional banners, section copy, reviews and policy pages. Save changes before switching tabs. Set products to Featured to curate picks. Without featured stock, picks use recent available products. New arrivals always use creation order. A compare-at price above the selling price creates an automatic promotion. Clear a manual banner headline to restore automatic deals.

## Platform administration

The configured SUPER_ADMIN_EMAIL signs in at /admin without a shop. For permanent removal, open Shops, choose a shop, select Delete shop and enter its exact slug. The database deletes linked records and detaches user profiles. Authentication accounts, external billing arrangements, DNS entries and stored files require separate management. Use suspension if the shop may need restoring.

## Connect the shop domain last

Use the merchant's storefront custom domain field. Keep this hostname out of APP_DOMAINS and the POS custom domain field. Add it to the same Vercel project and follow the DNS instructions for that hostname. Verify HTTPS, home, product, cart and checkout at the shop domain. Recheck the platform homepage separately.

## Local regression tests

Run from the repository root in PowerShell with the app dependencies installed.

```powershell
npm.cmd run build
npm.cmd install --prefix node_modules/.dbtest @electric-sql/pglite --no-audit --no-fund
$env:NODE_PATH="$PWD/node_modules/.dbtest/node_modules"
node tests/newline.cjs
node tests/storefront-admin.cjs
node tests/reports.mjs
node tests/pc-mart.mjs
node tests/billing.cjs
```

The transaction tests use an embedded database with simplified fixtures. Check permissions and real merchant accounts against staging before production.



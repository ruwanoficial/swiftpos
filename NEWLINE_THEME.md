# Opening Newline Computers on SwiftPOS

## Prepare SwiftPOS

1. Use the SwiftPOS repository root for the Vercel project. The separate newline/ prototype is unnecessary for deployment. Keep public/themes/newline/ in the app.
2. Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Keep SUPABASE_SERVICE_ROLE_KEY server-only.
3. Back up the database. Test database/migrations/phase14_newline.sql on staging with the preceding SwiftPOS migrations installed. Apply it to the target Supabase database before enabling the theme.
4. Deploy the root application. Verify the marketing homepage, sign-in, dashboard and an existing shop before opening the new shop.

## Connect the platform first

Add the main SwiftPOS domain to the Vercel project and follow its assigned DNS records. Set NEXT_PUBLIC_APP_URL to the HTTPS origin, NEXT_PUBLIC_APP_DOMAIN to the bare hostname and APP_DOMAINS to any comma-separated platform aliases. Redeploy after changing build-time variables. Check Supabase Auth site and redirect URLs, email links and any old domain references before switching traffic.

## Set up the merchant account

1. Sign up through the normal SwiftPOS customer flow and activate the purchased plan for Newline Computers. Use that account for inventory and settings.
2. In Storefront / Themes choose Newline, then save changes. Configure the logo, promotions, repairs, policies and contact details. Enable prices and orders for cash on delivery. Publish when ready.
3. Use 077 111 0207 for calls and WhatsApp, Divulapitiya Rd, Minuwangoda for the address and 8 am–6 pm Monday through Saturday, closed Sundays and Poya days. Enter Prompt Express and buyer-paid shipping on the delivery page. A zero configured fee leaves delivery to be confirmed by phone. A positive fee is included in the total.
4. Enter approved reviews manually. The supplied listing is https://share.google/ARrb3Jp2xiFJ1T4MC. Add brands, categories and products in the POS. Activate products and enable storefront visibility. Check category visibility too.
5. Open the actual store link in Storefront → Overview. Check a product addition, price change and removal in a second tab. Open shops check for updates every 12 seconds and on focus.
6. Place a test order on staging. Verify the stock change in the register and the order in Storefront → Overview. Cancel it and verify tracked stock returns once. Web orders use storefront_orders and storefront_order_items and remain separate from register sales reports. Ringing up the same order again would deduct stock twice.

## Merchant controls

Storefront / Themes offers Newline, Studio and Pulse. The three layouts share the Newline checkout and store their layout choice in theme_settings.newline.edition. Existing classic storefronts keep their renderer until the merchant changes layout. After moving to a new layout the old design is no longer offered in the picker.

Storefront / Customize controls the menu, category links, slide destinations, homepage order, promotional banners, section copy, reviews and policy pages. Save changes before switching tabs. Set products to Featured to curate picks. Without featured stock, picks use recent available products. New arrivals always use creation order. A compare-at price above the selling price creates an automatic promotion. Clear a manual banner headline to restore automatic deals.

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
```

The transaction tests use an embedded database with simplified fixtures. Check permissions and real merchant accounts against staging before production.



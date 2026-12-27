# FreshMart

[Desktop example](desktop.jpg) · [Mobile example](mobile.jpg)

The screenshots use local fixtures. Publishing the theme does not seed inventory.

## Catalogue

Choose Settings → Storefront → FreshMart. Configure the campaigns, department, featured products, weekly image leaflet, store details and customer feedback. Shoppers can browse, search, print or share a list and check off items without signing in. Lists are browser-local and never reserve stock. FreshMart disables bank-transfer checkout and delivery. Keep pickup off for a catalogue-only shop.

## Optional collection

Apply [phase 21](../../database/migrations/phase21_freshmart.sql) in Supabase after phases 16 and 20. The script schedules expiry every five minutes if pg_cron is enabled. Otherwise buyer and staff pickup list refreshes process expired reservations for that shop. For unattended release, schedule SELECT public.market_expire() as a privileged database job.

1. Enable prices and Click & Collect. Set preparation minutes, slot capacity, minimum packed subtotal, expiry hours, opening times and holiday closures. Times use Asia/Colombo. Account sign-in, staff acceptance and counter payment are required.
2. Under Packing eligibility, opt packaged departments in. All items start excluded. Product overrides apply to all variants of a product. Use separate SKUs for loose and prepacked goods. Quantities are whole units.
3. Customers request eligible unchecked lines. Other items remain on their personal list. A customer can have one open request per store and can withdraw before acceptance.
4. Owners and managers open Online Orders → Store pickups. Accept to reserve stock, mark each packed line and mark ready. Use the WhatsApp link to contact the customer. Cancel if the request cannot be fulfilled. Keep reserved SKUs and stock tracking intact until collected or cancelled.
5. Open a ready request in an empty POS terminal, add fresh selections, then complete payment online at the register. The pickup and sale commit together. The customer pays in person. Offline queueing is disabled for pickup. Do not re-enter the packed lines as a separate sale.
6. Finish open requests before disabling pickup or switching themes. The staff queue remains available via /online-orders?tab=pickup.

Before launch, test with a real staff and buyer account, a tracked packaged SKU and an excluded fresh SKU. Check the receipt, final inventory and report. The automated tests use local database and browser fixtures.

# Ceylonra store locations

## Rollout

1. Back up Supabase. Close open tills, clear held sales and sync pending offline checkouts.
2. Apply database/migrations/phase26_locations.sql after prior migrations using the Supabase SQL Editor. The script requires PostgreSQL 15 or newer. It reuses the active default location and creates Main Store for shops without one. Existing product balances remain in their original tables. Records without a location are assigned to the default branch.
3. Deploy the matching application and reload the dashboard on each device. Do not rerun phase 16 alone after this update because it would replace the branch-aware register and refund functions.
4. Check a test shop with two locations before rollout. Verify a transfer, branch price, receipt, refund, staff permissions and the public contact page.

## Using locations

Open Locations in the owner panel. Trials include premium features at Main Store only. Pro and Enterprise allow additional locations. Existing secondary balances and assignments remain saved if a shop returns to trial. The subscription's max_locations value includes Main Store. Each new location starts empty. Select a product or variant to move stock. Enter a local selling price and save, or clear the field to inherit the shared price. Product edits and purchase receipts affect Main Store. Use Inventory for branch adjustments.

Owners can switch locations and compare today's net sales. Each staff account has one assigned location. Switching changes the active location for that account across devices. Use distinct cashier accounts for simultaneous registers. Finish open and held sales, sync offline transactions and close the session before moving staff. Reload other devices after changing assignments.

The shop shares its catalog, customers, rewards and website. Online orders and pickups use Main Store. Enable public contact details separately for each branch. The website receives only the chosen name, address and phone. Branch stock and manager names stay off the contact page.

# CarePoint pharmacy storefront

[Desktop](desktop.jpg) · [Mobile](mobile.jpg) · [Theme editor](editor.jpg)

CarePoint is an in-store retail catalogue. It has no checkout, shipping, prescription upload, pickup requests or customer accounts. The banner and promotional images are illustrative. Replace them with your own photos before publishing if you want to show your actual location or staff.

## Opening a pharmacy

1. In Settings → Storefront, choose CarePoint. Keep the storefront disabled while preparing a new shop. Saving on an enabled shop publishes the selected design.
2. Open Public departments. Choose the retail categories you want on the website. Categories and products must also be active and visible on the storefront. Uncategorised products stay private. All visible items in an approved category can be displayed, so review them before switching it on. CarePoint does not classify medicines.
3. Empty shops see six sample products. No records are inserted. Adding inventory removes the samples, even if the products are hidden. You can disable samples in the editor. The example review appears only in the editor.
4. Under Categories, select an icon or use automatic matching. A category image takes priority. Enter product photos, brand, pack variants and prices in the POS. Offers use active price reductions on available variants. Custom banners do not change prices.
5. Set the announcement, menu, colours, campaign photography, banner destinations and end dates. Dates run through the end of the selected day in Sri Lanka. Check phone, WhatsApp, hours, address and map location. Add only genuine reviews you have permission to display. Review all service, policy and FAQ text before publishing.
6. Check the phone and desktop previews and publish. Open the public catalogue to verify your departments, prices and contact links. The editor loads up to 80 visible products after applying the department filter.

Customers can keep and print a list in their current browser tab. The list uses session storage and does not create an order, change stock or send a list to the pharmacy. The pharmacy should handle medicine and prescription enquiries directly.

## Compatibility

CarePoint stores creative settings in theme_settings.carepoint and uses the existing storefront engine. No new database migration is required. Existing shops retain their selected theme. Finish open pickups or online orders before changing a live shop to a catalogue-only design.

Run the theme checks with `node tests/carepoint.mjs` and `node tests/theme-editor.mjs`.

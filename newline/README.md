# Newline Computers

Run from the newline directory with Node 24 and npm. Run npm install for a standalone copy, then npm run dev -- -p 3100. For production use npm run build and npm start.

Replace sample products, pricing and currency in app/catalog.js. Picture in app/store.js maps product IDs to the nine cells in public/items.webp. Replace Logo in app/store.js with your shop logo.

Order and support requests are stored as individual JSON files in the private requests directory under the server working directory. Empty lines arrays indicate support requests. Review orders in /admin. The courier fee is confirmed by phone and excluded from subtotals. No emails or payments are sent. Use a persistent writable Node host or migrate to a database before deploying. Restrict access to customer records and add submission rate limits before public launch.

## Staff access

Visit /admin and enter the value of NEWLINE_ADMIN_KEY from .env.local. Keep this file private. For a new installation, set the variable to a long random value in the server environment before startup. Use HTTPS in production. The key is held in page memory until sign-out or reload. Use Refresh to fetch new requests. Search by customer details, reference, Order or Support. Changes to status are saved in the request file.

## Business pages

Business and repair forms post to the same inbox. Company names and enquiry types are searchable. The brand directory uses SVGs from Simple Icons (https://simpleicons.org). Brand names identify enquiries and do not imply an authorised reseller relationship. Confirm catalog prices before publishing. Homepage promo products are selected in app/company.js.

## Google reviews

The supplied Google share URL works without an API key. To display ratings and reviews inside the homepage, configure GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID for the verified store in .env.local or your server environment. Restart the server. Use a restricted server key for Places API (New). Review quotas, billing limits and Google terms before enabling. Reviews are fetched when the section enters view and are not saved. The separate Google section remains hidden without live reviews.
## Manual homepage reviews

In /admin, open Homepage reviews to publish an authorised quotation with its display name and optional rating. Use Remove review to unpublish it. These are stored under requests/feedback and are separate from the optional Google feed. When there are no manual entries the site invites customers to share feedback via WhatsApp.

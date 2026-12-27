# SwiftPOS — Changelog

> This file tracks every significant change made to the project.  
> **Purpose:** See exactly what changed recently without reading all the code.  
> **Format:** newest entries at the top.

---


## Session: 2026-04-06 (cont.) — Phase 2 COMPLETE + Phase 3 Start: Products & Inventory


### Phase 2 Completion
- ✏️ `components/pos/PaymentModal.js` — full split payment (up to 4 methods), offline mode support (queues to IndexedDB when offline, shows "Saved offline" success screen)
- ✏️ `components/pos/Cart.js` — offline success screen, passes `isOnline` + `queueCheckout` to PaymentModal
- ✏️ `app/(dashboard)/pos/PosTerminal.js` — destructures `queueCheckout` from `useOfflineSync`, passes to Cart; fully integrated SessionGate, SessionBadge, CameraScanner, offline indicator, sync toast
- 🆕 `components/pos/CameraScanner.js` — ZXing camera barcode scanner, prefers back camera, animated scan overlay
- 🆕 `components/pos/CashierSession.js` — SessionGate (blocks POS until float entered), SessionBadge (topbar), CloseSessionModal (count cash, discrepancy check)
- 🆕 `lib/store/session-store.js` — Zustand persist store for cashier session (openedAt, float, cashierName)
- 🆕 `lib/offline/queue.js` — IndexedDB queue via idb-keyval (enqueue, flush, clear). Dynamic import guard for SSR safety.
- 🆕 `lib/offline/useOfflineSync.js` — hook: tracks online/offline, auto-flush queue on reconnect, exposes queueCheckout
- 🆕 `components/pos/RefundModal.js` — per-item partial refund, restock toggle, reason input, submits to API
- 🆕 `app/api/orders/[id]/refund/route.js` — POST: validate qty, optional restock, set refunded/partially_refunded status
- ✏️ `app/(dashboard)/orders/[id]/OrderActions.js` — Refund button (opens RefundModal), success banner, router.refresh() on complete
- ✏️ `app/(dashboard)/pos/page.js` — fetches `full_name`, passes `cashierName` to PosTerminal
- ✏️ `next.config.mjs` — added `serverExternalPackages: ["idb-keyval", "@zxing/browser"]` to prevent server-side bundling of browser APIs

---

## Session: 2026-04-06 (cont.) — Phase 2: Dashboard Charts + Orders + POS Upgrades

### Dashboard
- ✏️ `app/(dashboard)/dashboard/page.js` — full rewrite: fetches 6 months of daily orders for chart, top 5 products by units, low stock items, pending storefront orders, 5 stat cards (revenue/orders/customers/low stock/pending storefront), "Open POS" CTA, dark mode support
- 🆕 `app/(dashboard)/dashboard/DashboardCharts.js` — Recharts AreaChart (revenue) with 7d/30d/6m toggle + summary stats. Recharts horizontal BarChart (top products). Custom tooltip with formatCurrency.

### Orders
- ✏️ `app/(dashboard)/orders/page.js` — converted to server component that passes data to client
- 🆕 `app/(dashboard)/orders/OrdersClient.js` — full client filter UI: search by order#/customer, status dropdown, payment method dropdown, date range pickers, "Clear all" button, export to CSV (all filtered orders), row count + total revenue summary
- ✏️ `app/(dashboard)/orders/[id]/page.js` — full redesign: dark mode, fetches shop settings (receipt header/footer), passes to `OrderActions`
- 🆕 `app/(dashboard)/orders/[id]/OrderActions.js` — client component with "Send via WhatsApp" (pre-filled receipt text, opens customer's number if known) + "Print" (opens 80mm receipt in new window, auto-triggers print dialog)

### POS Terminal
- ✏️ `app/(dashboard)/pos/PosTerminal.js` — keyboard shortcuts via `useEffect` (F1=focus search, F2/F3=held orders, Esc=close modals), shortcut hint bar in topbar, passes `focusRef` to ProductGrid
- ✏️ `components/pos/ProductGrid.js` — accepts `focusRef` prop, exposes `focus()` to parent
- ✏️ `components/pos/Cart.js` — success screen redesigned: "Send receipt via WhatsApp" button (pre-fills receipt text, uses customer phone if available), "Print receipt" link to order detail
- ✏️ `app/api/pos/checkout/route.js` — returns `customer_phone` in order response for WhatsApp receipt

---

## Session: 2026-04-06 (cont.) — Phase 1 Completion: Marketing Site + Emails + Logo Upload + Receipt

### Marketing Site
- ✏️ `app/page.js` — updated nav (Hardware + FAQ links), fixed trial to 3 days, fixed PLANS table (Starter/Pro/Enterprise with correct pricing), new FAQ accordion section (8 questions), expanded 4-column footer with Product/Company/Get started links, OG/Twitter meta tags
- 🆕 `app/hardware/page.js` — full hardware shop page: 4 categories (printers, scanners, cash drawers, bundles), per-item WhatsApp order links, "bring your own hardware" compatibility section
- 🆕 `app/about/page.js` — about page: origin story, mission/beliefs, tech stack
- 🆕 `app/contact/page.js` — contact page: WhatsApp + email cards, business hours, trial extension shortcut
- 🆕 `app/sitemap.js` — Next.js dynamic sitemap (6 public URLs)
- 🆕 `app/robots.js` — robots.txt (allow marketing pages, block dashboard/API)

### Routing
- ✏️ `proxy.js` — added `/hardware`, `/about`, `/contact` to public routes (no auth redirect)

### Subscription / Billing
- ✏️ `app/(dashboard)/billing/page.js` — WhatsApp "Extend for free" button on trial countdown and expired banners, fixed "7-day" text to "3-day"

### Email System (Resend)
- 🆕 `lib/email/send.js` — `sendEmail()` wrapper around Resend, lazy-init (safe when RESEND_API_KEY not set)
- 🆕 `lib/email/templates/welcome.js` — HTML welcome email with trial badge, 4 quick-start cards, dashboard CTA
- 🆕 `lib/email/templates/trial-reminder.js` — 3 templates: Day-2 reminder, trial expired, renewal reminder (3 days before)
- ✏️ `app/(auth)/register/actions.js` — sends welcome email after registration (non-blocking, never blocks signup)
- 🆕 `app/api/cron/trial-reminders/route.js` — GET endpoint for daily cron: sends Day-2 reminders, expired emails, renewal reminders. Protected by `CRON_SECRET` header.
- 🆕 `vercel.json` — Vercel cron: runs `/api/cron/trial-reminders` daily at 8 AM LKT (3 AM UTC)
- ✏️ `.env.local` — added `CRON_SECRET=` placeholder

### Settings
- ✏️ `app/(dashboard)/settings/SettingsClient.js` — replaced "Logo URL" text field with `LogoUpload` component (file picker → Supabase Storage `shop-logos` bucket, upsert, public URL with cache bust). Added Receipt Customization card: header, footer, show logo toggle, show tax toggle, live receipt mini-preview.

---

## Session: 2026-04-06 — Phase 1: Auth Redesign + Onboarding + Lucide Icons

### Auth Pages — Full Redesign
- ✏️ `app/(auth)/layout.js` — split-screen layout: violet gradient branding panel (left) + form (right). Grid pattern background, feature pills, social proof avatars. Mobile: top logo only.
- ✏️ `app/(auth)/login/page.js` — password/magic-link tab switcher, Lucide icons (Mail, Lock, Eye/EyeOff), show/hide password, styled error box, violet submit button
- ✏️ `app/(auth)/register/page.js` — **4-step wizard**: (1) Business type grid with 7 options + icons, (2) Shop details, (3) Account with password strength indicator + confirm match check, (4) Review with live theme preview. All Lucide icons, dark mode ready.
- ✏️ `app/(auth)/forgot-password/page.js` — Lucide Mail icon, shows the email back to user after send, retry link

### Register Action Updates
- ✏️ `app/(auth)/register/actions.js` — saves `businessType`, maps to theme colors (7 presets), seeds default categories per business type (grocery → Vegetables/Dairy/etc, pharmacy → Medicine/Vitamins/etc), redirects to `/onboarding` instead of `/`

### Onboarding Page (NEW)
- 🆕 `app/onboarding/page.js` — server component: fetches user, shop, subscription (trial days)
- 🆕 `app/onboarding/OnboardingClient.js` — full welcome screen: trial countdown banner, 4 quick-start action cards (add product, open POS, view store, settings), feature checklist, live storefront URL display, "Go to dashboard" CTA

### Dashboard Sidebar — Lucide Icons
- ✏️ `components/dashboard/Sidebar.js` — replaced all inline SVGs with Lucide React (LayoutDashboard, ShoppingCart, Package, Tag, Warehouse, Receipt, FileText, FileBadge, Users, BarChart2, Globe, UserCheck, Settings, CreditCard, Clock, Store). Active state: violet background + dot indicator. Trial badge with days left + expired state. Storefront URL in footer.

### Layout & Routing
- ✏️ `app/(dashboard)/layout.js` — passes `subscription` to Sidebar (for trial indicator)
- ✏️ `proxy.js` — added `/onboarding` to public routes (no auth redirect)

### Packages
- 📦 `lucide-react` installed

---

## How to Read This

- 🆕 **New file** — created fresh
- ✏️ **Modified** — existing file updated  
- 🐛 **Bug fix** — fixed a broken thing
- 🗑️ **Deleted** — file removed
- 🔄 **Renamed/moved**

---

## Session: 2026-04-06 — Storefront Complete + Settings + Billing + Trial System

### Billing & Subscription
- 🆕 `app/(dashboard)/billing/page.js` — new dedicated billing page with plan cards, trial countdown, bank transfer details, 3-step payment guide
- ✏️ `app/(dashboard)/layout.js` — now fetches subscription and passes to Topbar
- ✏️ `app/(dashboard)/settings/page.js` — refactored to pass subscription to SettingsClient
- 🆕 `app/(dashboard)/settings/SettingsClient.js` — full 3-tab settings (Store / Storefront / Billing), 8 color presets, live preview, custom domain DNS guide
- ✏️ `app/(auth)/register/actions.js` — trial changed to 7 days, full access (1000 products, 20 staff, storefront enabled)
- ✏️ `components/dashboard/Topbar.js` — added trial countdown banner (purple/orange/red), plan badge, billing shortcut, gradient avatar

### Storefront Complete Redesign (all CSS variables)
- ✏️ `components/storefront/ProductCard.js` — hover animations, "Added!" state, discount % badge, gradient overlay
- ✏️ `components/storefront/CartDrawer.js` — soft card items, quantity stepper, empty state with icon
- ✏️ `components/storefront/StorefrontFooter.js` — 4-column layout, social icon buttons, brand section
- ✏️ `app/(storefront)/store/[slug]/products/page.js` — sticky sidebar with active indicators, mobile pill filters, breadcrumb, search bar
- ✏️ `app/(storefront)/store/[slug]/products/[productSlug]/ProductDetailClient.js` — gallery with thumbnails, variant picker, animated add-to-cart, opens cart drawer
- ✏️ `app/(storefront)/store/[slug]/checkout/CheckoutClient.js` — card-sectioned form, delivery picker icons, sticky order summary, WhatsApp badge
- ✏️ `app/(storefront)/store/[slug]/category/[categorySlug]/page.js` — category header with image, breadcrumb, proper empty state

### Bug Fix
- 🐛 `proxy.js` — fixed `Cannot read properties of undefined (reading 'startsWith')` — `pathname` was destructured from `request` instead of `request.nextUrl`

---

## Session: 2026-04-05 — Custom Domain Architecture + Marketing Site + Storefront Redesign

### Architecture
- ✏️ `proxy.js` — complete rewrite: custom domain routing via Supabase lookup, auto-subdomain support (`shopname.swiftpos.lk`), app domain auth flow
- 🔄 `middleware.js` → `proxy.js` (renamed — Next.js 16 requirement, export `proxy` not `middleware`)

### Marketing Site
- 🆕 `app/page.js` — dark SaaS landing page: hero with glow, features grid, storefront preview mockup, pricing (3 plans), CTA, footer
- ✏️ `app/layout.js` — Outfit font (replaced Geist), ThemeProvider wrapper, suppressHydrationWarning

### Dashboard Move
- 🆕 `app/(dashboard)/dashboard/page.js` — dashboard moved from `/` to `/dashboard`

### Storefront Theme System
- 🆕 `components/storefront/StorefrontThemeProvider.js` — generates full pastel CSS variable system from shop's primary color using HSL math
- ✏️ `app/(storefront)/store/[slug]/layout.js` — CSS variables throughout, WhatsApp FAB, announcement bar
- ✏️ `app/(storefront)/store/[slug]/page.js` — hero with decorative blobs, category tiles, featured/new sections

### Header Redesign
- ✏️ `components/storefront/StorefrontHeader.js` — scroll detection (transparent → blur/white), active nav, mobile drawer

### Bug Fixes
- 🐛 `components/ThemeProvider.js` — removed mounted guard (was causing hydration mismatch)
- 🐛 `app/(dashboard)/layout.js` — now fetches subscription for trial-aware sidebar

---

## Session: 2026-04-04 — POS Terminal + Categories + Products

### POS
- 🆕 `app/(dashboard)/pos/page.js` — full-screen POS terminal
- 🆕 `components/pos/PaymentModal.js` — cash/card/bank/online, quick cash buttons, change display
- 🆕 `lib/store/cart-store.js` — Zustand POS cart (hold/recall orders, discount, customer)
- 🆕 `app/api/pos/checkout/route.js` — POST: create order + items + payment

### Storefront Cart
- 🆕 `lib/store/storefront-cart-store.js` — separate Zustand store for storefront cart
- 🆕 `components/storefront/CartDrawer.js` (initial version)

### Categories
- ✏️ `app/(dashboard)/categories/page.js` — server component fetching categories
- 🆕 `app/(dashboard)/categories/CategoriesClient.js` — add/edit modal, toggle active, delete

### Database
- 🆕 `database/rls_policies.sql` — all RLS policies for: users, subscriptions, locations, categories, product_variants, product_images, customers, order_items, payments, quotation_items, invoice_items, suppliers, inventory_logs, storefront_order_items, activity_logs

---

## Session: 2026-04-03 — Auth + Dashboard Shell + Supabase Setup

### Auth
- 🆕 `app/(auth)/login/page.js` — password + magic link login
- 🆕 `app/(auth)/login/actions.js` — loginWithPassword, loginWithMagicLink server actions
- 🆕 `app/(auth)/register/page.js` — 3-step wizard
- 🆕 `app/(auth)/register/actions.js` — registerShop: creates auth user → shop → user profile → trial subscription → default location
- 🆕 `app/(auth)/forgot-password/page.js` — sends reset link via Supabase

### Dashboard Shell
- 🆕 `app/(dashboard)/layout.js` — fetches user + shop, renders Sidebar + Topbar
- 🆕 `components/dashboard/Sidebar.js` — full navigation, shop name, trial indicator
- 🆕 `components/dashboard/Topbar.js` (initial version) — theme toggle, user menu, sign out

### UI Components
- 🆕 `components/ui/Button.js` — variants: primary, secondary, danger, ghost
- 🆕 `components/ui/Input.js` — label, error, hint states
- 🆕 `components/ui/Toast.js` — toast provider + useToast hook

### Supabase
- 🆕 `lib/supabase/client.js` — browser client
- 🆕 `lib/supabase/server.js` — server client with cookie handling
- 🆕 `lib/supabase/admin.js` — service role client (bypasses RLS)

### Foundation
- 🆕 `proxy.js` (initial) — auth middleware
- 🆕 `lib/utils/format.js` — formatCurrency (LKR), formatDate, formatDateTime
- 🆕 `lib/utils/cn.js` — className merger
- 🆕 `lib/utils/constants.js` — PLAN_LIMITS, PAYMENT_METHODS, ORDER_STATUSES
- 🆕 `lib/utils/tax.js` — calculateTax, getPreTaxAmount
- 🆕 `lib/utils/discount.js` — calculateDiscount
- 🆕 `database/schema.sql` — full DB schema (copied from ECPOS root)

---

## Session: 2026-04-02 — Project Scaffolding

- 🆕 `swift-pos/` — Next.js project created with create-next-app
- 🆕 `.env.local` — environment variables template
- 🆕 `app/globals.css` — Tailwind base
- 🆕 `app/layout.js` — root layout with font
- 🆕 All route group folders created
- 📦 Dependencies installed: @supabase/ssr, @supabase/supabase-js, zustand, zod, recharts, date-fns, nanoid, slugify, @react-pdf/renderer, resend, framer-motion, idb-keyval

---

## Upcoming (Next session)

See `PROPOSAL.md` Phase 1 for the checklist of what's next:
- [ ] Email verification on register
- [ ] Onboarding wizard (business type + theme picker)
- [ ] Welcome email via Resend
- [ ] Replace all inline SVG icons with Lucide React
- [ ] Hardware shop page on marketing site
- [ ] SEO: sitemap, robots.txt, meta tags
- [ ] Dashboard revenue chart (Recharts)
- [ ] Orders detail page

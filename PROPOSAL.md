# SwiftPOS — Full Product Proposal
**Last updated:** 2026-04-06  
**Version:** 1.0  
**Built for:** Sri Lankan businesses — multi-tenant SaaS POS + online storefront platform

---

## Vision

A cloud-native SaaS POS platform where clients visit the website, activate a 3-day trial in under 2 minutes, get a branded online storefront automatically, and run their entire business from one place — POS, inventory, accounting, customer management, online orders. No installation. No upfront cost. No IT team needed.

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router, JS) | Fast, SSR, great DX |
| Database | Supabase (PostgreSQL + RLS) | Multi-tenant via shop_id |
| Styling | Tailwind CSS v4 | Utility-first, fast |
| Icons | **Lucide React** | 1000+ icons, tree-shakeable, consistent |
| Charts | Recharts | Composable, React-native |
| State | Zustand | Lightweight, persistent |
| Auth | Supabase Auth | Email, magic link, password reset |
| PDF | @react-pdf/renderer | Invoice/receipt PDF generation |
| Email | Resend | Transactional emails |
| Hosting | Vercel | Edge, auto-deploy |

### Why Lucide React
- 1,500+ icons, all consistent stroke-width
- Tree-shakeable (only bundles what you use)
- TypeScript support, React components
- Active maintenance, MIT license
- Drop-in: `import { ShoppingCart, Package } from "lucide-react"`
- Better than Heroicons (fewer icons), better than react-icons (inconsistent styles)

---

## Business Model

### Onboarding Flow
```
Visit swiftpos.lk
      ↓
Register (shop name, name, email, password) — 60 seconds
      ↓
Email verification → verify → dashboard opens
      ↓
Onboarding wizard: pick business type + theme
      ↓
3-day FULL trial begins (all features unlocked)
      ↓
Day 2: Email reminder "1 day left — extend free or upgrade"
      ↓
Trial ends → soft lock (can view, can't process sales)
      ↓
Option A: WhatsApp message → we extend 10 days manually
Option B: Choose plan → bank transfer → we activate within 24h
      ↓
30 days before renewal: email reminder
3 days before renewal: WhatsApp reminder  
Renewal day: automatic status check
```

### Pricing Plans (Monthly Subscription)
| Plan | Price | Products | Staff | Locations | Storefront |
|---|---|---|---|---|---|
| Starter | Rs. 1,490/mo | 500 | 5 | 1 | ✗ |
| Pro | Rs. 2,900/mo | Unlimited | 20 | 5 | ✓ |
| Enterprise | Rs. 6,900/mo | Unlimited | Unlimited | Unlimited | ✓ + API |

**vs POSLK:** Rs. 30,000–45,000 one-time upfront. Our monthly model has zero barrier to entry.

### Payment Method (Phase 1)
- Bank transfer → WhatsApp receipt → manual activation by us
- No payment gateway complexity at launch
- Upgrade to PayHere card payments in Phase 10

---

## Shop Industry Theme System

When client registers, they pick business type. This sets:
- Color palette preset
- Default product categories (pre-seeded)
- Storefront layout variant
- POS receipt header style

| Business Type | Primary Color | Accent | Default Categories |
|---|---|---|---|
| 🛒 Grocery / Supermarket | `#15803D` Green | `#22C55E` | Vegetables, Dairy, Beverages, Cleaning |
| 💊 Pharmacy / Medical | `#0F766E` Teal | `#14B8A6` | Medicine, Vitamins, Baby Care, Wellness |
| 📱 Phone / IT Store | `#334155` Slate | `#64748B` | Phones, Accessories, Laptops, Repairs |
| 👗 Clothing / Fashion | `#BE123C` Rose | `#F43F5E` | Men, Women, Kids, Footwear |
| 🔧 Hardware Store | `#B45309` Amber | `#F59E0B` | Tools, Plumbing, Electrical, Paint |
| 🍞 Restaurant / Bakery | `#92400E` Warm | `#D97706` | Food, Drinks, Desserts, Specials |
| 🏪 General Shop | `#7C3AED` Violet | `#A855F7` | Custom (user creates) |

**Storefront theme system:** HSL-derived CSS variables from primary color:
- `--sf-primary` — buttons, links, badges
- `--sf-bg` — page background (97% lightness)
- `--sf-bg-soft` — section backgrounds (93%)
- `--sf-bg-card` — card backgrounds (white)
- `--sf-primary-light` — tag backgrounds (92%)
- `--sf-text`, `--sf-text-muted`, `--sf-border`

---

## Competitive Edge vs POSLK

| Feature | SwiftPOS | POSLK |
|---|---|---|
| Pricing | Rs. 1,490–6,900/month | Rs. 30,000–45,000 one-time |
| Trial | 3-day free, self-signup | Contact → on-site visit |
| Online storefront | ✓ Built-in | ✗ None |
| WhatsApp ordering | ✓ Customers can order | Invoice sharing only |
| Custom domain | ✓ Each shop gets own domain | ✗ |
| Cloud / any device | ✓ | Windows browser only |
| Industry themes | ✓ 7 presets | One design |
| Modern UI | ✓ Next.js, dark mode | Old PHP |
| Multi-tenant | ✓ From day 1 | Per-business install |

---

## Phase Breakdown

> **Rule:** Each phase is considered DONE only when every item is checked. We don't revisit phases.  
> **Tracking:** See `CHANGELOG.md` for what changed recently.

---

### ✅ Phase 0 — Project Foundation
**Status:** COMPLETE  
**Goal:** Working project skeleton, auth, database, routing

- [x] Next.js project scaffolded (App Router, JS)
- [x] Supabase clients (client, server, admin)
- [x] Proxy middleware (auth guards + custom domain routing)
- [x] Route groups: `(auth)`, `(dashboard)`, `(storefront)`
- [x] Database schema defined (`database/schema.sql`)
- [x] RLS policies written (`database/rls_policies.sql`)
- [x] Login page (password + magic link)
- [x] Register page (3-step wizard)
- [x] Forgot password / reset
- [x] Dashboard layout (Sidebar + Topbar)
- [x] Sidebar navigation
- [x] Dark mode (next-themes + Tailwind)
- [x] Utility functions (formatCurrency, formatDate, cn)
- [x] Zustand cart store (POS + Storefront separate)

---

### ✅ Phase 1 — Auth & Onboarding Polish
**Status:** COMPLETE  
**Goal:** Zero-friction signup, 3-day trial, subscription system, marketing site

#### Auth
- [x] Email verification on register (Supabase auth — email confirm via Supabase dashboard setting)
- [x] Beautiful auth pages — split layout, Lucide icons, dark mode, proper validation states
- [x] Onboarding wizard after register: pick business type + theme (7 types, auto-colors + default categories)
- [x] Welcome email on register (Resend — `lib/email/templates/welcome.js`)
- [x] Password strength indicator on register (5-level with color)
- [x] Show/hide password toggle on login + register
- [x] Remember me on login (Supabase handles session persistence by default)

#### Subscription & Trial
- [x] 3-day trial with full access on register
- [x] Trial countdown banner in Topbar (purple → orange → red)
- [x] Soft lock after trial expires (banner, redirect to billing)
- [x] Billing page with plan comparison
- [x] Settings → Billing tab
- [x] Email: Day 2 trial reminder (`lib/email/templates/trial-reminder.js`)
- [x] Email: Trial expired (same file)
- [x] Email: 3 days before monthly renewal (same file)
- [x] WhatsApp trial extension request (pre-filled button on billing page + contact page)
- [x] Vercel cron job — daily at 8 AM (`vercel.json` + `/api/cron/trial-reminders`)

#### Marketing Site (`swiftpos.lk`)
- [x] Dark hero landing page (SwiftPOS branding)
- [x] Features section (9 features)
- [x] Storefront preview mockup
- [x] Pricing section (3 plans — Starter/Pro/Enterprise with correct pricing)
- [x] CTA section
- [x] Testimonials section — skipped (no real clients yet, add when live)
- [x] Hardware shop page (`app/hardware/page.js` — printers, scanners, drawers, bundles)
- [x] About page (`app/about/page.js`)
- [x] Contact page (`app/contact/page.js` — WhatsApp + email + business hours)
- [x] SEO: OG/Twitter meta tags on home, sitemap.xml, robots.txt
- [x] FAQ section (8 questions — trial, payment, domain, hardware, data safety)

#### Settings (Full Rebuild)
- [x] Store tab (name, email, phone, address, tax)
- [x] Storefront tab (enable/disable, content, theme picker, custom domain)
- [x] Billing tab (current plan, upgrade, bank transfer)
- [x] 8 color presets + custom hex pickers
- [x] Live storefront mini-preview in settings
- [x] Logo upload (Supabase Storage — `shop-logos` bucket, `LogoUpload` component)
- [x] Receipt customization (header, footer, show-logo toggle, show-tax toggle, live mini-preview)

---

### ✅ Phase 2 — Dashboard & POS Terminal
**Status:** COMPLETE  
**Goal:** Full working POS that replaces competitor for basic shops

#### Dashboard
- [x] Stat cards (revenue, orders, customers, low stock, pending storefront orders)
- [x] Quick actions
- [x] Recent orders list
- [x] Revenue chart — 7d/30d/6m toggle (Recharts AreaChart)
- [x] Operational comparison chart — skipped (moved to Phase 7 Reports)
- [x] Low stock alerts widget
- [x] Pending storefront orders widget
- [x] Top selling products list (Recharts BarChart)

#### POS Terminal
- [x] Full-screen POS terminal
- [x] Product search + barcode input
- [x] Cart (add, remove, qty, per-item discount)
- [x] Hold/recall orders
- [x] Payment modal (cash, card, bank transfer, online)
- [x] Cash change calculator
- [x] Quick cash buttons
- [x] Customer selection
- [x] Walk-in customer default (no customer required — always worked)
- [x] POS keyboard shortcuts (F1=search, F2/F3=held, F3=camera, Esc=close)
- [x] Thermal receipt printing (80mm popup window, auto-print dialog)
- [x] Receipt QR code — skipped (moved to Phase 9 Quotations/Invoices)
- [x] Share receipt via WhatsApp (success screen + order detail page)
- [x] Barcode scanner (USB keyboard-wedge — works via search input focus)
- [x] Camera barcode scanner (`CameraScanner.js` — ZXing, prefers back camera)
- [x] Split payment (up to 4 methods — cash + card + bank + online)
- [x] Return/refund from order detail (`RefundModal.js` — per-item, optional restock)
- [x] Offline mode (IndexedDB queue via `idb-keyval`, sync toast on reconnect)
- [x] Cashier session (open with float, close with count + discrepancy check)
- [x] Customer display mode — skipped (hardware dependency, defer to Phase 10)

#### Orders
- [x] Orders list page
- [x] Order detail page (items, payment breakdown, customer)
- [x] Sale return flow (`RefundModal.js` — select items, qty, reason, restock, partial/full)
- [x] Print receipt (80mm popup, auto-print)
- [x] Share invoice via WhatsApp (pre-filled receipt text)
- [x] Invoice QR code — skipped (moved to Phase 9)
- [x] Filter orders by date, status, payment method, search
- [x] Export orders to CSV

---

### 📦 Phase 3 — Products & Inventory
**Status:** PARTIALLY DONE  
**Goal:** Full stock management

#### Products
- [x] Products list + CRUD
- [x] Product images (upload to Supabase Storage)
- [x] Variants (size, color, model with separate pricing)
- [x] Categories CRUD
- [ ] Brands management
- [ ] Units management (kg, pcs, litre, box, dozen)
- [ ] Rack/shelf location tagging
- [ ] Barcode generation + print label sheet (PDF)
- [ ] Bulk product import (CSV template + upload)
- [ ] Bulk price update
- [ ] Expiry date field + FIFO tracking (pharmacy, grocery)
- [ ] Low stock threshold per product
- [ ] Serial/IMEI tracking (phone/electronics shops)
- [ ] Combo/bundle products (group items, custom price)
- [ ] Product tags (filterable)
- [ ] Featured product toggle (shown on storefront hero)

#### Stock Management
- [x] Stock overview via products list
- [ ] Stock adjustment page (damage, recount, loss)
- [ ] Damage recording (write-off with reason)
- [ ] Stock transfer between locations
- [ ] Inventory logs (all changes with who/when)
- [ ] Low stock alert dashboard widget
- [ ] Low stock email/WhatsApp alert

#### Purchases & Suppliers
- [ ] Supplier management (name, contact, credit terms, payment history)
- [ ] Purchase orders (create, send, receive against PO)
- [ ] GRN (Goods Received Note) on stock receive
- [ ] Purchase return
- [ ] Supplier payment tracking
- [ ] Cost price tracking per purchase
- [ ] Purchase history per supplier

---

### 🎁 Phase 4 — Promotions, Coupons & Loyalty
**Status:** NOT STARTED  
**Goal:** Features POSLK charges Rs. 35,000 for — included in your base plan

#### Promotions
- [ ] Create promotions (name, date range, type)
- [ ] Types: percentage off, fixed amount, buy X get Y, free item
- [ ] Scope: entire store, specific categories, specific products
- [ ] Min order amount condition
- [ ] Auto-apply at POS + storefront
- [ ] Time-based flash sales (start/end datetime)
- [ ] Promotions calendar view
- [ ] Promotion analytics (usage count, revenue impact)

#### Coupon Codes
- [ ] Create coupon codes (manual or auto-generate)
- [ ] Types: percentage, fixed amount, free shipping
- [ ] Usage limits (total uses, per customer)
- [ ] Expiry date
- [ ] Apply at POS (cashier types code)
- [ ] Apply at storefront checkout
- [ ] Coupon analytics page

#### Customer Loyalty System
- [ ] Points per Rs. spent (configurable rate, e.g. 1 point per Rs. 100)
- [ ] Points redemption at POS + storefront (e.g. 100 points = Rs. 10 off)
- [ ] Loyalty tiers: Bronze, Silver, Gold (configurable thresholds)
- [ ] Tier-based benefits (extra discount %, priority service)
- [ ] Points history per customer
- [ ] Loyalty card QR (customer shows phone, cashier scans)
- [ ] Points expiry (configurable)
- [ ] Points balance shown on POS customer selection
- [ ] Birthday bonus points

---

### 🌐 Phase 5 — Storefront Enhancements
**Status:** PARTIALLY DONE  
**Goal:** The feature no competitor has — a full website per client

#### Storefront Core (Already built)
- [x] Public shop website at `/store/[slug]`
- [x] Custom domain pointing via proxy middleware
- [x] Full pastel design system via CSS variables
- [x] Homepage (hero, categories, featured, new arrivals)
- [x] Product listing with filters + search
- [x] Product detail page
- [x] Cart drawer
- [x] Checkout with WhatsApp confirmation
- [x] Storefront header (scroll-aware, mobile drawer)
- [x] Storefront footer (social links, contact)
- [x] Category pages

#### Storefront Enhancements
- [x] Industry theme presets (7 types)
- [x] Storefront on/off toggle (use POS only if they want)
- [ ] QR code menu mode (browse only, no cart — for restaurants/cafes)
- [ ] Minimum order amount setting
- [ ] Delivery zones + flat fee per zone
- [ ] Estimated delivery time display
- [ ] Storefront analytics (page views, add-to-carts, conversion, top products)
- [ ] Customer reviews (simple star + text, moderated)
- [ ] Product availability notification (email when back in stock)
- [ ] Related products (same category)
- [ ] Share product link
- [ ] Sitemap for storefront (SEO)

#### Online Orders Management
- [ ] Storefront orders in dashboard (separate from POS orders)
- [ ] Order status workflow: Pending → Confirmed → Packed → Out for Delivery → Delivered
- [ ] WhatsApp notification to customer on each status change
- [ ] Delivery partner assignment
- [ ] Print packing slip
- [ ] Order cancellation with auto-refund note

---

### 💰 Phase 6 — Financial & Accounting
**Status:** NOT STARTED  
**Goal:** Replace manual bookkeeping

#### Expenses & Income
- [ ] Expense categories (rent, utilities, salary, transport, maintenance)
- [ ] Add expense (amount, category, date, note, receipt photo)
- [ ] Income entries (non-sale income — gifts, interest, etc.)
- [ ] Recurring expenses (auto-create monthly)
- [ ] Cash flow summary (income vs expenses vs sales)

#### Accounting Reports
- [ ] Profit & Loss statement (date range)
- [ ] Balance sheet (assets, liabilities, equity)
- [ ] Trial balance
- [ ] Revenue vs Cost of Goods breakdown
- [ ] Tax report (VAT/NBT collected, reclaimable)
- [ ] Cashier closing report (per session)

#### Installment Sales
- [ ] Create installment plan on sale (total, deposit, monthly amount, months)
- [ ] Automatic payment schedule generation
- [ ] Customer payment recording
- [ ] Overdue installment alerts (dashboard + WhatsApp)
- [ ] Customer receive tracking page
- [ ] Installment history per customer
- [ ] Outstanding balance dashboard widget

---

### 📊 Phase 7 — Reports & Analytics
**Status:** NOT STARTED  
**Goal:** Business intelligence that clients pay for

#### Dashboard Upgrade
- [ ] Revenue chart (Day/Week/Month/Year — Recharts)
- [ ] Profit vs expenses trend chart
- [ ] Top selling products (bar chart, top 10)
- [ ] Sales by category (donut chart)
- [ ] Hourly sales heatmap
- [ ] Customer acquisition trend
- [ ] Date range picker (last 7d, 30d, 90d, custom)
- [ ] Operational comparison (this period vs last period)

#### Reports Module
- [ ] Sales report (by product, category, staff, location, date range)
- [ ] Inventory report (stock value, movement, dead stock)
- [ ] Customer report (top buyers, inactive, loyalty stats)
- [ ] Staff performance (sales per cashier, session reports)
- [ ] Purchase/supplier report
- [ ] Expense report (by category, by month)
- [ ] Tax report (period summary for filing)
- [ ] All reports: PDF export + Excel/CSV export
- [ ] Scheduled report emails (weekly summary to owner)

---

### 👥 Phase 8 — Staff & Multi-Location
**Status:** PARTIALLY DONE  
**Goal:** Team and branch management

#### Staff
- [x] Invite staff by email
- [x] Roles: Owner, Manager, Cashier, Viewer
- [x] Role-based access control
- [ ] Staff activity log (who did what, when)
- [ ] Cashier session management (open float → close with count → variance report)
- [ ] Per-cashier sales report
- [ ] Staff PIN login at POS (quick switch without full re-login)
- [ ] Staff performance dashboard
- [ ] HR basic (attendance, leave tracking — basic)

#### Locations / Branches
- [x] Multiple locations per shop
- [ ] Stock per location (separate inventory)
- [ ] Sales per location (separate reporting)
- [ ] Stock transfer between branches
- [ ] Per-location user assignment (staff can only see their location)
- [ ] Consolidated multi-location reports
- [ ] Location-specific receipt headers

---

### 🔧 Phase 9 — Vertical-Specific & Advanced Features
**Status:** NOT STARTED  
**Goal:** Features for specialized shops (electronics, pharmacy, hardware)

#### Warranty & Servicing (Phone/Electronics shops)
- [ ] Warranty product registration (linked to sale)
- [ ] Warranty check by serial/IMEI number
- [ ] Service job card (customer brings device for repair)
- [ ] Service status: Received → Diagnosed → In Repair → Ready → Delivered
- [ ] Service completion WhatsApp notification to customer
- [ ] Repair cost tracking
- [ ] Service history per device

#### Quotations & Invoices
- [x] Quotation creation (partially)
- [ ] Professional PDF — shop logo, items table, total, payment terms
- [ ] Quote to Invoice conversion (1-click)
- [ ] Invoice payment tracking (partial payments)
- [ ] PDF send via email (Resend)
- [ ] Share via WhatsApp (PDF link)
- [ ] Invoice QR code for payment verification
- [ ] Recurring invoices
- [ ] Quotation expiry dates
- [ ] Quotation acceptance tracking

#### Delivery Partners
- [ ] Add delivery partner (PickMe, Lalamove, own rider)
- [ ] Assign delivery partner to order
- [ ] Delivery fee tracking per partner
- [ ] Delivery performance report

---

### 🚀 Phase 10 — Platform Scale & Monetization
**Status:** NOT STARTED  
**Goal:** SwiftPOS becomes a platform

#### Hardware Shop (Marketing site)
- [ ] Hardware catalog page (printers, scanners, cash drawers, computers, POS sets)
- [ ] Compatible hardware listing with specs
- [ ] Bundle deals (e.g. "Starter Kit: Software 1yr + Thermal Printer + Scanner = Rs. 45,000")
- [ ] WhatsApp buy flow
- [ ] Hardware order tracking

#### Admin Super-Panel (your panel to manage all clients)
- [ ] List all shops with subscription status
- [ ] Manually activate / extend / cancel subscriptions
- [ ] Usage stats per shop (products, orders, staff count)
- [ ] Revenue dashboard (MRR, churn, growth)
- [ ] Bulk email to all clients
- [ ] Impersonate shop (view their dashboard as them)
- [ ] Support ticket system

#### Mobile App (PWA)
- [ ] Install to home screen on Android/iOS
- [ ] POS optimized for tablet
- [ ] Push notifications (low stock, new storefront order)
- [ ] Camera barcode scanning on phone
- [ ] Offline-first with sync

#### Payment Gateway
- [ ] PayHere integration (card payments)
- [ ] Genie / FriMi wallet support
- [ ] Automatic subscription renewal via PayHere
- [ ] Failed payment handling + grace period

#### Integrations
- [ ] PickMe Food / Uber Eats order ingestion
- [ ] Shopify/WooCommerce product sync
- [ ] QuickBooks/Xero accounting export
- [ ] REST API (Enterprise tier)
- [ ] Webhook events (order created, stock low, etc.)

---

## Icon System — Lucide React

All icons across the dashboard use **Lucide React**. Usage:

```js
import { ShoppingCart, Package, Users, BarChart2, Settings } from "lucide-react"

// In component:
<ShoppingCart className="w-5 h-5" />
```

### Key icon mappings used across the app
| Feature | Icon |
|---|---|
| Dashboard/Home | `LayoutDashboard` |
| POS Terminal | `ShoppingCart` |
| Products | `Package` |
| Categories | `Tag` |
| Inventory/Stock | `Warehouse` |
| Orders/Sales | `Receipt` |
| Quotations | `FileText` |
| Invoices | `FileInvoice` / `FileBadge` |
| Customers | `Users` |
| Reports | `BarChart2` |
| Storefront | `Globe` |
| Staff | `UserCheck` |
| Settings | `Settings` |
| Billing | `CreditCard` |
| Promotions | `Percent` |
| Loyalty | `Star` |
| Warranty | `Shield` |
| Suppliers | `Truck` |
| Locations | `MapPin` |
| Barcode | `ScanLine` |
| WhatsApp | Custom SVG (brand icon not in Lucide) |

---

## Color System — Dashboard

The dashboard uses a design system with semantic tokens:

```css
/* Light mode */
--color-bg: #FAFAFA
--color-surface: #FFFFFF
--color-border: #E5E7EB
--color-text: #111827
--color-text-muted: #6B7280
--color-primary: #7C3AED      /* Violet */
--color-primary-light: #EDE9FE
--color-success: #059669
--color-warning: #D97706
--color-danger: #DC2626

/* Dark mode */
--color-bg: #09090B
--color-surface: #18181B
--color-border: rgba(255,255,255,0.08)
--color-text: #F4F4F5
--color-text-muted: #71717A
--color-primary: #8B5CF6
```

---

## Change Tracking System

See `CHANGELOG.md` for all recent changes.

**How it works:**
- Every time a file is significantly changed, an entry is added to `CHANGELOG.md`
- Format: `[Date] [File path] — What changed and why`
- Grouped by session/phase
- Lets you see exactly what was touched without reading code

---

## File Structure
```
swift-pos/
├── app/
│   ├── (auth)/           — login, register, forgot-password
│   ├── (dashboard)/      — all protected pages
│   │   ├── dashboard/    — main dashboard
│   │   ├── pos/          — POS terminal
│   │   ├── products/     — products CRUD
│   │   ├── categories/   — categories
│   │   ├── orders/       — orders list + detail
│   │   ├── customers/    — customer management
│   │   ├── inventory/    — stock management
│   │   ├── quotations/   — quotations
│   │   ├── invoices/     — invoices
│   │   ├── reports/      — all reports
│   │   ├── staff/        — staff management
│   │   ├── settings/     — settings (store, storefront, billing)
│   │   ├── billing/      — billing & plans
│   │   └── storefront-admin/ — manage online store
│   ├── (storefront)/     — public shop websites
│   │   └── store/[slug]/ — each shop's website
│   └── api/              — all API routes
├── components/
│   ├── ui/               — Button, Input, Modal, Toast, etc.
│   ├── dashboard/        — Sidebar, Topbar
│   ├── pos/              — POS terminal components
│   ├── storefront/       — storefront components
│   ├── products/         — product forms, cards
│   └── settings/         — settings forms
├── lib/
│   ├── supabase/         — client, server, admin clients
│   ├── store/            — Zustand stores
│   ├── utils/            — format, cn, constants, tax, discount
│   └── hooks/            — custom React hooks
├── database/
│   ├── schema.sql        — full DB schema
│   └── rls_policies.sql  — Row Level Security
├── proxy.js              — Next.js middleware (auth + domain routing)
├── PROPOSAL.md           — THIS FILE — full project plan
└── CHANGELOG.md          — recent changes log
```

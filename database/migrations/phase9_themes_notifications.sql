-- ============================================================
-- Phase 9: Themes, Shop Categories, Notifications, PayHere
-- Run in Supabase SQL Editor (safe to re-run — all idempotent)
-- ============================================================


-- ════════════════════════════════════════════════════════════
-- 1. NOTIFICATIONS
--    In-app bell alerts for shop owners: new orders, low stock,
--    payment events, system messages. Created server-side via
--    admin client (bypasses RLS) and read client-side per shop.
-- ════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS notifications (
  id          uuid        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id     uuid        NOT NULL REFERENCES shops(id) ON DELETE CASCADE,

  -- Notification type drives the icon and routing in the UI
  -- low_stock | storefront_order | payment | system | installment_due
  type        text        NOT NULL,

  title       text        NOT NULL,
  body        text,                        -- optional detail line
  link        text,                        -- optional deep-link (e.g. /dashboard/orders)

  read        boolean     NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_notification_type CHECK (
    type IN ('low_stock', 'storefront_order', 'payment', 'system', 'installment_due')
  )
);

-- updated_at auto-maintained
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS notifications_updated_at ON notifications;
CREATE TRIGGER notifications_updated_at
  BEFORE UPDATE ON notifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Indexes — most common queries are "unread for this shop" and "all for this shop, newest first"
CREATE INDEX IF NOT EXISTS idx_notifications_shop_created
  ON notifications(shop_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_unread
  ON notifications(shop_id, read) WHERE read = false;

-- ── RLS ──────────────────────────────────────────────────────
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Shop users can read their own shop's notifications
DROP POLICY IF EXISTS "notifications_select" ON notifications;
CREATE POLICY "notifications_select" ON notifications
  FOR SELECT USING (
    shop_id IN (SELECT shop_id FROM users WHERE id = auth.uid())
  );

-- Shop users can mark their own notifications as read
DROP POLICY IF EXISTS "notifications_update" ON notifications;
CREATE POLICY "notifications_update" ON notifications
  FOR UPDATE USING (
    shop_id IN (SELECT shop_id FROM users WHERE id = auth.uid())
  ) WITH CHECK (
    shop_id IN (SELECT shop_id FROM users WHERE id = auth.uid())
  );

-- Shop users can delete their own notifications (manual clear)
DROP POLICY IF EXISTS "notifications_delete" ON notifications;
CREATE POLICY "notifications_delete" ON notifications
  FOR DELETE USING (
    shop_id IN (SELECT shop_id FROM users WHERE id = auth.uid())
  );

-- IMPORTANT: INSERT is intentionally blocked for normal users.
-- Notifications are created only by the server-side admin client
-- (service_role key bypasses RLS entirely — no extra policy needed).
-- This prevents tenants from injecting fake notifications for other shops.


-- ── Auto-cleanup: keep only 200 notifications per shop ───────
-- Runs as a DB function called from a trigger on INSERT.
-- Deletes the oldest read notifications once the limit is hit.
CREATE OR REPLACE FUNCTION trim_notifications()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  excess int;
BEGIN
  SELECT COUNT(*) - 200 INTO excess
  FROM notifications
  WHERE shop_id = NEW.shop_id;

  IF excess > 0 THEN
    DELETE FROM notifications
    WHERE id IN (
      SELECT id FROM notifications
      WHERE shop_id = NEW.shop_id
        AND read = true
      ORDER BY created_at ASC
      LIMIT excess
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notifications_trim ON notifications;
CREATE TRIGGER notifications_trim
  AFTER INSERT ON notifications
  FOR EACH ROW EXECUTE FUNCTION trim_notifications();


-- ── Auto-trigger: create notification when a storefront order arrives ──
-- This fires at the DB level so no API route needs to remember to call it.
CREATE OR REPLACE FUNCTION notify_storefront_order()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO notifications (shop_id, type, title, body, link)
  VALUES (
    NEW.shop_id,
    'storefront_order',
    'New online order #' || NEW.order_number,
    'From ' || NEW.customer_name || ' · ' ||
      CASE WHEN NEW.delivery_method = 'delivery' THEN 'Delivery' ELSE 'Pickup' END,
    '/dashboard/storefront-admin'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_storefront_order ON storefront_orders;
CREATE TRIGGER trg_notify_storefront_order
  AFTER INSERT ON storefront_orders
  FOR EACH ROW EXECUTE FUNCTION notify_storefront_order();


-- ── Auto-trigger: notify on PayHere payment success ──────────
CREATE OR REPLACE FUNCTION notify_payment_success()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Only fire when payment_status changes to 'paid'
  IF OLD.payment_status IS DISTINCT FROM NEW.payment_status
     AND NEW.payment_status = 'paid' THEN
    INSERT INTO notifications (shop_id, type, title, body, link)
    VALUES (
      NEW.shop_id,
      'payment',
      'Payment received for #' || NEW.order_number,
      'LKR ' || NEW.total || ' via PayHere',
      '/dashboard/storefront-admin'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_payment_success ON storefront_orders;
CREATE TRIGGER trg_notify_payment_success
  AFTER UPDATE OF payment_status ON storefront_orders
  FOR EACH ROW EXECUTE FUNCTION notify_payment_success();


-- ════════════════════════════════════════════════════════════
-- 2. SHOP: CATEGORY, THEME & CONTENT COLUMNS
--    New columns for the Themes admin tab and storefront SEO.
-- ════════════════════════════════════════════════════════════

-- Shop business category (drives theme suggestions in the admin UI)
ALTER TABLE shops ADD COLUMN IF NOT EXISTS shop_category text DEFAULT 'retail';
ALTER TABLE shops DROP CONSTRAINT IF EXISTS chk_shop_category;
ALTER TABLE shops ADD CONSTRAINT chk_shop_category CHECK (
  shop_category IN ('retail', 'restaurant', 'grocery', 'fashion', 'electronics', 'beauty', 'services', 'other')
);

-- Storefront theme key — maps to a full page component in the frontend
-- NOTE: storefront_theme was previously a PostgreSQL ENUM type ('minimal','bold','elegant','vibrant','dark').
-- We convert it to plain text, remap old values to new theme names, then add a CHECK constraint.
-- The IF NOT EXISTS guard on ADD COLUMN would fail because Postgres validates the DEFAULT 'breeze'
-- against the existing ENUM type even when skipping. So we do the conversion explicitly.

DO $$
BEGIN
  -- Convert ENUM → text if the column is still ENUM type
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'shops'
      AND column_name = 'storefront_theme'
      AND data_type = 'USER-DEFINED'
  ) THEN
    -- Must drop the column default first — it references the ENUM type,
    -- which prevents DROP TYPE even with IF EXISTS.
    ALTER TABLE shops ALTER COLUMN storefront_theme DROP DEFAULT;
    ALTER TABLE shops ALTER COLUMN storefront_theme TYPE text USING storefront_theme::text;
    DROP TYPE IF EXISTS storefront_theme;
    -- Map old theme names to new ones
    UPDATE shops SET storefront_theme = CASE storefront_theme
      WHEN 'minimal'  THEN 'breeze'
      WHEN 'elegant'  THEN 'luxe'
      WHEN 'vibrant'  THEN 'fresh'
      WHEN 'dark'     THEN 'bistro'
      ELSE storefront_theme   -- 'bold' maps to 'bold', anything unknown stays
    END;
  END IF;

  -- Add column if somehow it still doesn't exist (fresh DB)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'shops' AND column_name = 'storefront_theme'
  ) THEN
    ALTER TABLE shops ADD COLUMN storefront_theme text DEFAULT 'breeze';
  END IF;
END;
$$;

ALTER TABLE shops ALTER COLUMN storefront_theme SET DEFAULT 'breeze';
ALTER TABLE shops DROP CONSTRAINT IF EXISTS chk_storefront_theme;
ALTER TABLE shops ADD CONSTRAINT chk_storefront_theme CHECK (
  storefront_theme IN ('breeze', 'luxe', 'fresh', 'bold', 'bistro')
);

-- Storefront content fields
ALTER TABLE shops ADD COLUMN IF NOT EXISTS description          text;   -- hero subtitle / about copy
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_announcement text; -- announcement bar
ALTER TABLE shops ADD COLUMN IF NOT EXISTS whatsapp             text;   -- WhatsApp FAB number (e.g. "94771234567")

-- Storefront SEO
ALTER TABLE shops ADD COLUMN IF NOT EXISTS seo_title            text;   -- overrides shop name in <title>
ALTER TABLE shops ADD COLUMN IF NOT EXISTS seo_description      text;   -- meta description
ALTER TABLE shops ADD COLUMN IF NOT EXISTS og_image_url         text;   -- OpenGraph image

-- Notification preferences (which events create in-app notifications)
-- JSON object: { storefront_orders: true, low_stock: true, payments: true }
ALTER TABLE shops ADD COLUMN IF NOT EXISTS notification_prefs   jsonb   DEFAULT '{"storefront_orders":true,"low_stock":true,"payments":true}'::jsonb;


-- ════════════════════════════════════════════════════════════
-- 3. PAYHERE PAYMENT GATEWAY
--    Columns stored per-shop. Merchant secret is stored
--    encrypted at rest in Supabase (Postgres transparent encryption).
--    NEVER expose merchant_secret to the client — hash server-side only.
-- ════════════════════════════════════════════════════════════

ALTER TABLE shops ADD COLUMN IF NOT EXISTS payhere_enabled         boolean  DEFAULT false;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS payhere_sandbox         boolean  DEFAULT true;   -- true = sandbox.payhere.lk
ALTER TABLE shops ADD COLUMN IF NOT EXISTS payhere_merchant_id     text;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS payhere_merchant_secret text;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS payhere_currency        text     DEFAULT 'LKR';

ALTER TABLE shops DROP CONSTRAINT IF EXISTS chk_payhere_currency;
ALTER TABLE shops ADD CONSTRAINT chk_payhere_currency CHECK (
  payhere_currency IN ('LKR', 'USD', 'EUR', 'GBP', 'AUD')
);


-- ════════════════════════════════════════════════════════════
-- 4. STOREFRONT ORDERS: PAYMENT FIELDS
-- ════════════════════════════════════════════════════════════

-- Payment lifecycle: pending → paid | failed
ALTER TABLE storefront_orders ADD COLUMN IF NOT EXISTS payment_status  text DEFAULT 'pending';
ALTER TABLE storefront_orders DROP CONSTRAINT IF EXISTS chk_sf_payment_status;
ALTER TABLE storefront_orders ADD CONSTRAINT chk_sf_payment_status CHECK (
  payment_status IN ('pending', 'paid', 'failed', 'refunded')
);

-- PayHere's own order reference (returned in webhook, used for reconciliation)
ALTER TABLE storefront_orders ADD COLUMN IF NOT EXISTS payhere_order_id    text;
ALTER TABLE storefront_orders ADD COLUMN IF NOT EXISTS payhere_payment_id  text;   -- PayHere's payment_id
ALTER TABLE storefront_orders ADD COLUMN IF NOT EXISTS paid_at             timestamptz;

-- How the customer chose to pay
ALTER TABLE storefront_orders ADD COLUMN IF NOT EXISTS payment_method  text DEFAULT 'cod';
ALTER TABLE storefront_orders DROP CONSTRAINT IF EXISTS chk_sf_payment_method;
ALTER TABLE storefront_orders ADD CONSTRAINT chk_sf_payment_method CHECK (
  payment_method IN ('cod', 'payhere', 'bank_transfer')
);

-- Index for payment reconciliation lookups
CREATE INDEX IF NOT EXISTS idx_sf_orders_payhere
  ON storefront_orders(payhere_order_id) WHERE payhere_order_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sf_orders_payment_status
  ON storefront_orders(shop_id, payment_status);


-- ════════════════════════════════════════════════════════════
-- 5. CATEGORIES: STOREFRONT DISPLAY FIELDS
-- ════════════════════════════════════════════════════════════

ALTER TABLE categories ADD COLUMN IF NOT EXISTS slug              text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS description       text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url         text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS sort_order        integer  DEFAULT 0;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_active         boolean  DEFAULT true;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS show_on_storefront boolean DEFAULT true;

-- Unique slug per shop (generated from name below)
ALTER TABLE categories DROP CONSTRAINT IF EXISTS uq_category_shop_slug;
ALTER TABLE categories ADD CONSTRAINT uq_category_shop_slug
  UNIQUE (shop_id, slug);

-- Auto-generate slugs for categories that don't have one yet
UPDATE categories
  SET slug = lower(regexp_replace(
               regexp_replace(name, '[^a-zA-Z0-9\s-]', '', 'g'),
               '\s+', '-', 'g'
             ))
  WHERE slug IS NULL OR slug = '';

CREATE INDEX IF NOT EXISTS idx_categories_storefront
  ON categories(shop_id, show_on_storefront, sort_order)
  WHERE show_on_storefront = true;


-- ════════════════════════════════════════════════════════════
-- 6. PRODUCTS: STOREFRONT & INVENTORY FIELDS
-- ════════════════════════════════════════════════════════════

ALTER TABLE products ADD COLUMN IF NOT EXISTS show_on_storefront  boolean  DEFAULT true;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_featured         boolean  DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold integer  DEFAULT 5;
-- ↑ Configurable per-product; checkLowStock() in lib/notifications.js compares against this

-- Composite index for storefront product grid query (active, visible, sorted)
CREATE INDEX IF NOT EXISTS idx_products_storefront
  ON products(shop_id, is_active, show_on_storefront, sort_order)
  WHERE is_active = true AND show_on_storefront = true;

-- Featured products section
CREATE INDEX IF NOT EXISTS idx_products_featured
  ON products(shop_id, is_featured, is_active)
  WHERE is_featured = true AND is_active = true;

-- Low-stock lookup (used by checkLowStock() and the dashboard widget)
CREATE INDEX IF NOT EXISTS idx_products_low_stock
  ON products(shop_id, stock_quantity)
  WHERE track_stock = true AND is_active = true;


-- ════════════════════════════════════════════════════════════
-- 7. HELPER VIEW: unread notification count per shop
--    Used by the dashboard Topbar bell badge.
-- ════════════════════════════════════════════════════════════

CREATE OR REPLACE VIEW notification_unread_counts AS
  SELECT shop_id, COUNT(*) AS unread_count
  FROM notifications
  WHERE read = false
  GROUP BY shop_id;


-- ════════════════════════════════════════════════════════════
-- 8. THEME SETTINGS & SOCIAL MEDIA
--    JSON blob for per-shop page content (hero, about, contact,
--    sections toggles). Editable via the storefront Theme Builder.
-- ════════════════════════════════════════════════════════════

-- Stores all theme customization data:
-- { hero, about, contact, social, sections }
ALTER TABLE shops ADD COLUMN IF NOT EXISTS theme_settings jsonb DEFAULT '{}'::jsonb;

-- Social media handles (flat columns — also mirrored in theme_settings.social)
ALTER TABLE shops ADD COLUMN IF NOT EXISTS social_instagram text;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS social_facebook  text;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS social_tiktok    text;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS social_youtube   text;


-- ════════════════════════════════════════════════════════════
-- END OF PHASE 9
-- ════════════════════════════════════════════════════════════

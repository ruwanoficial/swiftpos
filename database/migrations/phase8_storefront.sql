-- Phase 8: Public Storefront
-- Run this in Supabase SQL Editor

-- ─── STOREFRONT ORDERS ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS storefront_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,

    -- Customer info (no account required)
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    customer_address TEXT,

    -- Delivery
    delivery_method TEXT DEFAULT 'pickup', -- pickup | delivery
    delivery_notes TEXT,

    -- Items snapshot
    items JSONB NOT NULL DEFAULT '[]',

    -- Financials
    subtotal DECIMAL(12,2) DEFAULT 0,
    delivery_fee DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) DEFAULT 0,

    -- Status
    status TEXT DEFAULT 'pending', -- pending | confirmed | preparing | ready | delivered | cancelled

    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, order_number)
);

CREATE INDEX IF NOT EXISTS idx_sf_orders_shop ON storefront_orders(shop_id);
CREATE INDEX IF NOT EXISTS idx_sf_orders_status ON storefront_orders(shop_id, status);
CREATE INDEX IF NOT EXISTS idx_sf_orders_created ON storefront_orders(shop_id, created_at);

ALTER TABLE storefront_orders ENABLE ROW LEVEL SECURITY;

-- Shop owners can see their orders
CREATE POLICY "sf_orders_shop_isolation" ON storefront_orders
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- Anyone can INSERT (public storefront checkout)
CREATE POLICY "sf_orders_public_insert" ON storefront_orders
    FOR INSERT WITH CHECK (true);

-- ─── SHOP STOREFRONT SETTINGS (columns) ──────────────────────────────────────

ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_enabled BOOLEAN DEFAULT false;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_primary_color TEXT DEFAULT '#7C3AED';
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_accent_color TEXT DEFAULT '#A855F7';
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_tagline TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_banner_text TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_show_prices BOOLEAN DEFAULT true;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_allow_orders BOOLEAN DEFAULT false;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_delivery_fee DECIMAL(10,2) DEFAULT 0;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS storefront_min_order DECIMAL(10,2) DEFAULT 0;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS tax_number TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS tax_inclusive BOOLEAN DEFAULT false;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS enable_nbt BOOLEAN DEFAULT false;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS nbt_rate DECIMAL(5,2) DEFAULT 2;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_show_cashier BOOLEAN DEFAULT true;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_show_order_number BOOLEAN DEFAULT true;

-- Trigger
CREATE TRIGGER sf_orders_updated_at
    BEFORE UPDATE ON storefront_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

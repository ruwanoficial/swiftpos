-- Phase 4: Promotions, Coupons & Loyalty
-- Run this in Supabase SQL Editor

-- ─── PROMOTIONS ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS promotions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,

    name TEXT NOT NULL,
    description TEXT,

    -- Type: percentage | fixed_amount | buy_x_get_y | free_item
    type TEXT NOT NULL DEFAULT 'percentage',

    -- Discount value (% or fixed Rs.)
    value DECIMAL(10,2) NOT NULL DEFAULT 0,

    -- Scope: store | category | product
    scope TEXT NOT NULL DEFAULT 'store',
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,

    -- Conditions
    min_order_amount DECIMAL(10,2) DEFAULT 0,

    -- Buy X Get Y
    buy_quantity INTEGER DEFAULT 1,
    get_quantity INTEGER DEFAULT 1,

    -- Scheduling
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_promotions_shop ON promotions(shop_id);
CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(shop_id, is_active);

ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "promotions_shop_isolation" ON promotions
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- ─── COUPON CODES ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS coupon_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,

    code TEXT NOT NULL,
    description TEXT,

    -- Type: percentage | fixed_amount
    type TEXT NOT NULL DEFAULT 'percentage',
    value DECIMAL(10,2) NOT NULL DEFAULT 0,

    -- Conditions
    min_order_amount DECIMAL(10,2) DEFAULT 0,

    -- Usage limits
    max_uses INTEGER,           -- null = unlimited
    uses_count INTEGER DEFAULT 0,
    per_customer_limit INTEGER DEFAULT 1,

    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(shop_id, code)
);

CREATE INDEX IF NOT EXISTS idx_coupons_shop ON coupon_codes(shop_id);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupon_codes(shop_id, code);

ALTER TABLE coupon_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coupons_shop_isolation" ON coupon_codes
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- Track coupon uses per order
CREATE TABLE IF NOT EXISTS coupon_uses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    coupon_id UUID NOT NULL REFERENCES coupon_codes(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE coupon_uses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coupon_uses_shop_isolation" ON coupon_uses
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- ─── LOYALTY PROGRAM ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS loyalty_programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE UNIQUE,

    is_active BOOLEAN DEFAULT true,

    -- Earning: 1 point per X rupees spent
    rupees_per_point INTEGER NOT NULL DEFAULT 100,   -- Rs. 100 = 1 point

    -- Redeeming: X points = Rs. 1
    points_per_rupee INTEGER NOT NULL DEFAULT 10,    -- 10 points = Rs. 1

    -- Tiers (lifetime points)
    tier_silver_threshold INTEGER DEFAULT 500,
    tier_gold_threshold INTEGER DEFAULT 2000,

    -- Expiry
    points_expiry_days INTEGER,  -- null = never expire

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE loyalty_programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "loyalty_shop_isolation" ON loyalty_programs
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- Customer loyalty balances (extend customers table)
ALTER TABLE customers ADD COLUMN IF NOT EXISTS points_balance INTEGER DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS lifetime_points INTEGER DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS loyalty_tier TEXT DEFAULT 'bronze';

-- Points transaction log
CREATE TABLE IF NOT EXISTS points_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,

    -- Type: earned | redeemed | expired | adjustment
    type TEXT NOT NULL,
    points INTEGER NOT NULL,         -- positive = earned/added, negative = redeemed/removed
    balance_after INTEGER NOT NULL,
    notes TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_points_customer ON points_transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_points_shop ON points_transactions(shop_id);

ALTER TABLE points_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "points_shop_isolation" ON points_transactions
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- Add coupon + loyalty fields to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_id UUID REFERENCES coupon_codes(id) ON DELETE SET NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_discount DECIMAL(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS points_earned INTEGER DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS points_redeemed INTEGER DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS points_discount DECIMAL(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS promotion_id UUID REFERENCES promotions(id) ON DELETE SET NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS promotion_discount DECIMAL(10,2) DEFAULT 0;

-- Trigger to update updated_at
CREATE TRIGGER promotions_updated_at
    BEFORE UPDATE ON promotions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER coupons_updated_at
    BEFORE UPDATE ON coupon_codes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER loyalty_updated_at
    BEFORE UPDATE ON loyalty_programs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

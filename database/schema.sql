-- ============================================================
-- CEYLON POS - Multi-Tenant POS System
-- Complete Database Schema for Supabase
-- ============================================================

-- ============================================================
-- 1. EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy search on products

-- ============================================================
-- 2. ENUMS
-- ============================================================
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'cashier');
CREATE TYPE subscription_plan AS ENUM ('trial', 'starter', 'pro', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'cancelled', 'expired');
CREATE TYPE order_status AS ENUM ('draft', 'completed', 'refunded', 'partially_refunded', 'voided');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'bank_transfer', 'online', 'split');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE quotation_status AS ENUM ('draft', 'sent', 'accepted', 'rejected', 'expired', 'converted');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled');
CREATE TYPE stock_movement AS ENUM ('purchase', 'sale', 'adjustment', 'return', 'transfer', 'damage');
CREATE TYPE discount_type AS ENUM ('percentage', 'fixed');
CREATE TYPE storefront_theme AS ENUM ('minimal', 'bold', 'elegant', 'vibrant', 'dark');

-- ============================================================
-- 3. CORE TABLES
-- ============================================================

-- SHOPS (Tenants)
CREATE TABLE shops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL, -- used for storefront URL: /store/[slug]
    logo_url TEXT,
    cover_image_url TEXT,
    description TEXT,
    
    -- Contact & address
    email TEXT,
    phone TEXT,
    whatsapp TEXT, -- WhatsApp number for storefront orders
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    district TEXT,
    country TEXT DEFAULT 'Sri Lanka',
    
    -- Business info
    business_registration TEXT,
    tax_id TEXT,
    currency TEXT DEFAULT 'LKR',
    timezone TEXT DEFAULT 'Asia/Colombo',
    
    -- Storefront settings
    storefront_enabled BOOLEAN DEFAULT false,
    storefront_theme storefront_theme DEFAULT 'minimal',
    storefront_primary_color TEXT DEFAULT '#000000',
    storefront_accent_color TEXT DEFAULT '#3B82F6',
    storefront_tagline TEXT,
    storefront_announcement TEXT, -- top banner text
    storefront_custom_domain TEXT,
    pos_custom_domain TEXT,
    social_facebook TEXT,
    social_instagram TEXT,
    social_tiktok TEXT,
    
    -- PDF branding
    pdf_header_color TEXT DEFAULT '#1a1a1a',
    pdf_accent_color TEXT DEFAULT '#3B82F6',
    pdf_footer_text TEXT DEFAULT 'Thank you for your business!',
    pdf_terms_quotation TEXT DEFAULT 'This quotation is valid for 30 days from the date of issue.',
    pdf_terms_invoice TEXT DEFAULT 'Payment is due within 14 days of invoice date.',
    pdf_bank_details TEXT, -- for bank transfer payments
    
    -- Invoice/Quotation numbering
    invoice_prefix TEXT DEFAULT 'INV',
    invoice_next_number INTEGER DEFAULT 1,
    quotation_prefix TEXT DEFAULT 'QUO',
    quotation_next_number INTEGER DEFAULT 1,
    order_prefix TEXT DEFAULT 'ORD',
    order_next_number INTEGER DEFAULT 1,
    
    -- Tax settings
    tax_enabled BOOLEAN DEFAULT true,
    tax_name TEXT DEFAULT 'VAT',
    tax_rate DECIMAL(5,2) DEFAULT 0.00,
    tax_inclusive BOOLEAN DEFAULT true, -- prices include tax by default
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SUBSCRIPTIONS (Billing per shop)
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    plan subscription_plan DEFAULT 'trial',
    status subscription_status DEFAULT 'active',
    
    -- Limits based on plan
    max_products INTEGER DEFAULT 50, -- trial: 50, starter: 500, pro: unlimited
    max_staff INTEGER DEFAULT 2, -- trial: 2, starter: 5, pro: 20
    max_locations INTEGER DEFAULT 1,
    storefront_allowed BOOLEAN DEFAULT false,
    quotation_allowed BOOLEAN DEFAULT false,
    
    -- Billing
    monthly_price DECIMAL(10,2) DEFAULT 0.00,
    trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '3 days'),
    current_period_start TIMESTAMPTZ DEFAULT NOW(),
    current_period_end TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    payhere_subscription_id TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id)
);

-- USERS (Staff / Shop Owners)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    shop_id UUID REFERENCES shops(id) ON DELETE SET NULL,
    role user_role DEFAULT 'cashier',
    
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    pin_code TEXT, -- 4-digit PIN for quick POS login switching
    
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- LOCATIONS (Multi-branch support)
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. PRODUCT TABLES
-- ============================================================

-- CATEGORIES
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL, -- subcategories
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    show_on_storefront BOOLEAN DEFAULT true,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, slug)
);

-- PRODUCTS
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    short_description TEXT, -- for POS display
    
    -- Pricing
    cost_price DECIMAL(12,2) DEFAULT 0.00, -- what you paid
    selling_price DECIMAL(12,2) NOT NULL, -- retail price
    compare_at_price DECIMAL(12,2), -- "was" price for storefront
    
    -- SKU & Barcode
    sku TEXT,
    barcode TEXT, -- EAN/UPC for scanner
    
    -- Stock
    track_stock BOOLEAN DEFAULT true,
    stock_quantity INTEGER DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 5,
    
    -- Properties
    weight DECIMAL(8,2), -- in grams
    unit TEXT DEFAULT 'piece', -- piece, kg, liter, etc.
    
    -- Visibility
    is_active BOOLEAN DEFAULT true,
    show_on_pos BOOLEAN DEFAULT true,
    show_on_storefront BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false, -- for storefront homepage
    
    -- SEO (storefront)
    meta_title TEXT,
    meta_description TEXT,
    
    sort_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, slug),
    UNIQUE(shop_id, sku)
);

-- PRODUCT IMAGES
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    alt_text TEXT,
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRODUCT VARIANTS (Size, Color, etc.)
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    name TEXT NOT NULL, -- e.g., "Large / Red"
    sku TEXT,
    barcode TEXT,
    
    selling_price DECIMAL(12,2) NOT NULL,
    cost_price DECIMAL(12,2) DEFAULT 0.00,
    compare_at_price DECIMAL(12,2),
    
    stock_quantity INTEGER DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 5,
    
    -- Variant attributes stored as JSONB for flexibility
    -- e.g., {"size": "L", "color": "Red"}
    attributes JSONB DEFAULT '{}',
    
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, sku)
);

-- ============================================================
-- 5. CUSTOMER TABLES
-- ============================================================

CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    whatsapp TEXT,
    company TEXT,
    tax_id TEXT, -- for B2B invoicing
    
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    district TEXT,
    country TEXT DEFAULT 'Sri Lanka',
    
    notes TEXT,
    tags TEXT[], -- e.g., ['vip', 'wholesale']
    
    -- Loyalty
    loyalty_points INTEGER DEFAULT 0,
    total_spent DECIMAL(12,2) DEFAULT 0.00,
    total_orders INTEGER DEFAULT 0,
    
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. ORDERS / SALES
-- ============================================================

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id),
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- cashier who made the sale
    
    order_number TEXT NOT NULL, -- e.g., ORD-00001
    status order_status DEFAULT 'completed',
    
    -- Totals
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    discount_type discount_type,
    discount_value DECIMAL(12,2) DEFAULT 0.00, -- the actual % or fixed amount entered
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    
    -- Payment summary
    payment_method payment_method DEFAULT 'cash',
    payment_status payment_status DEFAULT 'completed',
    amount_paid DECIMAL(12,2) DEFAULT 0.00,
    change_amount DECIMAL(12,2) DEFAULT 0.00,
    
    notes TEXT,
    internal_notes TEXT, -- staff-only notes
    
    -- For held/parked orders
    is_held BOOLEAN DEFAULT false,
    held_name TEXT, -- label for held order e.g., "Table 5"
    
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, order_number)
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    
    -- Snapshot at time of sale (prices can change later)
    product_name TEXT NOT NULL,
    variant_name TEXT,
    sku TEXT,
    
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    cost_price DECIMAL(12,2) DEFAULT 0.00, -- for profit calculation
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL,
    
    notes TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PAYMENTS (supports split payments)
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    method payment_method NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    status payment_status DEFAULT 'completed',
    
    reference TEXT, -- card auth code, transfer ref, etc.
    notes TEXT,
    
    processed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. QUOTATIONS
-- ============================================================

CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- who created it
    
    quotation_number TEXT NOT NULL, -- e.g., QUO-00001
    status quotation_status DEFAULT 'draft',
    
    -- Customer info snapshot (in case customer record changes)
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    customer_company TEXT,
    customer_address TEXT,
    
    -- Totals
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    discount_type discount_type,
    discount_value DECIMAL(12,2) DEFAULT 0.00,
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    
    -- Content
    title TEXT, -- "Website Development Quotation"
    notes TEXT, -- customer-facing notes
    internal_notes TEXT, -- staff-only
    terms TEXT, -- override shop default terms
    
    -- Validity
    valid_until TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    
    -- Tracking
    sent_at TIMESTAMPTZ,
    accepted_at TIMESTAMPTZ,
    rejected_at TIMESTAMPTZ,
    converted_order_id UUID REFERENCES orders(id), -- if converted to sale
    
    -- PDF
    pdf_url TEXT, -- stored PDF in Supabase Storage
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, quotation_number)
);

CREATE TABLE quotation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    
    -- Can be free-text items (services, custom work)
    description TEXT NOT NULL,
    sku TEXT,
    
    quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
    unit TEXT DEFAULT 'piece',
    unit_price DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL,
    
    sort_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. INVOICES
-- ============================================================

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL, -- linked sale
    quotation_id UUID REFERENCES quotations(id) ON DELETE SET NULL, -- if from quotation
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    invoice_number TEXT NOT NULL, -- e.g., INV-00001
    status invoice_status DEFAULT 'draft',
    
    -- Customer info snapshot
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    customer_company TEXT,
    customer_address TEXT,
    customer_tax_id TEXT,
    
    -- Totals
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    discount_type discount_type,
    discount_value DECIMAL(12,2) DEFAULT 0.00,
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    amount_paid DECIMAL(12,2) DEFAULT 0.00,
    amount_due DECIMAL(12,2) GENERATED ALWAYS AS (total - amount_paid) STORED,
    
    -- Content
    title TEXT,
    notes TEXT,
    internal_notes TEXT,
    terms TEXT,
    
    -- Dates
    issue_date DATE DEFAULT CURRENT_DATE,
    due_date DATE DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
    
    -- Tracking
    sent_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    
    -- PDF
    pdf_url TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, invoice_number)
);

CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    
    description TEXT NOT NULL,
    sku TEXT,
    
    quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
    unit TEXT DEFAULT 'piece',
    unit_price DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL,
    
    sort_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invoice payments tracking (partial payments)
CREATE TABLE invoice_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    amount DECIMAL(12,2) NOT NULL,
    method payment_method NOT NULL,
    reference TEXT,
    notes TEXT,
    
    paid_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. INVENTORY
-- ============================================================

CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    name TEXT NOT NULL,
    contact_person TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    notes TEXT,
    
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE inventory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    location_id UUID REFERENCES locations(id),
    user_id UUID REFERENCES users(id),
    
    movement_type stock_movement NOT NULL,
    quantity INTEGER NOT NULL, -- positive = in, negative = out
    quantity_before INTEGER NOT NULL,
    quantity_after INTEGER NOT NULL,
    
    cost_per_unit DECIMAL(12,2),
    reference_id UUID, -- order_id, purchase_order_id, etc.
    reference_type TEXT, -- 'order', 'purchase_order', 'adjustment'
    
    notes TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 10. STOREFRONT TABLES
-- ============================================================

-- Storefront orders (from website, not POS)
CREATE TABLE storefront_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    order_number TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, confirmed, processing, shipped, delivered, cancelled
    
    -- Customer (may not be registered)
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT NOT NULL,
    customer_whatsapp TEXT,
    customer_address TEXT,
    customer_city TEXT,
    customer_notes TEXT,
    
    -- Totals
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) DEFAULT 0.00,
    delivery_fee DECIMAL(12,2) DEFAULT 0.00,
    tax_amount DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) NOT NULL,
    
    -- Delivery
    delivery_method TEXT DEFAULT 'delivery', -- delivery, pickup
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(shop_id, order_number)
);

CREATE TABLE storefront_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    storefront_order_id UUID NOT NULL REFERENCES storefront_orders(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    variant_id UUID REFERENCES product_variants(id),
    
    product_name TEXT NOT NULL,
    variant_name TEXT,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(12,2) NOT NULL,
    total DECIMAL(12,2) NOT NULL,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 11. ACTIVITY LOG (Audit Trail)
-- ============================================================

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    
    action TEXT NOT NULL, -- 'product.created', 'order.completed', 'quotation.sent'
    entity_type TEXT, -- 'product', 'order', 'quotation', 'invoice'
    entity_id UUID,
    
    details JSONB DEFAULT '{}', -- extra context
    ip_address TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 12. INDEXES
-- ============================================================

-- Products
CREATE INDEX idx_products_shop ON products(shop_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_barcode ON products(shop_id, barcode);
CREATE INDEX idx_products_sku ON products(shop_id, sku);
CREATE INDEX idx_products_name_search ON products USING gin(name gin_trgm_ops);
CREATE INDEX idx_products_storefront ON products(shop_id) WHERE show_on_storefront = true AND is_active = true;

-- Orders
CREATE INDEX idx_orders_shop ON orders(shop_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_date ON orders(shop_id, completed_at DESC);
CREATE INDEX idx_orders_status ON orders(shop_id, status);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Quotations
CREATE INDEX idx_quotations_shop ON quotations(shop_id);
CREATE INDEX idx_quotations_customer ON quotations(customer_id);
CREATE INDEX idx_quotations_status ON quotations(shop_id, status);

-- Invoices
CREATE INDEX idx_invoices_shop ON invoices(shop_id);
CREATE INDEX idx_invoices_customer ON invoices(customer_id);
CREATE INDEX idx_invoices_status ON invoices(shop_id, status);
CREATE INDEX idx_invoices_due_date ON invoices(shop_id, due_date) WHERE status IN ('sent', 'partially_paid');

-- Customers
CREATE INDEX idx_customers_shop ON customers(shop_id);
CREATE INDEX idx_customers_phone ON customers(shop_id, phone);
CREATE INDEX idx_customers_search ON customers USING gin(name gin_trgm_ops);

-- Inventory
CREATE INDEX idx_inventory_logs_product ON inventory_logs(product_id);
CREATE INDEX idx_inventory_logs_date ON inventory_logs(shop_id, created_at DESC);

-- Activity
CREATE INDEX idx_activity_shop_date ON activity_logs(shop_id, created_at DESC);

-- ============================================================
-- 13. ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE storefront_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE storefront_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user's shop_id
CREATE OR REPLACE FUNCTION get_user_shop_id()
RETURNS UUID AS $$
    SELECT shop_id FROM users WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Generic policy pattern: users can only access their own shop's data
-- Apply to all tenant-scoped tables

-- Shops: owners can read/update their own shop
CREATE POLICY "Users can view own shop" ON shops
    FOR SELECT USING (id = get_user_shop_id());
CREATE POLICY "Owners can update own shop" ON shops
    FOR UPDATE USING (
        id = get_user_shop_id() 
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'owner')
    );

-- Products: all staff can read, managers+ can write
CREATE POLICY "Staff can view shop products" ON products
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage products" ON products
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- Orders: all staff can read and create
CREATE POLICY "Staff can view shop orders" ON orders
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Staff can create orders" ON orders
    FOR INSERT WITH CHECK (shop_id = get_user_shop_id());
CREATE POLICY "Managers can update orders" ON orders
    FOR UPDATE USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- Quotations: managers+ can manage
CREATE POLICY "Staff can view quotations" ON quotations
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage quotations" ON quotations
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- Invoices: managers+ can manage
CREATE POLICY "Staff can view invoices" ON invoices
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage invoices" ON invoices
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- Storefront: public read for active shops
CREATE POLICY "Public can view storefront products" ON products
    FOR SELECT USING (
        show_on_storefront = true 
        AND is_active = true
        AND EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND storefront_enabled = true)
    );

CREATE POLICY "Public can view storefront categories" ON categories
    FOR SELECT USING (
        show_on_storefront = true 
        AND is_active = true
        AND EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND storefront_enabled = true)
    );

CREATE POLICY "Public can view product images" ON product_images
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM products 
            WHERE id = product_id 
            AND show_on_storefront = true 
            AND is_active = true
        )
    );

-- Storefront orders: anyone can create (anon)
CREATE POLICY "Anyone can create storefront orders" ON storefront_orders
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND storefront_enabled = true)
    );

-- Apply similar patterns for remaining tables...
-- (categories, customers, order_items, payments, quotation_items, 
--  invoice_items, invoice_payments, suppliers, inventory_logs, 
--  locations, product_variants, product_images, activity_logs, users, subscriptions)

-- ============================================================
-- 14. FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER set_updated_at BEFORE UPDATE ON shops FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON product_variants FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON quotations FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON locations FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- Auto-generate order/quotation/invoice numbers
CREATE OR REPLACE FUNCTION generate_document_number(
    p_shop_id UUID,
    p_type TEXT -- 'order', 'quotation', 'invoice'
)
RETURNS TEXT AS $$
DECLARE
    v_prefix TEXT;
    v_number INTEGER;
    v_result TEXT;
BEGIN
    IF p_type = 'order' THEN
        UPDATE shops SET order_next_number = order_next_number + 1
        WHERE id = p_shop_id
        RETURNING order_prefix, order_next_number - 1 INTO v_prefix, v_number;
    ELSIF p_type = 'quotation' THEN
        UPDATE shops SET quotation_next_number = quotation_next_number + 1
        WHERE id = p_shop_id
        RETURNING quotation_prefix, quotation_next_number - 1 INTO v_prefix, v_number;
    ELSIF p_type = 'invoice' THEN
        UPDATE shops SET invoice_next_number = invoice_next_number + 1
        WHERE id = p_shop_id
        RETURNING invoice_prefix, invoice_next_number - 1 INTO v_prefix, v_number;
    END IF;
    
    v_result := v_prefix || '-' || LPAD(v_number::TEXT, 5, '0');
    RETURN v_result;
END;
$$ LANGUAGE plpgsql;

-- Update stock on order completion
CREATE OR REPLACE FUNCTION update_stock_on_order()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
        -- Decrease stock for each item
        UPDATE products p
        SET stock_quantity = p.stock_quantity - oi.quantity
        FROM order_items oi
        WHERE oi.order_id = NEW.id
        AND oi.product_id = p.id
        AND p.track_stock = true;
        
        -- Log inventory movement
        INSERT INTO inventory_logs (shop_id, product_id, variant_id, user_id, movement_type, quantity, quantity_before, quantity_after, reference_id, reference_type)
        SELECT 
            NEW.shop_id,
            oi.product_id,
            oi.variant_id,
            NEW.user_id,
            'sale',
            -oi.quantity,
            p.stock_quantity + oi.quantity,
            p.stock_quantity,
            NEW.id,
            'order'
        FROM order_items oi
        JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = NEW.id
        AND p.track_stock = true;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_order_status_change
    AFTER INSERT OR UPDATE OF status ON orders
    FOR EACH ROW EXECUTE FUNCTION update_stock_on_order();

-- Update customer stats on order
CREATE OR REPLACE FUNCTION update_customer_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' AND NEW.customer_id IS NOT NULL THEN
        UPDATE customers
        SET 
            total_spent = total_spent + NEW.total,
            total_orders = total_orders + 1
        WHERE id = NEW.customer_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_order_update_customer
    AFTER INSERT OR UPDATE OF status ON orders
    FOR EACH ROW EXECUTE FUNCTION update_customer_stats();

-- ============================================================
-- 15. SUPABASE STORAGE BUCKETS (run via dashboard or API)
-- ============================================================
-- Create these buckets in Supabase Dashboard:
--   - shop-assets (logos, covers)  → public
--   - product-images               → public
--   - documents (PDFs)             → private (signed URLs)

-- ============================================================
-- 16. REALTIME (enable via Supabase Dashboard)
-- ============================================================
-- Enable Realtime for these tables (for storefront live updates):
--   - products
--   - categories
--   - product_images
--   - product_variants
--   - storefront_orders (for admin notifications)

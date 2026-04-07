-- ============================================================
-- MISSING RLS POLICIES
-- Run this after schema.sql
-- ============================================================

-- USERS: can read/update own record
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (id = auth.uid());
-- Owners can view all staff in their shop
CREATE POLICY "Owners can view shop staff" ON users
    FOR SELECT USING (shop_id = get_user_shop_id());

-- SUBSCRIPTIONS: shop members can view their subscription
CREATE POLICY "Shop members can view subscription" ON subscriptions
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Service role can manage subscriptions" ON subscriptions
    FOR ALL USING (auth.role() = 'service_role');

-- LOCATIONS: all staff can view, owners/managers can manage
CREATE POLICY "Staff can view locations" ON locations
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage locations" ON locations
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- CATEGORIES: all staff can view, managers can manage
CREATE POLICY "Staff can view categories" ON categories
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage categories" ON categories
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- PRODUCT VARIANTS
CREATE POLICY "Staff can view variants" ON product_variants
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage variants" ON product_variants
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- PRODUCT IMAGES
CREATE POLICY "Staff can view product images" ON product_images
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage product images" ON product_images
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- CUSTOMERS: all staff can view and create, managers can manage
CREATE POLICY "Staff can view customers" ON customers
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Staff can create customers" ON customers
    FOR INSERT WITH CHECK (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage customers" ON customers
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- ORDER ITEMS
CREATE POLICY "Staff can view order items" ON order_items
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Staff can create order items" ON order_items
    FOR INSERT WITH CHECK (shop_id = get_user_shop_id());

-- PAYMENTS
CREATE POLICY "Staff can view payments" ON payments
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Staff can create payments" ON payments
    FOR INSERT WITH CHECK (shop_id = get_user_shop_id());

-- QUOTATION ITEMS
CREATE POLICY "Staff can view quotation items" ON quotation_items
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage quotation items" ON quotation_items
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- INVOICE ITEMS
CREATE POLICY "Staff can view invoice items" ON invoice_items
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage invoice items" ON invoice_items
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- INVOICE PAYMENTS
CREATE POLICY "Staff can view invoice payments" ON invoice_payments
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage invoice payments" ON invoice_payments
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- SUPPLIERS
CREATE POLICY "Staff can view suppliers" ON suppliers
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Managers can manage suppliers" ON suppliers
    FOR ALL USING (
        shop_id = get_user_shop_id()
        AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('owner', 'manager'))
    );

-- INVENTORY LOGS
CREATE POLICY "Staff can view inventory logs" ON inventory_logs
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Staff can create inventory logs" ON inventory_logs
    FOR INSERT WITH CHECK (shop_id = get_user_shop_id());

-- STOREFRONT ORDER ITEMS
CREATE POLICY "Shop staff can view storefront order items" ON storefront_order_items
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Anyone can create storefront order items" ON storefront_order_items
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND storefront_enabled = true)
    );

-- ACTIVITY LOGS
CREATE POLICY "Staff can view activity logs" ON activity_logs
    FOR SELECT USING (shop_id = get_user_shop_id());
CREATE POLICY "Staff can create activity logs" ON activity_logs
    FOR INSERT WITH CHECK (shop_id = get_user_shop_id());

-- ============================================================
-- STORAGE: shop-logos bucket
-- Run separately after creating the bucket in the dashboard
-- ============================================================

-- 1. Create the bucket (public so logo URLs work without auth)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'shop-logos',
    'shop-logos',
    true,
    2097152,  -- 2 MB
    ARRAY['image/jpeg','image/png','image/webp','image/svg+xml','image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Authenticated users can upload to their own shop folder ({shop_id}/logo.ext)
CREATE POLICY "Shop owners can upload logo"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'shop-logos'
    AND (storage.foldername(name))[1] = (
        SELECT shop_id::text FROM public.users WHERE id = auth.uid()
    )
);

-- 3. Authenticated users can replace (upsert) their own logo
CREATE POLICY "Shop owners can update logo"
ON storage.objects FOR UPDATE
TO authenticated
USING (
    bucket_id = 'shop-logos'
    AND (storage.foldername(name))[1] = (
        SELECT shop_id::text FROM public.users WHERE id = auth.uid()
    )
);

-- 4. Public read — anyone can view logos (needed for storefront)
CREATE POLICY "Public can read shop logos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'shop-logos');

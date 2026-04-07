-- Phase 6: Financial & Accounting
-- Run this in Supabase SQL Editor

-- ─── EXPENSE CATEGORIES ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS expense_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#6B7280', -- hex color for UI
    icon TEXT DEFAULT 'receipt',  -- lucide icon name
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, name)
);

-- Seed default categories per shop (called after insert)
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exp_cat_shop_isolation" ON expense_categories
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- ─── EXPENSES ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    category_id UUID REFERENCES expense_categories(id) ON DELETE SET NULL,
    category_name TEXT, -- snapshot for display

    amount DECIMAL(12,2) NOT NULL,
    description TEXT NOT NULL,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    receipt_url TEXT,

    -- Recurring
    is_recurring BOOLEAN DEFAULT false,
    recur_interval TEXT, -- monthly | weekly | yearly

    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_shop ON expenses(shop_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(shop_id, expense_date);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(shop_id, category_id);

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expenses_shop_isolation" ON expenses
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- ─── INSTALLMENT PLANS ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS installment_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

    plan_number TEXT NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    deposit_amount DECIMAL(12,2) DEFAULT 0,
    installment_amount DECIMAL(12,2) NOT NULL, -- per payment
    total_installments INTEGER NOT NULL,
    paid_installments INTEGER DEFAULT 0,
    frequency TEXT DEFAULT 'monthly', -- weekly | monthly

    status TEXT DEFAULT 'active', -- active | completed | defaulted | cancelled
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    next_due_date DATE,

    notes TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, plan_number)
);

CREATE INDEX IF NOT EXISTS idx_installments_shop ON installment_plans(shop_id);
CREATE INDEX IF NOT EXISTS idx_installments_customer ON installment_plans(customer_id);
CREATE INDEX IF NOT EXISTS idx_installments_status ON installment_plans(shop_id, status);

ALTER TABLE installment_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "installments_shop_isolation" ON installment_plans
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- ─── INSTALLMENT PAYMENTS ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS installment_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id UUID NOT NULL REFERENCES installment_plans(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    installment_number INTEGER NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE,
    amount DECIMAL(12,2) NOT NULL,
    status TEXT DEFAULT 'pending', -- pending | paid | overdue
    payment_method TEXT DEFAULT 'cash',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inst_payments_plan ON installment_payments(plan_id);
CREATE INDEX IF NOT EXISTS idx_inst_payments_due ON installment_payments(shop_id, due_date);

ALTER TABLE installment_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "inst_payments_shop_isolation" ON installment_payments
    USING (shop_id = (SELECT shop_id FROM users WHERE id = auth.uid() LIMIT 1));

-- Triggers
CREATE TRIGGER expenses_updated_at
    BEFORE UPDATE ON expenses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER installments_updated_at
    BEFORE UPDATE ON installment_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

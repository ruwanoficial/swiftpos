-- Phase 11: POS keyboard workflow settings
-- Per-shop settings for cashier shortcuts and fast barcode-driven sales.

ALTER TABLE shops
  ADD COLUMN IF NOT EXISTS pos_settings jsonb DEFAULT '{
    "search_key": "F1",
    "camera_key": "F3",
    "discount_key": "F4",
    "hold_key": "F6",
    "recall_key": "F7",
    "payment_cash_key": "F8",
    "payment_card_key": "F9",
    "payment_checkout_key": "F10",
    "help_key": "F12",
    "category_keys_enabled": true,
    "barcode_enter_add": true,
    "keep_search_focused": true
  }'::jsonb;

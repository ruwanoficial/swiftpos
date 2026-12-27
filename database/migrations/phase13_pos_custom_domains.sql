-- Phase 13: tenant POS custom domains
-- Allows shops to use a private admin/POS URL such as pos.example.com.

begin;
set local search_path = public, pg_catalog;
ALTER TABLE shops
  ADD COLUMN IF NOT EXISTS storefront_custom_domain TEXT,
  ADD COLUMN IF NOT EXISTS pos_custom_domain TEXT;

UPDATE shops
SET pos_custom_domain = lower(
  regexp_replace(
    regexp_replace(trim(pos_custom_domain), '^https?://', '', 'i'),
    '/.*$',
    ''
  )
)
WHERE pos_custom_domain IS NOT NULL
  AND trim(pos_custom_domain) <> '';

UPDATE shops
SET pos_custom_domain = NULL
WHERE pos_custom_domain IS NOT NULL
  AND trim(pos_custom_domain) = '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_shops_pos_custom_domain_unique
  ON shops (pos_custom_domain)
  WHERE pos_custom_domain IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'shops_custom_domains_different' AND conrelid = 'public.shops'::regclass
  ) THEN
    ALTER TABLE shops
      ADD CONSTRAINT shops_custom_domains_different
      CHECK (
        storefront_custom_domain IS NULL
        OR pos_custom_domain IS NULL
        OR storefront_custom_domain <> pos_custom_domain
      );
  END IF;
END $$;
notify pgrst, 'reload schema';
commit;

-- Phase 12: storefront custom domain hardening
-- Keep custom-domain lookups predictable for proxy routing.

UPDATE shops
SET storefront_custom_domain = lower(
  regexp_replace(
    regexp_replace(trim(storefront_custom_domain), '^https?://', '', 'i'),
    '/.*$',
    ''
  )
)
WHERE storefront_custom_domain IS NOT NULL
  AND trim(storefront_custom_domain) <> '';

UPDATE shops
SET storefront_custom_domain = NULL
WHERE storefront_custom_domain IS NOT NULL
  AND trim(storefront_custom_domain) = '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_shops_storefront_custom_domain_unique
  ON shops (storefront_custom_domain)
  WHERE storefront_custom_domain IS NOT NULL;

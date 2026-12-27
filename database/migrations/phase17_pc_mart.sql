-- Apply after phases 12, 13 and 14. Existing shop settings are preserved.
begin;
alter table public.shops alter column storefront_theme set default 'newline';
alter table public.shops alter column storefront_primary_color set default '#63CEFF';
alter table public.shops alter column storefront_accent_color set default '#63CEFF';

-- The public router treats www and the root domain as aliases of one shop.
-- If this fails, resolve the conflicting assignments before retrying.
create unique index if not exists shops_storefront_host_unique on public.shops
  (regexp_replace(lower(trim(storefront_custom_domain)), '^www[.]', ''))
  where nullif(trim(storefront_custom_domain), '') is not null;
commit;

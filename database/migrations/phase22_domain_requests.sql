begin;
create table if not exists public.domain_requests (
 id uuid primary key default gen_random_uuid(),
 shop_id uuid not null references public.shops(id) on delete cascade,
 kind text not null check(kind in ('storefront','pos')),
 domain text not null check(length(domain) between 1 and 253),
 status text not null default 'saved' check(status in ('saved','confirmed','requested','published','checking','connected')),
 records jsonb not null default '[]'::jsonb check(jsonb_typeof(records)='array'),
 note text not null default '',
 created_at timestamptz not null default now(),
 locked boolean not null default false,
 revision integer not null default 0,
 unique(shop_id,kind)
);
alter table public.domain_requests enable row level security;
revoke all on public.domain_requests from public,anon,authenticated;
grant select,insert,update,delete on public.domain_requests to service_role;

create or replace function public.clear_changed_domain_requests() returns trigger
language plpgsql security definer set search_path = public as $$
begin
 if tg_op='UPDATE' then
 delete from public.domain_requests where shop_id=new.id and not locked and domain is distinct from
   case kind when 'pos' then new.pos_custom_domain else new.storefront_custom_domain end;
 if exists(select from public.domain_requests where shop_id=new.id and locked and domain is distinct from
   case kind when 'pos' then new.pos_custom_domain else new.storefront_custom_domain end) then
   raise exception 'Domain locked. Contact Ceylonra to request a change.';
 end if;
 end if;
 insert into public.domain_requests(shop_id,kind,domain)
 select new.id,k,d from (values ('pos',new.pos_custom_domain),('storefront',new.storefront_custom_domain)) as addresses(k,d)
 where nullif(d,'') is not null on conflict(shop_id,kind) do nothing;
 return new;
end; $$;
drop trigger if exists clear_changed_domain_requests on public.shops;
create trigger clear_changed_domain_requests after update of storefront_custom_domain,pos_custom_domain on public.shops
for each row when (old.storefront_custom_domain is distinct from new.storefront_custom_domain or old.pos_custom_domain is distinct from new.pos_custom_domain)
execute function public.clear_changed_domain_requests();
drop trigger if exists create_domain_requests on public.shops;
create trigger create_domain_requests after insert on public.shops
for each row execute function public.clear_changed_domain_requests();
insert into public.domain_requests(shop_id,kind,domain)
select s.id,k,d from public.shops s cross join lateral
 (values ('pos',s.pos_custom_domain),('storefront',s.storefront_custom_domain)) as addresses(k,d)
 where nullif(d,'') is not null on conflict(shop_id,kind) do nothing;
commit;

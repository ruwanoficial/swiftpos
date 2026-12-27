-- Apply after phases 16 and 20. Pickup reservations reduce sellable stock.
begin;
create table if not exists public.market_pickups(
 id uuid primary key, shop_id uuid not null references public.shops(id) on delete cascade,
 buyer uuid not null, created_at timestamptz default now(), slot timestamptz not null,
 expires timestamptz not null, customer text not null, phone text not null, note text,
 items jsonb not null, packed jsonb default '[]', status text not null default 'requested',
 sale uuid unique, check(status in ('requested','accepted','preparing','ready','cancelled','expired','collected'))
);
alter table public.market_pickups enable row level security;
revoke all on public.market_pickups from public,anon,authenticated;
grant select,insert,update on public.market_pickups to service_role;
create index if not exists market_pickups_shop on public.market_pickups(shop_id,status,slot);

create or replace function public.market_move(p_shop uuid,p_id uuid,p_action text,p_data jsonb default '{}') returns jsonb
language plpgsql set search_path=public,pg_temp as $$
declare r market_pickups; x jsonb; delta int:=0; result jsonb; cfg jsonb; s shops; line jsonb;
begin
 select * into s from shops where id=p_shop for update;
 if not found then raise exception 'Unknown shop'; end if;
 cfg:=s.theme_settings->'freshmart';
 select * into r from market_pickups where shop_id=p_shop and id=p_id for update;
 if p_action='request' then
  if found then
   if r.buyer=(p_data->>'buyer')::uuid then return to_jsonb(r); end if;
   raise exception 'Invalid request';
  end if;
  if s.theme_settings->>'template' is distinct from 'freshmart' or not coalesce(s.storefront_enabled,false) or not coalesce(s.storefront_show_prices,true) or cfg->>'pickup' is distinct from 'true' then raise exception 'Pickup disabled'; end if;
  if (p_data->>'slot')::timestamptz<=now() then raise exception 'Past slot'; end if;
  if (select count(*) from market_pickups where shop_id=p_shop and status in ('requested','accepted','ready','preparing') and expires>now() and slot=(p_data->>'slot')::timestamptz)>=coalesce((cfg->>'capacity')::int,5) then raise exception 'Slot full'; end if;
  if exists(select from market_pickups where shop_id=p_shop and buyer=(p_data->>'buyer')::uuid and status in ('requested','accepted','ready','preparing') and expires>now()) then raise exception 'Active request'; end if;
  insert into market_pickups(id,shop_id,buyer,slot,expires,customer,phone,note,items)
  values(p_id,p_shop,(p_data->>'buyer')::uuid,(p_data->>'slot')::timestamptz,(p_data->>'slot')::timestamptz+make_interval(hours=>coalesce((cfg->>'expiry')::int,24)),p_data->>'customer',p_data->>'phone',p_data->>'note',p_data->'items') returning * into r;
  insert into notifications(shop_id,type,title,body,link) values(p_shop,'storefront_order','New pickup '||upper(left(p_id::text,8)),r.customer,'/online-orders?tab=pickup');
  return to_jsonb(r);
 end if;
 if not found then raise exception 'Pickup missing'; end if;
 if p_action='sale' and r.status='collected' then
  select to_jsonb(o)-'checkout_payload' into result from orders o where o.id=r.sale and o.shop_id=p_shop and o.checkout_key=(p_data->'order'->>'checkout_key')::uuid;
  if result is not null then return public.pos_register(p_data->'order',p_data->'items',p_data->'payments'); end if;
 end if;
 if r.status in ('collected','expired','cancelled') then raise exception 'Already closed'; end if;
 if p_action='expired' and r.expires>now() then raise exception 'Still active'; end if;
 if p_action='withdraw' and r.status='requested' then p_action:='cancelled'; end if;
 if p_action in ('cancelled','expired') then
  if r.status<>'requested' then delta:=1; end if;
  r.status:=p_action;
 elsif r.expires<=now() then raise exception 'Reservation expired';
 elsif p_action='accepted' and r.status='requested' then
  delta:=-1; r.status:='accepted';
 elsif p_action='preparing' and r.status in ('accepted','preparing') then
  r.packed:=p_data->'packed'; r.status:='preparing';
 elsif p_action='ready' and r.status='preparing' and not exists(select from jsonb_array_elements(r.items) t where not (r.packed ? (t->>'id'))) then r.status:='ready';
 elsif p_action='sale' and r.status='ready' and p_data->'order'->>'shop_id'=p_shop::text then
  delta:=1; r.status:='collected';
  if exists(select from orders where shop_id=p_shop and checkout_key=(p_data->'order'->>'checkout_key')::uuid) then raise exception 'Existing checkout'; end if;
 else raise exception 'Invalid pickup status'; end if;
 if delta<>0 then
  for x in select value from jsonb_array_elements(r.items) order by value->>'id' loop
   if p_action='sale' and not exists(select from jsonb_array_elements(p_data->'items') y where y->>'product_id'=x->>'productId' and (y->>'variant_id') is not distinct from (x->>'variantId') and (y->>'quantity')::numeric >= (x->>'qty')::numeric) then raise exception 'Include every packed item'; end if;
   if delta=-1 then
    select to_jsonb(p) into line from products p where p.shop_id=p_shop and p.id=(x->>'productId')::uuid and p.is_active and p.show_on_storefront for update;
    if line is null or coalesce(cfg->'overrides'->>(x->>'productId'),cfg->'departments'->>(line->>'category_id'),'false')<>'true' or coalesce((line->>'track_stock')::boolean,false)<>(x->>'tracked')::boolean then raise exception 'Packing rules changed'; end if;
    if x->>'variantId' is not null then
     select to_jsonb(v) into line from product_variants v where v.id=(x->>'variantId')::uuid and v.product_id=(x->>'productId')::uuid and v.shop_id=p_shop and v.is_active for update;
    end if;
    if line is null or (line->>'selling_price')::numeric<>(x->>'price')::numeric then raise exception 'Product changed'; end if;
   end if;
   if (x->>'tracked')::boolean then
    if x->>'variantId' is null then
     update products set stock_quantity=stock_quantity+delta*(x->>'qty')::int where shop_id=p_shop and id=(x->>'productId')::uuid and (delta=1 or stock_quantity>=(x->>'qty')::int);
    else
     update product_variants set stock_quantity=stock_quantity+delta*(x->>'qty')::int where shop_id=p_shop and product_id=(x->>'productId')::uuid and id=(x->>'variantId')::uuid and (delta=1 or stock_quantity>=(x->>'qty')::int);
    end if;
    if not found then raise exception 'Check reserved stock'; end if;
   end if;
  end loop;
 end if;
 if p_action='sale' then
  result:=public.pos_register(p_data->'order',p_data->'items',p_data->'payments');
  r.sale:=(result->>'id')::uuid;
 end if;
 update market_pickups set status=r.status,packed=r.packed,sale=r.sale where id=r.id;
 return coalesce(result,to_jsonb(r));
end $$;
revoke all on function public.market_move(uuid,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.market_move(uuid,uuid,text,jsonb) to service_role;
create or replace function public.market_expire(p_shop uuid default null) returns void language plpgsql set search_path=public,pg_temp as $$
declare r record;
begin
 for r in select shop_id,id from market_pickups where (p_shop is null or shop_id=p_shop) and status in ('requested','accepted','preparing','ready') and expires<=now() order by shop_id limit 200 loop
  begin perform market_move(r.shop_id,r.id,'expired'); exception when others then raise warning 'Check expired pickup %',r.id; end;
 end loop;
end $$;
revoke all on function public.market_expire(uuid) from public,anon,authenticated;
grant execute on function public.market_expire(uuid) to service_role;
do $$ begin
 if exists(select from pg_extension where extname='pg_cron') then
 perform cron.schedule('freshmart-expiry','*/5 * * * *','select public.market_expire()');
 end if;
end $$;
notify pgrst,'reload schema';
commit;

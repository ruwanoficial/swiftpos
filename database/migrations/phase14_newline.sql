-- Requires the base schema and phases 3, 4, 8, 9 and 10c.
begin;
-- Some installations have the original shops table without the phase 8
-- storefront settings. Install the missing columns before creating triggers.
alter table public.shops
  add column if not exists storefront_banner_text text,
  add column if not exists storefront_show_prices boolean default true,
  add column if not exists storefront_allow_orders boolean default false,
  add column if not exists storefront_delivery_fee decimal(10,2) default 0,
  add column if not exists storefront_min_order decimal(10,2) default 0;

alter table public.shops drop constraint if exists chk_storefront_theme;
alter table public.shops add constraint chk_storefront_theme check
 (storefront_theme in ('breeze','luxe','fresh','bold','bistro','newline'));

-- One small change token per merchant, independent of order number updates.
create table if not exists public.newline_revisions (
 shop_id uuid primary key references public.shops on delete cascade,
 version uuid not null default gen_random_uuid()
);
alter table public.newline_revisions enable row level security;
revoke all on public.newline_revisions from public, anon, authenticated;
grant select on public.newline_revisions to service_role;
create or replace function public.newline_touch() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare merchant uuid;
begin
 if tg_table_name='shops' then
   if new.storefront_theme is distinct from 'newline' and old.storefront_theme is distinct from 'newline' then return null; end if;
   merchant:=new.id;
 else
   merchant:=case when tg_op='DELETE' then old.shop_id else new.shop_id end;
   if not exists(select from shops where id=merchant and storefront_theme='newline') then return null; end if;
 end if;
 insert into newline_revisions(shop_id) values(merchant)
 on conflict(shop_id) do update set version=excluded.version;
 return null;
end $$;
do $$
declare tab text;
begin
 foreach tab in array array['categories','products','product_images','product_variants','brands'] loop
   execute format('drop trigger if exists newline_catalog on public.%I',tab);
   execute format('create trigger newline_catalog after insert or update or delete on public.%I for each row execute function public.newline_touch()',tab);
 end loop;
end $$;
drop trigger if exists newline_design on public.shops;
create trigger newline_design after update of storefront_theme,storefront_enabled,storefront_show_prices,storefront_allow_orders,
  theme_settings,storefront_primary_color,storefront_accent_color,storefront_tagline,storefront_announcement,logo_url,
  name,description,whatsapp,phone,email,address_line1,city,storefront_min_order,storefront_delivery_fee on public.shops
  for each row execute function public.newline_touch();
alter table public.storefront_orders add column if not exists items jsonb not null default '[]';
alter table public.storefront_orders add column if not exists delivery_notes text;
alter table public.storefront_orders add column if not exists notes text;
alter table public.storefront_orders add column if not exists newline_key uuid;
create unique index if not exists newline_once on public.storefront_orders(shop_id,newline_key) where newline_key is not null;

create table if not exists public.storefront_enquiries(
 id uuid primary key default gen_random_uuid(), shop_id uuid not null references public.shops on delete cascade,
 created_at timestamptz default now(), kind text not null, name text not null,
 phone text not null, company text, message text not null, closed boolean not null default false
);
alter table public.storefront_enquiries enable row level security;
drop policy if exists staff_enquiries on public.storefront_enquiries;
create policy staff_enquiries on public.storefront_enquiries to authenticated
 using (shop_id=(select shop_id from public.users where id=auth.uid()))
 with check (shop_id=(select shop_id from public.users where id=auth.uid()));
grant select,update on public.storefront_enquiries to authenticated;
grant all on public.storefront_enquiries to service_role;

-- Private reservation ledger. Never derive cancellation quantities from client-editable JSON.
create table if not exists public.newline_reservations(
 order_id uuid references public.storefront_orders on delete cascade,
 product_id uuid not null, variant_id uuid, quantity int not null check(quantity>0)
);
alter table public.newline_reservations enable row level security;
revoke all on public.newline_reservations from public,anon,authenticated;
grant all on public.newline_reservations to service_role;
create index if not exists newline_order_idx on public.newline_reservations(order_id);

create or replace function public.newline_checkout(
 p_shop uuid,p_key uuid,p_items jsonb,p_customer jsonb,p_total numeric
) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 s shops%rowtype; p products%rowtype; v product_variants%rowtype;
 line jsonb; qty int; remaining int; price numeric; amount numeric:=0; fee numeric;
 snapshot jsonb:='[]'; num text; oid uuid:=gen_random_uuid(); vid uuid; vn text;
begin
 select * into s from shops where id=p_shop for update;
 if not found or s.storefront_enabled is not true or s.storefront_theme is distinct from 'newline'
    or s.storefront_allow_orders is not true or s.storefront_show_prices is false then
   raise exception 'Ordering is disabled'; end if;
 select order_number into num from storefront_orders where shop_id=p_shop and newline_key=p_key;
 if found then return num; end if;
 if p_key is null or jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 100 then raise exception 'Invalid cart'; end if;
 for line in select value from jsonb_array_elements(p_items) order by value->>'id',value->>'variant' loop
   qty:=(line->>'qty')::int; vid:=(line->>'variant')::uuid; vn:=null;
   if qty is null or qty not between 1 and 999 then raise exception 'Invalid quantity'; end if;
   select * into p from products where shop_id=p_shop and id=(line->>'id')::uuid and is_active and show_on_storefront for update;
   if not found or (p.category_id is not null and not exists (
     select from categories where shop_id=p_shop and id=p.category_id and is_active and show_on_storefront
   )) then raise exception 'Product unavailable'; end if;
   price:=p.selling_price;
   if vid is not null then
     select * into v from product_variants where id=vid and product_id=p.id and shop_id=p_shop and is_active for update;
     if not found then raise exception 'Variant unavailable'; end if;
     vn:=v.name; price:=v.selling_price;
     if p.track_stock then
       update product_variants set stock_quantity=stock_quantity-qty where id=vid and stock_quantity>=qty returning stock_quantity into remaining;
       if not found then raise exception 'Insufficient stock'; end if;
     end if;
   elsif exists(select from product_variants where product_id=p.id and shop_id=p_shop and is_active) then
     raise exception 'Select a variant';
   elsif p.track_stock then
     update products set stock_quantity=stock_quantity-qty where id=p.id and stock_quantity>=qty returning stock_quantity into remaining;
     if not found then raise exception 'Insufficient stock'; end if;
   end if;
   if price is distinct from (line->>'price')::numeric then raise exception 'Price changed'; end if;
   if p.track_stock then
     insert into inventory_logs(shop_id,product_id,variant_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type)
     values(p_shop,p.id,vid,'sale',-qty,remaining+qty,remaining,oid,'storefront_order');
   end if;
   amount:=amount+price*qty;
   snapshot:=snapshot||jsonb_build_object('product_id',p.id,'variant_id',vid,'product_name',p.name,
     'variant_name',vn,'quantity',qty,'unit_price',price,'total',price*qty,'tracked',p.track_stock);
 end loop;
 fee:=coalesce(s.storefront_delivery_fee,0);
 if amount<coalesce(s.storefront_min_order,0) or amount+fee is distinct from p_total then raise exception 'Order total changed'; end if;
 num:=generate_document_number(p_shop,'order');
 insert into storefront_orders(id,shop_id,newline_key,order_number,status,payment_method,payment_status,customer_name,customer_phone,
   customer_address,delivery_method,delivery_notes,notes,items,subtotal,delivery_fee,total)
 values(oid,p_shop,p_key,num,'pending','cod','pending',p_customer->>'name',p_customer->>'phone',p_customer->>'address',
   'delivery',p_customer->>'message',p_customer->>'message',snapshot,amount,fee,amount+fee);
 insert into storefront_order_items(storefront_order_id,shop_id,product_id,variant_id,product_name,variant_name,quantity,unit_price,total)
 select oid,p_shop,product_id,variant_id,product_name,variant_name,quantity,unit_price,total from jsonb_to_recordset(snapshot)
 as x(product_id uuid,variant_id uuid,product_name text,variant_name text,quantity int,unit_price numeric,total numeric);
 insert into newline_reservations(order_id,product_id,variant_id,quantity)
 select oid,product_id,variant_id,quantity from jsonb_to_recordset(snapshot)
 as x(product_id uuid,variant_id uuid,quantity int,tracked boolean) where tracked;
 return num;
end $$;
revoke execute on function public.newline_checkout(uuid,uuid,jsonb,jsonb,numeric) from public,anon,authenticated;
grant execute on function public.newline_checkout(uuid,uuid,jsonb,jsonb,numeric) to service_role;

create or replace function public.newline_order_guard() returns trigger language plpgsql security definer
set search_path=public,pg_temp as $$
declare r record; remaining int;
begin
 if tg_op='INSERT' then
   if new.newline_key is null and exists(select from shops where id=new.shop_id and storefront_theme='newline') then
     raise exception 'Use Newline checkout';
   end if;
   return new;
 end if;
 if new.newline_key is distinct from old.newline_key or new.shop_id is distinct from old.shop_id then raise exception 'Immutable order identity'; end if;
 if old.newline_key is null then return new; end if;
 if old.status='cancelled' and new.status is distinct from old.status then raise exception 'Cancelled order cannot reopen'; end if;
 if new.status='cancelled' and old.status is distinct from 'cancelled' then
   for r in delete from newline_reservations where order_id=old.id returning * loop
     if r.variant_id is null then
       update products set stock_quantity=stock_quantity+r.quantity where id=r.product_id and shop_id=old.shop_id returning stock_quantity into remaining;
     else
       update product_variants set stock_quantity=stock_quantity+r.quantity where id=r.variant_id and product_id=r.product_id and shop_id=old.shop_id returning stock_quantity into remaining;
     end if;
     if remaining is null then raise exception 'Reserved item missing'; end if;
     insert into inventory_logs(shop_id,product_id,variant_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type)
     values(old.shop_id,r.product_id,r.variant_id,'return',r.quantity,remaining-r.quantity,remaining,old.id,'storefront_order');
   end loop;
 end if;
 return new;
end $$;
drop trigger if exists newline_guard on public.storefront_orders;
create trigger newline_guard before insert or update on public.storefront_orders
 for each row execute function public.newline_order_guard();
drop policy if exists newline_server_insert on public.storefront_orders;
create policy newline_server_insert on public.storefront_orders as restrictive for insert to anon,authenticated with check(newline_key is null);
-- SwiftPOS inserts completed orders before their items. The legacy completion
-- trigger sees no items at that point. Commit all register rows and stock together.
create or replace function public.newline_register(p_order jsonb,p_items jsonb,p_payments jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 o orders%rowtype; i order_items%rowtype; tracked boolean; remaining int;
begin
 o:=jsonb_populate_record(null::orders,p_order);
 if not exists(select from shops where id=o.shop_id and storefront_theme='newline')
   or not exists(select from users where id=o.user_id and shop_id=o.shop_id)
   or coalesce(jsonb_array_length(p_items),0)=0 then raise exception 'Invalid sale'; end if;
 insert into orders(shop_id,user_id,customer_id,order_number,status,subtotal,discount_amount,discount_type,discount_value,
   tax_amount,total,coupon_id,coupon_code,coupon_discount,points_redeemed,points_discount,payment_method,payment_status,amount_paid,change_amount)
 values(o.shop_id,o.user_id,o.customer_id,o.order_number,'completed',o.subtotal,o.discount_amount,o.discount_type,o.discount_value,
   o.tax_amount,o.total,o.coupon_id,o.coupon_code,o.coupon_discount,o.points_redeemed,o.points_discount,o.payment_method,'completed',o.amount_paid,o.change_amount)
 returning * into o;
 for i in select * from jsonb_populate_recordset(null::order_items,p_items) order by product_id,variant_id loop
   if i.quantity is null or i.quantity<=0 then raise exception 'Invalid quantity'; end if;
   if i.product_id is not null then
     select track_stock into tracked from products where id=i.product_id and shop_id=o.shop_id and is_active for update;
     if not found then raise exception 'Product unavailable'; end if;
     if i.variant_id is not null and not exists(select from product_variants where id=i.variant_id and shop_id=o.shop_id and product_id=i.product_id and is_active)
     then raise exception 'Variant unavailable'; end if;
     if tracked then
       if i.variant_id is null then
         update products set stock_quantity=stock_quantity-i.quantity where id=i.product_id and stock_quantity>=i.quantity returning stock_quantity into remaining;
       else
         update product_variants set stock_quantity=stock_quantity-i.quantity where id=i.variant_id and stock_quantity>=i.quantity returning stock_quantity into remaining;
       end if;
       if remaining is null then raise exception 'Insufficient stock for %',i.product_name; end if;
       insert into inventory_logs(shop_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type)
       values(o.shop_id,i.product_id,i.variant_id,o.user_id,'sale',-i.quantity,remaining+i.quantity,remaining,o.id,'order');
     end if;
   end if;
   insert into order_items(order_id,shop_id,product_id,variant_id,product_name,variant_name,sku,quantity,unit_price,cost_price,discount_amount,tax_amount,total)
   values(o.id,o.shop_id,i.product_id,i.variant_id,i.product_name,i.variant_name,i.sku,i.quantity,i.unit_price,i.cost_price,i.discount_amount,i.tax_amount,i.total);
 end loop;
 insert into payments(order_id,shop_id,method,amount,status)
 select o.id,o.shop_id,method,amount,'completed' from jsonb_populate_recordset(null::payments,p_payments);
 return to_jsonb(o);
end $$;
revoke execute on function public.newline_register(jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.newline_register(jsonb,jsonb,jsonb) to service_role;
notify pgrst, 'reload schema';
commit;

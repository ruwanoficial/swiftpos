-- Apply after phases 9, 14 and 15. Only new PC Mart purchases change.
begin;
-- Repair legacy tables before rewriting notification links or reviewing receipts.
alter table public.notifications add column if not exists updated_at timestamptz default now();
alter table public.storefront_orders add column if not exists updated_at timestamptz default now();
alter table public.storefront_orders add column if not exists slip_received_at timestamptz;
create table if not exists public.storefront_payment_slips(
 order_id uuid primary key references public.storefront_orders(id) on delete cascade,
 shop_id uuid not null references public.shops(id) on delete cascade,
 mime text not null check(mime in ('image/png','image/jpeg','application/pdf')),
 slip text not null check(length(slip) between 1 and 2796204),
 created_at timestamptz not null default now()
);
alter table public.storefront_payment_slips enable row level security;
revoke all on public.storefront_payment_slips from public,anon,authenticated;
grant select,insert on public.storefront_payment_slips to service_role;

create or replace function public.receive_online_slip() returns trigger
language plpgsql set search_path=public,pg_temp as $$
declare num text;
begin
 update storefront_orders set slip_received_at=new.created_at
 where id=new.order_id and shop_id=new.shop_id and buyer_id is not null and status='pending'
 and payment_method='bank_transfer' and payment_status='pending' returning order_number into num;
 if not found then raise exception 'Order no longer awaiting payment'; end if;
 insert into notifications(shop_id,type,title,body,link)
 values(new.shop_id,'storefront_order','Transfer receipt · #'||num,'Check the deposit before packing.','/online-orders');
 return new;
end $$;
drop trigger if exists receive_online_slip on public.storefront_payment_slips;
create trigger receive_online_slip after insert on public.storefront_payment_slips for each row execute function public.receive_online_slip();

drop policy if exists online_order_staff_read on public.storefront_orders;
create policy online_order_staff_read on public.storefront_orders for select to authenticated
 using (exists(select 1 from public.users u where u.id=auth.uid() and u.shop_id=storefront_orders.shop_id
 and u.is_active and u.role in ('owner','manager')));
drop policy if exists online_order_staff_update on public.storefront_orders;
create policy online_order_staff_update on public.storefront_orders for update to authenticated
 using (exists(select 1 from public.users u where u.id=auth.uid() and u.shop_id=storefront_orders.shop_id
 and u.is_active and u.role in ('owner','manager')));

-- A cashier may use the POS but cannot confirm website deposits.
drop policy if exists online_order_review on public.storefront_orders;
create policy online_order_review on public.storefront_orders as restrictive for update to authenticated
 using (exists(select 1 from public.users u where u.id=auth.uid() and u.shop_id=storefront_orders.shop_id
 and u.is_active and u.role in ('owner','manager')));

create or replace function public.notify_payment_success() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if old.payment_status is distinct from new.payment_status and new.payment_status='paid' then
  insert into notifications(shop_id,type,title,body,link)
  values(new.shop_id,'payment','Payment received for #'||new.order_number,
   new.total||' via '||replace(coalesce(new.payment_method,'payment'),'_',' '),'/online-orders');
 end if;
 return new;
end $$;

drop trigger if exists trg_notify_payment_success on public.storefront_orders;
create trigger trg_notify_payment_success after update of payment_status on public.storefront_orders
 for each row execute function public.notify_payment_success();

create or replace function public.notify_storefront_order() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if exists(select 1 from shops where id=new.shop_id and storefront_theme='newline') and
 (new.newline_key is null or new.buyer_id is null or new.payment_method is distinct from 'bank_transfer' or new.payment_status is distinct from 'pending') then
 raise exception 'Sign in and use bank transfer checkout'; end if;
 insert into notifications(shop_id,type,title,body,link)
 values(new.shop_id,'storefront_order','New online order #'||new.order_number,new.customer_name,'/online-orders');
 return new;
end $$;
drop trigger if exists trg_notify_storefront_order on public.storefront_orders;
create trigger trg_notify_storefront_order after insert on public.storefront_orders for each row execute function public.notify_storefront_order();
update public.notifications set link='/online-orders' where type in ('payment','storefront_order') and link like '%storefront-admin';

create or replace function public.newline_checkout(
 p_shop uuid,p_key uuid,p_items jsonb,p_customer jsonb,p_total numeric
) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 s shops%rowtype; p products%rowtype; v product_variants%rowtype;
 line jsonb; qty int; remaining int; price numeric; amount numeric:=0; fee numeric;
 buyer uuid; snapshot jsonb:='[]'; num text; oid uuid:=gen_random_uuid(); vid uuid; vn text;
begin
 select * into s from shops where id=p_shop for update;
 if not found or s.storefront_enabled is not true or s.storefront_theme is distinct from 'newline'
    or s.storefront_allow_orders is not true or s.storefront_show_prices is false then
   raise exception 'Ordering is disabled'; end if;
 buyer:=(p_customer->>'buyer_id')::uuid;
 if buyer is null or nullif(p_customer->>'email','') is null then
   raise exception 'Sign in before checkout';
 end if;
 select order_number into num from storefront_orders where shop_id=p_shop and newline_key=p_key and buyer_id is not distinct from buyer;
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
 fee:=0;
 if amount<coalesce(s.storefront_min_order,0) or amount+fee is distinct from p_total then raise exception 'Order total changed'; end if;
 num:=generate_document_number(p_shop,'order');
 insert into storefront_orders(id,shop_id,newline_key,order_number,status,payment_method,payment_status,customer_name,customer_phone,
   customer_address,delivery_method,delivery_notes,notes,items,subtotal,delivery_fee,total,buyer_id,customer_email)
 values(oid,p_shop,p_key,num,'pending','bank_transfer','pending',p_customer->>'name',p_customer->>'phone',p_customer->>'address',
   'delivery',p_customer->>'message',p_customer->>'message',snapshot,amount,fee,amount+fee,buyer,p_customer->>'email');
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



commit;

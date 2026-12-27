-- Run after phase14_newline.sql. Existing orders retain their payment method.
begin;
alter table public.storefront_orders
 add column if not exists customer_email text,
 add column if not exists buyer_id uuid,
 add column if not exists tracking_number text,
 add column if not exists paid_at timestamptz;
create index if not exists storefront_buyer_history on public.storefront_orders(shop_id,buyer_id,created_at desc) where buyer_id is not null;

-- Buyer identity is supplied only by the service-role checkout after auth.getUser.
create or replace function public.newline_checkout(
 p_shop uuid,p_key uuid,p_items jsonb,p_customer jsonb,p_total numeric
) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 s shops%rowtype; p products%rowtype; v product_variants%rowtype;
 line jsonb; qty int; remaining int; price numeric; amount numeric:=0; fee numeric;
 prepay boolean; buyer uuid; snapshot jsonb:='[]'; num text; oid uuid:=gen_random_uuid(); vid uuid; vn text;
begin
 select * into s from shops where id=p_shop for update;
 if not found or s.storefront_enabled is not true or s.storefront_theme is distinct from 'newline'
    or s.storefront_allow_orders is not true or s.storefront_show_prices is false then
   raise exception 'Ordering is disabled'; end if;
 prepay:=coalesce(s.theme_settings #>> '{newline,prepay}','false')='true';
 if prepay then
   buyer:=(p_customer->>'buyer_id')::uuid;
   if buyer is null or nullif(p_customer->>'email','') is null then
     raise exception 'Sign in before checkout';
   end if;
 elsif p_customer->>'buyer_id' is not null then
   raise exception 'Payment settings changed';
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
 fee:=case when prepay then 0 else coalesce(s.storefront_delivery_fee,0) end;
 if amount<coalesce(s.storefront_min_order,0) or amount+fee is distinct from p_total then raise exception 'Order total changed'; end if;
 num:=generate_document_number(p_shop,'order');
 insert into storefront_orders(id,shop_id,newline_key,order_number,status,payment_method,payment_status,customer_name,customer_phone,
   customer_address,delivery_method,delivery_notes,notes,items,subtotal,delivery_fee,total,buyer_id,customer_email)
 values(oid,p_shop,p_key,num,'pending',case when prepay then 'bank_transfer' else 'cod' end,'pending',p_customer->>'name',p_customer->>'phone',p_customer->>'address',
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


create or replace function public.prepaid_dispatch_guard() returns trigger
language plpgsql set search_path=public,pg_temp as $$
begin
 if old.buyer_id is distinct from new.buyer_id then raise exception 'Cannot change buyer'; end if;
 if old.buyer_id is null then return new; end if;
 if new.payment_method is distinct from 'bank_transfer' or new.subtotal is distinct from old.subtotal or
    new.delivery_fee is distinct from 0 or new.total is distinct from old.total or new.total is distinct from new.subtotal then
   raise exception 'Invalid payment details';
 end if;
 if old.status <> 'pending' and new.total is distinct from old.total then raise exception 'Order total already confirmed'; end if;
 if new.status is null or new.status not in ('pending','confirmed','preparing','ready','shipped','delivered','cancelled') then
   raise exception 'Invalid order status';
 end if;
 if new.payment_status='paid' and old.payment_status is distinct from 'paid' then
   if old.status <> 'pending' or new.status <> 'confirmed' then raise exception 'Verify the transfer first'; end if;
   new.paid_at:=now();
 end if;
 if new.status in ('confirmed','preparing','ready','shipped','delivered') and new.payment_status is distinct from 'paid' then
   raise exception 'Verify payment before dispatch';
 end if;
 if new.status in ('shipped','delivered') and nullif(trim(new.tracking_number),'') is null then raise exception 'Tracking number required'; end if;
 if old.status in ('shipped','delivered') and new.status<>old.status and not(old.status='shipped' and new.status='delivered') then
   raise exception 'Cannot cancel or reopen a dispatched order';
 end if;
 if new.status='cancelled' and new.payment_status='paid' then raise exception 'Refund before cancellation'; end if;
 if (new.payment_status='paid' or old.status<>'pending') and new.status='pending' then raise exception 'Cannot reset confirmed order'; end if;
 return new;
end $$;
drop trigger if exists prepaid_dispatch on public.storefront_orders;
create trigger prepaid_dispatch before update on public.storefront_orders for each row execute function public.prepaid_dispatch_guard();

-- A public storefront insert may never link a fabricated order to a buyer.
drop policy if exists buyer_server_insert on public.storefront_orders;
create policy buyer_server_insert on public.storefront_orders as restrictive for insert to anon,authenticated with check(buyer_id is null);
notify pgrst,'reload schema';
commit;

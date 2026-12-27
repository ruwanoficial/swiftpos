-- Apply after phase 4. Independent of storefront selection. No historical stock is changed.
begin;
alter table public.orders add column if not exists checkout_key uuid,add column if not exists checkout_payload jsonb;
create unique index if not exists pos_checkout_key on public.orders(shop_id,checkout_key) where checkout_key is not null;
alter table public.shops add column if not exists receipt_header text,add column if not exists receipt_footer text,
 add column if not exists receipt_show_cashier boolean default true,add column if not exists receipt_show_order_number boolean default true,
 add column if not exists receipt_show_logo boolean default true,add column if not exists receipt_show_tax boolean default true;
create or replace function public.pos_register(p_order jsonb,p_items jsonb,p_payments jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 o orders%rowtype; i order_items%rowtype; tracked boolean; remaining int; previous orders%rowtype; tender numeric; sum_lines numeric;
 prog loyalty_programs%rowtype; coupon coupon_codes%rowtype; earned int:=0; balance int; lifetime int; actual_cost numeric;
begin
 o:=jsonb_populate_record(null::orders,p_order);
 if o.checkout_key is null or not exists(select from users where id=o.user_id and shop_id=o.shop_id and is_active)
   or coalesce(jsonb_array_length(p_items),0)=0 or coalesce(jsonb_array_length(p_payments),0)=0 then raise exception 'Invalid sale'; end if;
 perform 1 from shops where id=o.shop_id for update;
 if not found then raise exception 'Shop unavailable'; end if;
 select * into previous from orders where shop_id=o.shop_id and checkout_key=o.checkout_key;
 if found then
   if previous.user_id is distinct from o.user_id or previous.total is distinct from o.total or previous.checkout_payload is distinct from jsonb_build_array(p_order,p_items,p_payments) then
     raise exception 'Sale already submitted with different details. Check Orders';
   end if;
   return to_jsonb(previous)-'checkout_payload';
 end if;
 if o.customer_id is not null and not exists(select from customers where shop_id=o.shop_id and id=o.customer_id) then raise exception 'Invalid customer'; end if;
 select sum(amount) into tender from jsonb_populate_recordset(null::payments,p_payments);
 if exists(select from jsonb_populate_recordset(null::payments,p_payments) where amount<=0 or amount is null) or
    tender is distinct from o.amount_paid or o.total<0 or o.change_amount<0 or tender-o.change_amount is distinct from o.total then raise exception 'Payment mismatch'; end if;
 select sum(quantity*unit_price) into sum_lines from jsonb_populate_recordset(null::order_items,p_items);
 if sum_lines is distinct from o.subtotal or least(o.discount_amount,o.points_discount,o.points_redeemed,o.coupon_discount)<0 or
    abs(greatest(0,o.subtotal-o.discount_amount-o.coupon_discount-o.points_discount)-o.total)>0.01 then raise exception 'Total mismatch'; end if;
 if o.coupon_id is not null then
   select * into coupon from coupon_codes where id=o.coupon_id and shop_id=o.shop_id and is_active for update;
   if not found or coupon.expires_at<=now() or coupon.uses_count>=coupon.max_uses or o.subtotal-o.discount_amount<coupon.min_order_amount then raise exception 'Coupon no longer valid';end if;
   if o.customer_id is not null and (select count(*) from coupon_uses where shop_id=o.shop_id and customer_id=o.customer_id and coupon_id=o.coupon_id)>=coupon.per_customer_limit then raise exception 'Coupon already redeemed'; end if;
   if abs(o.coupon_discount - round(case when coupon.type='percentage' then (o.subtotal-o.discount_amount)*coupon.value/100 else least(coupon.value,o.subtotal-o.discount_amount) end,2))>0.01 then raise exception 'Coupon changed'; end if;
 elsif o.coupon_discount<>0 then raise exception 'Missing coupon';end if;
 select * into prog from loyalty_programs where shop_id=o.shop_id and is_active;
 if o.customer_id is not null and prog.id is not null then
   select coalesce(points_balance,0),coalesce(lifetime_points,0) into balance,lifetime from customers where shop_id=o.shop_id and id=o.customer_id for update;
   if balance<o.points_redeemed or prog.points_per_rupee<=0 or prog.rupees_per_point<=0 or round(o.points_redeemed::numeric/prog.points_per_rupee,2)<>o.points_discount then raise exception 'Check loyalty balance';end if;
   earned:=floor(o.total/prog.rupees_per_point);
 elsif o.points_redeemed<>0 or o.points_discount<>0 then raise exception 'Loyalty not available'; end if;
 o.order_number:=generate_document_number(o.shop_id,'order');
 insert into orders(checkout_key,checkout_payload,completed_at,points_earned,shop_id,user_id,customer_id,order_number,status,subtotal,discount_amount,discount_type,discount_value,
   tax_amount,total,coupon_id,coupon_code,coupon_discount,points_redeemed,points_discount,payment_method,payment_status,amount_paid,change_amount)
 values(o.checkout_key,jsonb_build_array(p_order,p_items,p_payments),coalesce(o.completed_at,now()),earned,o.shop_id,o.user_id,o.customer_id,o.order_number,'completed',o.subtotal,o.discount_amount,o.discount_type,o.discount_value,
   o.tax_amount,o.total,o.coupon_id,o.coupon_code,o.coupon_discount,o.points_redeemed,o.points_discount,o.payment_method,'completed',o.amount_paid,o.change_amount)
 returning * into o;
 for i in select * from jsonb_populate_recordset(null::order_items,p_items) order by product_id,variant_id loop
   if i.quantity is null or i.quantity<=0 or i.unit_price<0 or i.total is distinct from i.unit_price*i.quantity then raise exception 'Invalid quantity'; end if;
   if i.product_id is not null then
     select track_stock,cost_price into tracked,actual_cost from products where id=i.product_id and shop_id=o.shop_id and is_active for update;
     if not found then raise exception 'Product unavailable'; end if;
     if i.variant_id is not null and not exists(select from product_variants where id=i.variant_id and shop_id=o.shop_id and product_id=i.product_id and is_active)
     then raise exception 'Variant unavailable'; end if;
     if i.variant_id is not null then
       select coalesce(cost_price,actual_cost) into actual_cost from product_variants where id=i.variant_id and shop_id=o.shop_id and product_id=i.product_id for update;
     end if;
     i.cost_price:=coalesce(actual_cost,0);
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
 if o.coupon_id is not null then
   insert into coupon_uses(coupon_id,shop_id,order_id,customer_id,discount_amount) values(o.coupon_id,o.shop_id,o.id,o.customer_id,o.coupon_discount);
   update coupon_codes set uses_count=coalesce(uses_count,0)+1 where id=o.coupon_id and shop_id=o.shop_id;
 end if;
 if balance is not null then
   lifetime:=lifetime+earned;
   if o.points_redeemed>0 then
     balance:=balance-o.points_redeemed;
     insert into points_transactions(shop_id,customer_id,order_id,type,points,balance_after,notes) values(o.shop_id,o.customer_id,o.id,'redeemed',-o.points_redeemed,balance,o.order_number);
   end if;
   if earned>0 then
     balance:=balance+earned;
     insert into points_transactions(shop_id,customer_id,order_id,type,points,balance_after,notes) values(o.shop_id,o.customer_id,o.id,'earned',earned,balance,o.order_number);
   end if;
   update customers set points_balance=balance,lifetime_points=lifetime,loyalty_tier=case when lifetime>=prog.tier_gold_threshold then 'gold' when lifetime>=prog.tier_silver_threshold then 'silver' else 'bronze' end where id=o.customer_id and shop_id=o.shop_id;
 end if;
 return to_jsonb(o)-'checkout_payload';
end $$;
revoke execute on function public.pos_register(jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.pos_register(jsonb,jsonb,jsonb) to service_role;
-- Refund item counts, value, inventory movement and status must commit together.
alter table public.orders add column if not exists refund_amount numeric(12,2) default 0,
 add column if not exists refunded_at timestamptz, add column if not exists refund_reason text;
alter table public.order_items add column if not exists refunded_quantity integer not null default 0;
create or replace function public.pos_refund(p_shop uuid,p_user uuid,p_order uuid,p_items jsonb,p_reason text,p_restock boolean)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 o orders%rowtype; item order_items%rowtype; line jsonb; qty int; remaining int; tracked boolean;
 gross numeric; returned numeric; cumulative numeric; full_return boolean;
begin
 if not exists(select from users where shop_id=p_shop and id=p_user and is_active)
   or coalesce(jsonb_array_length(p_items),0)=0 then raise exception 'Invalid refund'; end if;
 select * into o from orders where shop_id=p_shop and id=p_order for update;
 if not found or o.status not in ('completed','partially_refunded') then raise exception 'Order unavailable for refund'; end if;
 if o.status='partially_refunded' and not exists(select from order_items where order_id=p_order and refunded_quantity>0)
   then raise exception 'Verify previous refund history before continuing'; end if;
 for line in select value from jsonb_array_elements(p_items) order by value->>'orderItemId' loop
   select * into item from order_items where id=(line->>'orderItemId')::uuid and order_id=p_order and shop_id=p_shop for update;
   if not found then raise exception 'Item does not belong to this order';end if;
   qty:=(line->>'quantity')::int;
   if qty is null or qty<1 or item.refunded_quantity+qty>item.quantity or
     (line->>'previous')::int is distinct from item.refunded_quantity then raise exception 'Refund quantity changed. Reload this order'; end if;
   update order_items set refunded_quantity=refunded_quantity+qty where id=item.id;
   if p_restock and item.product_id is not null then
     select track_stock into tracked from products where shop_id=p_shop and id=item.product_id for update;
     if not found then raise exception 'Stock record unavailable'; end if;
     if tracked then
       if item.variant_id is not null then
         update product_variants set stock_quantity=stock_quantity+qty where id=item.variant_id and product_id=item.product_id and shop_id=p_shop returning stock_quantity into remaining;
       else
         update products set stock_quantity=stock_quantity+qty where id=item.product_id and shop_id=p_shop returning stock_quantity into remaining;
       end if;
       if remaining is null then raise exception 'Stock record unavailable';end if;
       insert into inventory_logs(shop_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type)
         values(p_shop,item.product_id,item.variant_id,p_user,'return',qty,remaining-qty,remaining,p_order,'refund');
     end if;
   end if;
 end loop;
 select sum(total),sum(total*refunded_quantity/quantity),bool_and(quantity=refunded_quantity)
   into gross,returned,full_return from order_items where order_id=p_order and shop_id=p_shop;
 cumulative:=case when full_return then o.total else round(o.total*returned/nullif(gross,0),2) end;
 if cumulative is null or cumulative<coalesce(o.refund_amount,0) then raise exception 'Check refund amount';end if;
 update orders set refund_amount=cumulative,refund_reason=p_reason,refunded_at=now(),
   status=case when full_return then 'refunded'::order_status else 'partially_refunded'::order_status end
   where id=p_order and shop_id=p_shop;
 if o.customer_id is not null then
   update customers set total_spent=greatest(0,total_spent-(cumulative-coalesce(o.refund_amount,0))),
     total_orders=greatest(0,total_orders-case when full_return then 1 else 0 end)
     where id=o.customer_id and shop_id=p_shop;
 end if;
 return jsonb_build_object('ok',true,'refundTotal',cumulative-coalesce(o.refund_amount,0),'status',case when full_return then 'refunded' else 'partially_refunded' end);
end $$;
revoke execute on function public.pos_refund(uuid,uuid,uuid,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.pos_refund(uuid,uuid,uuid,jsonb,text,boolean) to service_role;
notify pgrst,'reload schema';
commit;

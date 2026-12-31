-- Apply after phase 25, including phase 16 POS. PostgreSQL 15+
begin;
alter table public.locations add column if not exists manager_name text,add column if not exists show_on_contact boolean not null default false;
insert into public.locations(shop_id,name,is_default)
select id,'Main Store',true from public.shops s where not exists
(select from public.locations where shop_id=s.id and is_default and is_active);
create unique index if not exists one_main_store on public.locations(shop_id) where is_default and is_active;
revoke insert,update,delete on public.locations from public,anon,authenticated;

-- Enforce one location even for older registration clients and existing trials.
create or replace function public.limit_trial_locations() returns trigger
language plpgsql set search_path=public,pg_temp as $$
begin
 if new.plan='trial' then new.max_locations:=1; end if;
 return new;
end $$;
drop trigger if exists limit_trial_locations on public.subscriptions;
create trigger limit_trial_locations before insert or update on public.subscriptions
 for each row execute function public.limit_trial_locations();
update public.subscriptions set max_locations=1 where plan='trial' and max_locations is distinct from 1;

-- Staff profile edits cannot give the caller owner rights.
create or replace function public.guard_staff_identity() returns trigger
language plpgsql set search_path=public,pg_temp as $$
begin
 if current_user='authenticated' and (old.role,old.shop_id,old.is_active,old.id) is distinct from (new.role,new.shop_id,new.is_active,new.id) then
 raise exception 'Use staff management to change access';
 end if;
 return new;
end $$;
drop trigger if exists guard_staff_access on public.users;
create trigger guard_staff_access before update on public.users for each row execute function public.guard_staff_identity();

create table if not exists public.branch_staff(
 user_id uuid primary key references public.users on delete cascade,
 location_id uuid not null references public.locations on delete cascade
);
create table if not exists public.branch_stock(
 location_id uuid references public.locations on delete cascade not null,
 product_id uuid references public.products on delete cascade not null,
 variant_id uuid references public.product_variants on delete cascade,
 quantity integer not null default 0 check(quantity>=0),
 price numeric(12,2) check(price>=0),
 unique nulls not distinct(location_id,product_id,variant_id)
);
alter table public.branch_stock enable row level security;
alter table public.branch_staff enable row level security;
revoke all on public.branch_stock,public.branch_staff from public,anon,authenticated;
grant all on public.branch_stock,public.branch_staff to service_role;

create or replace function public.staff_location(s uuid,u uuid) returns uuid
language sql stable security definer set search_path=public,pg_temp as $$
 select l.id from users x join locations l on l.shop_id=x.shop_id and l.is_active
 left join branch_staff b on b.user_id=x.id and not exists(select from subscriptions where shop_id=s and plan='trial')
 where x.id=u and x.shop_id=s and x.is_active and
 (l.id=b.location_id or (b.location_id is null and l.is_default))
$$;
revoke all on function public.staff_location(uuid,uuid) from public,anon,authenticated;
grant execute on function public.staff_location(uuid,uuid) to service_role;
create or replace function public.my_location(s uuid) returns uuid
language sql stable security definer set search_path=public,pg_temp as $$
 select staff_location(s,auth.uid())
$$;
grant execute on function public.my_location(uuid) to authenticated;
create or replace function public.tag_location() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.uid() is not null and tg_table_name <> 'inventory_logs' then
   new.location_id:=my_location(new.shop_id);
 elsif new.location_id is null then
   new.location_id:=coalesce(staff_location(new.shop_id,coalesce(to_jsonb(new)->>'user_id',to_jsonb(new)->>'created_by')::uuid),
    (select id from locations where shop_id=new.shop_id and is_active and is_default));
 end if;
 if not exists(select from locations where shop_id=new.shop_id and id=new.location_id) then raise exception 'Location unavailable'; end if;
 return new;
end $$;

do $$ declare t text;
begin
 foreach t in array array['orders','inventory_logs','expenses','invoices'] loop
  if to_regclass('public.'||t) is null then continue; end if;
  execute format('alter table public.%I add column if not exists location_id uuid references public.locations',t);
  execute format('update public.%I x set location_id=l.id from public.locations l where x.shop_id=l.shop_id and l.is_default and l.is_active and x.location_id is null',t);
  execute format('drop trigger if exists assign_location on public.%I',t);
  execute format('create trigger assign_location before insert on public.%I for each row execute function public.tag_location()',t);
  execute format('drop policy if exists active_branch on public.%I',t);
  execute format('create policy active_branch on public.%I as restrictive for all to authenticated using(location_id=public.my_location(shop_id)) with check(location_id=public.my_location(shop_id))',t);
 end loop;
end $$;

-- Keep dependent lines subject to the same read boundary as their parent.
do $$ declare t text; parent_table text; fk text;
begin
 foreach t in array array['order_items','payments','invoice_items','invoice_payments'] loop
  if to_regclass('public.'||t) is null then continue; end if;
  parent_table:=case when t like 'invoice%' then 'invoices' else 'orders' end;
  fk:=case when parent_table='orders' then 'order_id' else 'invoice_id' end;
  execute format('drop policy if exists branch_parent on public.%I',t);
  execute format('create policy branch_parent on public.%I as restrictive for select to authenticated using(exists(select from public.%I p where p.id=%I.%I))',t,parent_table,t,fk);
 end loop;
end $$;

create or replace function public.branch_context() returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare x users%rowtype; a uuid; result jsonb;
begin
 select * into strict x from users where id=auth.uid() and is_active and shop_id is not null;
 a:=staff_location(x.shop_id,x.id);
 if a is null then raise exception 'No active location'; end if;
 select jsonb_build_object('active',a,'owner',x.role='owner','limit',
 (select max_locations from subscriptions where shop_id=x.shop_id),
 'locations',jsonb_agg(to_jsonb(l) order by is_default desc,name),
 'stock',(select jsonb_agg(b) from branch_stock b where b.location_id=a))
 into result from locations l where shop_id=x.shop_id and is_active and (id=a or (x.role='owner' and not exists(select from subscriptions where shop_id=x.shop_id and plan='trial')));
 return result;
end $$;

-- Change one balance. Only called inside an authorized transaction.
create or replace function public.branch_delta(l uuid,p uuid,v uuid,n integer) returns integer
language plpgsql set search_path=public,pg_temp as $$
declare q integer;
begin
 if (select is_default from locations where id=l) then
  if v is null then
   update products set stock_quantity=stock_quantity+n where id=p returning stock_quantity into q;
  else
   update product_variants set stock_quantity=stock_quantity+n where id=v and product_id=p returning stock_quantity into q;
  end if;
 else
  insert into branch_stock(location_id,product_id,variant_id) values(l,p,v) on conflict do nothing;
  update branch_stock set quantity=quantity+n where location_id=l and product_id=p and variant_id is not distinct from v and quantity+n>=0 returning quantity into q;
 end if;
 if q is null or q<0 then raise exception 'Insufficient stock'; end if;
 return q;
end $$;
revoke all on function public.branch_delta(uuid,uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.branch_delta(uuid,uuid,uuid,integer) to service_role;

create or replace function public.branch_action(op text,d jsonb) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare x users%rowtype; s uuid; l uuid:=(d->>'location')::uuid; dest uuid:=(d->>'to')::uuid;
 p uuid:=(d->>'product')::uuid; v uuid:=(d->>'variant')::uuid; n int:=(d->>'quantity')::int;
 q int; ref uuid:=gen_random_uuid(); u uuid; title text:=trim(d->>'name'); tracked boolean;
begin
 select * into strict x from users where id=auth.uid() and is_active and shop_id is not null;
 s:=x.shop_id;
 perform 1 from shops where id=s for update;
 if x.role is distinct from 'owner' and (op='adjust' and x.role='manager' and l=staff_location(s,x.id)) is not true then raise exception 'Owner access required'; end if;
 if exists(select from subscriptions where shop_id=s and plan='trial') and
    (op in ('create','transfer','price') or not exists(select from locations where id=l and shop_id=s and is_default and is_active))
 then raise exception 'Trial includes one location. Upgrade to Pro or Enterprise to manage more locations.'; end if;
 if op='create' or op='edit' then
  if coalesce(length(title),0) not between 1 and 80 or exists(select from locations where shop_id=s and lower(name)=lower(title) and (op='create' or id<>l)) then raise exception 'Enter a unique location name'; end if;
  if op='create' then
   if (select count(*) from locations where shop_id=s and is_active)>=coalesce((select max_locations from subscriptions where shop_id=s),1) then raise exception 'Location limit reached'; end if;
   insert into locations(shop_id,name) values(s,title) returning id into l;
  end if;
  update locations set name=title,address=d->>'address',phone=d->>'phone',manager_name=d->>'manager',show_on_contact=coalesce(d->>'publish','')='on' where shop_id=s and id=l;
  if not found then raise exception 'Unknown location'; end if;
  return;
 end if;
 if not exists(select from locations where shop_id=s and id=l and is_active) then raise exception 'Unknown location'; end if;
 if op in ('switch','assign') then
  u:=x.id;
  if op='assign' then
   select id into strict u from users where shop_id=s and id=(d->>'user')::uuid and role in ('manager','cashier');
  end if;
  insert into branch_staff values(u,l) on conflict(user_id) do update set location_id=l;
  return;
 end if;
 select track_stock into strict tracked from products where id=p and shop_id=s and is_active for update;
 if v is not null and not exists(select from product_variants where id=v and product_id=p and shop_id=s and is_active) then raise exception 'Unknown variant'; end if;
 if op='price' and not (select is_default from locations where id=l) then
  insert into branch_stock(location_id,product_id,variant_id,price) values(l,p,v,nullif(d->>'price','')::numeric)
  on conflict(location_id,product_id,variant_id) do update set price=excluded.price;
  return;
 end if;
 if tracked is not true or coalesce(n,0)=0 then raise exception 'Invalid quantity'; end if;
 if op='transfer' and n>0 and dest<>l and exists(select from locations where id=dest and shop_id=s and is_active) then
  q:=branch_delta(l,p,v,-n);
  insert into inventory_logs(shop_id,location_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type,notes)
   values(s,l,p,v,x.id,'transfer',-n,q+n,q,ref,'transfer','To '||(select name from locations where id=dest));
  q:=branch_delta(dest,p,v,n);
  insert into inventory_logs(shop_id,location_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type,notes)
   values(s,dest,p,v,x.id,'transfer',n,q-n,q,ref,'transfer','From '||(select name from locations where id=l));
 elsif op='adjust' and l=staff_location(s,x.id) then
  q:=branch_delta(l,p,v,n);
  insert into inventory_logs(shop_id,location_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,notes)
   values(s,l,p,v,x.id,coalesce((d->>'reason')::stock_movement,'adjustment'),n,q-n,q,d->>'notes');
 else raise exception 'Check the selected locations and quantity'; end if;
end $$;
revoke all on function public.branch_context(),public.branch_action(text,jsonb) from public,anon;
grant execute on function public.branch_context(),public.branch_action(text,jsonb) to authenticated;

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
 o.location_id:=coalesce(o.location_id,(select id from locations where shop_id=o.shop_id and is_default and is_active));
 if o.location_id is null or o.location_id is distinct from staff_location(o.shop_id,o.user_id) then raise exception 'Return to the original location before checkout'; end if;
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
 insert into orders(location_id,checkout_key,checkout_payload,completed_at,points_earned,shop_id,user_id,customer_id,order_number,status,subtotal,discount_amount,discount_type,discount_value,
   tax_amount,total,coupon_id,coupon_code,coupon_discount,points_redeemed,points_discount,payment_method,payment_status,amount_paid,change_amount)
 values(o.location_id,o.checkout_key,jsonb_build_array(p_order,p_items,p_payments),coalesce(o.completed_at,now()),earned,o.shop_id,o.user_id,o.customer_id,o.order_number,'completed',o.subtotal,o.discount_amount,o.discount_type,o.discount_value,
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
     if not (select is_default from locations where id=o.location_id) and i.unit_price is distinct from coalesce(
       (select price from branch_stock where location_id=o.location_id and product_id=i.product_id and variant_id is not distinct from i.variant_id),
       (select selling_price from product_variants where id=i.variant_id),
       (select selling_price from products where id=i.product_id)) then raise exception 'Branch price changed. Reload the register'; end if;
     if tracked then
       remaining:=branch_delta(o.location_id,i.product_id,i.variant_id,-i.quantity);
       insert into inventory_logs(location_id,shop_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type)
       values(o.location_id,o.shop_id,i.product_id,i.variant_id,o.user_id,'sale',-i.quantity,remaining+i.quantity,remaining,o.id,'order');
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
 if not found or o.location_id is distinct from staff_location(p_shop,p_user) or o.status not in ('completed','partially_refunded') then raise exception 'Order unavailable for refund'; end if;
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
       remaining:=branch_delta(o.location_id,item.product_id,item.variant_id,qty);
       insert into inventory_logs(location_id,shop_id,product_id,variant_id,user_id,movement_type,quantity,quantity_before,quantity_after,reference_id,reference_type)
         values(o.location_id,p_shop,item.product_id,item.variant_id,p_user,'return',qty,remaining-qty,remaining,p_order,'refund');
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

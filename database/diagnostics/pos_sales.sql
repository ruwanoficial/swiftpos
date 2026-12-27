-- Read-only. Change the shop slug below if necessary.
-- The list includes both receipts and stock deductions that reference no matching receipt.
with merchant as (
  select id, timezone from public.shops where slug = 'newline-computers'
), receipts as (
  select o.shop_id, o.id, o.order_number, o.status, o.total, o.change_amount,
         coalesce(o.completed_at,o.created_at) as sold_at,
         o.completed_at is null as missing_completion_time
    from public.orders o join merchant m on m.id=o.shop_id
), stock as (
  select l.shop_id,l.reference_id, min(l.created_at) as logged_at,
         sum(-l.quantity) as units_deducted
    from public.inventory_logs l join merchant m on m.id=l.shop_id
   where l.movement_type='sale' and l.reference_type='order'
   group by l.shop_id,l.reference_id
), lines as (
  select i.shop_id,i.order_id,sum(i.quantity) as units
    from public.order_items i join merchant m on m.id=i.shop_id
   group by i.shop_id,i.order_id
), paid as (
  select p.shop_id,p.order_id,sum(p.amount) as tendered
    from public.payments p join merchant m on m.id=p.shop_id
   where p.status='completed' group by p.shop_id,p.order_id
)
select coalesce(o.sold_at,s.logged_at) at time zone coalesce(m.timezone,'Asia/Colombo') as local_time,
       o.order_number, o.status, o.total, p.tendered-coalesce(o.change_amount,0) as net_payment,
       i.units, s.units_deducted, coalesce(o.id,s.reference_id) as reference_id,
       case when o.id is null then 'Stock movement without matching receipt'
            when o.status <> 'completed' then 'Check order status'
            when i.units is null then 'Missing line items'
            when p.tendered is null then 'No completed payment'
            when p.tendered-coalesce(o.change_amount,0) <> o.total then 'Check payment amount'
            when o.missing_completion_time then 'Saved with creation time only'
            else 'Saved' end as finding
  from receipts o full join stock s on o.id=s.reference_id and o.shop_id=s.shop_id
  join merchant m on m.id=coalesce(o.shop_id,s.shop_id)
  left join lines i on i.order_id=o.id and i.shop_id=o.shop_id
  left join paid p on p.order_id=o.id and p.shop_id=o.shop_id
 order by local_time desc limit 100;

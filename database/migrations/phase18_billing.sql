-- SwiftPOS subscriptions only. No public file bucket or public slip URLs.
begin;
create table if not exists public.billing_bank (
 id int primary key check(id=1), bank text not null, holder text not null,
 account text not null, branch text not null default '', enabled boolean not null default false,
 revision uuid not null default gen_random_uuid()
);
create table if not exists public.billing_transfers (
 id uuid primary key default gen_random_uuid(),
 shop_id uuid not null references public.shops(id) on delete cascade,
 submitted_by uuid not null, created_at timestamptz not null default now(),
 plan text not null check(plan in ('starter','pro','enterprise')),
 amount numeric(10,2) not null check(amount>0),
 method text not null check(method in ('bank_transfer','cash')),
 reference text not null, bank_snapshot jsonb,
 slip text check(length(slip)<=2796204), mime text,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 reviewed_by uuid, reviewed_at timestamptz, note text, paid_until timestamptz
);
create unique index if not exists billing_one_pending on public.billing_transfers(shop_id) where status='pending';
create unique index if not exists billing_reference_once on public.billing_transfers(method,lower(trim(reference))) where status='approved';
create index if not exists billing_latest on public.billing_transfers(created_at desc);
alter table public.billing_bank enable row level security;
alter table public.billing_transfers enable row level security;
revoke all on public.billing_bank,public.billing_transfers from public,anon,authenticated;
grant select,insert,update on public.billing_bank,public.billing_transfers to service_role;

create or replace function public.review_billing_transfer(
 p_id uuid,p_reviewer uuid,p_approve boolean,p_note text,p_limits jsonb
) returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare
 t billing_transfers%rowtype; s subscriptions%rowtype; next_plan subscriptions.plan%type;
 until_date timestamptz; start_date timestamptz:=now();
begin
 select * into t from billing_transfers where id=p_id and status='pending' for update;
 if not found then raise exception 'Already reviewed'; end if;
 if p_approve then
   next_plan:=t.plan;
   select * into s from subscriptions where shop_id=t.shop_id for update;
   if not found then raise exception 'Subscription missing'; end if;
   if s.plan=next_plan and s.status='active' and s.current_period_end>now() then
     start_date:=s.current_period_end;
   end if;
   until_date:=start_date+interval '1 month';
   update subscriptions set plan=next_plan,status='active',trial_ends_at=null,
     current_period_start=case when start_date>now() then s.current_period_start else now() end,
     current_period_end=until_date,monthly_price=t.amount,
     max_products=(p_limits->>'max_products')::int,max_staff=(p_limits->>'max_staff')::int,
     max_locations=(p_limits->>'max_locations')::int,storefront_allowed=true,quotation_allowed=true,
     updated_at=now() where shop_id=t.shop_id;
 end if;
 update billing_transfers set status=case when p_approve then 'approved' else 'rejected' end,
   reviewed_by=p_reviewer,reviewed_at=now(),note=p_note,paid_until=until_date where id=t.id;
end $$;
revoke all on function public.review_billing_transfer(uuid,uuid,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.review_billing_transfer(uuid,uuid,boolean,text,jsonb) to service_role;
notify pgrst,'reload schema';
commit;

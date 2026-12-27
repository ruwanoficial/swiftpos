-- Requires phase 18. Run before deploying the new registration policy.
-- Only trial subscriptions created after installation enter automatic cleanup.
begin;
alter table public.subscriptions
  -- Older installations can have the timestamp trigger without its column.
  add column if not exists updated_at timestamptz default now(),
  alter column trial_ends_at set default now() + interval '72 hours',
  add column if not exists trial_delete_at timestamptz;

-- A previously submitted transfer keeps its original amount in the ledger.
-- Normalize the recurring subscription rate even if an old slip is approved later.
create or replace function public.apply_subscription_policy() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if new.plan = 'starter' then new.monthly_price := 1490; end if;
  if new.plan is distinct from 'trial' then
    new.trial_delete_at := null;
  elsif tg_op = 'INSERT' then
    new.trial_ends_at := now() + interval '72 hours';
    new.trial_delete_at := new.trial_ends_at + interval '168 hours';
  elsif old.trial_delete_at is not null and old.plan = 'trial' then
    new.trial_delete_at := new.trial_ends_at + interval '168 hours';
  else
    new.trial_delete_at := null;
  end if;
  return new;
end $$;
drop trigger if exists subscription_policy on public.subscriptions;
create trigger subscription_policy before insert or update on public.subscriptions
for each row execute function public.apply_subscription_policy();

update public.subscriptions set monthly_price = 1490
 where plan = 'starter' and monthly_price is distinct from 1490;
create index if not exists due_trial_shops on public.subscriptions(trial_delete_at)
 where trial_delete_at is not null;

-- Existing tabs and offline clients must also respect the end of a trial.
create or replace function public.check_trial_sale() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if exists(select from subscriptions where shop_id=new.shop_id
            and plan='trial' and trial_ends_at<=now()) then
    raise exception 'Trial expired. Upgrade before accepting sales.';
  end if;
  return new;
end $$;
drop trigger if exists check_trial_sale on public.orders;
create trigger check_trial_sale before insert on public.orders
for each row execute function public.check_trial_sale();
drop trigger if exists check_trial_sale on public.storefront_orders;
create trigger check_trial_sale before insert on public.storefront_orders
for each row execute function public.check_trial_sale();

-- Only the scheduled server task can execute this. Lock the parent first so
-- a concurrent payment submission (FK key-share lock) cannot be overlooked.
create or replace function public.cleanup_expired_trials()
returns integer language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  candidate uuid;
  removed integer:=0;
begin
  for candidate in
    select h.id from shops h join subscriptions s on s.shop_id=h.id
    where s.plan='trial' and s.trial_delete_at <= now()
    order by s.trial_delete_at,h.id
    for update of h skip locked
  loop
    perform 1 from subscriptions s
      where s.shop_id=candidate and s.plan='trial' and s.status in ('active','expired')
        and s.trial_delete_at<=now()
        and s.trial_ends_at<=now()-interval '168 hours'
        and s.created_at<=now()-interval '240 hours'
        and s.monthly_price=0 and s.payhere_subscription_id is null
      for update skip locked;
    if not found then continue; end if;
    if exists(select from billing_transfers where shop_id=candidate
              and status in ('pending','approved')) then continue; end if;
    delete from shops where id=candidate;
    if found then removed:=removed+1; end if;
  end loop;
  return removed;
end $$;
revoke all on function public.cleanup_expired_trials() from public,anon,authenticated;
grant execute on function public.cleanup_expired_trials() to service_role;
notify pgrst, 'reload schema';
commit;

begin;
-- Only the server may run this operation. Never infer ownership from a shop contact email.
create or replace function public.delete_shop_with_logins(p_shop uuid,p_slug text,p_admin text)
returns boolean language plpgsql security definer set search_path='' as $$
declare
 members uuid[];
begin
 if nullif(trim(p_admin),'') is null then raise exception 'Missing protected admin'; end if;
 perform 1 from public.shops where id=p_shop and slug=p_slug for update;
 if not found then return false; end if;
 members := array(select id from public.users where shop_id=p_shop order by id for update);
 delete from public.shops where id=p_shop;
 if not found then return false; end if;
 -- The shop FK detaches staff. Removing the auth identity cascades to their POS profile.
 delete from auth.users a
 where a.id=any(members) and lower(a.email)<>lower(trim(p_admin))
 and not exists(select from public.users u where u.id=a.id and u.shop_id is not null)
 and not exists(select from public.storefront_orders o where o.buyer_id=a.id and o.shop_id<>p_shop);
 return true;
end $$;
revoke all on function public.delete_shop_with_logins(uuid,text,text) from public,anon,authenticated;
grant execute on function public.delete_shop_with_logins(uuid,text,text) to service_role;

-- Retire the old cleanup path so a scheduled run cannot leave detached logins.
drop function if exists public.cleanup_expired_trials();
create or replace function public.cleanup_expired_trials(p_admin text)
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
    if public.delete_shop_with_logins(candidate,(select slug from shops where id=candidate),p_admin) then removed:=removed+1; end if;
  end loop;
  return removed;
end $$;
revoke all on function public.cleanup_expired_trials(text) from public,anon,authenticated;
grant execute on function public.cleanup_expired_trials(text) to service_role;
notify pgrst, 'reload schema';
commit;

begin;
create table if not exists public.signup_checks (
 challenge text primary key,
 recipient text not null,
 network text not null,
 proof text not null,
 issued_at timestamptz not null default now(),
 attempts smallint not null default 0,
 closed boolean not null default false
);
create index if not exists signup_checks_recipient on public.signup_checks(recipient,issued_at);
create index if not exists signup_checks_network on public.signup_checks(network,issued_at);
create index if not exists signup_checks_expiry on public.signup_checks(issued_at);
alter table public.signup_checks enable row level security;
revoke all on public.signup_checks from public,anon,authenticated;

create or replace function public.start_signup_check(p_challenge text,p_recipient text,p_network text,p_proof text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(31,hashtext(p_network));
 perform pg_advisory_xact_lock(32,hashtext(p_recipient));
 delete from public.signup_checks where issued_at < now()-interval '1 hour';
 if exists(select from public.signup_checks where recipient=p_recipient and issued_at>now()-interval '60 seconds')
 or (select count(*) from public.signup_checks where recipient=p_recipient)>=5
 or (select count(*) from public.signup_checks where network=p_network)>=25 then
   return false;
 end if;
 update public.signup_checks set closed=true where recipient=p_recipient and not closed;
 insert into public.signup_checks(challenge,recipient,network,proof) values(p_challenge,p_recipient,p_network,p_proof);
 return true;
end; $$;

create or replace function public.finish_signup_check(p_challenge text,p_recipient text,p_proof text)
returns boolean language plpgsql security definer set search_path='' as $$
declare accepted boolean;
begin
 update public.signup_checks set attempts=attempts+1, closed=(proof=p_proof or attempts>=4)
 where challenge=p_challenge and recipient=p_recipient and not closed
 and issued_at>now()-interval '10 minutes' and attempts<5
 returning proof=p_proof into accepted;
 return coalesce(accepted,false);
end; $$;
revoke all on function public.start_signup_check(text,text,text,text),public.finish_signup_check(text,text,text) from public,anon,authenticated;
grant execute on function public.start_signup_check(text,text,text,text),public.finish_signup_check(text,text,text) to service_role;
notify pgrst, 'reload schema';
commit;

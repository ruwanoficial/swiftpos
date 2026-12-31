begin;
create table if not exists public.platform_visits(
 day date not null,
 visitor uuid not null,
 page text not null,
 device text not null,
 source text not null,
 views integer not null default 1,
 last_seen timestamptz not null default now(),
 primary key(day,visitor,page)
);
alter table public.platform_visits enable row level security;
revoke all on public.platform_visits from public,anon,authenticated;
grant select,insert,update,delete on public.platform_visits to service_role;

create or replace function public.record_platform_visit(p_id uuid,p_page text,p_source text,p_device text)
returns void language plpgsql security invoker set search_path='' as $$
declare today date:=(now() at time zone 'Asia/Colombo')::date;
begin
 delete from public.platform_visits where day<today-29;
 insert into public.platform_visits as v(day,visitor,page,source,device)
 values(today,p_id,p_page,p_source,p_device)
 on conflict(day,visitor,page) do update set views=v.views+1,last_seen=now()
 where v.last_seen<now()-interval '3 seconds';
end $$;

create or replace function public.platform_traffic(p_days integer)
returns jsonb language sql stable security invoker set search_path='' as $$
 with visits as (
 select * from public.platform_visits
 where day>=(now() at time zone 'Asia/Colombo')::date-least(greatest(p_days,1),30)+1
 ), daily as (
 select day,count(distinct visitor) visitors,sum(views) views from visits group by day
 )
 select jsonb_build_object(
 'daily',(select jsonb_object_agg(day,jsonb_build_object('visitors',visitors,'views',views)) from daily),
 'recent',(select count(distinct visitor) from public.platform_visits where last_seen>=now()-interval '5 minutes'),
 'pages',(select jsonb_object_agg(page,n) from (select page,sum(views)n from visits group by page) a),
 'devices',(select jsonb_object_agg(device,n) from (select device,sum(views)n from visits group by device) a),
 'sources',(select jsonb_object_agg(source,n) from (select source,sum(views)n from visits group by source) a)
 )
$$;
revoke all on function public.record_platform_visit(uuid,text,text,text),public.platform_traffic(integer) from public,anon,authenticated;
grant execute on function public.record_platform_visit(uuid,text,text,text),public.platform_traffic(integer) to service_role;
notify pgrst,'reload schema';
commit;

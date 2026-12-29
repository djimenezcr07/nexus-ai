begin;
create table if not exists public.reports (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 64),
  report jsonb not null check (octet_length(report::text) < 65536 and report ? 'id' and report->>'id' = id),
  created_at timestamptz not null default now(),
  primary key (owner,id)
);
alter table public.reports enable row level security;
revoke all on public.reports from public, anon, authenticated;
grant select,insert,delete on public.reports to authenticated;
drop policy if exists own_reports on public.reports;
create policy own_reports on public.reports for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

create table if not exists public.daily_quota (
  day date not null,
  actor text not null,
  used int not null default 0,
  primary key (day,actor)
);
alter table public.daily_quota enable row level security;
revoke all on public.daily_quota from anon, authenticated;
create or replace function public.reserve_research(visitor text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'utc')::date;
begin
  if visitor is null or visitor !~ '^(guest|user):[a-f0-9-]{36}$' then return false; end if;
  insert into public.daily_quota(day,actor) values (today,'global'),(today,visitor)
    on conflict do nothing;
  -- Serialize reservations for the same UTC day before checking either balance.
  perform 1 from public.daily_quota where day=today and actor='global' for update;
  if exists (select 1 from public.daily_quota where day=today and
     ((actor='global' and used>=10) or (actor=visitor and used>=5))) then
     return false;
  end if;
  update public.daily_quota set used=used+1 where day=today and actor in ('global',visitor);
  return true;
end;
$$;
revoke execute on function public.reserve_research(text) from public, anon, authenticated;
grant execute on function public.reserve_research(text) to service_role;
commit;

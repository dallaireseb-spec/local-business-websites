-- Visitor stats for Jack's site. Run once in the SQL editor of HIS OWN Supabase project.
-- Visitors can only call track(); nobody can read or write the tables directly.
-- Only the accounts listed in public.owners can read the numbers, through site_stats().

create table public.owners (user_id uuid primary key references auth.users (id) on delete cascade);
create table public.events (
  id bigint generated always as identity primary key,
  visitor uuid not null,          -- random id, replaced every day in the visitor's browser
  kind text not null,             -- view, play, book, email, phone, instagram
  path text not null,
  detail text,                    -- view: where they came from; play: which video
  created_at timestamptz not null default now()
);
create index events_at on public.events (created_at);
alter table public.owners enable row level security;
alter table public.events enable row level security;
revoke all on public.owners, public.events from public, anon, authenticated;

create function public.track(p_visitor uuid, p_kind text, p_path text, p_detail text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor is null or p_kind is null or p_kind not in ('view', 'play', 'book', 'email', 'phone', 'instagram') then return; end if;
  -- a flood of fake visits stops counting instead of filling the database
  if (select count(*) from public.events where created_at > now() - interval '1 hour') >= 3000 then return; end if;
  insert into public.events (visitor, kind, path, detail)
  values (p_visitor, p_kind, left(coalesce(p_path, '/'), 120), left(nullif(p_detail, ''), 120));
  if random() < 0.01 then delete from public.events where created_at < now() - interval '25 months'; end if;
end $$;

create function public.site_stats(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'America/Toronto')::date;
  n int := greatest(1, least(coalesce(p_days, 30), 365));
  since timestamptz := (today - (n - 1))::timestamp at time zone 'America/Toronto';
begin
  if not exists (select 1 from public.owners o where o.user_id = (select auth.uid())) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return (
    with e as (select *, (created_at at time zone 'America/Toronto')::date as day from public.events where created_at >= since),
    v as (select * from e where kind = 'view'),
    per_day as (select day, count(distinct visitor) as visitors, count(*) as views from v group by day)
    select jsonb_build_object(
      'visitors', (select count(distinct visitor) from v),
      'views', (select count(*) from v),
      'today', (select count(distinct visitor) from v where day = today),
      'before', (select count(distinct visitor) from public.events
                 where kind = 'view' and created_at < since and created_at >= since - make_interval(days => n)),
      'plays', (select count(*) from e where kind = 'play'),
      'actions', (select coalesce(jsonb_object_agg(kind, c), '{}') from
                 (select kind, count(distinct visitor) as c from e where kind not in ('view', 'play') group by kind) x),
      'contacts', (select count(distinct visitor) from e where kind in ('book', 'email', 'phone')),
      'daily', (select jsonb_agg(jsonb_build_object('day', d::date, 'visitors', coalesce(p.visitors, 0), 'views', coalesce(p.views, 0)) order by d)
                from generate_series((today - (n - 1))::timestamp, today::timestamp, interval '1 day') d
                left join per_day p on p.day = d::date),
      'videos', (select coalesce(jsonb_agg(x), '[]') from
                 (select coalesce(detail, '?') as name, count(distinct visitor) as people, count(*) as n
                  from e where kind = 'play' group by 1 order by 2 desc, 3 desc limit 12) x),
      'pages', (select coalesce(jsonb_agg(x), '[]') from
                 (select path as name, count(distinct visitor) as people, count(*) as n from v group by 1 order by 2 desc, 3 desc limit 10) x),
      'sources', (select coalesce(jsonb_agg(x), '[]') from
                 (select coalesce(detail, '') as name, count(distinct visitor) as people from v
                  where detail is distinct from 'same site' group by 1 order by 2 desc limit 10) x)
    ));
end $$;

revoke execute on function public.track(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.site_stats(int) from public, anon, authenticated;
grant execute on function public.track(uuid, text, text, text) to anon, authenticated;
grant execute on function public.site_stats(int) to authenticated;

-- AFTER sign-ups are switched off and the two logins (Seb and Jack) are made in Authentication > Users:
-- insert into public.owners select id from auth.users on conflict do nothing;

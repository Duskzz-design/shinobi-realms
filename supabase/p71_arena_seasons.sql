-- v0.34.1 (16 Dec 2026), backlog item 27: Arena seasons. Each calendar month (UK time) is a season, ranked per rank by Arena points
-- (the monthly board that already exists). The first time a top-10 ninja opens the game after the month ends they claim their prize:
-- 1st 20,000 ryo, 2nd 12,000, 3rd 8,000, 4th-10th 3,000 (Chunin x2, Jonin x4, like the daily prizes), and the winner of each rank
-- gets a title such as "Jonin Arena Champion, Dec 2026". One claim per ninja per season. Safe to run twice.
create table if not exists public.arena_season_payouts (
  user_id uuid not null references public.characters(user_id) on delete cascade,
  season date not null,
  rank text not null,
  place int not null,
  ryo int not null,
  title text,
  paid_at timestamptz not null default now(),
  primary key (user_id, season));
alter table public.arena_season_payouts enable row level security;

create or replace function public.arena_season_claim() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare uid uuid := auth.uid(); c public.characters; m0 date := (date_trunc('month', public.london_day(now())) - interval '1 month')::date;
  s timestamptz; e timestamptz; r record; prize int; mult int; ttl text;
begin
  select * into c from public.characters where user_id = uid;
  if not found then return jsonb_build_object('claimed', false); end if;
  if exists (select 1 from public.arena_season_payouts where user_id = uid and season = m0) then return jsonb_build_object('claimed', false); end if;
  s := m0::timestamp at time zone 'Europe/London'; e := (m0 + interval '1 month')::timestamp at time zone 'Europe/London';
  -- the ninja's best finish across the ranks they fought in that month
  select x.rank, x.pl into r from (
    select b.user_id, b.rank, rank() over (partition by b.rank order by b.pts desc, b.last asc) pl from (
      select l.user_id, l.rank, sum(l.points) pts, max(l.at) last from public.arena_log l
       where l.at >= s and l.at < e and l.rank in ('Genin', 'Chunin', 'Jonin') group by l.user_id, l.rank having sum(l.points) > 0) b) x
   where x.user_id = uid order by x.pl, (x.rank = 'Jonin') desc, (x.rank = 'Chunin') desc limit 1;
  if not found or r.pl > 10 then
    insert into public.arena_season_payouts (user_id, season, rank, place, ryo) values (uid, m0, coalesce(r.rank, '-'), coalesce(r.pl, 0), 0) on conflict do nothing;
    return jsonb_build_object('claimed', false);
  end if;
  mult := case r.rank when 'Jonin' then 4 when 'Chunin' then 2 else 1 end;
  prize := mult * case when r.pl = 1 then 20000 when r.pl = 2 then 12000 when r.pl = 3 then 8000 else 3000 end;
  ttl := case when r.pl = 1 then r.rank || ' Arena Champion, ' || to_char(m0, 'Mon YYYY') else null end;
  insert into public.arena_season_payouts (user_id, season, rank, place, ryo, title) values (uid, m0, r.rank, r.pl, prize, ttl) on conflict do nothing;
  update public.characters set ryo = characters.ryo + prize,
    titles = case when ttl is not null then coalesce(titles, '[]'::jsonb) || to_jsonb(ttl) else titles end where user_id = uid;
  return jsonb_build_object('claimed', true, 'season', to_char(m0, 'FMMonth YYYY'), 'rank', r.rank, 'place', r.pl, 'ryo', prize, 'title', ttl,
    'new_ryo', (select ch.ryo from public.characters ch where ch.user_id = uid));
end $f$;
revoke all on function public.arena_season_claim() from public, anon;
grant execute on function public.arena_season_claim() to authenticated;

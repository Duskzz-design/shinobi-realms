-- v0.34.0 (16 Dec 2026), backlog item 23: clan leaderboard. Every clan's score for a week (Monday to Sunday, UK time) is the number of
-- fights its members won that week (missions, quests, lessons; a member counts from the day they joined). The top 3 clans of the last
-- finished week (with at least 5 wins) are paid into their clan bank the first time anyone looks: 1st 6,000, 2nd 4,000, 3rd 2,000 ryo.
-- Players only see it through the function below. Safe to run twice.
create table if not exists public.clan_lb_payouts (
  clan uuid not null references public.clans(id) on delete cascade,
  week date not null,
  place int not null,
  ryo int not null,
  paid_at timestamptz not null default now(),
  primary key (clan, week));
alter table public.clan_lb_payouts enable row level security;

create or replace function public.clan_week_scores(p_from date) returns table (clan uuid, score bigint)
 language sql stable security definer set search_path to ''
as $f$
  select m.clan, count(*)::bigint from public.battles b
    join public.clan_members m on m.user_id = b.user_id
   where b.status = 'won'
     and b.updated_at >= greatest((p_from::timestamp at time zone 'Europe/London'), m.joined_at)
     and b.updated_at < ((p_from + 7)::timestamp at time zone 'Europe/London')
   group by m.clan
$f$;
revoke all on function public.clan_week_scores(date) from public, anon, authenticated;

create or replace function public.clan_leaderboard() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare uid uuid := auth.uid(); wk date := public.clan_week_start(); lw date := public.clan_week_start() - 7; mine uuid;
  prize int[] := array[6000, 4000, 2000]; r record; place int := 0; this_w jsonb; last_w jsonb;
begin
  select clan into mine from public.clan_members where user_id = uid;
  -- pay last week's top 3 once
  for r in select s.clan, s.score from public.clan_week_scores(lw) s join public.clans k on k.id = s.clan where s.score >= 5 order by s.score desc, k.created_at asc limit 3 loop
    place := place + 1;
    insert into public.clan_lb_payouts (clan, week, place, ryo) values (r.clan, lw, place, prize[place]) on conflict do nothing;
    if found then
      update public.clans set bank = bank + prize[place] where id = r.clan;
      insert into public.clan_log (clan, text) values (r.clan, format('Clan leaderboard: place %s last week with %s wins. +%s ryo to the clan bank.', place, r.score, prize[place]));
    end if;
  end loop;
  select coalesce(jsonb_agg(x order by (x->>'score')::int desc, x->>'created'), '[]'::jsonb) into this_w from (
    select jsonb_build_object('clan', k.id, 'name', k.name, 'tag', k.tag, 'emblem', k.emblem, 'size', (select count(*) from public.clan_members z where z.clan = k.id), 'score', s.score, 'created', k.created_at) x
    from public.clan_week_scores(wk) s join public.clans k on k.id = s.clan order by s.score desc, k.created_at asc limit 10) t;
  select coalesce(jsonb_agg(x order by (x->>'score')::int desc, x->>'created'), '[]'::jsonb) into last_w from (
    select jsonb_build_object('clan', k.id, 'name', k.name, 'tag', k.tag, 'emblem', k.emblem, 'size', (select count(*) from public.clan_members z where z.clan = k.id), 'score', s.score, 'created', k.created_at) x
    from public.clan_week_scores(lw) s join public.clans k on k.id = s.clan order by s.score desc, k.created_at asc limit 10) t;
  return jsonb_build_object('mine', mine, 'this_week', this_w, 'last_week', last_w, 'week_ends', wk + 7, 'prizes', to_jsonb(prize));
end $f$;
revoke all on function public.clan_leaderboard() from public, anon;
grant execute on function public.clan_leaderboard() to authenticated;

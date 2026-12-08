-- v0.20.0 (8 Dec 2026): daily login rewards (7-day growing cycle) and achievements (badges with ryo prizes).
-- CEO choices: 7-day cycle, missing a day restarts the week; achievements give profile badges and a one-off ryo prize.

-- ---------- daily rewards ----------
alter table public.characters add column if not exists daily_day int not null default 0;
alter table public.characters add column if not exists daily_last date;

-- what day p_day (1-7) of the week gives. Ryo grows with level (base = a Deluxe Ramen); materials follow rank.
create or replace function public.daily_reward(p_day int, p_level int, p_rank text) returns jsonb
 language plpgsql immutable set search_path to ''
as $f$
declare base int := 20 + 8 * greatest(1, p_level);
  t text[] := case p_rank when 'Jonin' then array['chakra_ore','thunder_hide','moonpetal'] when 'Chunin' then array['steel_ore','hide','blossom'] else array['iron_ore','leather','herb'] end;
  each_n int; m jsonb := '{}'::jsonb; k text;
begin
  each_n := case p_day when 2 then 2 when 4 then 3 when 6 then 3 when 7 then 4 else 0 end;
  if each_n > 0 then foreach k in array t loop m := m || jsonb_build_object(k, each_n); end loop; end if;
  if p_day = 6 then m := m || jsonb_build_object('blast_powder', 2); end if;
  return jsonb_build_object('day', p_day,
    'ryo', case p_day when 1 then base when 3 then base * 2 when 5 then base * 3 when 7 then base * 6 else 0 end,
    'materials', m);
end $f$;

-- claim today's reward (London day). Missing a day restarts the week at day 1.
create or replace function public.daily_claim() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; d date := public.london_day(now()); nd int; r jsonb; k text; n int; bag jsonb; wk jsonb := '[]'::jsonb; i int;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then return null; end if;
  if c.daily_last = d then
    for i in 1..7 loop wk := wk || public.daily_reward(i, c.level, c.rank); end loop;
    return jsonb_build_object('claimed', false, 'day', c.daily_day, 'week', wk);
  end if;
  nd := case when c.daily_last = d - 1 then c.daily_day % 7 + 1 else 1 end;
  r := public.daily_reward(nd, c.level, c.rank);
  bag := coalesce(c.materials, '{}'::jsonb);
  for k, n in select key, value::int from jsonb_each_text(r->'materials') loop bag := public.mat_add(bag, k, n); end loop;
  update public.characters set ryo = ryo + (r->>'ryo')::int, materials = bag, daily_day = nd, daily_last = d where user_id = c.user_id;
  if nd = 7 then perform public.award_badge(c.user_id, 'devoted'); end if;
  for i in 1..7 loop wk := wk || public.daily_reward(i, c.level, c.rank); end loop;
  return jsonb_build_object('claimed', true, 'day', nd, 'reward', r, 'week', wk, 'restarted', c.daily_last is not null and c.daily_last < d - 1 and c.daily_day > 0);
end $f$;
revoke all on function public.daily_claim() from public, anon;
grant execute on function public.daily_claim() to authenticated;

-- ---------- achievements ----------
-- every badge can carry a one-off ryo prize (0 for the older badges)
create table if not exists public.achievements (id text primary key, ryo int not null default 0);
alter table public.achievements enable row level security;
drop policy if exists achievements_read on public.achievements;
create policy achievements_read on public.achievements for select using (true);
insert into public.achievements (id, ryo) values
  ('rank_genin', 300), ('rank_chunin', 1000), ('rank_jonin', 3000),
  ('level_20', 800), ('level_40', 2500),
  ('fights_10', 200), ('fights_100', 1000), ('fights_500', 4000),
  ('duel_1', 300), ('duel_25', 1500),
  ('quest_1', 800), ('boss_1', 1000), ('beast_tamer', 500),
  ('smith_5', 500), ('smith_15', 3000), ('devoted', 1000)
on conflict (id) do update set ryo = excluded.ryo;

-- badges earned from now on start unseen, so the game can announce them once. Older ones count as seen.
alter table public.badges add column if not exists seen boolean not null default true;
alter table public.badges alter column seen set default false;

-- award a badge once; the first time, pay its ryo prize
create or replace function public.award_badge(p_user uuid, p_badge text) returns void
 language plpgsql security definer set search_path to ''
as $f$
declare got int; prize int;
begin
  insert into public.badges (user_id, badge, seen) values (p_user, p_badge, false) on conflict do nothing;
  get diagnostics got = row_count;
  if got > 0 then
    select ryo into prize from public.achievements where id = p_badge;
    if coalesce(prize, 0) > 0 then update public.characters set ryo = ryo + prize where user_id = p_user; end if;
  end if;
end $f$;
revoke all on function public.award_badge(uuid, text) from public, anon, authenticated;

-- check every achievement for the signed-in ninja, then return (and mark seen) the ones not yet announced
create or replace function public.check_achievements() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; uid uuid := auth.uid(); wins int; duels int; out jsonb;
begin
  select * into c from public.characters where user_id = uid;
  if not found then return '[]'::jsonb; end if;
  if c.rank in ('Genin','Chunin','Jonin') then perform public.award_badge(uid, 'rank_genin'); end if;
  if c.rank in ('Chunin','Jonin') then perform public.award_badge(uid, 'rank_chunin'); end if;
  if c.rank = 'Jonin' then perform public.award_badge(uid, 'rank_jonin'); end if;
  if c.level >= 20 then perform public.award_badge(uid, 'level_20'); end if;
  if c.level >= 40 then perform public.award_badge(uid, 'level_40'); end if;
  select count(*) into wins from public.battles where user_id = uid and status = 'won';
  if wins >= 10 then perform public.award_badge(uid, 'fights_10'); end if;
  if wins >= 100 then perform public.award_badge(uid, 'fights_100'); end if;
  if wins >= 500 then perform public.award_badge(uid, 'fights_500'); end if;
  select count(*) into duels from public.duels where winner = uid and status = 'over';
  if duels >= 1 then perform public.award_badge(uid, 'duel_1'); end if;
  if duels >= 25 then perform public.award_badge(uid, 'duel_25'); end if;
  if exists (select 1 from jsonb_each(coalesce(c.quests, '{}'::jsonb)) q where (q.value->>'done')::boolean) then perform public.award_badge(uid, 'quest_1'); end if;
  if exists (select 1 from jsonb_each_text(coalesce(c.trophies, '{}'::jsonb)) t where t.value ~ '^\d+$' and t.value::int > 0) then perform public.award_badge(uid, 'boss_1'); end if;
  if exists (select 1 from jsonb_array_elements_text(coalesce(c.scrolls, '[]'::jsonb)) s where s like 'summon\_%') then perform public.award_badge(uid, 'beast_tamer'); end if;
  if public.craft_level(coalesce(c.craft_xp, 0)) >= 5 then perform public.award_badge(uid, 'smith_5'); end if;
  if public.craft_level(coalesce(c.craft_xp, 0)) >= 15 then perform public.award_badge(uid, 'smith_15'); end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', b.badge, 'ryo', coalesce(a.ryo, 0)) order by b.earned_at), '[]'::jsonb) into out
    from public.badges b left join public.achievements a on a.id = b.badge where b.user_id = uid and not b.seen;
  update public.badges set seen = true where user_id = uid and not seen;
  return jsonb_build_object('new', out, 'ryo', (select ryo from public.characters where user_id = uid));
end $f$;
revoke all on function public.check_achievements() from public, anon;
grant execute on function public.check_achievements() to authenticated;

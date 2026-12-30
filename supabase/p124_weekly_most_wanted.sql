-- p124 (v0.67.0, 30 Dec 2026): Weekly Most Wanted (mid-game variety stage 3).
-- Catch 5 Wanted Posters in a week (Monday to Sunday, London time) and that week's named Most Wanted boss steps out.
-- Beat him once for a big payout (about 2 missions of XP and ryo, plus a haul of materials). Resets Monday.
-- Posters are counted by a trigger on bounty_done so battle_finish's poster code stays untouched.
-- Safe to run twice.

alter table public.characters add column if not exists mw_week date;
alter table public.characters add column if not exists mw_caught int not null default 0;
alter table public.characters add column if not exists mw_claimed boolean not null default false;

create or replace function public.mw_week_start(p_t timestamptz default now()) returns date
language sql stable set search_path = '' as $f$ select date_trunc('week', public.london_day(p_t)::timestamp)::date $f$;

-- count each newly caught Wanted Poster towards this week's five
create or replace function public.mw_count_poster() returns trigger
language plpgsql set search_path = '' as $f$
declare wk date := public.mw_week_start(now()); lo int := case when old.bounty_day is not distinct from new.bounty_day
  then jsonb_array_length(coalesce(old.bounty_done, '[]'::jsonb)) else 0 end; hi int := jsonb_array_length(coalesce(new.bounty_done, '[]'::jsonb));
begin
  if hi > lo then
    if new.mw_week is distinct from wk then new.mw_week := wk; new.mw_caught := 0; new.mw_claimed := false; end if;
    new.mw_caught := new.mw_caught + (hi - lo);
  end if;
  return new;
end $f$;
drop trigger if exists trg_mw_count_poster on public.characters;
create trigger trg_mw_count_poster before update of bounty_done on public.characters
  for each row when (new.bounty_done is distinct from old.bounty_done) execute function public.mw_count_poster();

-- the boss row so battles can point at it
alter table public.missions drop constraint if exists missions_kind_check;
alter table public.missions add constraint missions_kind_check check (kind = any (array['mission','exam','lesson','quest','boss','tower','wanted']));
insert into public.missions (id, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_look, xp, ryo, sort, kind, enemy_kit)
values ('wanted', 'W', 'Most Wanted', 'The rogue the whole realm is hunting.', 1, 1, 'Most Wanted Rogue', 'ninja', 1, 1, 1, 1, '{}'::jsonb, 0, 0, 9998, 'wanted', 'ninja')
on conflict (id) do nothing;

-- this week's boss for a player level: same maths for the board preview and the fight (a touch tougher than a mission of that level)
create or replace function public.wanted_foe(p_week date, p_level int) returns jsonb
language plpgsql immutable set search_path = '' as $f$
declare w int := (extract(doy from p_week)::int / 7); k int := w % 6; hp numeric; atk numeric;
  names text[] := array['Crimson Fang Rokuro', 'Mist Widow Hisame', 'Thunder Monk Raizen', 'Venom Doctor Kuzan', 'Eclipse Priest Mugen', 'Ghost Archer Tsukikage'];
  kits text[] := array['swordsman', 'mistnin', 'stormcaller', 'alchemist', 'cultist', 'ranged'];
  els text[] := array['fire', 'water', 'lightning', 'earth', 'wind', 'water'];
begin
  hp := (case when p_level < 16 then 1.8 else 2.4 end) * p_level * p_level * 1.35; atk := (3.2 * p_level + 20) * 1.05;
  return jsonb_build_object('name', names[1 + k], 'kit', kits[1 + k], 'element', els[1 + k], 'level', p_level,
    'hp', round(hp)::int, 'atk', round(atk)::int, 'def', p_level,
    'look', jsonb_build_object('band', k % 4, 'hair', (k + 2) % 5, 'skin', k % 3, 'outfit', (k + 3) % 7, 'bandSpot', (k + 1) % 4, 'hairStyle', k % 4));
end $f$;
grant execute on function public.wanted_foe(date, int) to authenticated;

-- the Mission Board strip: posters caught this week, and whether the boss is open
create or replace function public.wanted_week() returns jsonb
language plpgsql stable security definer set search_path = '' as $f$
declare c public.characters; wk date := public.mw_week_start(now()); got int; claimed boolean; f jsonb;
begin
  select * into c from public.characters where user_id = auth.uid();
  if not found then return null; end if;
  got := case when c.mw_week = wk then c.mw_caught else 0 end; claimed := c.mw_week = wk and c.mw_claimed;
  f := public.wanted_foe(wk, greatest(c.level, 3));
  return jsonb_build_object('caught', least(got, 5), 'need', 5, 'claimed', claimed, 'open', got >= 5 and not claimed and public.rank_index(c.rank) >= 1,
    'boss', jsonb_build_object('name', f->'name', 'level', f->'level', 'kit', f->'kit', 'element', f->'element'),
    'resets', (wk + 7)::text);
end $f$;
revoke all on function public.wanted_week() from public, anon;
grant execute on function public.wanted_week() to authenticated;

create or replace function public.start_wanted() returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters; wk date := public.mw_week_start(now()); t jsonb; st jsonb; b public.battles;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid();
  if not found then raise exception 'Create a ninja first.'; end if;
  if public.rank_index(c.rank) < 1 then raise exception 'The Most Wanted hunt is open to Genin and above.'; end if;
  if c.mw_week is distinct from wk or c.mw_caught < 5 then raise exception 'Catch 5 Wanted Posters this week first.'; end if;
  if c.mw_claimed then raise exception 'You already brought in this week''s Most Wanted. A new one comes on Monday.'; end if;
  t := public.wanted_foe(wk, greatest(c.level, 3));
  update public.battles set status = 'fled', updated_at = now() where user_id = c.user_id and status = 'active';
  st := jsonb_build_object(
    'php', public.hp_start(c), 'pmax', public.max_hp(c), 'lasting', true, 'pst', public.st_start(c), 'pstmax', public.max_stamina(c),
    'pch', public.ch_start(c), 'pchmax', public.max_chakra(c),
    'foe', jsonb_build_object('hp', t->'hp', 'atk', t->'atk', 'def', t->'def', 'kit', t->'kit', 'element', t->'element', 'level', t->'level'),
    'enemy', jsonb_build_object('name', t->'name', 'kind', 'ninja', 'level', t->'level', 'look', t->'look', 'element', t->'element'),
    'mission', jsonb_build_object('id', 'wanted', 'name', 'Most Wanted: ' || (t->>'name'), 'grade', 'W', 'xp', 0, 'ryo', 0,
      'description', 'Five posters caught, and now the big one. Win to claim this week''s reward.'),
    'wanted', jsonb_build_object('week', wk::text));
  insert into public.battles (user_id, mission_id, state) values (c.user_id, 'wanted', st) returning * into b;
  return jsonb_build_object('id', b.id, 'status', b.status);
end $f$;
revoke all on function public.start_wanted() from public, anon;
grant execute on function public.start_wanted() to authenticated;

-- payout for beating the boss (once a week; losing costs nothing and you can try again)
create or replace function public.wanted_after(p_user uuid, p_w jsonb, p_win boolean) returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters; wk date := public.mw_week_start(now()); xp_gain int; ryo_gain int; lv_before int; cap int; got jsonb := '{}'::jsonb; n int := 0; kd text;
  bx numeric; br numeric;
begin
  select * into c from public.characters where user_id = p_user for update;
  if not p_win or c.mw_week is distinct from wk or c.mw_claimed or c.mw_caught < 5 then
    return jsonb_build_object('wanted', true, 'won', p_win, 'claimed', c.mw_claimed and c.mw_week = wk);
  end if;
  -- about two missions' worth: the average of your three toughest open missions
  select avg(x.xp), avg(x.ryo) into bx, br from (select m.xp, m.ryo from public.missions m where m.kind = 'mission'
    and m.min_level <= c.level and m.min_rank <= public.rank_index(c.rank) order by m.enemy_level desc limit 3) x;
  xp_gain := round(2 * coalesce(bx, 300) * public.mission_xp_mult(c.level) * public.xp_mult(c.rank))::int;
  ryo_gain := round(2 * coalesce(br, 60) * public.mission_ryo_mult(c.level) * public.ryo_mult())::int;
  lv_before := c.level; cap := public.level_cap(c.rank); c.xp := c.xp + xp_gain;
  while c.level < cap and c.xp >= public.xp_need(c.level) loop c.xp := c.xp - public.xp_need(c.level); c.level := c.level + 1; end loop;
  if c.level >= cap then c.xp := least(c.xp, public.xp_need(c.level)); end if;
  update public.characters set xp = c.xp, level = c.level, ryo = ryo + ryo_gain, mw_claimed = true where user_id = p_user;
  -- a haul of materials: a drop from each of the three families, topped up until something dropped
  while n < 4 and got = '{}'::jsonb loop
    foreach kd in array array['ninja', 'beast', 'beast_snake'] loop got := got || public.fight_drops(p_user, kd, c.level); end loop;
    n := n + 1;
  end loop;
  return jsonb_build_object('wanted', true, 'won', true, 'xp', xp_gain, 'ryo', ryo_gain, 'level', c.level, 'leveled', c.level - lv_before,
    'capped', c.level >= cap, 'double', public.xp_mult(c.rank) > 1, 'double_ryo', public.ryo_mult() > 1, 'drops', got);
end $f$;
revoke all on function public.wanted_after(uuid, jsonb, boolean) from public, anon, authenticated;

-- battle_finish: hand a Most Wanted fight to wanted_after (one new branch in front of the tower branch)
do $$
declare d text := pg_get_functiondef('public.battle_finish'::regproc); o text := pg_get_functiondef('public.battle_finish'::regproc);
begin
  if d like '%wanted_after%' then return; end if;
  d := replace(d, '  elsif st ? ''tower'' then', '  elsif st ? ''wanted'' then
    result := public.wanted_after(c.user_id, st->''wanted'', p_win);
  elsif st ? ''tower'' then');
  if d = o or d not like '%wanted_after%' then raise exception 'p124: battle_finish did not match: nothing changed'; end if;
  execute d;
end $$;

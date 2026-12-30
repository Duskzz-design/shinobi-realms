-- p125 (v0.67.1, 30 Dec 2026): Most Wanted boss is a little softer below level 16 (simulated: too hard at Genin levels), and a boss won after the week rolled over says so instead of 'already claimed'.
-- Safe to run twice.
create or replace function public.wanted_foe(p_week date, p_level int) returns jsonb
language plpgsql immutable set search_path = '' as $f$
declare w int := (extract(doy from p_week)::int / 7); k int := w % 6; hp numeric; atk numeric;
  names text[] := array['Crimson Fang Rokuro', 'Mist Widow Hisame', 'Thunder Monk Raizen', 'Venom Doctor Kuzan', 'Eclipse Priest Mugen', 'Ghost Archer Tsukikage'];
  kits text[] := array['swordsman', 'mistnin', 'stormcaller', 'alchemist', 'cultist', 'ranged'];
  els text[] := array['fire', 'water', 'lightning', 'earth', 'wind', 'water'];
begin
  hp := (case when p_level < 16 then 1.5 else 2.4 end) * p_level * p_level * 1.35; atk := (3.2 * p_level + 20) * (case when p_level < 16 then 1.0 else 1.05 end);
  return jsonb_build_object('name', names[1 + k], 'kit', kits[1 + k], 'element', els[1 + k], 'level', p_level,
    'hp', round(hp)::int, 'atk', round(atk)::int, 'def', p_level,
    'look', jsonb_build_object('band', k % 4, 'hair', (k + 2) % 5, 'skin', k % 3, 'outfit', (k + 3) % 7, 'bandSpot', (k + 1) % 4, 'hairStyle', k % 4));
end $f$;
grant execute on function public.wanted_foe(date, int) to authenticated;

-- a fight started in one week but won after Monday midnight pays nothing, and says so
create or replace function public.wanted_after(p_user uuid, p_w jsonb, p_win boolean) returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare c public.characters; wk date := public.mw_week_start(now()); xp_gain int; ryo_gain int; lv_before int; cap int; got jsonb := '{}'::jsonb; n int := 0; kd text;
  bx numeric; br numeric;
begin
  select * into c from public.characters where user_id = p_user for update;
  if p_win and (p_w->>'week')::date is distinct from wk then return jsonb_build_object('wanted', true, 'won', true, 'expired', true); end if;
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

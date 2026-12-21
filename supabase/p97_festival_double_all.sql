-- p97 (v0.49.0, 21 Dec 2026): winter festival = double XP AND double ryo for EVERY rank (CEO, 21 Dec 2026).
-- Dates stay as in game_events 'winter_double_xp' (24 Dec 2026 to 1 Jan 2027). Weekends stay double XP for Academy/Genin only.
-- Doubled: XP from training/quests (grant_xp), lessons, missions, quests and boss fights (XP and ryo), crafting XP from
-- mining/gathering, crafting and the forge, and the Smith's daily order (ryo and XP). Not doubled: daily login reward,
-- festival gifts, rank exams, Arena prizes, shop/auction trades (no new money from those).
-- Safe to run twice.

create or replace function public.festival_on() returns boolean
 language sql stable security definer set search_path to ''
as $f$ select public.event_on('winter_double_xp', public.london_day(now())) $f$;

create or replace function public.ryo_mult() returns numeric
 language sql stable security definer set search_path to ''
as $f$ select case when public.festival_on() then 2 else 1 end::numeric $f$;

-- XP: festival doubles for every rank; weekends only for Academy students and Genin
create or replace function public.xp_mult(p_rank text) returns numeric
 language sql stable security definer set search_path to ''
as $f$ select case when public.festival_on() then 2
  when coalesce(p_rank, 'Academy Student') in ('Academy Student', 'Genin') and public.double_xp_day(public.london_day(now())) then 2
  else 1 end::numeric $f$;

-- what's on now: during the festival it applies to every rank and ends with the festival
create or replace function public.events_now() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare d date := public.london_day(now()); on_now boolean := public.double_xp_day(d); i int := 0; x date := d;
  edge timestamptz; reason text; fest boolean := public.festival_on();
begin
  loop
    x := x + 1; i := i + 1;
    exit when i > 40 or public.double_xp_day(x) <> on_now;
  end loop;
  edge := case when i > 40 then null else (x::timestamp at time zone 'Europe/London') end;
  if fest then
    edge := (select ((e.ends + 1)::timestamp at time zone 'Europe/London') from public.game_events e where e.id = 'winter_double_xp');
  end if;
  reason := case when fest then 'winter' when on_now then 'weekend' else null end;
  return jsonb_build_object(
    'now', now(), 'double_xp', on_now, 'reason', reason, 'all_ranks', fest, 'double_ryo', fest,
    'ends', case when on_now then edge end, 'next', case when not on_now then edge end,
    'ranks', case when fest then jsonb_build_array('Academy Student', 'Genin', 'Chunin', 'Jonin') else jsonb_build_array('Academy Student', 'Genin') end,
    'snow', public.event_on('winter_snow', d), 'gifts', public.event_on('winter_gifts', d),
    'gift_days', (select (e.ends - e.starts) + 1 from public.game_events e where e.id = 'winter_gifts'),
    'gifts_end', (select ((e.ends + 1)::timestamp at time zone 'Europe/London') from public.game_events e where e.id = 'winter_gifts'));
end $f$;
grant execute on function public.events_now() to anon, authenticated;

do $$
declare d text; o text;
begin
  -- lessons, missions, quests: ryo doubled too
  d := pg_get_functiondef('public.battle_finish'::regproc);
  if d not like '%public.ryo_mult()%' then
    o := d;
    d := replace(d, 'xp_gain := round(coalesce(xp_gain, 0) * public.xp_mult(c.rank))::int; c.xp := c.xp + xp_gain;',
      'xp_gain := round(coalesce(xp_gain, 0) * public.xp_mult(c.rank))::int; ryo_gain := round(coalesce(ryo_gain, 0) * public.ryo_mult())::int; c.xp := c.xp + xp_gain;');
    d := replace(d, 'c.xp := c.xp + xp_gain; c.ryo := c.ryo + ryo_gain;',
      'ryo_gain := round(coalesce(ryo_gain, 0) * public.ryo_mult())::int; c.xp := c.xp + xp_gain; c.ryo := c.ryo + ryo_gain;');
    d := replace(d, '''double'', coalesce(xp_gain, 0) > 0 and public.xp_mult(c.rank) > 1', '''double'', coalesce(xp_gain, 0) > 0 and public.xp_mult(c.rank) > 1, ''double_ryo'', coalesce(xp_gain, 0) > 0 and public.ryo_mult() > 1');
    if d = o or (length(d) - length(replace(d, 'public.ryo_mult()', ''))) / length('public.ryo_mult()') <> 3 then raise exception 'p97: battle_finish did not match'; end if;
    execute d;
  end if;
  -- team boss fights
  d := pg_get_functiondef('public.raid_finish'::regproc);
  if d not like '%public.ryo_mult()%' then
    o := d;
    d := replace(d, 'v_ryo := round(v_ryo * 1.5)::int; c.xp := c.xp + v_xp;', 'v_ryo := round(v_ryo * 1.5 * public.ryo_mult())::int; v_xp := round(v_xp * public.ryo_mult())::int; c.xp := c.xp + v_xp;');
    if d = o then raise exception 'p97: raid_finish did not match'; end if;
    execute d;
  end if;
  -- crafting XP: mining/gathering, crafting, forge, smith order
  d := pg_get_functiondef('public.gather_collect'::regproc);
  if d not like '%public.ryo_mult()%' then
    o := d;
    d := replace(d, 'x := case when reduced then greatest(1, round(a.xp * 0.2)::int) else a.xp end;', 'x := case when reduced then greatest(1, round(a.xp * 0.2)::int) else a.xp end; x := round(x * public.ryo_mult())::int;');
    if d = o then raise exception 'p97: gather_collect did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.craft_item'::regproc);
  if d not like '%public.ryo_mult()%' then
    o := d;
    d := replace(d, 'x := r.xp * t;', 'x := round(r.xp * t * public.ryo_mult())::int;');
    if d = o then raise exception 'p97: craft_item did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.forge_collect'::regproc);
  if d not like '%public.ryo_mult()%' then
    o := d;
    d := replace(d, 'craft_xp = craft_xp + r.xp, forge = null', 'craft_xp = craft_xp + round(r.xp * public.ryo_mult())::int, forge = null');
    d := replace(d, '''craft_xp'', r.xp, ''craft_up'', public.craft_level(c.craft_xp + r.xp)', '''craft_xp'', round(r.xp * public.ryo_mult())::int, ''craft_up'', public.craft_level(c.craft_xp + round(r.xp * public.ryo_mult())::int)');
    if d = o then raise exception 'p97: forge_collect did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.smith_order_claim'::regproc);
  if d not like '%public.ryo_mult()%' then
    o := d;
    d := replace(d, 'ryo_gain := 120 + 30 * r.craft_level;', 'ryo_gain := round((120 + 30 * r.craft_level) * public.ryo_mult())::int; xp_gain := round(xp_gain * public.ryo_mult())::int;');
    if d = o then raise exception 'p97: smith_order_claim did not match'; end if;
    execute d;
  end if;
end $$;

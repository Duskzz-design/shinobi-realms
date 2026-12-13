-- p55 (v0.27.0, 13 Dec 2026): homes also speed up energy refill, sleeping at home refills faster still, teas removed.
-- CEO, 13 Dec 2026: "the home upgrades should increase energy bar and also regen rate. regen rate is increased when you
-- go to sleep in your home. you must wake up to be able to train and do missions. remove teas."
--  * Awake refill bonus by home: Hut +10%, House +20%, Manor +30%.
--  * Asleep in your home: refill speed x1.5 (Hut), x2 (House), x2.5 (Manor), on top of the awake bonus. No home: no sleep bonus.
--  * Waking up banks the energy slept for. (Training, missions, quests etc. already refuse while asleep: assert_awake.)
--  * The Ramen Shop teas are gone (buy_tea, tea_menu). The Clan Tea House perk stays (it is a clan perk). Candy canes still use regen_boost.
-- Safe to run twice.

create or replace function public.home_regen(p_home int) returns numeric
 language sql immutable set search_path to ''
as $f$ select 1 + 0.1 * least(3, greatest(0, coalesce(p_home, 0))) $f$;

-- extra speed factor while asleep in a home
create or replace function public.home_sleep(p_home int) returns numeric
 language sql immutable set search_path to ''
as $f$ select case when coalesce(p_home, 0) > 0 then 1 + 0.5 * least(3, p_home) else 1 end $f$;

create or replace function public.energy_now(c public.characters) returns integer
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$
  select least(public.home_energy_cap(c.home), c.energy + floor((
      extract(epoch from (now() - c.energy_at))
      + coalesce(c.regen_boost, 0) * greatest(0, extract(epoch from (least(now(), coalesce(c.regen_until, c.energy_at)) - c.energy_at)))
      + case when c.asleep_since is not null then (public.home_sleep(c.home) - 1) * greatest(0, extract(epoch from (now() - greatest(c.energy_at, c.asleep_since)))) else 0 end
    ) * public.energy_mult(c.user_id) * public.home_regen(c.home) / 9)::int)
$f$;

-- going to sleep / waking up bank the energy so far
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.set_sleep'::regproc);
  if d not like '%energy_now%' then
    o := d;
    d := replace(d, 'update public.characters set asleep_since = coalesce(asleep_since, now()) where user_id = v_uid;',
      'update public.characters set energy = public.energy_now(characters), energy_at = now(), asleep_since = coalesce(asleep_since, now()) where user_id = v_uid and asleep_since is null;');
    d := replace(d, 'update public.characters set asleep_since = null where user_id = v_uid;',
      'update public.characters set energy = public.energy_now(characters), energy_at = now(), asleep_since = null where user_id = v_uid and asleep_since is not null;');
    if d = o then raise exception 'p55: set_sleep did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.get_me'::regproc);
  if d not like '%home_regen%' then
    o := d;
    d := replace(d, '''energy_regen_sec'', round(9 / (mult * (1 + case when c.regen_until > now() then c.regen_boost else 0 end)), 2), ''tea_menu'', public.tea_menu(c), ''tea_secs'', greatest(0, ceil(extract(epoch from (coalesce(c.regen_until, now()) - now()))))::int,',
      '''energy_regen_sec'', round(9 / (mult * public.home_regen(c.home) * (1 + case when c.regen_until > now() then c.regen_boost else 0 end) * (case when c.asleep_since is not null then public.home_sleep(c.home) else 1 end)), 2), ''home_regen'', public.home_regen(c.home), ''sleep_mult'', public.home_sleep(c.home),');
    if d = o then raise exception 'p55: get_me did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.xmas_use_cane'::regproc);
  if d like '%tea you are drinking%' then
    execute replace(d, 'The tea you are drinking is stronger.', 'A stronger energy boost is already active.');
  end if;
end $$;

drop function if exists public.buy_tea(text);
drop function if exists public.tea_menu(public.characters);

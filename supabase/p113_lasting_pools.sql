-- v0.62.0 (26 Dec 2026, Andy 25 Dec): stamina and chakra now last between fights, like health.
-- Missions, quests, Tower, festival fights, duels and raids start with what you have left (never below 40%) and save what is left.
-- Academy lessons and exams always start full. Pools refill fully in 15 minutes (faster asleep at home). Level-ups, rank promotions
-- and a paid Hospital heal refill them. Stored as shares of the maximum (st_frac, ch_frac), so training and gear keep it right.
-- Safe to run twice.

alter table public.characters add column if not exists st_frac real not null default 1;
alter table public.characters add column if not exists ch_frac real not null default 1;
alter table public.characters add column if not exists pools_at timestamptz not null default now();

-- share now, after refilling for the time since pools_at (full in 900 seconds; sleep speeds it up like health)
create or replace function public.pool_refill(c public.characters) returns numeric
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select (
    extract(epoch from (now() - coalesce(c.pools_at, now())))
    + case when c.asleep_since is not null then (public.home_sleep(c.home) - 1) * greatest(0, extract(epoch from (now() - greatest(coalesce(c.pools_at, now()), c.asleep_since)))) else 0 end
  ) / 900.0 $f$;

create or replace function public.st_frac_now(c public.characters) returns numeric
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select least(1, greatest(0, coalesce(c.st_frac, 1)) + public.pool_refill(c))::numeric $f$;
create or replace function public.ch_frac_now(c public.characters) returns numeric
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select least(1, greatest(0, coalesce(c.ch_frac, 1)) + public.pool_refill(c))::numeric $f$;

-- starting stamina / chakra for a fight: what you have now, but at least 40% of the maximum (70% below level 6: the very first
-- missions drop to about 66% wins at 40%, see report 26 Dec)
create or replace function public.st_start(c public.characters) returns int
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select greatest(1, round(public.max_stamina(c) * greatest(case when c.level < 6 then 0.7 else 0.4 end, public.st_frac_now(c))))::int $f$;
create or replace function public.ch_start(c public.characters) returns int
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select greatest(1, round(public.max_chakra(c) * greatest(case when c.level < 6 then 0.7 else 0.4 end, public.ch_frac_now(c))))::int $f$;

-- the battle server saves the pools at the end of a fight (not callable by players)
create or replace function public.set_pools(p_user uuid, p_st numeric, p_ch numeric) returns void
 language sql security definer set search_path to ''
as $f$ update public.characters set st_frac = greatest(0, least(1, coalesce(p_st, 1))), ch_frac = greatest(0, least(1, coalesce(p_ch, 1))), pools_at = now() where user_id = p_user $f$;
revoke all on function public.set_pools(uuid, numeric, numeric) from public, anon, authenticated;
grant execute on function public.set_pools(uuid, numeric, numeric) to service_role;

-- level-ups and rank promotions refill the pools too
create or replace function public.trg_refill_hp() returns trigger
 language plpgsql set search_path to ''
as $f$ begin
  if new.level > old.level or new.rank is distinct from old.rank then
    new.hp_frac := 1; new.hp_at := now(); new.st_frac := 1; new.ch_frac := 1; new.pools_at := now();
  end if;
  return new;
end $f$;

do $$
declare fn text; d text; o text;
begin
  -- fights that use the lasting pools (lessons and exams stay full)
  foreach fn in array array['start_mission', 'start_quest', 'start_tower', 'start_xmas'] loop
    d := pg_get_functiondef(('public.' || fn)::regproc);
    if d not like '%st_start%' then
      o := d;
      d := replace(d, '''pst'', public.max_stamina(c),', '''lasting'', true, ''pst'', public.st_start(c),');
      d := replace(d, '''pch'', public.max_chakra(c),', '''pch'', public.ch_start(c),');
      if d = o then raise exception 'p113: % did not match', fn; end if;
      execute d;
    end if;
  end loop;
  -- a paid Hospital heal refills the pools too
  d := pg_get_functiondef('public.hospital_heal'::regproc);
  if d not like '%st_frac%' then
    o := d;
    d := replace(d, 'hp_frac = 1, hp_at = now() where', 'hp_frac = 1, hp_at = now(), st_frac = 1, ch_frac = 1, pools_at = now() where');
    if d = o then raise exception 'p113: hospital_heal did not match'; end if;
    execute d;
  end if;
  -- going to sleep or waking up banks the pools (so the faster sleep refill counts from the right moment)
  d := pg_get_functiondef('public.set_sleep'::regproc);
  if d not like '%st_frac%' then
    o := d;
    d := replace(d, 'hp_frac = public.hp_frac_now(characters), hp_at = now(),', 'hp_frac = public.hp_frac_now(characters), hp_at = now(), st_frac = public.st_frac_now(characters), ch_frac = public.ch_frac_now(characters), pools_at = now(),');
    if d = o then raise exception 'p113: set_sleep did not match'; end if;
    execute d;
  end if;
  -- the game shows the pools
  d := pg_get_functiondef('public.get_me'::regproc);
  if d not like '%st_frac%' then
    o := d;
    d := replace(d, '''hp_frac'', round(public.hp_frac_now(c), 4),', '''hp_frac'', round(public.hp_frac_now(c), 4), ''st_frac'', round(public.st_frac_now(c), 4), ''ch_frac'', round(public.ch_frac_now(c), 4),');
    if d = o then raise exception 'p113: get_me did not match'; end if;
    execute d;
  end if;
end $$;

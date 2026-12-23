-- v0.54.0 (23 Dec 2026): sleeping in a home speeds up health refill too, not only energy (Andy, 22 Dec: "regeneration rate
-- should affect energy as well as HP / chakra / stamina"). Chakra and stamina are full at the start of every fight, so health is
-- the only other thing that refills over time. Sleep multiplier = public.home_sleep(home), same as energy. Safe to run twice.
create or replace function public.hp_frac_now(c public.characters) returns numeric
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select least(1, greatest(0, coalesce(c.hp_frac, 1)) + (
    extract(epoch from (now() - coalesce(c.hp_at, now())))
    + case when c.asleep_since is not null then (public.home_sleep(c.home) - 1) * greatest(0, extract(epoch from (now() - greatest(coalesce(c.hp_at, now()), c.asleep_since)))) else 0 end
  ) / 900.0)::numeric $f$;

do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.set_sleep'::regproc);
  if d not like '%hp_frac%' then
    o := d;
    d := replace(d, 'energy = public.energy_now(characters), energy_at = now(),', 'energy = public.energy_now(characters), energy_at = now(), hp_frac = public.hp_frac_now(characters), hp_at = now(),');
    if d = o then raise exception 'p103: set_sleep did not match'; end if;
    execute d;
  end if;
  d := pg_get_functiondef('public.get_me'::regproc);
  if d not like '%hp_rate%' then
    o := d;
    d := replace(d, '''hp_frac'', round(public.hp_frac_now(c), 4),', '''hp_frac'', round(public.hp_frac_now(c), 4), ''hp_rate'', case when c.asleep_since is not null then public.home_sleep(c.home) else 1 end,');
    if d = o then raise exception 'p103: get_me did not match'; end if;
    execute d;
  end if;
end $$;

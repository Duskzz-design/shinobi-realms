-- p47 (v0.23.0, 12 Dec 2026): player homes, stage 1. Backlog item "Player homes" (CEO, 10 Dec 2026), linked with
-- "More ways to improve energy regeneration".
-- A ninja can buy a home in their village and upgrade it: Hut (Genin, 1,500 ryo), House (Chunin, 8,000 more) and
-- Manor (Jonin, 30,000 more). A home is a place to rest: it raises the energy bar's maximum from 100 to 110, 120 or 130,
-- so less energy goes to waste between visits. Energy still refills at the same speed.
-- Simulated over 30 days: about one day sooner to Jonin for a regular player; the homes are also the first big
-- repeat ryo cost after Chunin (39,500 ryo in all).
-- Safe to run twice.

alter table public.characters add column if not exists home smallint not null default 0;

-- energy bar maximum for a home tier (0 = no home)
create or replace function public.home_energy_cap(p_home int) returns int
 language sql immutable set search_path to ''
as $f$ select 100 + 10 * least(3, greatest(0, coalesce(p_home, 0))) $f$;

-- energy now: same as before, up to the home's maximum instead of a fixed 100
create or replace function public.energy_now(c public.characters) returns integer
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$
  select least(public.home_energy_cap(c.home), c.energy + floor((
      extract(epoch from (now() - c.energy_at))
      + coalesce(c.regen_boost, 0) * greatest(0, extract(epoch from (least(now(), coalesce(c.regen_until, c.energy_at)) - c.energy_at)))
    ) * public.energy_mult(c.user_id) / 9)::int)
$f$;

-- level-ups and promotions fill the bar to the home's maximum; the profile reports it
do $$
declare d text; o text;
begin
  -- grant_xp (training, quests, ...)
  d := pg_get_functiondef('public.grant_xp'::regproc);
  if d not like '%home_energy_cap%' then
    o := d;
    d := replace(d, 'energy = case when c.level > v_lv0 then 100 else energy end', 'energy = case when c.level > v_lv0 then public.home_energy_cap(c.home) else energy end');
    if d = o then raise exception 'p47: grant_xp did not match'; end if;
    execute d;
  end if;
  -- raid_finish (boss raids)
  d := pg_get_functiondef('public.raid_finish'::regproc);
  if d not like '%home_energy_cap%' then
    o := d;
    d := replace(d, 'energy = case when c.level > v_lv then 100 else ch.energy end', 'energy = case when c.level > v_lv then public.home_energy_cap(c.home) else ch.energy end');
    if d = o then raise exception 'p47: raid_finish did not match'; end if;
    execute d;
  end if;
  -- battle_finish (exam promotion)
  d := pg_get_functiondef('public.battle_finish'::regproc);
  if d not like '%home_energy_cap%' then
    o := d;
    d := replace(d, 'ryo = ryo + ryo_gain, energy = 100, energy_at = now(),', 'ryo = ryo + ryo_gain, energy = public.home_energy_cap(c.home), energy_at = now(),');
    if d = o then raise exception 'p47: battle_finish did not match'; end if;
    execute d;
  end if;
  -- get_me
  d := pg_get_functiondef('public.get_me'::regproc);
  if d not like '%home_energy_cap%' then
    o := d;
    d := replace(d, '''energy_max'', 100', '''energy_max'', public.home_energy_cap(c.home)');
    if d = o then raise exception 'p47: get_me did not match'; end if;
    execute d;
  end if;
end $$;

-- buy the next home tier
create or replace function public.home_buy(p_tier int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; v_price int; v_need int;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if p_tier is null or p_tier < 1 or p_tier > 3 then raise exception 'Unknown home.'; end if;
  if p_tier <= c.home then raise exception 'You already have that home.'; end if;
  if p_tier > c.home + 1 then raise exception 'Upgrade your home one step at a time.'; end if;
  v_need := p_tier; -- Hut: Genin, House: Chunin, Manor: Jonin
  if public.rank_index(c.rank) < v_need then
    raise exception 'You need to be % to own that home.', (array['Genin','Chunin','Jonin'])[v_need];
  end if;
  v_price := (array[1500, 8000, 30000])[p_tier];
  if c.ryo < v_price then raise exception 'Not enough ryo (needs %).', v_price; end if;
  -- bank the energy earned so far under the old maximum, then move in
  update public.characters set ryo = ryo - v_price, home = p_tier, energy = public.energy_now(c), energy_at = now()
    where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('bought', p_tier, 'paid', v_price);
end $f$;
revoke all on function public.home_buy(int) from public, anon;
grant execute on function public.home_buy(int) to authenticated;

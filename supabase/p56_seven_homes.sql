-- p56 (v0.27.0, 13 Dec 2026): seven homes, no rank lock, refill faster only while asleep.
-- CEO, 13 Dec 2026: "Adjust homes so they only refill faster when asleep, they do not have to be rank locked but they
-- should be more expensive and have 7 home options, all giving slight regen increase but exponentially more expensive
-- (to an achievable degree)."
--  Tier / name / price (ryo, each step) / energy bar / sleep refill speed:
--  1 Hut 1,500 / 110 / x1.2    2 House 8,000 / 120 / x1.4    3 Manor 30,000 / 130 / x1.6    4 Villa 80,000 / 140 / x1.8
--  5 Estate 200,000 / 150 / x2.0    6 Mansion 500,000 / 160 / x2.2    7 Palace 1,200,000 / 170 / x2.4
--  Awake refill is back to normal for everyone. (Tiers 1-3 keep their old names and prices.)
-- Safe to run twice.

create or replace function public.home_energy_cap(p_home int) returns int
 language sql immutable set search_path to ''
as $f$ select 100 + 10 * least(7, greatest(0, coalesce(p_home, 0))) $f$;

-- no refill bonus while awake
create or replace function public.home_regen(p_home int) returns numeric
 language sql immutable set search_path to ''
as $f$ select 1::numeric $f$;

-- extra speed while asleep in a home: x1.2 per tier step up to x2.4
create or replace function public.home_sleep(p_home int) returns numeric
 language sql immutable set search_path to ''
as $f$ select case when coalesce(p_home, 0) > 0 then 1 + 0.2 * least(7, p_home) else 1 end $f$;

-- buy the next home tier (any rank, one step at a time)
create or replace function public.home_buy(p_tier int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; v_price int;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if p_tier is null or p_tier < 1 or p_tier > 7 then raise exception 'Unknown home.'; end if;
  if p_tier <= c.home then raise exception 'You already have that home.'; end if;
  if p_tier > c.home + 1 then raise exception 'Upgrade your home one step at a time.'; end if;
  v_price := (array[1500, 8000, 30000, 80000, 200000, 500000, 1200000])[p_tier];
  if c.ryo < v_price then raise exception 'Not enough ryo (needs %).', v_price; end if;
  update public.characters set ryo = ryo - v_price, home = p_tier, energy = public.energy_now(c), energy_at = now()
    where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('bought', p_tier, 'paid', v_price);
end $f$;
revoke all on function public.home_buy(int) from public, anon;
grant execute on function public.home_buy(int) to authenticated;

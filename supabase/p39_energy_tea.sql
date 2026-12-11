-- v0.23.0 (12 Dec 2026): energy teas. Backlog item "More ways to improve energy regeneration" (CEO, 10 Dec 2026).
-- The Ramen Shop sells two teas that make energy refill faster for 1 hour: Green Tea +25%, Spirit Tea +50%.
-- Prices grow with level like the ramen bowls. A new tea replaces the one you're drinking and restarts the hour.
-- Energy is counted piece by piece, so when the tea wears off you keep what it already gave you.
-- Safe to run twice.

alter table public.characters add column if not exists regen_boost numeric not null default 0;
alter table public.characters add column if not exists regen_until timestamptz;

-- energy now: the normal refill, plus the tea's extra share for the time since energy_at that the tea was active
create or replace function public.energy_now(c public.characters) returns integer
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$
  select least(100, c.energy + floor((
      extract(epoch from (now() - c.energy_at))
      + coalesce(c.regen_boost, 0) * greatest(0, extract(epoch from (least(now(), coalesce(c.regen_until, c.energy_at)) - c.energy_at)))
    ) * public.energy_mult(c.user_id) / 9)::int)
$f$;

create or replace function public.tea_menu(c public.characters) returns jsonb
 language sql stable set search_path to 'public', 'pg_catalog'
as $f$ select jsonb_build_array(
  jsonb_build_object('id', 'green', 'name', 'Green Tea', 'boost', 0.25, 'mins', 60, 'price', greatest(15, round((20 + 8 * c.level) * 1.5))::int),
  jsonb_build_object('id', 'spirit', 'name', 'Spirit Tea', 'boost', 0.5, 'mins', 60, 'price', greatest(30, round((20 + 8 * c.level) * 3))::int)) $f$;

create or replace function public.buy_tea(p_tea text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; t jsonb;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'No ninja found.'; end if;
  select x into t from jsonb_array_elements(public.tea_menu(c)) x where x->>'id' = p_tea;
  if t is null then raise exception 'That tea is not on the menu.'; end if;
  if c.ryo < (t->>'price')::int then raise exception 'Not enough ryo.'; end if;
  -- bank the energy earned so far at the old rate, then start the new tea
  update public.characters set energy = public.energy_now(c), energy_at = now(), ryo = ryo - (t->>'price')::int,
    regen_boost = (t->>'boost')::numeric, regen_until = now() + make_interval(mins => (t->>'mins')::int)
    where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('drank', t);
end $f$;
revoke all on function public.buy_tea(text) from public, anon;
grant execute on function public.buy_tea(text) to authenticated;

-- get_me: the refill speed shown in the game includes an active tea, plus the tea menu and how long the tea lasts
do $$
declare d text := pg_get_functiondef('public.get_me'::regproc); o text;
begin
  if d like '%tea_menu%' then return; end if;
  o := d;
  d := replace(d, '''energy_regen_sec'', round(9 / mult, 2),',
    '''energy_regen_sec'', round(9 / (mult * (1 + case when c.regen_until > now() then c.regen_boost else 0 end)), 2), ''tea_menu'', public.tea_menu(c), ''tea_secs'', greatest(0, ceil(extract(epoch from (coalesce(c.regen_until, now()) - now()))))::int,');
  if d = o then raise exception 'get_me did not match: nothing changed'; end if;
  execute d;
end $$;

-- v0.42.0 (18 Dec 2026), backlog item 4: (a) missions against foes far below your level pay less XP, so the rank-up mission
-- cannot be farmed from level 8; (b) Genin mission ryo x2.2 (was x1.7) because ryo was about the price of one ramen.
-- Safe to run twice.
create or replace function public.mission_ryo_mult(lv integer) returns numeric language sql immutable as
$$ select case when lv < 5 then 1 when lv < 15 then 2.2 else 1.7 end::numeric $$;

create or replace function public.mission_level_factor(plv integer, elv integer) returns numeric language sql immutable as
$$ select case when coalesce(plv, 1) - coalesce(elv, 1) <= 3 then 1::numeric
  else greatest(0.4, 1 - 0.1 * (coalesce(plv, 1) - coalesce(elv, 1) - 3))::numeric end $$;

do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.battle_finish(uuid,boolean,jsonb)'::regprocedure);
  if position('mission_level_factor' in d) > 0 then return; end if;
  o := d;
  d := replace(d, 'public.mission_xp_mult(c.level) * (1 + public.clan_bonus(c.user_id))', 'public.mission_xp_mult(c.level) * public.mission_level_factor(c.level, m.enemy_level) * (1 + public.clan_bonus(c.user_id))');
  if d = o then raise exception 'p83: battle_finish xp line did not match'; end if;
  execute d;
end $$;

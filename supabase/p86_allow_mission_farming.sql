-- p86 (v0.42.2, 18 Dec 2026), CEO: players may farm easy missions for levels and ryo, so the weak-foe XP reduction from p83 is switched off.
-- battle_finish keeps calling mission_level_factor; it now always returns 1. Safe to run twice.
create or replace function public.mission_level_factor(plv integer, elv integer) returns numeric language sql immutable as
$$ select 1::numeric $$;

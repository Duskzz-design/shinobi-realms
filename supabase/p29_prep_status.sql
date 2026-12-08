-- 8 Dec 2026: the loadout stage ('prep') added to duels and boss raids in November was never allowed by the tables' status checks,
-- so accepting a duel, a village-war ambush and starting a team boss raid all failed with "violates check constraint".
alter table public.duels drop constraint if exists duels_status_check;
alter table public.duels add constraint duels_status_check check (status = any (array['pending','prep','active','over','declined','cancelled','expired']));
alter table public.raids drop constraint if exists raids_status_check;
alter table public.raids add constraint raids_status_check check (status = any (array['lobby','prep','active','over','closed']));

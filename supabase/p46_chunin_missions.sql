-- p46 (v0.23.0, 12 Dec 2026): three new Chunin B-rank missions at levels 20, 24 and 28.
-- Backlog item "Evaluate the gameplay loops" (CEO, 10 Dec 2026): the 30-day simulation found Chunin to be the longest
-- stretch with the least new content (about 3 weeks for a regular player, new missions only at 15, 18, 22 and 26).
-- These fill the gaps so a new mission opens every 2 levels. Enemy strength sits between the neighbouring missions;
-- simulated wins at the mission's minimum level: b5 89%, b6 89%, b7 88% (b2 97%, b3 77%, b4 81% on the same model).
-- Safe to run twice.

insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('b5', 'mission', 'B', 'The Ronin of Red Bridge', 'A wandering swordsman demands a toll of blood from everyone who crosses the river.', 20, 2,
  'Ronin Kagemaru', 'ninja', 22, 980, 76, 22, 'swordsman', null, '{"band":2,"hair":0,"skin":1,"outfit":3,"bandSpot":3,"hairStyle":2}', 620, 130, 22),
 ('b6', 'mission', 'B', 'Hounds of the Burned Hills', 'A pack leader the size of a horse hunts the shepherds on the burned hills.', 24, 2,
  'Ash Hound Alpha', 'beast_wolf', 26, 1480, 93, 26, 'hound', null, '{"tint":"#6a5a52"}', 720, 155, 24),
 ('b7', 'mission', 'B', 'The Archer of Crow Tower', 'A deserter holds the old border tower and shoots at anyone on the road.', 28, 2,
  'Crow Tower Archer', 'ninja', 30, 2100, 118, 29, 'ranged', 'wind', '{"band":1,"hair":5,"skin":0,"outfit":6,"bandSpot":2,"hairStyle":4}', 840, 180, 26)
on conflict (id) do nothing;

-- Mission Board order: B-rank by level
update public.missions set sort = 23 where id = 'b3' and sort is distinct from 23;
update public.missions set sort = 25 where id = 'b4' and sort is distinct from 25;

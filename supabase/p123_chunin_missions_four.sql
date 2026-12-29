-- p123 (v0.66.0, 29 Dec 2026): mid-game variety stage 2. Four new Chunin B missions (levels 16, 19, 21, 25) with new enemy styles
-- (mist ninja, storm caller, alchemist, cultist). Stats set between their neighbours and checked with tools/sim_missions.mjs.
-- Safe to run twice.
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('b8', 'mission', 'B', 'Fog Over the Harbour', 'A thick, unnatural mist has swallowed the harbour town and ships are vanishing from it. A mist-ninja is hiding inside the fog.', 16, 2,
  'Mist Stalker Hazu', 'ninja', 17, 600, 72, 17, 'mistnin', 'water', '{"band":2,"hair":7,"skin":0,"outfit":5,"bandSpot":2,"hairStyle":1}', 400, 90, 20),
 ('b9', 'mission', 'B', 'The Storm Caller of Hollow Ridge', 'Lightning keeps striking the same farm on Hollow Ridge, always on a clear day. Someone up there is calling it down.', 19, 2,
  'Storm Caller Raiha', 'ninja', 21, 950, 80, 21, 'stormcaller', 'lightning', '{"band":1,"hair":4,"skin":2,"outfit":7,"bandSpot":1,"hairStyle":4}', 590, 125, 21),
 ('b10', 'mission', 'B', 'The Poisoned Wells', 'Three village wells have turned bitter overnight. A travelling alchemist sold the cure and it was the cause.', 21, 2,
  'Alchemist Tsubaki', 'ninja', 22, 1250, 92, 22, 'alchemist', null, '{"band":0,"hair":6,"skin":1,"outfit":4,"bandSpot":3,"hairStyle":2}', 640, 135, 22),
 ('b11', 'mission', 'B', 'The Lantern Cult', 'Pilgrims walk out to a hill shrine at night and come back with empty eyes. The cult''s priest does not like visitors.', 25, 2,
  'Lantern Priest Mugen', 'ninja', 26, 1600, 98, 26, 'cultist', 'fire', '{"band":2,"hair":0,"skin":3,"outfit":2,"bandSpot":0,"hairStyle":3}', 740, 160, 24)
on conflict (id) do nothing;

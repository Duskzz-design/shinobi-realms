-- p84 (v0.42.0, 18 Dec 2026), backlog item 4: the level play-through found few Genin missions (levels 5-15 had the same six fights) and
-- gaps at Jonin (levels 38-60). Three more Genin C missions and three more Jonin A missions, stats set between their neighbours and checked with
-- tools/sim_missions.mjs (they win about as often as the missions beside them). Safe to run twice.
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('c6', 'mission', 'C', 'The Toll Bridge', 'Bandits have put up a toll on the old stone bridge and the villagers cannot get their rice to market. Clear the road.', 6, 1,
  'Bridge Warden Goro', 'ninja', 7, 225, 34, 7, 'ninja', 'fire', '{"band":0,"hair":4,"skin":1,"outfit":3,"bandSpot":1,"hairStyle":2}', 140, 31, 10),
 ('c7', 'mission', 'C', 'Whispers in the Bamboo', 'Travellers hear voices in the bamboo grove and then lose their packs. Someone is there, and not a ghost.', 8, 1,
  'Bamboo Thief Sen', 'ninja', 9, 285, 42, 9, 'ranged', 'earth', '{"band":2,"hair":0,"skin":2,"outfit":1,"bandSpot":2,"hairStyle":0}', 180, 39, 11),
 ('c8', 'mission', 'C', 'The Fishing Fleet Raid', 'Raiders in black sails are robbing the village fishing boats at dawn. Meet their swordsman on the pier.', 10, 1,
  'Black Sail Swordsman', 'ninja', 11, 360, 46, 11, 'swordsman', 'wind', '{"band":1,"hair":3,"skin":0,"outfit":5,"bandSpot":0,"hairStyle":3}', 240, 52, 12),
 ('a5', 'mission', 'A', 'The Drowned Shrine', 'A shrine sunk under a mountain lake has begun to glow, and a cult is dragging pilgrims into the water.', 40, 3,
  'Tide Priest Umi', 'ninja', 41, 5500, 255, 39, 'ninja', 'water', '{"band":1,"hair":5,"skin":1,"outfit":7,"bandSpot":2,"hairStyle":4}', 1320, 285, 34),
 ('a6', 'mission', 'A', 'Ambush at Thunder Pass', 'A missing-nin sword master is waiting in the narrow pass to ambush the village convoy.', 47, 3,
  'Pass Sword Master Raiko', 'ninja', 49, 7300, 340, 47, 'swordsman', 'lightning', '{"band":2,"hair":2,"skin":2,"outfit":6,"bandSpot":1,"hairStyle":1}', 1500, 320, 36),
 ('a7', 'mission', 'A', 'The Eclipse Monastery', 'In a monastery above the clouds a fire cult has sealed its doors. Bring out whoever leads it.', 56, 3,
  'Eclipse Abbot Kuro', 'ninja', 58, 9300, 480, 55, 'ranged', 'fire', '{"band":0,"hair":1,"skin":0,"outfit":4,"bandSpot":2,"hairStyle":2}', 1750, 375, 38)
on conflict (id) do nothing;

-- v0.17.0 (CEO, 6 Dec 2026): mission grades follow rank.
--   Academy -> D, Genin -> C, Chunin -> B, Jonin -> A, plus S-rank as the top Jonin challenge from level 45.
-- Higher ranks may still take lower grades. Rewards are set so each rank takes about as long as before
-- (simulated: Genin ~5 days, Chunin ~20, Jonin ~58 for a regular player).
-- Enemy strength follows the existing curve: moved missions take the level slot of the mission they replace,
-- new Jonin fights match the tuned Jonin quest fights (about 90-98% wins), and S-rank is harder (~80%).

-- Genin: C-rank now runs all the way to level 14 (two new C missions take the old B-rank level slots)
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('c4', 'mission', 'C', 'Pirates of Gull Bay', 'Pirates have taken the fishing harbour. Their captain throws harpoons from the deck.', 12, 1,
  'Captain Brine', 'ninja', 13, 453, 52, 13, 'ranged', 'water', '{"band":0,"hair":5,"skin":3,"outfit":4,"bandSpot":2,"hairStyle":3}', 300, 65, 13),
 ('c5', 'mission', 'C', 'The Haunted Lumber Camp', 'Woodcutters flee a masked brute who swings a tree trunk like a club.', 14, 1,
  'Oni-Mask Brute', 'ninja', 15, 481, 67, 15, 'beast', null, '{"band":2,"hair":0,"skin":2,"outfit":5,"bandSpot":3,"hairStyle":1}', 360, 80, 14)
on conflict (id) do nothing;

-- Chunin: B-rank (the two old B missions move up, plus two new ones)
update public.missions set min_rank = 2, min_level = 15, enemy_level = 16, enemy_hp = 540, enemy_atk = 70, enemy_def = 16, xp = 360, ryo = 80, sort = 20,
  description = 'Track down an exiled ninja selling village secrets. Chunin only.' where id = 'b1';
update public.missions set min_rank = 2, min_level = 18, enemy_level = 20, enemy_hp = 774, enemy_atk = 72, enemy_def = 20, xp = 560, ryo = 120, sort = 21 where id = 'b2';
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('b3', 'mission', 'B', 'The Iron Pass Siege', 'An armoured general has closed the mountain pass to every caravan.', 22, 2,
  'General Tetsu', 'ninja', 24, 1300, 90, 24, 'ninja', 'earth', '{"band":1,"hair":1,"skin":1,"outfit":7,"bandSpot":0,"hairStyle":0}', 680, 145, 22),
 ('b4', 'mission', 'B', 'Web of the Spider Queen', 'Travellers vanish in the old silk forest. Something huge spins there.', 26, 2,
  'Spider Queen', 'beast_snake', 28, 1820, 112, 28, 'snake', null, '{"tint":"#6a3a8a"}', 760, 165, 23)
on conflict (id) do nothing;

-- Jonin: A-rank (the two old A missions move up, plus two new ones) and S-rank from level 45
update public.missions set min_rank = 3, min_level = 30, enemy_level = 33, enemy_hp = 3282, enemy_atk = 160, enemy_def = 32, xp = 1050, ryo = 225, sort = 30 where id = 'a1';
update public.missions set min_rank = 3, min_level = 36, enemy_level = 38, enemy_hp = 4900, enemy_atk = 225, enemy_def = 36, xp = 1250, ryo = 270, sort = 31 where id = 'a2';
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('a3', 'mission', 'A', 'Shadow over the Capital', 'A masked captain of the guard is selling the lord''s secrets. Stop him before nightfall.', 43, 3,
  'Rogue Guard Captain', 'ninja', 45, 6300, 300, 43, 'ninja', 'wind', '{"band":2,"hair":0,"skin":0,"outfit":6,"bandSpot":1,"hairStyle":4}', 1400, 300, 32),
 ('a4', 'mission', 'A', 'The Storm Peak Serpent', 'A lightning serpent coils around the northern peaks, scorching every village below.', 52, 3,
  'Storm Peak Serpent', 'beast_snake', 54, 8400, 430, 51, 'snake', null, '{"tint":"#4a7ad8"}', 1600, 345, 33)
on conflict (id) do nothing;
update public.missions set name = 'The Rogue Master', min_rank = 3, min_level = 45, enemy_level = 48, enemy_hp = 7600, enemy_atk = 400, enemy_def = 46, xp = 1650, ryo = 355, sort = 40,
  description = 'A legendary traitor returns. Only the strongest Jonin should face him.' where id = 's1';

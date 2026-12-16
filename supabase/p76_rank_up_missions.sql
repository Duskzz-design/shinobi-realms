-- p76 (v0.38.0, 16 Dec 2026): one special "rank-up" mission per promotion, so ranking up always brings something new.
-- Genin (level 5), Chunin (level 15), Jonin (level 30). Each opens at the exact level of the matching rank exam,
-- sits just before that rank's first normal mission, is a little tougher than it, and pays about 1.3x.
-- Safe to run twice.

insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, xp, ryo, sort) values
 ('c0', 'mission', 'C', '🎖 Rank-up: A Genin''s First Orders', 'Your new headband is barely tied when the village sends you out: a masked courier has stolen a supply scroll.', 5, 1,
  'Masked Courier', 'ninja', 6, 190, 34, 6, 'ninja', 'earth', '{"band":0,"hair":2,"skin":1,"outfit":2,"bandSpot":1,"hairStyle":1}', 160, 36, 9),
 ('b0', 'mission', 'B', '🎖 Rank-up: The Chunin''s Vest', 'Your first patrol as a Chunin: scouts from a rival village are testing the border, and their leader wants to meet the new vest.', 15, 2,
  'Border Scout Captain', 'ninja', 16, 560, 68, 15, 'swordsman', 'wind', '{"band":2,"hair":3,"skin":2,"outfit":6,"bandSpot":0,"hairStyle":3}', 470, 105, 19),
 ('a0', 'mission', 'A', '🎖 Rank-up: The Jonin''s Burden', 'The council gives its newest Jonin a quiet task: a missing-nin master has been seen near the old shrine road.', 30, 3,
  'Shrine Road Assassin', 'ninja', 32, 3100, 150, 30, 'ranged', 'lightning', '{"band":1,"hair":1,"skin":0,"outfit":7,"bandSpot":2,"hairStyle":4}', 1350, 290, 29)
on conflict (id) do nothing;

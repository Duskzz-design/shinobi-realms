-- p77 (v0.38.0): tuning after play-testing the rank-up missions online.
-- Chunin one was too easy (won with 86% health left): a bit tougher. Jonin one was harder than the normal first Jonin
-- mission (a bot lost both, the rank-up one with the foe on 35% health): a bit gentler so it is a proper on-ramp.
-- Safe to run twice.
update public.missions set enemy_hp = 640, enemy_atk = 75, enemy_def = 16, xp = 470 where id = 'b0';
update public.missions set enemy_level = 31, enemy_hp = 2900, enemy_atk = 140, enemy_def = 28 where id = 'a0';

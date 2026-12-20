-- p95 (20 Dec 2026, CEO: "Academy lessons and missions are still too hard"). Safe to run twice: sets exact values.
-- Tuned with tools/sim_lessons.mjs and tools/sim_missions.mjs so a typical new ninja wins about 9 fights in 10 (was about 2 in 3).
-- Sparring partners are weaker (lower level and stats); early Academy and Genin mission foes have less health and attack.
update public.missions set enemy_level = 1, enemy_atk = 1 where id = 'l2' and kind = 'lesson';
update public.missions set enemy_level = 1, enemy_atk = 3 where id = 'l3' and kind = 'lesson';
update public.missions set enemy_level = 1, enemy_atk = 1 where id = 'l4' and kind = 'lesson';
update public.missions set enemy_level = 1, enemy_atk = 1 where id = 'l5' and kind = 'lesson';
update public.missions set enemy_hp = 90,  enemy_atk = 17 where id = 'd2';
update public.missions set enemy_hp = 110, enemy_atk = 20 where id = 'd3';
update public.missions set enemy_hp = 132, enemy_atk = 27 where id = 'd4';
update public.missions set enemy_hp = 150, enemy_atk = 26 where id = 'c0';
update public.missions set enemy_hp = 156, enemy_atk = 28 where id = 'c1';
update public.missions set enemy_hp = 185, enemy_atk = 28 where id = 'c6';
update public.missions set enemy_hp = 225, enemy_atk = 29 where id = 'c2';
update public.missions set enemy_hp = 232, enemy_atk = 34 where id = 'c7';
update public.missions set enemy_hp = 222, enemy_atk = 37 where id = 'c3';

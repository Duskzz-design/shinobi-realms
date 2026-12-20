-- p96 (20 Dec 2026, CEO): sparring partners in Lessons 1-4 weaker still; Lesson 5 slightly weaker than an average player.
-- Tuned with tools/sim_lessons.mjs (computer ninja at the lesson's minimum level). Also: move hexes are now yellow, so the Lesson 1 text says so.
-- Safe to run twice.
update public.missions set enemy_level = 1, enemy_atk = 1 where id = 'l1' and kind = 'lesson';
update public.missions set enemy_level = 1, enemy_atk = 0 where id = 'l2' and kind = 'lesson';
update public.missions set enemy_level = 1, enemy_atk = 2 where id = 'l3' and kind = 'lesson';
update public.missions set enemy_level = 1, enemy_atk = 0 where id = 'l4' and kind = 'lesson';
update public.missions set enemy_level = 2, enemy_atk = 1 where id = 'l5' and kind = 'lesson';
update public.missions set description = replace(description, 'Blue hexes show where you can move', 'Glowing yellow hexes show where you can move (blue water is slow: 2 AP)') where id = 'l1' and kind = 'lesson';

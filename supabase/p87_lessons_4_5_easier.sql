-- 19 Dec 2026 (CEO ask, backlog 0a): Lessons 4 and 5 were too hard for new ninja. On live a new Genin won Lesson 5 only
-- one fight in three. Tuned with tools/sim_lessons.mjs so a typical new ninja wins about two fights in three.
-- Safe to run twice.
update public.missions set enemy_atk = 2 where id = 'l4' and kind = 'lesson';
update public.missions set enemy_atk = 1 where id = 'l5' and kind = 'lesson';

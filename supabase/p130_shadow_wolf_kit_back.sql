-- p129 gave the Shadow Wolf (Night Watch, d4) wolf moves, but that made this first mission a little harder for new ninjas
-- (simulated win rate of a level 3 ninja fell from about 89% to 81%). Put the snake moves back; the picture was always a wolf.
update public.missions set enemy_kit = 'snake' where id = 'd4' and enemy_kit = 'beast';

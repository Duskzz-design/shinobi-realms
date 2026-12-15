-- p62 (15 Dec 2026, CEO: "go tune the elemental balance"): early Wind and Lightning duels were far stronger than Fire and Earth.
-- Fixes: Tailwind and Thunder Cloak no longer hand out free extra actions (+2 AP is now one turn only / Cloak keeps only its accuracy boost),
-- Chain Bolt rarely stuns (more damage instead), and Fire / Earth jutsu hit a bit harder. The battle server uses js/engine.js; this keeps the list the game shows in step.
update public.moves set power = 26 where id = 'ember';
update public.moves set power = 27 where id = 'firewall';
update public.moves set description = 'Your chakra burns hotter: more damage for 4 turns.' where id = 'blaze';
update public.moves set description = '+2 AP on your next turn.' where id = 'tailwind';
update public.moves set effect_chance = 0.5 where id = 'vacuum';
update public.moves set description = 'Sharper senses: more accuracy and more crits for 3 turns.' where id = 'cloak';
update public.moves set power = 42, effect_chance = 0.05, description = 'Lightning arcs to the target. Rarely stuns.' where id = 'chain';
update public.moves set power = 22 where id = 'stonefist';
update public.moves set description = 'Take much less damage for 4 turns.' where id = 'rockarmor';
update public.moves set power = 24 where id = 'swamp';

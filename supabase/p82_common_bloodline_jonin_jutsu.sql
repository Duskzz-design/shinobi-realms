-- v0.40.0 (17 Dec 2026): the four common (C-tier) bloodlines get a Jonin jutsu each (backlog item 18 stage 4). Rules live in js/engine.js; these rows are the catalog.
-- Checked with BLOOD=<bloodline> node tools/sim_new_jutsu.mjs <jutsu> (each wins 44-55% of mirrored duels). Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('afterimage', 'Afterimage Rush', 'bloodline', 36, 0.92, 0.15, null, 0, 'Blur across up to 4 hexes and strike before they can react. Good chance to crit.', 140, 3, 14, 0, null, 'swift', 1, 4, 0, 3, 'enemy', false),
 ('deadaim', 'Dead Aim', 'bloodline', 41, 1, 0.25, 'mark', 0.5, 'A perfect throw from far away that never misses and may mark the target.', 141, 3, 12, 0, null, 'keen', 3, 6, 0, 3, 'enemy', false),
 ('mountainstance', 'Mountain Stance', 'bloodline', 0, 0.92, 0.05, 'def_up', 1, 'Dig in like a mountain: heal 10%, take less damage and hit harder for a turn.', 142, 3, 16, 0, null, 'hardy', 1, 1, 0, 3, 'self', false),
 ('spiritwave', 'Spirit Wave', 'bloodline', 41, 0.92, 0.05, 'weaken', 0.4, 'A wave of spirit energy washes over an area and may weaken everyone in it.', 143, 3, 0, 24, null, 'spirit', 1, 4, 1, 4, 'hex', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

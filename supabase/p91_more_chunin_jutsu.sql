-- v0.45.0 (20 Dec 2026, track one): six new Chunin jutsu (two taijutsu, two bukijutsu, two genjutsu). Rules live in js/engine.js; these rows are the catalog.
-- Checked with tools/sim_new_jutsu.mjs (600 mirrored duels each, 44-56% wins). No stuns. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('risingkick', 'Rising Dragon Kick', 'taijutsu', 33, 0.92, 0.15, null, 0, 'An upward kick with a high chance of a critical hit.', 160, 2, 14, 0, null, null, 1, 1, 0, 3, 'enemy', false),
 ('twinpalm', 'Twin Palm Strike', 'taijutsu', 21, 0.92, 0.05, 'weaken', 0.4, 'Two quick palms that may sap their strength.', 161, 2, 10, 0, null, null, 1, 1, 0, 2, 'enemy', false),
 ('kunairain', 'Kunai Rain', 'bukijutsu', 22, 0.92, 0.05, null, 0, 'Throw a volley of kunai over a small area.', 162, 2, 14, 0, null, null, 1, 4, 1, 4, 'hex', false),
 ('poisonneedles', 'Poison Needles', 'bukijutsu', 18, 0.92, 0.05, 'poison', 0.6, 'Long-range needles that may poison.', 163, 2, 8, 0, null, null, 2, 5, 0, 3, 'enemy', false),
 ('mirrormaze', 'Mirror Maze', 'genjutsu', 16, 0.95, 0.05, 'confuse', 0.5, 'Endless reflections that may confuse them.', 164, 2, 0, 16, null, null, 1, 4, 0, 3, 'enemy', false),
 ('sleepmist', 'Sleeping Mist', 'genjutsu', 22, 0.95, 0.05, 'slow', 0.6, 'A drowsy mist over an area that may slow everyone in it.', 165, 2, 0, 20, null, null, 1, 4, 1, 3, 'hex', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

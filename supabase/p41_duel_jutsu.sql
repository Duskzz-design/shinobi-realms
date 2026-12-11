-- v0.23.0 (12 Dec 2026): more depth for duels. Backlog item "More depth to duels: area, control and burst jutsu"
-- (CEO, 10 Dec 2026), without stuns (the v0.20.0 stun problems stay fixed). Rules live in js/engine.js; these rows are
-- the catalog. Balanced with simulated duels: none of the three changes a ninja's win rate by more than 4 points.
-- Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('shadowplay', 'Shadow Theatre', 'genjutsu', 34, 0.95, 0.05, 'weaken', 0.6, 'Puppets of shadow dance through an area: everyone caught is weakened and may be confused.', 110, 3, 0, 24, null, null, 1, 4, 1, 4, 'hex', false),
 ('legsweep', 'Leg Sweep', 'taijutsu', 20, 0.92, 0.05, 'slow', 0.5, 'Knock their legs out: may slow them for a turn (-2 AP).', 111, 2, 10, 0, null, null, 1, 1, 0, 2, 'enemy', false),
 ('needles', 'Thousand Needles', 'bukijutsu', 60, 0.92, 0.15, null, 0, 'A storm of senbon: three quick hits (power 20 each) from range, each can crit.', 112, 3, 14, 4, null, null, 1, 4, 0, 4, 'enemy', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

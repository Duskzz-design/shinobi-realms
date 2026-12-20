-- v0.45.0 (20 Dec 2026, track one): Flame Burst, a Chunin fire ninjutsu. Rules live in js/engine.js. 47% wins in mirrored duels (tools/sim_new_jutsu.mjs). Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('flamebomb', 'Flame Burst', 'ninjutsu', 26, 0.92, 0.05, 'burn', 0.4, 'A ball of fire that bursts over an area and may set everyone alight.', 166, 2, 0, 22, 'fire', null, 1, 4, 1, 4, 'hex', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

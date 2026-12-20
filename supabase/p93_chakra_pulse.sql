-- v0.45.0 (20 Dec 2026, track one): Chakra Pulse, a Chunin ninjutsu with no element so every Chunin can learn it. 46% wins in mirrored duels. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('chakrapulse', 'Chakra Pulse', 'ninjutsu', 27, 0.95, 0.05, null, 0, 'A pulse of raw chakra bursts out from you. Any Chunin can learn it, whatever their element.', 167, 2, 0, 20, null, null, 0, 0, 2, 4, 'hex', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

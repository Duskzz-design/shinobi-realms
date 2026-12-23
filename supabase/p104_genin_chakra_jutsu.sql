-- v0.55.0 (23 Dec 2026, Andy: "add non elemental ninjutsu attacks to genin+"): Chakra Palm and Chakra Shot, Genin ninjutsu with no element. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('chakrapalm', 'Chakra Palm', 'ninjutsu', 18, 0.95, 0.05, null, 0, 'A palm strike wrapped in raw chakra. Close range, cheap, and any Genin can learn it, whatever their element.', 168, 1, 0, 10, null, null, 1, 2, 0, 2, 'enemy', false),
 ('chakrashot', 'Chakra Shot', 'ninjutsu', 26, 0.92, 0.05, null, 0, 'Fire a ball of raw chakra across the field. Any Genin can learn it, whatever their element.', 169, 1, 0, 12, null, null, 2, 4, 0, 3, 'enemy', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

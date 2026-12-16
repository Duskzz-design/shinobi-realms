-- v0.36.0 (16 Dec 2026): 5 more element jutsu (backlog item 18 stage 2), one per element, no stuns.
-- Rules live in js/engine.js; these rows are the catalog. Checked with tools/sim_new_jutsu.mjs. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('fireblossom', 'Fire Blossoms', 'ninjutsu', 42, 0.95, 0.05, 'burn', 0.3, 'Three small fireballs from range. Each may set them alight.', 120, 2, 0, 18, 'fire', null, 2, 4, 0, 3, 'enemy', false),
 ('windscythe', 'Wind Scythe', 'ninjutsu', 20, 0.95, 0.25, null, 0, 'A curved blade of wind with a high chance to crit.', 121, 1, 0, 12, 'wind', null, 1, 3, 0, 3, 'enemy', false),
 ('rockspear', 'Rock Spear', 'ninjutsu', 31, 0.95, 0.05, 'armor_break', 0.3, 'A spear of stone that may break armour.', 122, 2, 0, 16, 'earth', null, 1, 3, 0, 3, 'enemy', false),
 ('rainspear', 'Rain Spear', 'ninjutsu', 29, 0.95, 0.05, null, 0, 'A lance of rain from a distance.', 123, 1, 0, 13, 'water', null, 2, 4, 0, 3, 'enemy', false),
 ('stormpalm', 'Thunder Palm', 'ninjutsu', 34, 0.95, 0.1, 'weaken', 0.3, 'A crackling palm strike that may weaken.', 124, 2, 0, 16, 'lightning', null, 1, 2, 0, 3, 'enemy', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

-- v0.39.0 (17 Dec 2026): 8 more Jonin jutsu (backlog item 18 stage 3), none stun. Rules live in js/engine.js; these rows are the catalog.
-- Checked with tools/sim_new_jutsu.mjs (each wins 47-56% of mirrored duels). Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('starkick', 'Falling Star Kick', 'taijutsu', 50, 0.92, 0.05, 'armor_break', 0.35, 'Leap up to 4 hexes and crash down on an enemy. May break armour.', 130, 3, 18, 0, null, null, 1, 4, 0, 4, 'enemy', false),
 ('shadowstar', 'Shadow Shuriken', 'bukijutsu', 54, 0.92, 0.2, 'mark', 0.5, 'Two shuriken that hide in each other''s shadow, from range. Each can crit; may mark the target.', 131, 3, 14, 4, null, null, 2, 5, 0, 4, 'enemy', false),
 ('soulwither', 'Soul Wither', 'genjutsu', 34, 0.95, 0.05, 'weaken', 0.5, 'Drain their spirit: you heal for 30% of the damage, and they may be weakened.', 132, 3, 0, 24, null, null, 1, 4, 0, 4, 'enemy', false),
 ('crimsonlotus', 'Crimson Lotus', 'ninjutsu', 41, 0.92, 0.05, 'burn', 0.5, 'A blooming flower of flame that burns for 3 turns.', 133, 3, 0, 24, 'fire', null, 1, 3, 0, 3, 'enemy', false),
 ('galebarrage', 'Gale Barrage', 'ninjutsu', 66, 0.92, 0.15, null, 0, 'Three slicing gusts, each can crit.', 134, 3, 0, 24, 'wind', null, 1, 4, 0, 4, 'enemy', false),
 ('quakefist', 'Quake Fist', 'ninjutsu', 39, 0.92, 0.05, 'armor_break', 0.5, 'The ground splits under a mighty punch: may break armour and slow.', 135, 3, 0, 24, 'earth', null, 1, 2, 0, 3, 'enemy', false),
 ('waterdragon', 'Water Dragon', 'ninjutsu', 52, 0.92, 0.05, 'weaken', 0.5, 'A dragon of water strikes from afar and may weaken.', 136, 3, 0, 26, 'water', null, 2, 5, 0, 4, 'enemy', false),
 ('lightningblade', 'Lightning Blade', 'ninjutsu', 56, 0.92, 0.2, null, 0, 'A hand crackling with lightning: huge damage, at melee range only.', 137, 3, 0, 26, 'lightning', null, 1, 1, 0, 3, 'enemy', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

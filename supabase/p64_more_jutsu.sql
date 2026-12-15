-- v0.32.0 (15 Dec 2026): 7 more jutsu (backlog item 18): two taijutsu, two bukijutsu and three genjutsu
-- (one at Jonin). The rules live in js/engine.js; these rows are the catalog. No stuns. Checked with tools/sim_new_jutsu.mjs
-- (mirrored computer duels): every new jutsu wins 42-60% against an ordinary pick of its rank. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('lowkick', 'Low Kick', 'taijutsu', 12, 0.95, 0.05, 'slow', 0.3, 'A quick kick at the knees. May slow.', 113, 0, 4, 0, null, null, 1, 1, 0, 2, 'enemy', false),
 ('heel', 'Crushing Heel', 'taijutsu', 30, 0.92, 0.05, 'armor_break', 0.5, 'A heel drop that may break their armour.', 114, 2, 12, 0, null, null, 1, 1, 0, 3, 'enemy', false),
 ('smokebomb', 'Smoke Bomb', 'bukijutsu', 6, 0.95, 0.05, 'confuse', 0.5, 'A burst of smoke over an area. May confuse everyone in it (they miss more).', 115, 1, 6, 0, null, null, 1, 3, 1, 2, 'hex', false),
 ('wiresnare', 'Wire Snare', 'bukijutsu', 14, 0.92, 0.05, 'root', 0.6, 'Throw ninja wire that may pin their feet for 2 turns.', 116, 2, 8, 0, null, null, 2, 4, 0, 3, 'enemy', false),
 ('phantom', 'Phantom Double', 'genjutsu', 0, 1, 0, 'sub', 1, 'An illusory double takes the next hit meant for you, and you reappear away from the attacker. Can be used every 3 turns.', 117, 1, 0, 14, null, null, 0, 0, 0, 2, 'self', false),
 ('dreamdrain', 'Dream Drain', 'genjutsu', 24, 0.95, 0.05, null, 0, 'Feed on their dreams: you heal for 40% of the damage.', 118, 2, 0, 16, null, null, 1, 4, 0, 3, 'enemy', false),
 ('hellview', 'Hell Viewing', 'genjutsu', 40, 0.95, 0.05, 'weaken', 0.6, 'A vision of hell: weakens them and may seal their chakra.', 119, 3, 0, 26, null, null, 1, 5, 0, 4, 'enemy', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

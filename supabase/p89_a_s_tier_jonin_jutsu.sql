-- v0.44.0 (19 Dec 2026, track two): a second Jonin jutsu for each A-tier and S-tier bloodline (backlog item 18 stage 6). Rules live in js/engine.js; these rows are the catalog.
-- Checked with BLOOD=<bloodline> node tools/sim_new_jutsu.mjs <jutsu> (each wins 48-56% of mirrored duels). Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('bloomoflife', 'Bloom of Life', 'bloodline', 0, 0.92, 0.05, 'regen', 1, 'Flowers burst from your skin: heal 14%, then heal a little each turn and take less damage.', 150, 3, 0, 24, null, 'verdant', 1, 1, 0, 3, 'self', false),
 ('glacialspear', 'Glacial Spear', 'bloodline', 44, 1, 0.05, 'slow', 0.4, 'A spear of ice from far away that never misses and may slow.', 151, 3, 0, 24, null, 'frost', 2, 6, 0, 3, 'enemy', false),
 ('magmafist', 'Magma Fist', 'bloodline', 46, 0.92, 0.05, 'burn', 0.4, 'A fist of molten rock that burns and melts armour.', 152, 3, 0, 22, null, 'magma', 1, 1, 0, 3, 'enemy', false),
 ('eyeofstorm', 'Eye of the Storm', 'bloodline', 36, 0.92, 0.05, 'confuse', 0.4, 'Lightning rings you in and may confuse everything around you.', 153, 3, 0, 26, null, 'stormeye', 0, 0, 2, 4, 'hex', false),
 ('bladestorm', 'Blade Storm', 'bloodline', 17, 0.92, 0.12, 'armor_break', 0.3, 'Three whirling blade strikes (power 17 each) that may break armour.', 154, 3, 20, 0, null, 'steel', 1, 1, 0, 4, 'enemy', false),
 ('dragonbreath', 'Dragon Breath', 'bloodline', 42, 0.92, 0.05, 'weaken', 0.5, 'Breathe pure dragon chakra that may sap their strength.', 155, 3, 0, 26, null, 'dragon', 1, 4, 0, 3, 'enemy', false),
 ('dimensionslash', 'Dimension Slash', 'bloodline', 30, 0.92, 0.05, 'silence', 0.3, 'Cut through space to an enemy up to 5 hexes away and may seal their chakra.', 156, 3, 0, 28, null, 'void', 1, 5, 0, 4, 'enemy', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

-- Raid roles, stage 2 (backlog item 7): Battle Cry, a Chunin taijutsu that lets you or a teammate (up to 3 hexes away)
-- deal 30% more damage for 2 turns. Rules live in js/engine.js; this row is the catalog. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('warcry', 'Battle Cry', 'taijutsu', 0, 1, 0, 'atk_up', 1, 'A rallying shout: you or a teammate up to 3 hexes away deal 30% more damage for 2 turns. The damage role''s partner for tanks and healers in boss raids.', 120, 2, 12, 0, null, null, 0, 3, 0, 2, 'ally', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

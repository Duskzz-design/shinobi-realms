-- v0.44.0 (19 Dec 2026): a second Jonin jutsu for each B-tier bloodline (backlog item 18). Rules live in js/engine.js; these rows are the catalog.
-- Checked with BLOOD=<bloodline> node tools/sim_new_jutsu.mjs <jutsu> (each wins 47-58% of mirrored duels). Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('packhunt', 'Pack Hunt', 'bloodline', 22, 0.92, 0.15, 'mark', 0.5, 'Leap in and strike twice, and you may mark the target.', 144, 3, 20, 0, null, 'beast', 1, 3, 0, 4, 'enemy', false),
 ('prismburst', 'Prism Burst', 'bloodline', 40, 0.92, 0.05, 'weaken', 0.4, 'A crystal bursts into light and shards, and may weaken everyone hit.', 145, 3, 0, 28, null, 'crystal', 1, 4, 1, 4, 'hex', false),
 ('umbralstrike', 'Umbral Strike', 'bloodline', 36, 0.92, 0.1, 'confuse', 0.3, 'Slip through the shadows and strike from behind.', 146, 3, 0, 20, null, 'shadow', 1, 4, 0, 3, 'enemy', false),
 ('bonefortress', 'Bone Fortress', 'bloodline', 0, 0.92, 0.05, 'def_up', 1, 'Grow a shell of bone: heal 4% and take less damage for a turn.', 147, 3, 20, 0, null, 'bone', 1, 1, 0, 3, 'self', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

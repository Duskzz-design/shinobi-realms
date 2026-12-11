-- v0.23.0 (12 Dec 2026): team roles for boss raids, first stage. Backlog item "More depth to raids" (CEO, 10 Dec 2026).
-- Two Genin-tier jutsu every ninja learns: Provoke (tank: enemies must attack you for 2 turns) and Mending Light
-- (healer: medical ninjutsu with no element, heals yourself or a teammate up to 3 hexes away). The battle rules live
-- in js/engine.js; these rows are the catalog the game and loadout checks read. Safe to run twice.

insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('provoke', 'Provoke', 'taijutsu', 0, 1, 0, 'taunt', 1, 'Shout a challenge: enemies must attack you for 2 turns, and you brace to take less damage. For tanking bosses so your team can strike.', 108, 1, 10, 0, null, null, 0, 0, 0, 2, 'self', false),
 ('mendlight', 'Mending Light', 'ninjutsu', 0, 1, 0, 'regen', 1, 'Medical ninjutsu any ninja can learn: heal yourself or a teammate up to 3 hexes away by 16%, then a little each turn.', 109, 1, 0, 16, null, null, 0, 3, 0, 3, 'ally', false)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit,
  effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, sort = excluded.sort, tier = excluded.tier,
  stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, bloodline = excluded.bloodline, range_min = excluded.range_min,
  range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;

-- ninjutsu with no element (medical ninjutsu) is open to every ninja
create or replace function public.knows_move(c public.characters, mv public.moves) returns boolean
 language sql stable set search_path to ''
as $f$
  select case
    when mv.scroll then c.scrolls ? mv.id
    when mv.style = 'none' then true
    when mv.style = 'bloodline' then mv.bloodline = c.bloodline and mv.tier <= public.rank_index(c.rank)
    when mv.tier > public.rank_index(c.rank) then false
    when mv.style = 'ninjutsu' then mv.element is null or mv.element in (c.element, coalesce(c.element2, ''))
    else true end
$f$;

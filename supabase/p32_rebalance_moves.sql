-- v0.20.0 (9 Dec 2026): stun/burn rebalance. The rules live in js/engine.js (battle server); these rows keep the jutsu list in step.
update public.moves set effect = 'stun', effect_chance = 0.2 where id = 'petal';
update public.moves set effect = 'confuse', effect_chance = 0.7 where id = 'mirror';
update public.moves set effect = 'root', effect_chance = 1 where id = 'prison';
update public.moves set effect = 'stun', effect_chance = 0.12 where id = 'spark';
update public.moves set effect = 'burn', effect_chance = 0.6 where id = 'inferno';
update public.moves set effect = 'poison', effect_chance = 0.6 where id = 'venomblade';
update public.moves set effect = 'burn', effect_chance = 0.5 where id = 'eruption';

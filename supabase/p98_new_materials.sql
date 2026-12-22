-- v0.50.0 crafting stage 1: three new materials (safe to run twice). Mirror of js/crafting.js.
insert into public.craft_materials (id, name, tier) values
 ('spirit_resin', 'Spirit Resin', 2),
 ('deep_pearl', 'Deep Pearl', 3),
 ('raven_feather', 'Raven Feather', 2)
on conflict (id) do update set name = excluded.name, tier = excluded.tier;
insert into public.craft_areas (id, spot, name, min_rank, mat, lo, hi, extra, chance, xp) values
 ('garden4', 'garden', 'Spirit Grove', 2, 'spirit_resin', 1, 3, null, 0, 8),
 ('mine3', 'mine', 'Chakra Caverns', 3, 'chakra_ore', 2, 3, 'deep_pearl', 0.25, 12),
 ('hunt1', 'hunt', 'Forest Edge', 0, 'leather', 2, 4, 'raven_feather', 0.2, 5)
on conflict (id) do update set spot = excluded.spot, name = excluded.name, min_rank = excluded.min_rank, mat = excluded.mat, lo = excluded.lo, hi = excluded.hi, extra = excluded.extra, chance = excluded.chance, xp = excluded.xp;

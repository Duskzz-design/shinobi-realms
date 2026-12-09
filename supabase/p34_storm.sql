-- v0.22.0 (9 Dec 2026): end-game Jonin content. "The Thousand-Year Storm" (level 55+), Raiju the Storm Dragon,
-- three Storm Dragon gear drops, the legendary Storm-Forged set and the Storm Scale material.
-- Rows generated from the game data by tools/v022_sql.mjs.
insert into public.craft_materials (id, name, tier) values ('storm_scale', 'Storm Scale', 4) on conflict (id) do update set name = excluded.name, tier = excluded.tier;
insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values
 ('r_storm_head', 'gear', 'storm_head', 1, '{"chakra_ore":6,"thunder_hide":4,"moonpetal":2,"storm_scale":2}'::jsonb, 18, 3, 60, 3000, 400, 200),
 ('r_storm_chest', 'gear', 'storm_chest', 1, '{"chakra_ore":10,"thunder_hide":6,"moonpetal":3,"storm_scale":3}'::jsonb, 18, 3, 60, 6000, 640, 201),
 ('r_storm_arms', 'gear', 'storm_arms', 1, '{"chakra_ore":6,"thunder_hide":4,"moonpetal":2,"storm_scale":2}'::jsonb, 18, 3, 60, 3000, 400, 202),
 ('r_storm_legs', 'gear', 'storm_legs', 1, '{"chakra_ore":6,"thunder_hide":4,"moonpetal":2,"storm_scale":2}'::jsonb, 18, 3, 60, 3000, 400, 203),
 ('r_storm_weapon', 'gear', 'stormbrand', 1, '{"chakra_ore":16,"thunder_hide":4,"moonpetal":3,"storm_scale":5}'::jsonb, 20, 3, 90, 8000, 700, 204)
on conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level, min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp;
insert into public.gear_catalog (id, slot, tier, price, boss) values
 ('storm_head', 'head', 'crafted', null, null),
 ('storm_chest', 'chest', 'crafted', null, null),
 ('storm_arms', 'arms', 'crafted', null, null),
 ('storm_legs', 'legs', 'crafted', null, null),
 ('stormbrand', 'weapon', 'crafted', null, null),
 ('raijin_fang', 'weapon', 'boss', null, 'storm'),
 ('stormcaller_mask', 'head', 'boss', null, 'storm'),
 ('dragonscale_mail', 'chest', 'boss', null, 'storm')
on conflict (id) do update set slot = excluded.slot, tier = excluded.tier, boss = excluded.boss;
insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values ('storm', 'The Thousand-Year Storm', 'A storm has circled the northern peaks for three days. Something ancient is waking inside it.', 3, 'storm_spire', 'Raiju, the Storm Dragon', 'gear', 7, 55, null, null)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, lair = excluded.lair, boss_name = excluded.boss_name, reward = excluded.reward, sort = excluded.sort, min_level = excluded.min_level;
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values
 ('qj1', 'quest', 'Q', 'Wreckers of the Coast', 'Ships are being driven onto the rocks of the Storm Coast. Someone on the cliffs is calling the lightning down.', 55, 3, 'Cliff Wrecker', 'ninja', 56, 8700, 455, 55, 'stormcaller', 'lightning', '{"band":2,"hair":3,"skin":2,"outfit":4,"bandSpot":1,"hairStyle":2}'::jsonb, true, 1500, 1400, 300),
 ('qj2', 'quest', 'Q', 'Thunder Beasts', 'Beasts with crackling fur roam the coast since the storm began. Defeat 3 of them.', 55, 3, 'Thunder Beast', 'beast_cat', 57, 6000, 460, 56, 'thunderbeast', 'lightning', '{"tint":"#d8b030"}'::jsonb, false, 650, 600, 301),
 ('qj3', 'quest', 'Q', 'The Lightning Priestess', 'A priestess of the storm cult guards the cliff path. She says the dragon must not be disturbed.', 55, 3, 'Priestess Inazuma', 'ninja', 58, 9200, 490, 57, 'stormcaller', 'lightning', '{"band":2,"hair":6,"skin":0,"outfit":3,"bandSpot":0,"hairStyle":2}'::jsonb, true, 1650, 1500, 302),
 ('qj4', 'quest', 'Q', 'Storm Wardens', 'Masked wardens patrol the Thunder Peaks. Break through 3 of them.', 55, 3, 'Storm Warden', 'ninja', 59, 6500, 470, 58, 'swordsman', 'wind', '{"band":2,"hair":0,"skin":5,"outfit":4,"bandSpot":2,"hairStyle":3}'::jsonb, false, 700, 650, 303),
 ('qj5', 'quest', 'Q', 'Guardian of the Spire', 'A giant made of storm-cloud and stone blocks the stair to the spire.', 55, 3, 'Spire Guardian', 'beast_boar', 60, 11000, 530, 64, 'golem', 'earth', '{"tint":"#4a4a6a"}'::jsonb, false, 1800, 1650, 304),
 ('qj6', 'quest', 'Q', 'The Storm Cult Master', 'The cult master is feeding the dragon with stolen chakra. Stop him before it fully wakes.', 55, 3, 'Cult Master Raikou', 'ninja', 62, 10400, 540, 60, 'cultist', 'lightning', '{"band":2,"hair":1,"skin":3,"outfit":3,"bandSpot":0,"hairStyle":4}'::jsonb, true, 1950, 1800, 305)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;
insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need) values
 ('storm', 1, 'fight', 'Wreckers of the Coast', 'Ships are being driven onto the rocks of the Storm Coast. Someone on the cliffs is calling the lightning down.', 'storm_coast', 'qj1', 1),
 ('storm', 2, 'hunt', 'Thunder Beasts', 'Beasts with crackling fur roam the coast since the storm began. Defeat 3 of them.', 'storm_coast', 'qj2', 3),
 ('storm', 3, 'fight', 'The Lightning Priestess', 'A priestess of the storm cult guards the cliff path. She says the dragon must not be disturbed.', 'storm_coast', 'qj3', 1),
 ('storm', 4, 'hunt', 'Storm Wardens', 'Masked wardens patrol the Thunder Peaks. Break through 3 of them.', 'thunder_peaks', 'qj4', 3),
 ('storm', 5, 'fight', 'Guardian of the Spire', 'A giant made of storm-cloud and stone blocks the stair to the spire.', 'thunder_peaks', 'qj5', 1),
 ('storm', 6, 'fight', 'The Storm Cult Master', 'The cult master is feeding the dragon with stolen chakra. Stop him before it fully wakes.', 'thunder_peaks', 'qj6', 1)
on conflict do nothing;

-- Storm Scales: level 55+ enemies sometimes drop one; boss raids won at level 55+ give 1-2
create or replace function public.fight_drops(p_user uuid, p_kind text, p_level int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare tier int := case when p_level < 16 then 1 when p_level < 30 then 2 else 3 end; fam text; mat text; n int; got jsonb := '{}'::jsonb; bag jsonb;
begin
  select materials into bag from public.characters where user_id = p_user;
  fam := case when p_kind = 'beast_snake' then 'garden' when p_kind like 'beast%' then 'hunt' else 'mine' end;
  mat := (case fam when 'mine' then array['iron_ore', 'steel_ore', 'chakra_ore'] when 'hunt' then array['leather', 'hide', 'thunder_hide'] else array['herb', 'blossom', 'moonpetal'] end)[tier];
  if random() < 0.7 then n := case when tier = 1 then 2 + floor(random() * 2)::int else 1 + floor(random() * 2)::int end; got := jsonb_build_object(mat, n); bag := public.mat_add(bag, mat, n); end if;
  if fam = 'mine' and random() < 0.3 then got := got || jsonb_build_object('blast_powder', 1); bag := public.mat_add(bag, 'blast_powder', 1); end if;
  if p_level >= 55 and random() < 0.15 then got := got || jsonb_build_object('storm_scale', 1); bag := public.mat_add(bag, 'storm_scale', 1); end if;
  update public.characters set materials = bag where user_id = p_user;
  return got;
end $f$;
revoke all on function public.fight_drops(uuid, text, int) from public, anon, authenticated;

create or replace function public.raid_drops(p_user uuid, p_level int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare tier int := case when p_level < 15 then 1 when p_level < 30 then 2 else 3 end; got jsonb := '{}'::jsonb; bag jsonb; ore text; skin text; n1 int := 2 + floor(random() * 3)::int; n2 int := 2 + floor(random() * 3)::int; ns int;
begin
  select materials into bag from public.characters where user_id = p_user;
  ore := (array['iron_ore', 'steel_ore', 'chakra_ore'])[tier]; skin := (array['leather', 'hide', 'thunder_hide'])[tier];
  got := jsonb_build_object(ore, n1, skin, n2); bag := public.mat_add(public.mat_add(bag, ore, n1), skin, n2);
  if random() < 0.5 then got := got || jsonb_build_object('blast_powder', 1); bag := public.mat_add(bag, 'blast_powder', 1); end if;
  if p_level >= 55 then ns := 1 + floor(random() * 2)::int; got := got || jsonb_build_object('storm_scale', ns); bag := public.mat_add(bag, 'storm_scale', ns); end if;
  update public.characters set materials = bag where user_id = p_user;
  return got;
end $f$;
revoke all on function public.raid_drops(uuid, int) from public, anon, authenticated;

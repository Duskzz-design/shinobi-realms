-- v0.19.0 (8 Dec 2026, built overnight on test while the CEO slept): new jutsu, summoning, new quest lines.
--   * 10 new jutsu with new mechanics (leaps, multi-hit, push/pull, Earth Walls, Silence, Hunter's Mark, Water Barrier)
--   * 4 summoning contracts (Ninja Hound, War Boar, Great Serpent, Shadow Cat), signed at the Library by Chunin who
--     have finished the new Summoning Trials quest line
--   * quest lines for Genin (The Missing Caravan, Wolves of the Old Forest) and Chunin (The Summoning Trials), each with a lair boss
-- Rows below are printed from the game's own data by `node tools/v019_sql.mjs`.

insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('dynamic', 'Dynamic Entry', 'taijutsu', 18, 0.92, 0.05, 'slow', 0.3, 'Leap up to 4 hexes to an enemy and kick them as you land. May slow.', 61, 1, 8, 0, null, null, 1, 4, 0, 3, 'enemy', false),
 ('lotus', 'Hidden Lotus', 'taijutsu', 64, 0.92, 0.12, null, 0, 'Four lightning-fast blows (power 16 each). The strain costs you 5% of your health.', 62, 3, 22, 6, null, null, 1, 1, 0, 4, 'enemy', false),
 ('markshot', 'Hunter''s Mark', 'bukijutsu', 14, 0.98, 0.05, 'mark', 1, 'A tagged needle marks the target: they take 20% more damage for 3 turns.', 63, 1, 5, 0, null, null, 1, 5, 0, 2, 'enemy', false),
 ('chainsickle', 'Chain Sickle', 'bukijutsu', 32, 0.92, 0.05, 'slow', 0.4, 'Hook them with a chain and drag them up to 2 hexes towards you.', 64, 2, 8, 0, null, null, 2, 4, 0, 3, 'enemy', false),
 ('nightmare', 'Nightmare Seal', 'genjutsu', 18, 0.95, 0.05, 'silence', 0.7, 'A waking nightmare seals their chakra: no chakra jutsu for 2 turns.', 65, 2, 0, 16, null, null, 1, 4, 0, 3, 'enemy', false),
 ('phoenix', 'Phoenix Flowers', 'ninjutsu', 24, 0.92, 0.05, 'burn', 0.15, 'Three small fireballs (power 8 each). Each one may burn.', 66, 1, 0, 12, 'fire', null, 1, 4, 0, 3, 'enemy', false),
 ('cyclone', 'Cyclone Push', 'ninjutsu', 32, 0.92, 0.05, null, 0, 'A blast of wind hurls them 2 hexes away. Slamming into a rock or a ninja hurts extra.', 67, 2, 0, 16, 'wind', null, 1, 3, 0, 3, 'enemy', false),
 ('static', 'Static Field', 'ninjutsu', 26, 0.92, 0.05, 'silence', 0.45, 'Crackling static over an area. May seal their chakra for a turn.', 68, 2, 0, 16, 'lightning', null, 1, 4, 1, 3, 'hex', false),
 ('earthwall', 'Earth Wall', 'ninjutsu', 0, 0.92, 0.05, null, 0, 'Raise a wall of up to three rocks for 3 turns. Blocks movement and ranged attacks.', 69, 2, 0, 14, 'earth', null, 1, 3, 0, 2, 'hex', false),
 ('watershield', 'Water Barrier', 'ninjutsu', 0, 0.92, 0.05, 'shield', 1, 'A swirling barrier soaks up damage worth 18% of your health for 3 turns.', 70, 2, 0, 16, 'water', null, 1, 1, 0, 2, 'self', false),
 ('summon_hound', 'Summon: Ninja Hound', 'summon', 0, 0.92, 0.05, null, 0, 'A swift tracker hound. Pounces from 2 hexes and slows its prey. Stays 4 turns.', 71, 2, 0, 28, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_boar', 'Summon: War Boar', 'summon', 0, 0.92, 0.05, null, 0, 'A huge armoured boar that soaks up hits and can stun with its tusks. Stays 4 turns.', 72, 2, 0, 28, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_serpent', 'Summon: Great Serpent', 'summon', 0, 0.92, 0.05, null, 0, 'A giant snake that coils around enemies to slow them or pin them in place. Stays 4 turns.', 73, 2, 0, 28, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_cat', 'Summon: Shadow Cat', 'summon', 0, 0.92, 0.05, null, 0, 'A sleek shadow cat that hits hard, often critically, and breaks armour. Stays 4 turns.', 74, 2, 0, 28, null, null, 1, 1, 0, 4, 'self', true)
on conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit, effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, tier = excluded.tier, stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, range_min = excluded.range_min, range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;
insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values
 ('caravan', 'The Missing Caravan', 'A rice caravan never reached the village. Follow the wagon tracks.', 1, 'bandit_hideout', 'Bandit Queen Akane', 'riches', -2, 6, null, null),
 ('wolves', 'Wolves of the Old Forest', 'Wolves are coming down from the hills at night, led by something bigger.', 1, 'greyfang_den', 'Greyfang the Alpha', 'riches', -1, 10, null, null),
 ('summon', 'The Summoning Trials', 'The beasts of the old shrine test any ninja who wants to call on them in battle.', 2, 'beast_shrine', 'Kurogane, Elder of Beasts', 'riches', 0, 18, null, null)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, lair = excluded.lair, boss_name = excluded.boss_name, reward = excluded.reward, sort = excluded.sort, min_level = excluded.min_level;
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values
 ('qg1', 'quest', 'Q', 'Broken Wagons', 'Overturned rice wagons lie at the edge of the fields. A robber is still picking through the sacks.', 6, 1, 'Wagon Robber', 'ninja', 7, 190, 33, 6, 'ninja', null, '{"band":0,"hair":2,"skin":2,"outfit":6,"bandSpot":3,"hairStyle":1}'::jsonb, false, 90, 70, 400),
 ('qg2', 'quest', 'Q', 'Eyes in the Paddies', 'Lookouts hide in the tall rice, whistling warnings to their gang. Silence 3 of them.', 6, 1, 'Bandit Lookout', 'ninja', 8, 200, 40, 8, 'ranged', null, '{"band":0,"hair":1,"skin":3,"outfit":6,"bandSpot":2,"hairStyle":2}'::jsonb, true, 50, 35, 401),
 ('qg3', 'quest', 'Q', 'The Mill Fence', 'A crooked trader is selling the stolen rice from the old mill. Make him talk.', 6, 1, 'Fence Doro', 'ninja', 10, 280, 37, 8, 'ninja', 'earth', '{"band":0,"hair":4,"skin":1,"outfit":5,"bandSpot":1,"hairStyle":0}'::jsonb, false, 140, 110, 402),
 ('qg4', 'quest', 'Q', 'Hideout Gatekeeper', 'The trader gave up the hideout. A giant with a cleaver guards the only door.', 6, 1, 'Gatekeeper Ganta', 'ninja', 11, 300, 41, 9, 'swordsman', null, '{"band":0,"hair":0,"skin":4,"outfit":7,"bandSpot":0,"hairStyle":4}'::jsonb, false, 140, 110, 403),
 ('qh1', 'quest', 'Q', 'Wolf Tracks', 'Grey wolves prowl the ridge above the village. Drive off 3 of them.', 10, 1, 'Grey Wolf', 'beast_wolf', 11, 230, 46, 10, 'beast', null, '{"tint":"#8a8a8a"}'::jsonb, false, 60, 40, 404),
 ('qh2', 'quest', 'Q', 'The Woodcutter''s Cry', 'A woodcutter is trapped up a tree by a huge dire wolf. Get him down safely.', 10, 1, 'Dire Wolf', 'beast_wolf', 12, 360, 47, 11, 'hound', null, '{"tint":"#6a5a4a"}'::jsonb, false, 150, 120, 405),
 ('qh3', 'quest', 'Q', 'The Shadow Pack', 'Black-furred wolves gather in the moonlit hollow. Scatter 3 of them.', 10, 1, 'Shadow Pack Wolf', 'beast_wolf', 13, 300, 56, 12, 'beast', null, '{"tint":"#3a3a4a"}'::jsonb, false, 70, 45, 406),
 ('qh4', 'quest', 'Q', 'Packmother', 'The silver packmother guards the path to the alpha''s den. She will not let you pass.', 10, 1, 'Packmother Silvermane', 'beast_wolf', 14, 440, 50, 13, 'hound', null, '{"tint":"#c8ccd4"}'::jsonb, false, 160, 130, 407),
 ('qi1', 'quest', 'Q', 'Trial of the Hound', 'The shrine keeper sets a tracker hound on your trail. Prove you can keep up with it.', 18, 2, 'Trial Hound', 'beast_wolf', 19, 900, 95, 18, 'hound', null, '{"tint":"#a8946a"}'::jsonb, false, 230, 210, 408),
 ('qi2', 'quest', 'Q', 'Trial of the Boar', 'An armoured boar charges anyone who enters the valley. Stand your ground.', 18, 2, 'Iron Tusk', 'beast_boar', 21, 1200, 98, 26, 'golem', null, '{"tint":"#5a5a62"}'::jsonb, false, 230, 210, 409),
 ('qi3', 'quest', 'Q', 'Trial of the Serpent', 'A great serpent coils beneath the falls. Do not let it pin you down.', 18, 2, 'Coil Matriarch', 'beast_snake', 23, 1150, 106, 20, 'snake', null, '{"tint":"#6a4a9a"}'::jsonb, false, 240, 220, 410),
 ('qi4', 'quest', 'Q', 'Trial of the Cat', 'A shadow cat stalks the mist above the falls. Pass its test and the beasts will answer your call.', 18, 2, 'Night Prowler', 'beast_cat', 25, 1250, 112, 22, 'beast', null, '{"tint":"#3a3a5a"}'::jsonb, false, 250, 230, 411)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;
insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need) values
 ('caravan', 1, 'fight', 'Broken Wagons', 'Overturned rice wagons lie at the edge of the fields. A robber is still picking through the sacks.', 'rice_fields', 'qg1', 1),
 ('caravan', 2, 'hunt', 'Eyes in the Paddies', 'Lookouts hide in the tall rice, whistling warnings to their gang. Silence 3 of them.', 'rice_fields', 'qg2', 3),
 ('caravan', 3, 'fight', 'The Mill Fence', 'A crooked trader is selling the stolen rice from the old mill. Make him talk.', 'old_mill', 'qg3', 1),
 ('caravan', 4, 'fight', 'Hideout Gatekeeper', 'The trader gave up the hideout. A giant with a cleaver guards the only door.', 'old_mill', 'qg4', 1),
 ('wolves', 1, 'hunt', 'Wolf Tracks', 'Grey wolves prowl the ridge above the village. Drive off 3 of them.', 'pine_ridge', 'qh1', 3),
 ('wolves', 2, 'fight', 'The Woodcutter''s Cry', 'A woodcutter is trapped up a tree by a huge dire wolf. Get him down safely.', 'pine_ridge', 'qh2', 1),
 ('wolves', 3, 'hunt', 'The Shadow Pack', 'Black-furred wolves gather in the moonlit hollow. Scatter 3 of them.', 'moon_hollow', 'qh3', 3),
 ('wolves', 4, 'fight', 'Packmother', 'The silver packmother guards the path to the alpha''s den. She will not let you pass.', 'moon_hollow', 'qh4', 1),
 ('summon', 1, 'fight', 'Trial of the Hound', 'The shrine keeper sets a tracker hound on your trail. Prove you can keep up with it.', 'beast_valley', 'qi1', 1),
 ('summon', 2, 'fight', 'Trial of the Boar', 'An armoured boar charges anyone who enters the valley. Stand your ground.', 'beast_valley', 'qi2', 1),
 ('summon', 3, 'fight', 'Trial of the Serpent', 'A great serpent coils beneath the falls. Do not let it pin you down.', 'coiled_falls', 'qi3', 1),
 ('summon', 4, 'fight', 'Trial of the Cat', 'A shadow cat stalks the mist above the falls. Pass its test and the beasts will answer your call.', 'coiled_falls', 'qi4', 1)
on conflict (line, step) do update set kind = excluded.kind, title = excluded.title, story = excluded.story, location = excluded.location, mission_id = excluded.mission_id, need = excluded.need;

-- the Library signs summoning contracts for Chunin who finished the Summoning Trials
create or replace function public.buy_scroll(p_scroll text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; v_price int; v_contract boolean := p_scroll like 'summon\_%';
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  v_price := case p_scroll when 'substitution' then 800 when 'release' then 1500 when 'dispel' then 2000
    when 'summon_hound' then 3000 when 'summon_boar' then 4000 when 'summon_serpent' then 4000 when 'summon_cat' then 5000 else null end;
  if v_price is null then raise exception 'The Library has no such scroll.'; end if;
  if v_contract then
    if public.rank_index(c.rank) < 2 then raise exception 'Summoning contracts are for Chunin and above.'; end if;
    if not coalesce((c.quests->'summon'->>'done')::boolean, false) then raise exception 'Finish the Summoning Trials quest line first.'; end if;
  elsif public.rank_index(c.rank) < 1 then raise exception 'Library scrolls are for Genin and above.'; end if;
  if coalesce(c.scrolls, '[]'::jsonb) ? p_scroll then raise exception 'You already know that scroll.'; end if;
  if c.ryo < v_price then raise exception 'Not enough ryo.'; end if;
  update public.characters set ryo = ryo - v_price, scrolls = coalesce(scrolls, '[]'::jsonb) || to_jsonb(p_scroll) where user_id = c.user_id;
  return public.get_me();
end $f$;

do $$
declare d text; o text;
begin
  -- quests can now be for Genin
  d := pg_get_functiondef('public.start_quest'::regproc); o := d;
  d := replace(d, 'case ql.min_rank when 2 then ''Chunin'' else ''Jonin'' end', 'case ql.min_rank when 1 then ''Genin'' when 2 then ''Chunin'' else ''Jonin'' end');
  if d = o then raise exception 'start_quest did not match'; end if; execute d;
end $$;

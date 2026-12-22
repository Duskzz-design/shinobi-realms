-- v0.53.0 (22 Dec 2026): summoning contracts come in three tiers, one quest line per animal.
--   * quest_steps get their own level / rank gate (tier 1 = level 15 Chunin, tier 2 = level 30 Chunin, tier 3 = level 50 Jonin)
--   * 4 quest lines (sum_hound, sum_boar, sum_serpent, sum_cat) with one fight per tier; 8 new contracts (tier 2 and 3)
--   * the Library sells a tier's contract only after that tier's quest is done; the old Summoning Trials become the Elder's lair line (Jonin 50)
--   * players who already finished the old Summoning Trials keep the right to sign the four tier 1 contracts
-- Data rows are printed from the game's own data by `node tools/v053_sql.mjs`.
alter table public.quest_steps add column if not exists min_level int not null default 0, add column if not exists min_rank int not null default 0;

do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.start_quest'::regproc);
  if position('qs.min_level' in d) = 0 then
    o := d;
    d := replace(d, '  select * into m from public.missions where id = qs.mission_id;',
      E'  if c.level < qs.min_level then raise exception ''Reach level % for this step of the quest.'', qs.min_level; end if;\n  if public.rank_index(c.rank) < qs.min_rank then raise exception ''Only a % or higher may take this step.'', case qs.min_rank when 1 then ''Genin'' when 2 then ''Chunin'' else ''Jonin'' end; end if;\n  select * into m from public.missions where id = qs.mission_id;');
    if d = o then raise exception 'start_quest did not match'; end if;
    execute d;
  end if;
end $$;

insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('summon_hound2', 'Summon: Ember Hound', 'summon', 0, 0.92, 0.05, null, 0, 'A fire-maned hound, faster and fiercer than the Ninja Hound. Pounces and slows its prey. Stays 5 turns.', 75, 2, 0, 36, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_hound3', 'Summon: Storm Hound', 'summon', 0, 0.92, 0.05, null, 0, 'A giant hound crackling with lightning. The strongest hunter of the pack. Stays 6 turns.', 76, 2, 0, 46, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_boar2', 'Summon: Ironhide Boar', 'summon', 0, 0.92, 0.05, null, 0, 'A boar in plates of iron-hard hide. Soaks up even more hits and can stun with its tusks. Stays 5 turns.', 77, 2, 0, 36, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_boar3', 'Summon: Titan Boar', 'summon', 0, 0.92, 0.05, null, 0, 'A mountain of a boar that shrugs off blows and crushes what it charges. Stays 6 turns.', 78, 2, 0, 46, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_serpent2', 'Summon: Venom Serpent', 'summon', 0, 0.92, 0.05, null, 0, 'A larger, green-scaled snake that coils around enemies to slow or pin them. Stays 5 turns.', 79, 2, 0, 36, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_serpent3', 'Summon: Coiled Wyrm', 'summon', 0, 0.92, 0.05, null, 0, 'The wyrm of the falls, huge enough to pin a whole squad. Stays 6 turns.', 80, 2, 0, 46, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_cat2', 'Summon: Dusk Panther', 'summon', 0, 0.92, 0.05, null, 0, 'A panther that melts into the dusk, hits harder than the Shadow Cat and often crits. Stays 5 turns.', 81, 2, 0, 36, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_cat3', 'Summon: Moonfang Tiger', 'summon', 0, 0.92, 0.05, null, 0, 'A great white tiger of the moonlit mist. Brutal claws that break armour. Stays 6 turns.', 82, 2, 0, 46, null, null, 1, 1, 0, 4, 'self', true)
on conflict (id) do update set name = excluded.name, description = excluded.description, chakra = excluded.chakra, ap = excluded.ap, scroll = excluded.scroll;
insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values
 ('sum_hound', 'Contract of the Hound', 'The hound packs of Beast Valley lend their trackers to ninja who prove themselves, in three trials.', 2, 'beast_shrine', 'Kurogane, Elder of Beasts', 'riches', 20, 15, null, null),
 ('sum_boar', 'Contract of the Boar', 'The great boars of Beast Valley will answer only to those who stand their ground, in three trials.', 2, 'beast_shrine', 'Kurogane, Elder of Beasts', 'riches', 21, 15, null, null),
 ('sum_serpent', 'Contract of the Serpent', 'The serpents of Coiled Falls coil around any ninja who comes to bargain. Three trials await.', 2, 'beast_shrine', 'Kurogane, Elder of Beasts', 'riches', 22, 15, null, null),
 ('sum_cat', 'Contract of the Cat', 'The shadow cats stalk the mist above Coiled Falls and judge every ninja who passes, in three trials.', 2, 'beast_shrine', 'Kurogane, Elder of Beasts', 'riches', 23, 15, null, null)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, min_level = excluded.min_level, sort = excluded.sort;
update public.quest_lines set name = 'The Elder of Beasts', description = 'The old trials at the shrine. Pass them and the Elder of Beasts himself will face you. For veteran Jonin.', min_rank = 3, min_level = 50 where id = 'summon';
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values
 ('qs_h1', 'quest', 'Q', 'Pack Runner Trial', 'A young pack runner tests whether you can keep up with the hounds. Win and the Library will sign the Ninja Hound contract.', 15, 2, 'Pack Runner', 'beast_wolf', 16, 540, 64, 13, 'hound', null, '{"tint":"#a8946a"}'::jsonb, false, 300, 250, 430),
 ('qs_h2', 'quest', 'Q', 'Trial of the Ember Alpha', 'The pack alpha has a mane of living embers. Beat it and the pack will lend you the Ember Hound.', 30, 2, 'Ember Alpha', 'beast_wolf', 31, 2100, 130, 28, 'hound', null, '{"tint":"#d0703a"}'::jsonb, false, 1000, 800, 431),
 ('qs_h3', 'quest', 'Q', 'Trial of the Storm Alpha', 'Lightning crackles across the oldest hound of the valley. Only a veteran Jonin has any hope of earning the Storm Hound.', 50, 3, 'Storm Alpha', 'beast_wolf', 54, 8200, 460, 50, 'hound', 'lightning', '{"tint":"#d8c030"}'::jsonb, false, 2200, 1900, 432),
 ('qs_b1', 'quest', 'Q', 'Young Iron Tusk', 'A young boar charges anyone who enters the valley. Stand your ground to earn the War Boar contract.', 15, 2, 'Young Iron Tusk', 'beast_boar', 16, 680, 58, 17, 'golem', null, '{"tint":"#7a5a3a"}'::jsonb, false, 300, 250, 433),
 ('qs_b2', 'quest', 'Q', 'Trial of the Ironhide Bull', 'A bull in plates of hardened hide blocks the valley path. Break its charge to earn the Ironhide Boar.', 30, 2, 'Ironhide Bull', 'beast_boar', 31, 2700, 115, 36, 'golem', null, '{"tint":"#4a4a52"}'::jsonb, false, 1000, 800, 434),
 ('qs_b3', 'quest', 'Q', 'Trial of the Titan', 'The Titan Boar has not been challenged in a hundred years. Earn the Titan Boar if you can survive it.', 50, 3, 'Titan of the Valley', 'beast_boar', 54, 10500, 410, 66, 'golem', 'earth', '{"tint":"#2a2a32"}'::jsonb, false, 2200, 1900, 435),
 ('qs_s1', 'quest', 'Q', 'Trial of the Valley Serpent', 'A serpent coils in the shallows under Coiled Falls. Do not let it pin you down, and the Great Serpent contract is yours.', 15, 2, 'Valley Serpent', 'beast_snake', 16, 560, 60, 13, 'snake', null, '{"tint":"#6a4a9a"}'::jsonb, false, 300, 250, 436),
 ('qs_s2', 'quest', 'Q', 'Trial of the Venom Matron', 'The Matron''s coils drip with venom. Defeat her to earn the Venom Serpent.', 30, 2, 'Venom Matron', 'beast_snake', 31, 2300, 125, 30, 'snake', null, '{"tint":"#2f9a6a"}'::jsonb, false, 1000, 800, 437),
 ('qs_s3', 'quest', 'Q', 'Trial of the Falls Wyrm', 'Something huge moves behind the waterfall. Beat the Falls Wyrm to earn the Coiled Wyrm.', 50, 3, 'Falls Wyrm', 'beast_snake', 54, 9000, 440, 54, 'snake', 'water', '{"tint":"#2a5ad0"}'::jsonb, false, 2200, 1900, 438),
 ('qs_c1', 'quest', 'Q', 'Trial of the Mist Stalker', 'A shadow cat stalks the mist above the falls. Pass its test and the Shadow Cat will answer your call.', 15, 2, 'Mist Stalker', 'beast_cat', 16, 500, 66, 12, 'beast', null, '{"tint":"#3a3a5a"}'::jsonb, false, 300, 250, 439),
 ('qs_c2', 'quest', 'Q', 'Trial of the Dusk Panther', 'A panther that is only visible when it strikes. Defeat it to earn the Dusk Panther.', 30, 2, 'Dusk Panther', 'beast_cat', 31, 2000, 138, 26, 'beast', null, '{"tint":"#5a4a8a"}'::jsonb, false, 1000, 800, 440),
 ('qs_c3', 'quest', 'Q', 'Trial of Moonfang', 'A white tiger the size of a house prowls the highest ledge. Earn the Moonfang Tiger.', 50, 3, 'Moonfang', 'beast_cat', 54, 7600, 480, 46, 'beast', 'wind', '{"tint":"#d8d8ee"}'::jsonb, false, 2200, 1900, 441)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;
insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need, min_level, min_rank) values
 ('sum_hound', 1, 'fight', 'Pack Runner Trial', 'A young pack runner tests whether you can keep up with the hounds. Win and the Library will sign the Ninja Hound contract.', 'beast_valley', 'qs_h1', 1, 15, 2),
 ('sum_hound', 2, 'fight', 'Trial of the Ember Alpha', 'The pack alpha has a mane of living embers. Beat it and the pack will lend you the Ember Hound.', 'beast_valley', 'qs_h2', 1, 30, 2),
 ('sum_hound', 3, 'fight', 'Trial of the Storm Alpha', 'Lightning crackles across the oldest hound of the valley. Only a veteran Jonin has any hope of earning the Storm Hound.', 'beast_valley', 'qs_h3', 1, 50, 3),
 ('sum_boar', 1, 'fight', 'Young Iron Tusk', 'A young boar charges anyone who enters the valley. Stand your ground to earn the War Boar contract.', 'beast_valley', 'qs_b1', 1, 15, 2),
 ('sum_boar', 2, 'fight', 'Trial of the Ironhide Bull', 'A bull in plates of hardened hide blocks the valley path. Break its charge to earn the Ironhide Boar.', 'beast_valley', 'qs_b2', 1, 30, 2),
 ('sum_boar', 3, 'fight', 'Trial of the Titan', 'The Titan Boar has not been challenged in a hundred years. Earn the Titan Boar if you can survive it.', 'beast_valley', 'qs_b3', 1, 50, 3),
 ('sum_serpent', 1, 'fight', 'Trial of the Valley Serpent', 'A serpent coils in the shallows under Coiled Falls. Do not let it pin you down, and the Great Serpent contract is yours.', 'coiled_falls', 'qs_s1', 1, 15, 2),
 ('sum_serpent', 2, 'fight', 'Trial of the Venom Matron', 'The Matron''s coils drip with venom. Defeat her to earn the Venom Serpent.', 'coiled_falls', 'qs_s2', 1, 30, 2),
 ('sum_serpent', 3, 'fight', 'Trial of the Falls Wyrm', 'Something huge moves behind the waterfall. Beat the Falls Wyrm to earn the Coiled Wyrm.', 'coiled_falls', 'qs_s3', 1, 50, 3),
 ('sum_cat', 1, 'fight', 'Trial of the Mist Stalker', 'A shadow cat stalks the mist above the falls. Pass its test and the Shadow Cat will answer your call.', 'coiled_falls', 'qs_c1', 1, 15, 2),
 ('sum_cat', 2, 'fight', 'Trial of the Dusk Panther', 'A panther that is only visible when it strikes. Defeat it to earn the Dusk Panther.', 'coiled_falls', 'qs_c2', 1, 30, 2),
 ('sum_cat', 3, 'fight', 'Trial of Moonfang', 'A white tiger the size of a house prowls the highest ledge. Earn the Moonfang Tiger.', 'coiled_falls', 'qs_c3', 1, 50, 3)
on conflict (line, step) do update set title = excluded.title, story = excluded.story, location = excluded.location, mission_id = excluded.mission_id, need = excluded.need, min_level = excluded.min_level, min_rank = excluded.min_rank;


-- the Library signs a tier's contract only once that tier's quest is done
create or replace function public.buy_scroll(p_scroll text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; v_price int; v_contract boolean := p_scroll like 'summon\_%'; v_tier int; v_line text; v_step int; v_done boolean;
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  v_price := case p_scroll when 'substitution' then 800 when 'release' then 1500 when 'dispel' then 2000
    when 'summon_hound' then 3000 when 'summon_boar' then 4000 when 'summon_serpent' then 4000 when 'summon_cat' then 5000
    when 'summon_hound2' then 9000 when 'summon_boar2' then 12000 when 'summon_serpent2' then 12000 when 'summon_cat2' then 15000
    when 'summon_hound3' then 24000 when 'summon_boar3' then 32000 when 'summon_serpent3' then 32000 when 'summon_cat3' then 40000 else null end;
  if v_price is null then raise exception 'The Library has no such scroll.'; end if;
  if v_contract then
    v_tier := case when p_scroll like '%3' then 3 when p_scroll like '%2' then 2 else 1 end;
    v_line := 'sum_' || regexp_replace(p_scroll, '^summon_([a-z]+)[23]?$', '\1');
    if public.rank_index(c.rank) < (case when v_tier = 3 then 3 else 2 end) then raise exception '% contracts are for % and above.', case v_tier when 3 then 'Tier 3' when 2 then 'Tier 2' else 'Summoning' end, case when v_tier = 3 then 'Jonin' else 'Chunin' end; end if;
    v_step := coalesce((c.quests->v_line->>'step')::int, 1); v_done := coalesce((c.quests->v_line->>'done')::boolean, false);
    if not (v_done or v_step > v_tier or (v_tier = 1 and coalesce((c.quests->'summon'->>'done')::boolean, false))) then
      raise exception 'Finish tier % of this animal''s contract quest first (world map).', v_tier;
    end if;
  elsif public.rank_index(c.rank) < 1 then raise exception 'Library scrolls are for Genin and above.'; end if;
  if coalesce(c.scrolls, '[]'::jsonb) ? p_scroll then raise exception 'You already know that scroll.'; end if;
  if c.ryo < v_price then raise exception 'Not enough ryo.'; end if;
  update public.characters set ryo = ryo - v_price, scrolls = coalesce(scrolls, '[]'::jsonb) || to_jsonb(p_scroll) where user_id = c.user_id;
  return public.get_me();
end $f$;

-- v0.60.0 (23 Dec 2026): the cow summon (a tank that taunts) and naming your summons.
--   * 3 new contracts (summon_cow, summon_cow2, summon_cow3) and a "Contract of the Cow" quest line with 3 fights, same pattern as the other animals
--   * buy_scroll knows the cow prices (4000 / 12000 / 32000)
--   * set_summon_name(move, name): name a beast you have signed; kept in characters.loadout.names (set_loadout* keep it)
-- Data rows are printed from the game's own data by `node tools/v060_sql.mjs`. Safe to run twice.
insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values
 ('summon_cow', 'Summon: Taunting Cow', 'summon', 0, 0.92, 0.05, null, 0, 'A sturdy cow that bellows to taunt enemies into attacking it, then soaks up the hits. Stays 4 turns.', 83, 2, 0, 28, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_cow2', 'Summon: Highland Bull', 'summon', 0, 0.92, 0.05, null, 0, 'A shaggy highland bull with a bigger bellow and a much thicker hide. Taunts enemies and tanks. Stays 5 turns.', 84, 2, 0, 36, null, null, 1, 1, 0, 4, 'self', true),
 ('summon_cow3', 'Summon: Golden Ox', 'summon', 0, 0.92, 0.05, null, 0, 'A golden ox of legend. No enemy can ignore its bellow and almost nothing hurts it. Stays 6 turns.', 85, 2, 0, 46, null, null, 1, 1, 0, 4, 'self', true)
on conflict (id) do update set name = excluded.name, description = excluded.description, chakra = excluded.chakra, ap = excluded.ap, scroll = excluded.scroll;
insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values
 ('sum_cow', 'Contract of the Cow', 'The sacred herds of Beast Valley lend their toughest to ninja who can outlast them, in three trials.', 2, 'beast_shrine', 'Kurogane, Elder of Beasts', 'riches', 24, 15, null, null)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, min_level = excluded.min_level, sort = excluded.sort;
insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values
 ('qs_w1', 'quest', 'Q', 'Trial of the Stubborn Cow', 'A cow plants herself in the middle of the valley road and will not budge. Outlast her and the Taunting Cow will answer your call.', 15, 2, 'Stubborn Cow', 'beast_cow', 16, 680, 56, 17, 'cattle', null, '{"tint":"#f2ece0"}'::jsonb, false, 300, 250, 442),
 ('qs_w2', 'quest', 'Q', 'Trial of the Highland Bull', 'A shaggy bull with horns like a rack of spears. Beat it to earn the Highland Bull.', 30, 2, 'Highland Bull', 'beast_cow', 31, 2700, 112, 36, 'cattle', null, '{"tint":"#a8662e"}'::jsonb, false, 1000, 800, 443),
 ('qs_w3', 'quest', 'Q', 'Trial of the Golden Ox', 'A golden ox older than the village walls. Only a veteran Jonin can earn the Golden Ox.', 50, 3, 'Golden Ox', 'beast_cow', 54, 10500, 400, 66, 'cattle', 'earth', '{"tint":"#e8c040"}'::jsonb, false, 2200, 1900, 444)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;
insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need, min_level, min_rank) values
 ('sum_cow', 1, 'fight', 'Trial of the Stubborn Cow', 'A cow plants herself in the middle of the valley road and will not budge. Outlast her and the Taunting Cow will answer your call.', 'beast_valley', 'qs_w1', 1, 15, 2),
 ('sum_cow', 2, 'fight', 'Trial of the Highland Bull', 'A shaggy bull with horns like a rack of spears. Beat it to earn the Highland Bull.', 'beast_valley', 'qs_w2', 1, 30, 2),
 ('sum_cow', 3, 'fight', 'Trial of the Golden Ox', 'A golden ox older than the village walls. Only a veteran Jonin can earn the Golden Ox.', 'beast_valley', 'qs_w3', 1, 50, 3)
on conflict (line, step) do update set title = excluded.title, story = excluded.story, location = excluded.location, mission_id = excluded.mission_id, need = excluded.need, min_level = excluded.min_level, min_rank = excluded.min_rank;


-- the Library signs a tier's contract only once that tier's quest is done (now with the cow prices)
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
    when 'summon_hound3' then 24000 when 'summon_boar3' then 32000 when 'summon_serpent3' then 32000 when 'summon_cat3' then 40000
    when 'summon_cow' then 4000 when 'summon_cow2' then 12000 when 'summon_cow3' then 32000 else null end;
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


create or replace function public.set_summon_name(p_move text, p_name text) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; v text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  perform public.assert_awake(auth.uid());
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  if p_move is null or p_move !~ '^summon_[a-z]+[23]?$' or not (coalesce(c.scrolls, '[]'::jsonb) ? p_move) then raise exception 'Sign that contract first.'; end if;
  if v <> '' and v !~ '^[A-Za-z0-9][A-Za-z0-9 ''\-]{1,13}$' then raise exception 'Names use 2 to 14 letters, numbers, spaces, - or an apostrophe.'; end if;
  update public.characters set loadout = coalesce(loadout, '{}'::jsonb) || jsonb_build_object('names',
    case when v = '' then coalesce(loadout->'names', '{}'::jsonb) - p_move else coalesce(loadout->'names', '{}'::jsonb) || jsonb_build_object(p_move, v) end)
   where user_id = c.user_id;
  return public.get_me();
end $f$;
revoke all on function public.set_summon_name(text, text) from public, anon;
grant execute on function public.set_summon_name(text, text) to authenticated;

// Prints the v0.53.0 rows (tiered summoning contracts: 8 new moves, 4 contract quest lines, 12 quest fights) from the game's own data.
// Run: node tools/v053_sql.mjs  (the output is the data half of supabase/p102_summon_tiers.sql)
globalThis.location = { search: '' }; globalThis.sessionStorage = { getItem: () => null, setItem() {} };
const G = await import('../js/engine.js'); const O = await import('../js/offline.js');
const q = (v) => v == null ? 'null' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const out = [];
const IDS = ['hound', 'boar', 'serpent', 'cat'].flatMap((a) => [2, 3].map((t) => `summon_${a}${t}`));
out.push('insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values');
out.push(IDS.map((id, i) => { const m = G.MOVES[id];
  return ` (${q(id)}, ${q(m.name)}, 'summon', 0, ${m.acc}, ${m.crit}, null, 0, ${q(m.desc)}, ${75 + i}, ${m.tier}, 0, ${m.chakra}, null, null, 1, 1, 0, ${m.ap}, 'self', true)`; }).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, description = excluded.description, chakra = excluded.chakra, ap = excluded.ap, scroll = excluded.scroll;');
const LINES = O.QUEST_LINES.filter((l) => l.id.startsWith('sum_'));
out.push('insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values');
out.push(LINES.map((l) => ` (${q(l.id)}, ${q(l.name)}, ${q(l.description)}, ${l.min_rank}, ${q(l.lair)}, ${q(l.boss_name)}, ${q(l.reward)}, ${l.sort}, ${l.min_level}, null, null)`).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, min_level = excluded.min_level, sort = excluded.sort;');
const SL = O.QUEST_LINES.find((l) => l.id === 'summon');
out.push(`update public.quest_lines set name = ${q(SL.name)}, description = ${q(SL.description)}, min_rank = ${SL.min_rank}, min_level = ${SL.min_level} where id = 'summon';`);
const STEPS = O.QUEST_STEPS.filter((s) => s.line.startsWith('sum_'));
out.push('insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values');
out.push(STEPS.map((st, i) => { const [nm, kind, lv, hp, atk, def, kit, el, xp, ryo, look] = O.QM_NEW[st.mission_id];
  return ` (${q(st.mission_id)}, 'quest', 'Q', ${q(st.title)}, ${q(st.story)}, ${st.min_level}, ${st.min_rank}, ${q(nm)}, ${q(kind)}, ${lv}, ${hp}, ${atk}, ${def}, ${q(kit)}, ${q(el)}, '${JSON.stringify(look)}'::jsonb, ${G.RANGED_KITS.includes(kit)}, ${xp}, ${ryo}, ${430 + i})`; }).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;');
out.push('insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need, min_level, min_rank) values');
out.push(STEPS.map((st) => ` (${q(st.line)}, ${st.step}, ${q(st.kind)}, ${q(st.title)}, ${q(st.story)}, ${q(st.location)}, ${q(st.mission_id)}, ${st.need}, ${st.min_level}, ${st.min_rank})`).join(',\n')
  + '\non conflict (line, step) do update set title = excluded.title, story = excluded.story, location = excluded.location, mission_id = excluded.mission_id, need = excluded.need, min_level = excluded.min_level, min_rank = excluded.min_rank;');
console.log(out.join('\n'));

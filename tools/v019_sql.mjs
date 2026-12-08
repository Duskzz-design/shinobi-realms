// Prints the v0.19.0 rows (new jutsu, summoning contracts, quest lines, quest fights) from the game's own data,
// so the database and the game can't drift apart. Run: node tools/v019_sql.mjs > /tmp/v019_rows.sql
globalThis.location = { search: '' }; globalThis.sessionStorage = { getItem: () => null, setItem() {} };
const G = await import('../js/engine.js');
const O = await import('../js/offline.js');
const q = (v) => v == null ? 'null' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const NEW_MOVES = ['dynamic', 'lotus', 'markshot', 'chainsickle', 'nightmare', 'phoenix', 'cyclone', 'static', 'earthwall', 'watershield', 'summon_hound', 'summon_boar', 'summon_serpent', 'summon_cat'];
const out = [];
out.push('insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values');
out.push(NEW_MOVES.map((id, i) => { const m = G.MOVES[id], e = m.effects[0];
  return ` (${q(id)}, ${q(m.name)}, ${q(m.style)}, ${m.power * (m.hits || 1)}, ${m.acc}, ${m.crit}, ${q(e ? e.k : null)}, ${e ? e.chance : 0}, ${q(m.desc)}, ${61 + i}, ${m.tier}, ${m.stamina}, ${m.chakra}, ${q(m.element)}, null, ${m.range[0]}, ${m.range[1]}, ${m.aoe}, ${m.ap}, ${q(m.target)}, ${!!m.scroll})`; }).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, style = excluded.style, power = excluded.power, acc = excluded.acc, crit = excluded.crit, effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, tier = excluded.tier, stamina = excluded.stamina, chakra = excluded.chakra, element = excluded.element, range_min = excluded.range_min, range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target, scroll = excluded.scroll;');
const LINES = O.QUEST_LINES.filter((l) => ['caravan', 'wolves', 'summon'].includes(l.id));
out.push('insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values');
out.push(LINES.map((l) => ` (${q(l.id)}, ${q(l.name)}, ${q(l.description)}, ${l.min_rank}, ${q(l.lair)}, ${q(l.boss_name)}, ${q(l.reward)}, ${l.sort}, ${l.min_level}, null, null)`).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, lair = excluded.lair, boss_name = excluded.boss_name, reward = excluded.reward, sort = excluded.sort, min_level = excluded.min_level;');
const STEPS = O.QUEST_STEPS.filter((s) => LINES.some((l) => l.id === s.line));
out.push('insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values');
out.push(STEPS.map((st, i) => { const [nm, kind, lv, hp, atk, def, kit, el, xp, ryo, look] = O.QM_NEW[st.mission_id], L = LINES.find((l) => l.id === st.line);
  return ` (${q(st.mission_id)}, 'quest', 'Q', ${q(st.title)}, ${q(st.story)}, ${L.min_level}, ${L.min_rank}, ${q(nm)}, ${q(kind)}, ${lv}, ${hp}, ${atk}, ${def}, ${q(kit)}, ${q(el)}, '${JSON.stringify(look)}'::jsonb, ${G.RANGED_KITS.includes(kit)}, ${xp}, ${ryo}, ${400 + i})`; }).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;');
out.push('insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need) values');
out.push(STEPS.map((st) => ` (${q(st.line)}, ${st.step}, ${q(st.kind)}, ${q(st.title)}, ${q(st.story)}, ${q(st.location)}, ${q(st.mission_id)}, ${st.need})`).join(',\n') + ';');
console.log(out.join('\n'));

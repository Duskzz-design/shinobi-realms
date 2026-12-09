// Prints the v0.22.0 rows (Storm line, quest fights, Storm-Forged recipes, storm gear) from the game's own data. Run: node tools/v022_sql.mjs
globalThis.location = { search: '' }; globalThis.sessionStorage = { getItem: () => null, setItem() {} };
const G = await import('../js/engine.js'); const O = await import('../js/offline.js'); const CR = await import('../js/crafting.js');
const q = (v) => v == null ? 'null' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const out = [];
out.push(`insert into public.craft_materials (id, name, tier) values ('storm_scale', 'Storm Scale', 4) on conflict (id) do update set name = excluded.name, tier = excluded.tier;`);
const RS = CR.RECIPES.filter((r) => r.id.startsWith('r_storm_'));
out.push('insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values');
out.push(RS.map((r, i) => ` (${q(r.id)}, ${q(r.kind)}, ${q(r.out)}, ${r.qty}, '${JSON.stringify(r.mats)}'::jsonb, ${r.lv}, ${r.rank}, ${r.mins}, ${r.fee}, ${r.xp}, ${200 + i})`).join(',\n')
  + '\non conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level, min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp;');
const GEARS = ['storm_head', 'storm_chest', 'storm_arms', 'storm_legs', 'stormbrand', 'raijin_fang', 'stormcaller_mask', 'dragonscale_mail'];
out.push('insert into public.gear_catalog (id, slot, tier, price, boss) values');
out.push(GEARS.map((id) => { const g = G.GEAR[id]; return ` (${q(id)}, ${q(g.slot)}, ${q(g.tier)}, null, ${q(g.boss || null)})`; }).join(',\n') + '\non conflict (id) do update set slot = excluded.slot, tier = excluded.tier, boss = excluded.boss;');
const L = O.QUEST_LINES.find((l) => l.id === 'storm');
out.push(`insert into public.quest_lines (id, name, description, min_rank, lair, boss_name, reward, sort, min_level, boss_xp, boss_ryo) values (${q(L.id)}, ${q(L.name)}, ${q(L.description)}, ${L.min_rank}, ${q(L.lair)}, ${q(L.boss_name)}, ${q(L.reward)}, ${L.sort}, ${L.min_level}, null, null)
on conflict (id) do update set name = excluded.name, description = excluded.description, min_rank = excluded.min_rank, lair = excluded.lair, boss_name = excluded.boss_name, reward = excluded.reward, sort = excluded.sort, min_level = excluded.min_level;`);
const STEPS = O.QUEST_STEPS.filter((s) => s.line === 'storm');
out.push('insert into public.missions (id, kind, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_kit, enemy_element, enemy_look, enemy_ranged, xp, ryo, sort) values');
out.push(STEPS.map((st, i) => { const [nm, kind, lv, hp, atk, def, kit, el, xp, ryo, look] = O.QM_NEW[st.mission_id];
  return ` (${q(st.mission_id)}, 'quest', 'Q', ${q(st.title)}, ${q(st.story)}, ${L.min_level}, ${L.min_rank}, ${q(nm)}, ${q(kind)}, ${lv}, ${hp}, ${atk}, ${def}, ${q(kit)}, ${q(el)}, '${JSON.stringify(look)}'::jsonb, ${G.RANGED_KITS.includes(kit)}, ${xp}, ${ryo}, ${300 + i})`; }).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, description = excluded.description, min_level = excluded.min_level, min_rank = excluded.min_rank, enemy_name = excluded.enemy_name, enemy_kind = excluded.enemy_kind, enemy_level = excluded.enemy_level, enemy_hp = excluded.enemy_hp, enemy_atk = excluded.enemy_atk, enemy_def = excluded.enemy_def, enemy_kit = excluded.enemy_kit, enemy_element = excluded.enemy_element, enemy_look = excluded.enemy_look, enemy_ranged = excluded.enemy_ranged, xp = excluded.xp, ryo = excluded.ryo;');
out.push('insert into public.quest_steps (line, step, kind, title, story, location, mission_id, need) values');
out.push(STEPS.map((st) => ` (${q(st.line)}, ${st.step}, ${q(st.kind)}, ${q(st.title)}, ${q(st.story)}, ${q(st.location)}, ${q(st.mission_id)}, ${st.need})`).join(',\n') + '\non conflict do nothing;');
console.log(out.join('\n'));

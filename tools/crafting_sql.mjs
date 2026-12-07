// Prints the SQL rows for the crafting tables from js/crafting.js (run: node tools/crafting_sql.mjs).
import { AREAS, RECIPES, MATERIALS } from '../js/crafting.js';
const q = (s) => s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`;
const out = [];
out.push('insert into public.craft_materials (id, name, tier) values');
out.push(Object.entries(MATERIALS).map(([id, m]) => ` (${q(id)}, ${q(m.name)}, ${m.tier})`).join(',\n') + '\non conflict (id) do update set name = excluded.name, tier = excluded.tier;');
out.push('insert into public.craft_areas (id, spot, name, min_rank, mat, lo, hi, extra, chance, xp) values');
out.push(Object.entries(AREAS).map(([id, a]) => ` (${q(id)}, ${q(a.spot)}, ${q(a.name)}, ${a.rank}, ${q(a.mat)}, ${a.lo}, ${a.hi}, ${q(a.extra)}, ${a.chance || 0}, ${a.xp})`).join(',\n')
  + '\non conflict (id) do update set spot = excluded.spot, name = excluded.name, min_rank = excluded.min_rank, mat = excluded.mat, lo = excluded.lo, hi = excluded.hi, extra = excluded.extra, chance = excluded.chance, xp = excluded.xp;');
out.push('insert into public.craft_recipes (id, kind, out_id, qty, mats, craft_level, min_rank, mins, fee, xp, sort) values');
out.push(RECIPES.map((r, i) => ` (${q(r.id)}, ${q(r.kind)}, ${q(r.out)}, ${r.qty}, '${JSON.stringify(r.mats)}'::jsonb, ${r.lv}, ${r.rank}, ${r.mins}, ${r.fee}, ${r.xp}, ${i + 1})`).join(',\n')
  + '\non conflict (id) do update set kind = excluded.kind, out_id = excluded.out_id, qty = excluded.qty, mats = excluded.mats, craft_level = excluded.craft_level, min_rank = excluded.min_rank, mins = excluded.mins, fee = excluded.fee, xp = excluded.xp, sort = excluded.sort;');
console.log(out.join('\n'));

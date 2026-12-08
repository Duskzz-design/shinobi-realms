// Prints the v0.20.0 bloodline rows (catalogue + new bloodline jutsu) from the game's own data. Run: node tools/v020_sql.mjs
const G = await import('../js/engine.js');
const q = (v) => v == null ? 'null' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const out = [];
out.push('insert into public.bloodline_catalog (id, tier, label) values');
out.push(Object.entries(G.BLOODLINES).map(([id, b]) => ` (${q(id)}, ${q(b.tier)}, ${q(b.label)})`).join(',\n') + '\non conflict (id) do update set tier = excluded.tier, label = excluded.label;');
const NEW = Object.keys(G.MOVES).filter((id) => G.MOVES[id].style === 'bloodline' && !['verdant', 'frost', 'magma', 'stormeye', 'steel'].includes(G.MOVES[id].bloodline));
out.push('insert into public.moves (id, name, style, power, acc, crit, effect, effect_chance, description, sort, tier, stamina, chakra, element, bloodline, range_min, range_max, aoe, ap, target, scroll) values');
out.push(NEW.map((id, i) => { const m = G.MOVES[id], e = m.effects[0];
  return ` (${q(id)}, ${q(m.name)}, 'bloodline', ${(m.power || 0) * (m.hits || 1)}, ${m.acc}, ${m.crit}, ${q(e ? e.k : null)}, ${e ? e.chance : 0}, ${q(m.desc)}, ${80 + i}, ${m.tier}, ${m.stamina}, ${m.chakra}, null, ${q(m.bloodline)}, ${m.range[0]}, ${m.range[1]}, ${m.aoe}, ${m.ap}, ${q(m.target)}, false)`; }).join(',\n')
  + '\non conflict (id) do update set name = excluded.name, power = excluded.power, acc = excluded.acc, crit = excluded.crit, effect = excluded.effect, effect_chance = excluded.effect_chance, description = excluded.description, tier = excluded.tier, stamina = excluded.stamina, chakra = excluded.chakra, bloodline = excluded.bloodline, range_min = excluded.range_min, range_max = excluded.range_max, aoe = excluded.aoe, ap = excluded.ap, target = excluded.target;');
console.log(out.join('\n'));

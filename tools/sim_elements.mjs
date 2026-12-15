// Element balance check (v0.28.0): same-build duels, one element against another. Usage: node tools/sim_elements.mjs [engine path]
const G = await import(process.argv[2] || '../js/engine.js');
// TUNE='{"gale":{"crit":0.1}}' applies trial changes to the jutsu before the run; LEVELS='8,15,25' and N choose what to measure
if (process.env.TUNE) for (const [k, o] of Object.entries(JSON.parse(process.env.TUNE))) { if (o.effects) o.effects = o.effects.map((e) => G.MOVES[k].effects.find((x) => x.k === e.k) ? { ...G.MOVES[k].effects.find((x) => x.k === e.k), ...e } : e); Object.assign(G.MOVES[k], o); }
const ELS = ['fire', 'wind', 'lightning', 'earth', 'water'];
let seed = 99; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
function ninja(lv, el) {
  const ri = lv < 5 ? 0 : lv < 15 ? 1 : lv < 30 ? 2 : 3, v = Math.round(lv * 2.2);
  const c = { name: 'T', rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: null, bloodline: null, appearance: {}, scrolls: [], gear: {}, items: {} };
  const known = G.knownMoves({ rankIndex: ri, elements: [el], bloodline: null, scrolls: [] });
  const jl = {}; for (const m of known) jl[m] = 3;
  const spec = G.playerSpec(c, jl, G.poolsOf(c));
  const usable = known.filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon).sort((a, b) => G.MOVES[b].tier - G.MOVES[a].tier);
  // LOADOUT=element (default): a player who builds around their element (up to 4 element jutsu, then the best of the rest). LOADOUT=generic: the six highest-tier jutsu.
  const mine = process.env.LOADOUT === 'generic' ? [] : usable.filter((m) => G.MOVES[m].element === el).slice(0, 4);
  spec.moves = [...new Set([...mine, ...usable.filter((m) => !mine.includes(m))].slice(0, 6).concat(['focus', 'guard']))]; return spec;
}
function duel(lv, a, b, sd) {
  const s = G.newBattle({ seed: sd, a: ninja(lv, a), b: ninja(lv, b), aStarts: sd % 2 === 0 }); s.pvp = true;
  let g = 0; while (s.status === 'active' && g++ < 600) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side && s.units[side] && !s.units[side].boss) G.act(s, side, { t: 'end' }); }
  return s.winner ?? s.result ?? s.status;
}
const N = +process.env.N || 40, rows = {};
for (const lv of (process.env.LEVELS || '8,25,45').split(',').map(Number)) { rows[lv] = {};
  for (const a of ELS) { let w = 0, n = 0; for (const b of ELS) { if (a === b) continue; for (let i = 0; i < N; i++) { const r = duel(lv, a, b, ++seed); n++; if (r === 'a' || r === 'A' || r === 'won' || r === 'p1') w++; } } rows[lv][a] = Math.round(100 * w / n) + '%'; } }
console.log(JSON.stringify(rows));
const spread = Object.values(rows).map((r) => { const v = Object.values(r).map((x) => parseInt(x)); return Math.max(...v) - Math.min(...v); });
console.log('spread (best minus worst element, points):', spread.join(', '));

// Element balance check (v0.28.0): same-build duels, one element against another. Usage: node tools/sim_elements.mjs [engine path]
const G = await import(process.argv[2] || '../js/engine.js');
const ELS = ['fire', 'wind', 'lightning', 'earth', 'water'];
let seed = 99; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
function ninja(lv, el) {
  const ri = lv < 5 ? 0 : lv < 15 ? 1 : lv < 30 ? 2 : 3, v = Math.round(lv * 2.2);
  const c = { name: 'T', rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: null, bloodline: null, appearance: {}, scrolls: [], gear: {}, items: {} };
  const known = G.knownMoves({ rankIndex: ri, elements: [el], bloodline: null, scrolls: [] });
  const jl = {}; for (const m of known) jl[m] = 3;
  const spec = G.playerSpec(c, jl, G.poolsOf(c));
  spec.moves = [...new Set([...known.filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon).sort((a, b) => G.MOVES[b].tier - G.MOVES[a].tier).slice(0, 6), 'focus', 'guard'])]; return spec;
}
function duel(lv, a, b, sd) {
  const s = G.newBattle({ seed: sd, a: ninja(lv, a), b: ninja(lv, b), aStarts: sd % 2 === 0 }); s.pvp = true;
  let g = 0; while (s.status === 'active' && g++ < 600) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side && s.units[side] && !s.units[side].boss) G.act(s, side, { t: 'end' }); }
  return s.winner ?? s.result ?? s.status;
}
const N = 40, rows = {};
for (const lv of [8, 25, 45]) { rows[lv] = {};
  for (const a of ELS) { let w = 0, n = 0; for (const b of ELS) { if (a === b) continue; for (let i = 0; i < N; i++) { const r = duel(lv, a, b, ++seed); n++; if (r === 'a' || r === 'A' || r === 'won' || r === 'p1') w++; } } rows[lv][a] = Math.round(100 * w / n) + '%'; } }
console.log(JSON.stringify(rows));
// direct matchups at level 25: how often the first element wins against the second
const m = {}; for (const [a, b] of [['fire', 'water'], ['water', 'fire'], ['wind', 'fire'], ['fire', 'wind']]) { let w = 0; for (let i = 0; i < 80; i++) if (['a','A','won','p1'].includes(duel(25, a, b, 1000 + i))) w++; m[a + ' vs ' + b] = Math.round(100 * w / 80) + '%'; }
console.log(JSON.stringify(m));

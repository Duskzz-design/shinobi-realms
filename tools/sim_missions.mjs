// Mission winnability check (v0.42.0). Usage: node tools/sim_missions.mjs "name:level:hp:atk:def:kit:element" ...
// Plays computer-driven ninja (stats 2.2 and 3.5 per level) against the given mission foe, 40 fights each, at the foe's level -1 and +2.
import * as G from '../js/engine.js';
let seed = 777; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = (a) => a[Math.floor(R() * a.length)], ELS = ['fire', 'water', 'wind', 'earth', 'lightning'];
const SUMMONS = Object.keys(G.MOVES).filter((k) => G.MOVES[k].summon);
function ninja(lv, effort) {
  const ri = lv < 5 ? 0 : lv < 15 ? 1 : lv < 30 ? 2 : 3, cap = [20, 50, 100, 200][ri], v = Math.min(cap, Math.round(lv * effort));
  const el = pick(ELS), el2 = ri >= 2 ? pick(ELS.filter((e) => e !== el)) : null, scrolls = ri >= 2 ? [pick(SUMMONS), 'substitution', 'release', 'dispel'] : [];
  const c = { name: 'T', rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: el2, bloodline: null, appearance: {}, scrolls, gear: {}, items: { pill_heal: 2 } };
  const known = G.knownMoves({ rankIndex: ri, elements: [el, el2].filter(Boolean), bloodline: null, scrolls });
  const jl = {}; for (const m of known) jl[m] = 1 + Math.min(6, Math.floor(lv / 8));
  const spec = G.playerSpec(c, jl, G.poolsOf(c));
  const pool = known.filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon).sort((a, b) => G.MOVES[b].tier - G.MOVES[a].tier).slice(0, 6);
  const sf = +(process.env.START || 1); spec.st = Math.max(1, Math.round(spec.stmax * sf)); spec.ch = Math.max(1, Math.round(spec.chmax * sf)); // START=0.4: worst case lasting pools (v0.62.0)
  spec.moves = [...new Set([...pool, 'focus', 'guard'])]; return spec;
}
function fight(lv, foe, effort, i) {
  const s = G.newBattle({ seed: 1000 + i, a: ninja(lv, effort), b: G.enemySpec({ foe, enemy: { name: 'E', kind: 'ninja', level: foe.level } }), aStarts: true });
  let g = 0; while (s.status === 'active' && g++ < 600) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side) G.act(s, side, { t: 'end' }); }
  return s.winner === 'A' || s.winner === 'a';
}
for (const arg of process.argv.slice(2)) {
  const [name, level, hp, atk, def, kit, el] = arg.split(':'); const foe = { hp: +hp, atk: +atk, def: +def, kit, level: +level, element: el && el !== 'null' ? el : null };
  const row = [];
  for (const [d, effort] of [[-1, 2.2], [2, 2.2], [-1, 3.5], [2, 3.5]]) { let w = 0; for (let i = 0; i < 40; i++) if (fight(Math.max(1, foe.level + d), foe, effort, i)) w++; row.push(`${Math.round((100 * w) / 40)}%`); }
  console.log(name.padEnd(22), 'Lv', level, ' stats2.2: foe-1', row[0], 'foe+2', row[1], ' stats3.5: foe-1', row[2], 'foe+2', row[3]);
}

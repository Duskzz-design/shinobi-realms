// Balance simulation for the Christmas quest (v0.25.0): computer-played ninja of every level against a regular mission
// enemy, a helper elf and Santa Claws. Prints win rate and how much health the winner has left.
// Run: node tools/sim_xmas.mjs [fightsPerLevel]
import * as G from '../js/engine.js';
let seed = 777; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = (a) => a[Math.floor(R() * a.length)], ELS = ['fire', 'water', 'wind', 'earth', 'lightning'];
const SUMMONS = Object.keys(G.MOVES).filter((k) => G.MOVES[k].summon);
const EFFORT = +process.env.XM_EFFORT || 2.2;
function ninja(lv, effort = EFFORT) {
  const ri = lv < 5 ? 0 : lv < 15 ? 1 : lv < 30 ? 2 : 3, cap = [20, 50, 100, 200][ri], v = Math.min(cap, Math.round(lv * effort));
  const el = pick(ELS), el2 = ri >= 2 ? pick(ELS.filter((e) => e !== el)) : null, scrolls = ri >= 2 ? [pick(SUMMONS), 'substitution', 'release', 'dispel'] : [];
  const c = { name: 'T', rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: el2, bloodline: null, appearance: {}, scrolls, gear: {}, items: { pill_heal: 2 } };
  const known = G.knownMoves({ rankIndex: ri, elements: [el, el2].filter(Boolean), bloodline: null, scrolls });
  const jl = {}; for (const m of known) jl[m] = 1 + Math.min(6, Math.floor(lv / 8));
  const spec = G.playerSpec(c, jl, G.poolsOf(c));
  const pool = known.filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon).sort((a, b) => G.MOVES[b].tier - G.MOVES[a].tier).slice(0, 6);
  spec.moves = [...new Set([...pool, 'focus', 'guard'])]; return spec;
}
function fight(lv, foe, i) {
  const s = G.newBattle({ seed: 1000 + i, a: ninja(lv), b: G.enemySpec({ foe, enemy: { name: 'E', kind: 'ninja', level: foe.level } }), aStarts: true });
  let g = 0; while (s.status === 'active' && g++ < 600) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side) G.act(s, side, { t: 'end' }); }
  const a = s.units.a; return { win: s.winner === 'A' || s.winner === 'a', left: a.hp / a.hpmax };
}
if (process.env.XM_BOSS) G.XMAS_SCALE.boss = process.env.XM_BOSS.split(',').map(Number);
if (process.env.XM_ELF) G.XMAS_SCALE.elf = process.env.XM_ELF.split(',').map(Number);
const N = +process.argv[2] || 40, levels = [1, 3, 5, 8, 12, 15, 18, 22, 26, 30, 35, 40, 50, 60];
const mission = (lv) => { const f = G.xmasFoe(lv, false), m = { hp: Math.round(f.hp / G.XMAS_SCALE.elf[0]), atk: Math.round(f.atk / G.XMAS_SCALE.elf[1]), def: Math.round(f.def / G.XMAS_SCALE.elf[2]) }; return { ...m, kit: 'ninja', level: lv, element: null }; };
console.log('level | regular mission enemy | helper elf | Santa Claws   (win% / health left when you win)');
for (const lv of levels) {
  const row = [];
  for (const mk of [mission, (l) => ({ ...G.xmasFoe(l, false), element: null }), (l) => ({ ...G.xmasFoe(l, true), element: 'water' })]) {
    let w = 0, left = 0; for (let i = 0; i < N; i++) { const r = fight(lv, mk(lv), i); if (r.win) { w++; left += r.left; } }
    row.push(`${Math.round((100 * w) / N)}% / ${w ? Math.round((100 * left) / w) : 0}%`);
  }
  console.log(String(lv).padStart(5), '|', row.map((x) => x.padEnd(14)).join('| '));
}

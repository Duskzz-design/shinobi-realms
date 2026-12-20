// Sparring lesson winnability check (v0.44.0). Usage: node tools/sim_lessons.mjs [lessonId ...]  env: ATK=<override foe stats> N=<fights> EFFORT=<stat per level>
// A computer-driven Academy ninja at the lesson's minimum level (4 stat-per-level efforts) fights the lesson foe, with the
// foe's element set the way the lesson does it ('strong' = the foe's element beats the player's, 'weak' the reverse, 'random').
import * as G from '../js/engine.js';
import { LESSONS } from '../js/offline.js';
let seed = 4242; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ELS = G.ELEMENTS, N = +(process.env.N || 200);
function player(lv, v, el) {
  const c = { name: 'T', rank: 'Academy Student', level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: null, bloodline: null, appearance: {}, scrolls: [], gear: {}, items: {} };
  const known = G.knownMoves({ rankIndex: 0, elements: [el], bloodline: null, scrolls: [] });
  const spec = G.playerSpec(c, {}, G.poolsOf(c));
  spec.moves = [...new Set([...known.filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon).sort((a, b) => G.MOVES[b].tier - G.MOVES[a].tier).slice(0, 5), 'focus', 'guard'])];
  return spec;
}
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['l3', 'l4', 'l5']) {
  const L = LESSONS.find((x) => x.id === id), row = [];
  for (const perLevel of (process.env.EFFORT ? [+process.env.EFFORT] : [1.5, 2.2, 3])) {
    let w = 0;
    for (let i = 0; i < N; i++) {
      const pe = ELS[(R() * 5) | 0], idx = ELS.indexOf(pe);
      const el = L.el === 'weak' ? ELS[(idx + 1) % 5] : L.el === 'strong' ? ELS[(idx + 4) % 5] : L.el === 'random' ? ELS[(R() * 5) | 0] : null;
      const elemMove = el ? Object.keys(G.MOVES).find((k) => G.MOVES[k].element === el && G.MOVES[k].tier === 0) : null;
      const foe = { kit: 'student', atk: +(process.env.ATK || L.atk), level: +(process.env.LVL||L.enemy_level), element: el, moves: L.moves.map((m) => (m === 'ELEM' ? elemMove : m)), ranged: L.ranged };
      const s = G.newBattle({ seed: 1000 + i, a: player(L.min_level, Math.max(1, Math.round(L.min_level * perLevel)), pe), b: G.enemySpec({ foe, enemy: { name: L.enemy_name, kind: 'ninja', level: L.enemy_level, look: L.enemy_look, element: el } }), aStarts: true });
      let g = 0; while (s.status === 'active' && g++ < 600) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side) G.act(s, side, { t: 'end' }); }
      if (s.winner === 'A' || s.winner === 'a') w++;
    }
    row.push(`stats/lvl ${perLevel}: ${Math.round((100 * w) / N)}%`);
  }
  console.log(id, L.enemy_name, 'foe stats', process.env.ATK || L.atk, '|', row.join('  '));
}

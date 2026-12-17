// Balance check for a jutsu: plays mirrored computer duels where ninja A swaps one slot for the jutsu and ninja B takes the next-best known jutsu instead.
// Prints A's win rate; anything outside 40-60% means the jutsu is much stronger or weaker than an ordinary pick.
// Run: node tools/sim_new_jutsu.mjs lowkick heel ...   (BLOOD=swift node ... for a bloodline jutsu)
import * as G from '../js/engine.js';
const BLOOD = process.env.BLOOD || null; // BLOOD=swift: build the ninja with that bloodline
let seed = 4242; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = (a) => a[Math.floor(R() * a.length)], ELS = ['fire', 'water', 'wind', 'earth', 'lightning'];
function build(lv) {
  const ri = lv < 5 ? 0 : lv < 15 ? 1 : lv < 30 ? 2 : 3, v = Math.min([20, 50, 100, 200][ri], Math.round(lv * 3.5));
  const el = pick(ELS), el2 = ri >= 2 ? pick(ELS.filter((e) => e !== el)) : null;
  const c = { name: 'T', rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: el2, bloodline: BLOOD, appearance: {}, scrolls: [], gear: {}, items: { pill_heal: 2 } };
  const known = G.knownMoves({ rankIndex: ri, elements: [el, el2].filter(Boolean), bloodline: BLOOD, scrolls: [] }).filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon && !['focus', 'guard'].includes(m));
  const jl = {}; for (const m of known) jl[m] = 1 + Math.min(6, Math.floor(lv / 8));
  return { c, known, jl };
}
for (const id of process.argv.slice(2)) {
  const tier = G.MOVES[id].tier, lvs = [[1, 4], [5, 14], [15, 29], [30, 55]][tier], row = [];
  for (const [lo, hi] of [lvs]) {
    let w = 0, n = 0;
    for (let i = 0; i < 300; i++) {
      const lv = lo + Math.floor(R() * (hi - lo + 1)), b = build(lv), others = b.known.filter((m) => m !== id).sort((x, y) => G.MOVES[y].tier - G.MOVES[x].tier || R() - 0.5);
      if (!b.known.includes(id)) { const cap = [0, 1, 2, 3][tier]; if (G.MOVES[id].style === 'ninjutsu') continue; b.known.push(id); }
      const base = others.slice(0, 5), mk = (extra) => { const spec = G.playerSpec(b.c, b.jl, G.poolsOf(b.c)); spec.moves = [...new Set([...base, extra, 'focus', 'guard'])]; return spec; };
      for (const aStarts of [true, false]) {
        const s = G.newBattle({ seed: 100 + i, a: mk(id), b: mk(others[5] || others[0]), aStarts }); s.pvp = true;
        let g = 0; while (s.status === 'active' && g++ < 400) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side) G.act(s, side, { t: 'end' }); }
        n++; if (s.winner === 'a' || s.winner === 'A') w++;
      }
    }
    row.push(`${Math.round((100 * w) / n)}% of ${n}`);
  }
  console.log(id.padEnd(12), `tier ${tier}`, row.join(' '));
}

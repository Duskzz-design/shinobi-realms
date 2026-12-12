// Battle engine smoke test, run by GitHub Actions on every push (and locally: node tools/ci_smoke.mjs).
// Plays computer-vs-computer duels, missions and boss raids with every bloodline, element, summon and boss,
// and fails if anything throws. It checks for crashes, not balance.
import * as G from '../js/engine.js';

let seed = 12345;
const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = (a) => a[Math.floor(R() * a.length)];
const ELS = ['fire', 'water', 'wind', 'earth', 'lightning'];
const BLS = [null, ...Object.keys(G.BLOODLINES)];
const SUMMONS = Object.keys(G.MOVES).filter((k) => G.MOVES[k].summon);
const GEARS = Object.keys(G.GEAR);
const errors = [];
let fights = 0;

function ninja(lv) {
  const ri = lv < 5 ? 0 : lv < 15 ? 1 : lv < 30 ? 2 : 3, v = Math.round(lv * 2.2);
  const el = pick(ELS), el2 = ri >= 2 ? pick(ELS.filter((e) => e !== el)) : null, bl = ri >= 1 ? pick(BLS) : null;
  const scrolls = ri >= 2 ? [pick(SUMMONS), 'substitution', 'release', 'dispel'] : [];
  const gear = {}; for (const g of GEARS) { const d = G.GEAR[g]; if (R() < 0.15 && G.canWear(g, ri)) gear[d.slot] = g; }
  const c = { name: 'T', rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: el2, bloodline: bl, appearance: {}, scrolls, gear, items: { kunai: 3, pill_heal: 2 } };
  const known = G.knownMoves({ rankIndex: ri, elements: [el, el2].filter(Boolean), bloodline: bl, scrolls });
  const jl = {}; for (const m of known) jl[m] = 1 + Math.floor(R() * 5);
  const spec = G.playerSpec(c, jl, G.poolsOf(c));
  const pool = known.filter((m) => !G.MOVES[m].counter); spec.moves = [...new Set([...pool.sort(() => R() - 0.5).slice(0, 6), 'focus', 'guard'])];
  return spec;
}
function play(s, what, limit = 400) {
  fights++;
  try {
    let g = 0;
    while (s.status === 'active' && g++ < limit) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side && s.units[side] && !s.units[side].boss) G.act(s, side, { t: 'end' }); }
    for (const u of Object.values(s.units)) if (!Number.isFinite(u.hp) || u.hp < 0 || u.hp > u.hpmax) throw new Error(`bad health on ${u.id}: ${u.hp}/${u.hpmax}`);
  } catch (e) { errors.push(`${what}: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

for (let i = 0; i < 400; i++) { const lv = 5 + Math.floor(R() * 56); const s = G.newBattle({ seed: i + 1, a: ninja(lv), b: ninja(lv), aStarts: R() < 0.5 }); s.pvp = true; play(s, `duel #${i} Lv${lv}`); }
const KITS = Object.keys(G.KITS || {});
for (let i = 0; i < 300; i++) {
  const lv = 1 + Math.floor(R() * 60), kit = KITS.length ? pick(KITS) : 'ninja';
  const foe = { hp: 60 + lv * 120, atk: 18 + lv * 7, def: 1 + lv, kit, element: pick([null, ...ELS]), level: lv };
  play(G.newBattle({ seed: 5000 + i, a: ninja(lv), b: G.enemySpec({ foe, enemy: { name: 'E', kind: pick(['ninja', 'beast_wolf', 'beast_snake', 'beast_boar', 'beast_cat']), level: lv } }), aStarts: true }), `mission #${i} kit=${kit} Lv${lv}`);
}
// Christmas quest (v0.25.0): helper elves and Santa Claws at every level
for (let lv = 1; lv <= 60; lv += 3) for (const boss of [false, true]) {
  const foe = { ...G.xmasFoe(lv, boss), element: boss ? 'water' : null };
  play(G.newBattle({ seed: 7000 + lv, a: ninja(lv), b: G.enemySpec({ foe, enemy: { name: boss ? 'Santa Claws' : 'Elf', kind: 'ninja', level: foe.level } }), aStarts: true }), `xmas ${boss ? 'santa' : 'elf'} Lv${lv}`);
}
for (const line of Object.keys(G.BOSSES)) for (let n = 1; n <= 3; n++) for (let i = 0; i < 6; i++) {
  const lv = Math.max(5, Math.min(60, (G.BOSSES[line].level || 30) - 4));
  const s = G.newRaid({ seed: 9000 + i * 7 + n, players: Array.from({ length: n }, () => ninja(lv)), boss: G.bossSpec(line, n) });
  play(s, `boss ${line} x${n} #${i}`, 2500);
}
const out = `### Battle engine smoke test\n${fights} fights, ${errors.length ? `❌ ${errors.length} crashed` : '✅ no crashes'}\n` + errors.slice(0, 15).map((e) => `- ${e}`).join('\n') + '\n';
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) (await import('node:fs')).appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
process.exit(errors.length ? 1 : 0);

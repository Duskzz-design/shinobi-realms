// Raid team-mix check (v0.37.0): how often do different teams beat a boss?
// Run: node tools/sim_raid.mjs <engine path> <boss line> <level>   e.g. node tools/sim_raid.mjs ../js/engine.js mist 34
const G = await import(process.argv[2] || '../js/engine.js');
const line = process.argv[3] || 'mist', lv = Number(process.argv[4] || 34);
let seed = 777; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ELS = ['fire', 'water', 'wind', 'earth', 'lightning'];
function build(role) {
  const ri = lv < 30 ? 2 : 3, v = Math.min([20, 50, 100, 200][ri], Math.round(lv * 3.5));
  const el = ELS[Math.floor(R() * 5)], el2 = ELS[Math.floor(R() * 5)];
  const c = { name: role, rank: G.RANKS[ri], level: lv, strength: v, agility: v, intelligence: v, willpower: v, element: el, element2: el2 === el ? null : el2, bloodline: null, appearance: {}, scrolls: [], gear: {}, items: { pill_heal: 2 } };
  const known = G.knownMoves({ rankIndex: ri, elements: [c.element, c.element2].filter(Boolean), bloodline: null, scrolls: [] }).filter((m) => !G.MOVES[m].counter && !G.MOVES[m].summon && !['focus', 'guard', 'provoke', 'mendlight', 'warcry'].includes(m) && !G.MOVES[m].target?.match(/self|ally/));
  const jl = {}; for (const m of G.knownMoves({ rankIndex: ri, elements: [c.element, c.element2].filter(Boolean), bloodline: null, scrolls: [] })) jl[m] = 1 + Math.min(6, Math.floor(lv / 8));
  const attacks = known.sort((a, b) => G.MOVES[b].tier - G.MOVES[a].tier || R() - 0.5).slice(0, role === 'attacker' ? 5 : 3);
  const spec = G.playerSpec(c, jl, G.poolsOf(c));
  spec.moves = [...new Set([...attacks, ...(role === 'tank' ? ['provoke'] : role === 'healer' ? ['mendlight'] : []), 'focus', 'guard'])];
  return spec;
}
const teams = { '3 attackers': ['attacker', 'attacker', 'attacker'], 'tank+healer+attacker': ['tank', 'healer', 'attacker'], '2 attackers+healer': ['attacker', 'attacker', 'healer'], '2 attackers+tank': ['attacker', 'attacker', 'tank'] };
for (const [name, roles] of Object.entries(teams)) {
  let w = 0, n = 0;
  for (let i = 0; i < 60; i++) {
    const s = G.newRaid({ seed: 500 + i, players: roles.map(build), boss: G.bossSpec(line, 3) });
    let g = 0; while (s.status === 'active' && g++ < 600) { const side = s.side; G.aiTurn(s, side, 16); if (s.status === 'active' && s.side === side && !s.units[side].boss) G.act(s, side, { t: 'end' }); }
    n++; if (s.winner === 'A') w++;
  }
  console.log(name.padEnd(24), `${Math.round((100 * w) / n)}% of ${n}`);
}

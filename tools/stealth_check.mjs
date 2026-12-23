// Checks every stealth map can be finished (and finished unseen). node tools/stealth_check.mjs
import { MAPS, newGame, act, moves } from '../js/stealth_core.js';
let bad = 0;
for (const m of Object.values(MAPS)) {
  for (const unseen of [true, false]) {
    const start = newGame(m); const q = [[start, []]]; const seen = new Set(); let sol = null;
    const k = (s) => [s.px, s.py, s.scroll, s.warn, s.status, s.holds.join('.'), s.guards.map((g) => [g.x, g.y, g.dx, g.dy, g.pi].join(':')).join('|')].join('#');
    while (q.length && !sol) {
      const [s, path] = q.shift(); if (path.length > 40) continue;
      for (const a of [...moves(s).map((p) => ({ t: 'move', x: p[0], y: p[1] })), { t: 'wait' }]) {
        const n = act(structuredClone(s), a); const np = [...path, a];
        if (n.status === 'won' && (!unseen || !n.everWarned)) { sol = { n, np }; break; }
        if (n.status !== 'play' || (unseen && n.everWarned)) continue;
        const kk = k(n) + (unseen ? '' : n.everWarned); if (seen.has(kk)) continue; seen.add(kk); q.push([n, np]);
      }
    }
    console.log(m.id, unseen ? 'unseen win' : 'any win', sol ? 'in ' + sol.np.length + ' turns' : 'IMPOSSIBLE');
    if (!sol) bad++;
  }
}
process.exit(bad ? 1 : 0);

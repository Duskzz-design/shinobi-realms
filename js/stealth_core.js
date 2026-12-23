// Stealth missions: the sneaking rules (pure logic, no screen). Stage 1, 23 Dec 2026.
// Grid sneaking: you act, then the guards act. Guards follow fixed routes you can see, no hidden dice.
export const MAPS = {
  archive: {
    id: 'archive', name: 'The Archive Scroll', turnLimit: 30,
    brief: 'Sneak into the old archive, take the scroll and slip out the way you came in. Two guards patrol. Stay out of the red squares.',
    rows: [
      '#######',
      '#..X..#',
      '#.#.#.#',
      '#b...b#',
      '#.#.#.#',
      '#.....#',
      '#b#.#b#',
      '#.....#',
      '#S###E#',
    ],
    guards: [
      { name: 'Guard A', patrol: [[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [4, 5], [3, 5], [2, 5]], dir: [1, 0] },
      { name: 'Guard B', patrol: [[5, 1], [4, 1], [5, 1], [5, 2], [5, 3], [5, 2]], dir: [-1, 0] },
    ],
  },
};
const key = (x, y) => x + ',' + y;
export function parse(map) {
  const w = map.rows[0].length, h = map.rows.length, wall = new Set(), bush = new Set();
  let start, scroll, exit;
  map.rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '#') wall.add(key(x, y)); if (c === 'b') bush.add(key(x, y));
    if (c === 'S') start = [x, y]; if (c === 'X') scroll = [x, y]; if (c === 'E') exit = [x, y];
  }));
  return { w, h, wall, bush, start, scroll, exit };
}
export function newGame(map) {
  const g = parse(map);
  return {
    map, g, turn: 0, px: g.start[0], py: g.start[1], scroll: false, decoyLeft: 1, decoy: null,
    guards: map.guards.map((d, i) => ({ id: i, x: d.patrol[0][0], y: d.patrol[0][1], dx: d.dir[0], dy: d.dir[1], pi: 0 })),
    warn: 0, warnTurn: -1, everWarned: false, holds: [], status: 'play', msg: 'Move with a tap. Guards move after you.', log: [],
  };
}
const open = (g, x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && !g.wall.has(key(x, y));
export const range = (s) => (s.scroll ? 4 : 3);
// every square this guard can see right now
export function sightOf(s, gd, r = range(s)) {
  const { g } = s, out = new Set();
  const fx = gd.dx, fy = gd.dy, lx = -fy, ly = fx;
  for (let d = 1; d <= r; d++) {
    const x = gd.x + fx * d, y = gd.y + fy * d;
    if (!open(g, x, y)) break;
    out.add(key(x, y));
    if (d <= 2) for (const sg of [1, -1]) { const ax = x + lx * sg, ay = y + ly * sg; if (open(g, ax, ay)) out.add(key(ax, ay)); }
  }
  return out;
}
function seesPlayer(s, gd) {
  if (gd.x === s.px && gd.y === s.py) return true;
  if (!sightOf(s, gd).has(key(s.px, s.py))) return false;
  if (s.g.bush.has(key(s.px, s.py))) return Math.max(Math.abs(gd.x - s.px), Math.abs(gd.y - s.py)) <= 1; // hiding in a bush
  return true;
}
const seers = (s) => s.guards.filter((gd) => seesPlayer(s, gd));
function bfsStep(g, from, to) {
  if (from[0] === to[0] && from[1] === to[1]) return from;
  const prev = new Map([[key(...from), null]]), q = [from];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === to[0] && y === to[1]) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (open(g, nx, ny) && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), [x, y]); q.push([nx, ny]); }
    }
  }
  let cur = [to[0], to[1]]; if (!prev.has(key(...cur))) return from;
  while (true) { const p = prev.get(key(...cur)); if (!p) return from; if (p[0] === from[0] && p[1] === from[1]) return cur; cur = p; }
}
// where a guard will stand next turn (used for the arrows and the pink preview)
export function nextOf(s, gd) {
  if (s.holds.includes(gd.id)) return { ...gd, hold: true };
  const route = s.map.guards[gd.id].patrol;
  let pi = gd.pi;
  if (s.decoy && s.decoy.ttl > 0 && Math.abs(gd.x - s.decoy.x) + Math.abs(gd.y - s.decoy.y) <= 6) {
    const to = bfsStep(s.g, [gd.x, gd.y], [s.decoy.x, s.decoy.y]);
    return { ...gd, x: to[0], y: to[1], dx: to[0] === gd.x && to[1] === gd.y ? gd.dx : to[0] - gd.x, dy: to[0] === gd.x && to[1] === gd.y ? gd.dy : to[1] - gd.y };
  }
  if (gd.x === route[pi][0] && gd.y === route[pi][1]) pi = (pi + 1) % route.length;
  const to = bfsStep(s.g, [gd.x, gd.y], route[pi]);
  const moved = to[0] !== gd.x || to[1] !== gd.y;
  return { ...gd, x: to[0], y: to[1], pi, dx: moved ? to[0] - gd.x : gd.dx, dy: moved ? to[1] - gd.y : gd.dy };
}
export function previewSight(s) { const o = new Set(); for (const gd of s.guards) for (const k of sightOf(s, nextOf(s, gd))) o.add(k); return o; }
export function nowSight(s) { const o = new Set(); for (const gd of s.guards) for (const k of sightOf(s, gd)) o.add(k); return o; }
function detect(s, where) {
  const who = seers(s); if (!who.length) return;
  if (s.warn === 2) { s.status = 'caught'; s.msg = 'A guard saw you again! A fight starts.'; return; }
  if (s.warn === 0) { s.warn = 1; s.warnTurn = s.turn; s.everWarned = true; s.holds = who.map((x) => x.id); s.msg = '❓ A guard spotted something! Get out of the red squares THIS turn or you will be caught.'; }
}
export function moves(s) {
  const out = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(s.g, s.px + dx, s.py + dy)) out.push([s.px + dx, s.py + dy]);
  return out;
}
export function decoyTargets(s) {
  const out = [];
  for (let y = 0; y < s.g.h; y++) for (let x = 0; x < s.g.w; x++) if (open(s.g, x, y) && Math.abs(x - s.px) + Math.abs(y - s.py) <= 3 && (x !== s.px || y !== s.py)) out.push([x, y]);
  return out;
}
// act: {t:'move',x,y} | {t:'wait'} | {t:'decoy',x,y}
export function act(s, a) {
  if (s.status !== 'play') return s;
  s.turn++;
  if (a.t === 'move') {
    if (!moves(s).some((m) => m[0] === a.x && m[1] === a.y)) { s.turn--; return s; }
    s.px = a.x; s.py = a.y; s.msg = '';
    if (s.g.scroll && a.x === s.g.scroll[0] && a.y === s.g.scroll[1] && !s.scroll) { s.scroll = true; s.msg = '📜 You have the scroll! The guards grow alert: they see one square further. Get out!'; }
  } else if (a.t === 'decoy') {
    if (!s.decoyLeft || !decoyTargets(s).some((m) => m[0] === a.x && m[1] === a.y)) { s.turn--; return s; }
    s.decoyLeft--; s.decoy = { x: a.x, y: a.y, ttl: 3 }; s.msg = 'You throw a decoy. Nearby guards go to look.';
  } else s.msg = 'You wait in the shadows.';
  if (s.scroll && s.g.exit && s.px === s.g.exit[0] && s.py === s.g.exit[1]) { s.status = 'won'; return s; }
  detect(s, 'player'); if (s.status !== 'play') return s;
  // guards move
  const hold = s.holds; s.guards = s.guards.map((gd) => nextOf({ ...s, holds: hold }, gd)); s.holds = [];
  if (s.decoy) { s.decoy.ttl--; if (s.decoy.ttl <= 0) s.decoy = null; }
  detect(s, 'guards'); if (s.status !== 'play') return s;
  if (s.warn === 2) { s.warn = 0; s.msg = 'You slipped out of sight. The guards go back to their routes.'; }
  else if (s.warn === 1) s.warn = 2;
  return s;
}
export function stars(s) {
  if (s.status !== 'won') return 0;
  return 1 + (s.everWarned ? 0 : 1) + (s.turn <= s.map.turnLimit ? 1 : 0);
}

// Other players' presence (v0.22.1 security fix).
// Presence data comes straight from other players' browsers, so a cheater can put anything in it.
// clean() keeps every field to a safe shape, and verify() replaces the name, rank, level, title and village
// with what the server has on record for that ninja (and drops ninja that don't exist).
import * as net from './net.js?v=6270485';

const RANKS = ['Academy Student', 'Genin', 'Chunin', 'Jonin'];
const VILLAGE_IDS = ['pine', 'dune', 'tide'];
const SIDES = ['attacker', 'defender'];

export function clean(raw) {
  if (!raw || typeof raw.id !== 'string' || raw.id.length > 64) return null;
  const look = raw.look && typeof raw.look === 'object' && !Array.isArray(raw.look) ? raw.look : {};
  return {
    v: typeof raw.v === 'string' ? raw.v.slice(0, 16) : null,
    id: raw.id,
    name: String(raw.name || '?').replace(/[^A-Za-z0-9_ ]/g, '').slice(0, 16) || '?',
    title: raw.title ? String(raw.title).slice(0, 32) : null,
    clan: typeof raw.clan === 'string' && /^[A-Z0-9]{2,4}$/.test(raw.clan) ? raw.clan : null,
    village: VILLAGE_IDS.includes(raw.village) ? raw.village : null,
    rank: RANKS.includes(raw.rank) ? raw.rank : 'Academy Student',
    level: Math.max(1, Math.min(999, Math.floor(+raw.level) || 1)),
    side: SIDES.includes(raw.side) ? raw.side : null,
    asleep: !!raw.asleep,
    look,
    x: Math.round(+raw.x) || 0,
    y: Math.round(+raw.y) || 0,
    dir: Math.max(0, Math.min(3, Math.floor(+raw.dir) || 0)),
  };
}

// server-checked identity, cached per ninja id
const known = new Map(); // id -> { name, rank, level, title, village } | false (no such ninja)
const pending = new Map();
let budget = 30, refill = 0;
export function verify(id) {
  if (net.isOffline()) return Promise.resolve(null);
  if (known.has(id)) return Promise.resolve(known.get(id));
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) { known.set(id, false); return Promise.resolve(false); }
  if (pending.has(id)) return pending.get(id);
  const now = Date.now(); if (now - refill > 60000) { budget = 30; refill = now; }
  if (budget-- <= 0) return Promise.resolve(null); // a flood of strangers: check them later
  const p = net.getProfile({ userId: id }).then((r) => {
    const v = r && r.user_id === id ? { name: r.name, rank: r.rank, level: r.level, title: r.title || null, village: r.village } : false;
    known.set(id, v); return v;
  }, (e) => { const v = /No ninja/i.test(String(e && e.message)) ? false : null; if (v === false) known.set(id, false); return v; })
    .finally(() => pending.delete(id));
  pending.set(id, p); return p;
}
// merge the server's record into a cleaned presence entry (it wins over what the browser said)
export function merge(m) { const k = known.get(m.id); return k ? { ...m, ...k } : m; }
export function isFake(id) { return known.get(id) === false; }

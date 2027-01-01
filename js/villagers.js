// Villagers (v0.56.0): ordinary townsfolk who wander the village. They are not players: no level, no duels, nothing saved.
// Tap one to hear what they have to say; most can also point you to the right building ("Take me there").
import { blocked, T } from './world.js';

// look: same shape as a player's look. bandSpot 3 = no headband, so villagers are easy to tell from ninja.
// at: building the villager hangs around (or a fixed point); roam: how far they wander (pixels); tip: building they point to.
const FOLK = [
  { id: 'npc_umi', name: 'Granny Umi', role: 'Village elder', sched: [[6,'plaza',36],[9,'academy',20],[12,'ramen',22],[13,'plaza',36],[18,'pond',24],[21,'in:library']], tip: 'academy', look: { hairStyle: 2, hair: 6, skin: 1, outfit: 6, band: 3, bandSpot: 3 },
    lines: ['Back in my day the Academy had a leaky roof and twice the students. Go and take a lesson, young one.', 'Every great ninja started out as a clumsy child. Be patient with yourself.', 'The Academy teaches the basics. Pass the graduation spar and you will be a real Genin.'],
    snow: 'Snow already! Wrap up warm, and do not forget the festival gifts.' },
  { id: 'npc_daigo', name: 'Daigo the Cook', role: 'Ramen cook', sched: [[5,'market',18],[8,'ramen',26],[21,'in:ramen']], tip: 'ramen', look: { hairStyle: 1, hair: 1, skin: 2, outfit: 5, band: 3, bandSpot: 3 },
    lines: ['A bowl of ramen fixes anything. Tired? Hurt? Hungry? Ramen!', 'Eat at my shop to get your health back, no waiting around.', 'Secret to good broth? I will never tell. Okay, it is patience.'],
    snow: 'Hot ramen in the snow. Nothing beats it.' },
  { id: 'npc_tetsu', name: 'Smith Tetsu', role: 'Blacksmith', sched: [[7,'forge',26],[12,'ramen',22],[13,'forge',26],[18,'plaza',40],[21,'in:forge']], tip: 'forge', look: { hairStyle: 1, hair: 0, skin: 4, outfit: 4, band: 1, bandSpot: 3 },
    lines: ['Bring me iron, wood and the right scraps and I will make you a weapon worth carrying.', 'Check my Smith\'s Order board in the Forge. A job for a ninja with steady hands.', 'A blade is only as good as the person swinging it. But a good blade helps.'],
    snow: 'The forge is the warmest place in the village today.' },
  { id: 'npc_sora', name: 'Herbalist Sora', role: 'Herb gardener', sched: [[6,'garden',36],[12,'plaza',30],[13,'garden',36],[17,'pond',24],[20,'in:shop']], tip: 'garden', look: { hairStyle: 4, hair: 1, skin: 1, outfit: 2, band: 3, bandSpot: 3 },
    lines: ['Pick the herbs gently and they grow back. The garden gives as much as you take.', 'Herbs mixed with tree resin make a fine salve. Ask the smith.', 'Mind the thorns, and the bees. The bees are very particular.'],
    snow: 'Only the hardy herbs grow in winter, but they are the best ones.' },
  { id: 'npc_kaede', name: 'Nurse Kaede', role: 'Hospital nurse', sched: [[7,'hospital',24],[12,'plaza',40],[13,'hospital',24],[19,'plaza',30],[21,'in:hospital']], tip: 'hospital', look: { hairStyle: 3, hair: 0, skin: 0, outfit: 7, band: 3, bandSpot: 3 },
    lines: ['Hurt in a fight? Come to the Hospital. We will patch you up. For a small fee, of course.', 'Sleeping at home heals you faster, too. Rest is the best medicine.', 'I have seen every kind of bruise. Ninja are very brave and very silly.'],
    snow: 'Careful on the ice. I treated three sprained ankles this morning.' },
  { id: 'npc_mei', name: 'Merchant Mei', role: 'Auction trader', sched: [[8,'market',34],[12,'plaza',40],[13,'market',34],[18,'plaza',36],[20,'in:market']], tip: 'market', look: { hairStyle: 0, hair: 2, skin: 3, outfit: 0, band: 3, bandSpot: 3 },
    lines: ['Got something spare? List it at the Auction House and let the other ninja bid.', 'Buy low, sell high. That is the whole secret of trading.', 'Rare materials sell fast. If you find one, think twice before you craft with it.'],
    snow: 'Winter sales! Well, my prices are the same. But it sounds nice.' },
  { id: 'npc_ryo', name: 'Hunter Ryo', role: 'Hunter', sched: [[6,'hunt',34],[12,'ramen',22],[13,'gate',30],[17,'hunt',34],[19,'in:hunt']], tip: 'hunt', look: { hairStyle: 4, hair: 5, skin: 3, outfit: 6, band: 3, bandSpot: 3 },
    lines: ['The hunting grounds are full of game. Quiet feet, steady hands, that is all it takes.', 'Hides and feathers make good gear. Do not waste a single one.', 'I once chased a boar for three days. It won. Do not tell anyone.'],
    snow: 'Tracks are easy to read in fresh snow. The deer cannot hide today.' },
  { id: 'npc_kenta', name: 'Little Kenta', role: 'Village kid', sched: [[7,'academy',40],[14,'arena',70],[18,'pond',30],[20,'in:academy']], tip: 'arena', fast: 1.5, look: { hairStyle: 0, hair: 3, skin: 2, outfit: 0, band: 3, bandSpot: 3 },
    lines: ['I am going to be the greatest ninja ever! After lunch.', 'Did you see the duels at the Arena? Somebody threw a fireball!', 'Wanna race? No? You are slow anyway.'],
    snow: 'Snowball fight! You are on my team. Probably.' },
  { id: 'npc_goro', name: 'Guard Goro', role: 'Gate guard', sched: [[6,'gate',14],[12,'plaza',40],[13,'plaza',50],[17,'gate',14],[22,'gate',6]], tip: 'gate', look: { hairStyle: 1, hair: 0, skin: 4, outfit: 4, band: 1, bandSpot: 0 },
    lines: ['Heading out? The world map is through this gate. Stay sharp out there.', 'Bandits on the Bandit Road lately. Travel in a group if you can.', 'I have guarded this gate for twenty years. Not one nap. Okay, one nap.'],
    snow: 'Cold post, this one. But the view of the falling snow is worth it.' },
];

// ---------- daily schedule (v0.58.1) ----------
// Each villager has a list of [startHour, place, roam]. The player's own clock decides which entry is on now.
// Place 'in:<building>' means gone indoors (asleep or off duty): they walk to that door and disappear until their next entry.
let hourOverride = null; // test mode only
export function setHourOverride(h) { hourOverride = h == null ? null : +h; }
export function hourNow() { if (hourOverride != null) return hourOverride; const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
// v0.68.7: only a few villagers are out at once (Andy: "too many in the village"). Guard Goro always is; of the other eight,
// a rotating group walks about (this changes every hour so everyone gets a turn), the rest are indoors.
export const MAX_OUT = { pc: 3, phone: 2 };
const HOMES = { npc_umi: 'library', npc_daigo: 'ramen', npc_tetsu: 'forge', npc_sora: 'shop', npc_kaede: 'hospital', npc_mei: 'market', npc_ryo: 'hunt', npc_kenta: 'academy' };
export function phaseOf(n, h = hourNow()) {
  const sc = n.sched; let cur = sc[sc.length - 1]; // before the first entry we are still in last night's entry
  for (const e of sc) if (h >= e[0]) cur = e;
  if (cur[1].startsWith('in:') || !HOMES[n.id]) return cur;
  const k = n.maxOut || MAX_OUT.pc, slot = Math.floor(h), j = n.slot;
  const on = ((j - slot * k) % 8 + 8) % 8 < k; // this hour's group of k villagers
  if (on) return cur;
  return n.restEntry || (n.restEntry = [0, 'in:' + HOMES[n.id], 8]);
}
const DOING = { plaza: 'Out for a stroll', pond: 'Enjoying the evening by the pond', ramen: 'Stopped for a bowl of ramen', gate: 'Keeping an eye on the gate', arena: 'Watching the Arena', academy: 'Visiting the Academy' };
const WORK = { npc_daigo: 'ramen', npc_tetsu: 'forge', npc_sora: 'garden', npc_kaede: 'hospital', npc_mei: 'market', npc_ryo: 'hunt', npc_goro: 'gate' };
export function doingOf(n) {
  const e = n.cur; if (!e) return '';
  if (e[1].startsWith('in:')) return 'Heading home';
  if (n.id === 'npc_kenta' && e[1] === 'academy') return 'At school';
  if (e[1] === WORK[n.id]) return 'At work';
  if (n.id === 'npc_daigo' && e[1] === 'market') return 'Out shopping for ingredients';
  return DOING[e[1]] || 'Wandering about';
}
// the spot a place key stands for, in world pixels
function placePoint(world, key) {
  const id = key.startsWith('in:') ? key.slice(3) : key;
  if (id === 'plaza') return [27 * T, 20 * T];
  if (id === 'pond') return [41 * T, 27 * T];
  const sp = world.spots.find((q) => q.id === id); if (!sp) return null;
  return [sp.x, sp.y + (id === 'gate' ? -34 : id === 'ramen' ? 6 : id === 'arena' ? 10 : 4)];
}
function standable(world, hx, hy) {
  let x = hx, y = hy, ok = !blocked(world, x, y);
  for (let r = 4; !ok && r <= 60; r += 4) for (let a = 0; a < 8 && !ok; a++) { x = hx + Math.cos(a * 0.785) * r; y = hy + Math.sin(a * 0.785) * r; ok = !blocked(world, x, y); }
  return ok ? [x, y] : null;
}
// point the villager at the place their schedule says; walk there unless instant (start of the session)
function goToPlace(world, n, e, instant, plan) {
  n.cur = e; n.placeKey = e[1]; n.roam = e[2] || 8;
  let pt = placePoint(world, e[1]);
  if (pt && e[1] !== n.home && !e[1].startsWith('in:')) { const a = (n.idx || 0) * 2.4, r = 14 + (n.idx % 3) * 12; pt = [pt[0] + Math.cos(a) * r * 1.6, pt[1] + Math.sin(a) * r]; } // shared places (lunch, plaza): everyone gets their own spot, no pile-ups
  const st = pt && standable(world, pt[0], pt[1]); if (!st) return;
  n.hx = st[0]; n.hy = st[1]; n.indoors = e[1].startsWith('in:');
  if (instant) { n.x = st[0]; n.y = st[1]; n.path = null; n.inside = n.indoors; return; }
  const r = plan(n.x, n.y, st[0], st[1]);
  if (r) { n.path = r.path; n.commute = true; } else { n.x = st[0]; n.y = st[1]; n.path = null; n.inside = n.indoors; } // no way through: just arrive
}

export function makeVillagers(world, snow, plan, maxOut = MAX_OUT.pc) {
  const out = [];
  let slotNo = 0;
  FOLK.forEach((f, idx) => {
    const n = { ...f, idx, maxOut, slot: HOMES[f.id] ? slotNo++ : -1, home: f.sched[0][1].replace('in:', ''), x: 0, y: 0, hx: 0, hy: 0, dir: 0, moving: false, anim: 0, path: null, wait: 1 + Math.random() * 5, nextLine: Math.floor(Math.random() * f.lines.length), useSnow: !!snow, inside: false };
    // workplace = the first place that is not an 'in:' entry
    n.home = WORK[f.id] || (f.sched.find((e) => !e[1].startsWith('in:')) || f.sched[0])[1];
    goToPlace(world, n, phaseOf(n), true, plan);
    if (n.hx || n.hy) out.push(n);
  });
  return out;
}

// every few seconds: has the clock moved on to the next part of the day?
export function updateSchedules(world, list, plan) {
  const h = hourNow();
  for (const n of list) {
    const e = phaseOf(n, h);
    if (e === n.cur) continue;
    if (n.inside && e[1].startsWith('in:')) { n.cur = e; continue; } // already indoors: no need to come out to go back in
    // the cap holds even while the old group is still walking home: a newcomer waits until there is a free slot (retried every few seconds)
    if (HOMES[n.id] && !e[1].startsWith('in:') && n.inside && list.filter((m) => HOMES[m.id] && !m.indoors).length >= (n.maxOut || MAX_OUT.pc)) continue;
    if (n.inside) { n.inside = false; } // coming out of the door they went in by
    goToPlace(world, n, e, false, plan);
  }
}

// the next thing they say (cycles through, so tapping twice gives two different lines)
export function sayLine(npc, char) {
  if (npc.useSnow && npc.snow && Math.random() < 0.4) return npc.snow;
  if (npc.id === 'npc_umi' && char && char.rank && char.rank !== 'Academy Student') {
    const alt = ['A ' + char.rank + ' now! Goodness. Come and tell an old woman about your adventures.', 'Do the Mission Hall jobs, dear. The village is always short of brave hands.'];
    if (Math.random() < 0.5) return alt[Math.floor(Math.random() * alt.length)];
  }
  const s = npc.lines[npc.nextLine % npc.lines.length]; npc.nextLine++; return s;
}

// one step of wandering. plan(fx, fy, tx, ty) returns {path:[{x,y}]} or null (the game's path finder).
export function stepVillager(world, n, dt, speed, plan) {
  if (n.inside) return;
  if (n.talking && n.talking > performance.now()) return; // someone is talking to them: stand still, then carry on
  if (n.path && n.path.length) {
    const wp = n.path[0], dx = wp.x - n.x, dy = wp.y - n.y, d = Math.hypot(dx, dy), sl = speed * (n.commute ? 0.9 : n.fast || 0.55) * dt;
    if (d <= sl) { n.x = wp.x; n.y = wp.y; n.path.shift(); } else { n.x += (dx / d) * sl; n.y += (dy / d) * sl; }
    if (d > 0.5) n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
    n.moving = true; n.anim += dt;
    if (!n.path.length) { n.moving = false; n.commute = false; n.wait = 2 + Math.random() * 6; if (n.indoors) { n.inside = true; n.dir = 3; } }
    return;
  }
  n.moving = false; n.anim = 0;
  if (n.indoors) { n.inside = true; return; }
  if (n.talking && n.talking > performance.now()) return; // stand still while someone is talking to them
  n.wait -= dt;
  if (n.wait > 0) return;
  n.wait = 2 + Math.random() * 6;
  for (let i = 0; i < 6; i++) {
    const a = Math.random() * 6.28, r = (0.3 + Math.random() * 0.7) * n.roam;
    const tx = n.hx + Math.cos(a) * r, ty = n.hy + Math.sin(a) * r * 0.6;
    if (blocked(world, tx, ty)) continue;
    const p = plan(n.x, n.y, tx, ty);
    if (p && p.path.length && p.path.length < 14) { n.path = p.path; return; }
  }
}

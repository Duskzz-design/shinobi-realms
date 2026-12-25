// Villagers (v0.56.0): ordinary townsfolk who wander the village. They are not players: no level, no duels, nothing saved.
// Tap one to hear what they have to say; most can also point you to the right building ("Take me there").
import { blocked, T } from './world.js?v=7c09280';

// look: same shape as a player's look. bandSpot 3 = no headband, so villagers are easy to tell from ninja.
// at: building the villager hangs around (or a fixed point); roam: how far they wander (pixels); tip: building they point to.
const FOLK = [
  { id: 'npc_umi', name: 'Granny Umi', role: 'Village elder', at: 'plaza', roam: 36, tip: 'academy', look: { hairStyle: 2, hair: 6, skin: 1, outfit: 6, band: 3, bandSpot: 3 },
    lines: ['Back in my day the Academy had a leaky roof and twice the students. Go and take a lesson, young one.', 'Every great ninja started out as a clumsy child. Be patient with yourself.', 'The Academy teaches the basics. Pass the graduation spar and you will be a real Genin.'],
    snow: 'Snow already! Wrap up warm, and do not forget the festival gifts.' },
  { id: 'npc_daigo', name: 'Daigo the Cook', role: 'Ramen cook', at: 'ramen', roam: 30, dy: 6, tip: 'ramen', look: { hairStyle: 1, hair: 1, skin: 2, outfit: 5, band: 3, bandSpot: 3 },
    lines: ['A bowl of ramen fixes anything. Tired? Hurt? Hungry? Ramen!', 'Eat at my shop to get your health back, no waiting around.', 'Secret to good broth? I will never tell. Okay, it is patience.'],
    snow: 'Hot ramen in the snow. Nothing beats it.' },
  { id: 'npc_tetsu', name: 'Smith Tetsu', role: 'Blacksmith', at: 'forge', roam: 26, dy: 4, tip: 'forge', look: { hairStyle: 1, hair: 0, skin: 4, outfit: 4, band: 1, bandSpot: 3 },
    lines: ['Bring me iron, wood and the right scraps and I will make you a weapon worth carrying.', 'Check my Smith\'s Order board in the Forge. A job for a ninja with steady hands.', 'A blade is only as good as the person swinging it. But a good blade helps.'],
    snow: 'The forge is the warmest place in the village today.' },
  { id: 'npc_sora', name: 'Herbalist Sora', role: 'Herb gardener', at: 'garden', roam: 36, dy: 4, tip: 'garden', look: { hairStyle: 4, hair: 1, skin: 1, outfit: 2, band: 3, bandSpot: 3 },
    lines: ['Pick the herbs gently and they grow back. The garden gives as much as you take.', 'Herbs mixed with tree resin make a fine salve. Ask the smith.', 'Mind the thorns, and the bees. The bees are very particular.'],
    snow: 'Only the hardy herbs grow in winter, but they are the best ones.' },
  { id: 'npc_kaede', name: 'Nurse Kaede', role: 'Hospital nurse', at: 'hospital', roam: 24, dy: 4, tip: 'hospital', look: { hairStyle: 3, hair: 0, skin: 0, outfit: 7, band: 3, bandSpot: 3 },
    lines: ['Hurt in a fight? Come to the Hospital. We will patch you up. For a small fee, of course.', 'Sleeping at home heals you faster, too. Rest is the best medicine.', 'I have seen every kind of bruise. Ninja are very brave and very silly.'],
    snow: 'Careful on the ice. I treated three sprained ankles this morning.' },
  { id: 'npc_mei', name: 'Merchant Mei', role: 'Auction trader', at: 'market', roam: 34, dy: 4, tip: 'market', look: { hairStyle: 0, hair: 2, skin: 3, outfit: 0, band: 3, bandSpot: 3 },
    lines: ['Got something spare? List it at the Auction House and let the other ninja bid.', 'Buy low, sell high. That is the whole secret of trading.', 'Rare materials sell fast. If you find one, think twice before you craft with it.'],
    snow: 'Winter sales! Well, my prices are the same. But it sounds nice.' },
  { id: 'npc_ryo', name: 'Hunter Ryo', role: 'Hunter', at: 'hunt', roam: 34, dy: 4, tip: 'hunt', look: { hairStyle: 4, hair: 5, skin: 3, outfit: 6, band: 3, bandSpot: 3 },
    lines: ['The hunting grounds are full of game. Quiet feet, steady hands, that is all it takes.', 'Hides and feathers make good gear. Do not waste a single one.', 'I once chased a boar for three days. It won. Do not tell anyone.'],
    snow: 'Tracks are easy to read in fresh snow. The deer cannot hide today.' },
  { id: 'npc_kenta', name: 'Little Kenta', role: 'Village kid', at: 'arena', roam: 70, dy: 10, tip: 'arena', fast: 1.5, look: { hairStyle: 0, hair: 3, skin: 2, outfit: 0, band: 3, bandSpot: 3 },
    lines: ['I am going to be the greatest ninja ever! After lunch.', 'Did you see the duels at the Arena? Somebody threw a fireball!', 'Wanna race? No? You are slow anyway.'],
    snow: 'Snowball fight! You are on my team. Probably.' },
  { id: 'npc_goro', name: 'Guard Goro', role: 'Gate guard', at: 'gate', roam: 14, dy: -34, tip: 'gate', look: { hairStyle: 1, hair: 0, skin: 4, outfit: 4, band: 1, bandSpot: 0 },
    lines: ['Heading out? The world map is through this gate. Stay sharp out there.', 'Bandits on the Bandit Road lately. Travel in a group if you can.', 'I have guarded this gate for twenty years. Not one nap. Okay, one nap.'],
    snow: 'Cold post, this one. But the view of the falling snow is worth it.' },
];

// where each villager stands, and which "spot" (building door) they point to
export function makeVillagers(world, snow) {
  const out = [];
  for (const f of FOLK) {
    let hx, hy;
    if (f.at === 'plaza') { hx = 27 * T; hy = 20 * T; } else {
      const sp = world.spots.find((s) => s.id === f.at); if (!sp) continue;
      hx = sp.x + (f.dx || 0); hy = sp.y + (f.dy || 0);
    }
    // nudge the starting spot to ground someone can stand on
    let x = hx, y = hy, ok = !blocked(world, x, y);
    for (let r = 4; !ok && r <= 60; r += 4) for (let a = 0; a < 8 && !ok; a++) { x = hx + Math.cos(a * 0.785) * r; y = hy + Math.sin(a * 0.785) * r; ok = !blocked(world, x, y); }
    if (!ok) continue;
    out.push({ ...f, x, y, hx: x, hy: y, dir: 0, moving: false, anim: 0, path: null, wait: 1 + Math.random() * 5, nextLine: Math.floor(Math.random() * f.lines.length), useSnow: !!snow });
  }
  return out;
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
  if (n.path && n.path.length) {
    const wp = n.path[0], dx = wp.x - n.x, dy = wp.y - n.y, d = Math.hypot(dx, dy), sl = speed * (n.fast || 0.55) * dt;
    if (d <= sl) { n.x = wp.x; n.y = wp.y; n.path.shift(); } else { n.x += (dx / d) * sl; n.y += (dy / d) * sl; }
    if (d > 0.5) n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
    n.moving = true; n.anim += dt;
    if (!n.path.length) { n.moving = false; n.wait = 2 + Math.random() * 6; }
    return;
  }
  n.moving = false; n.anim = 0;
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

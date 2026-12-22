// Crafting (v0.18.0, CEO 7 Dec 2026): gather materials at the Mine, Hunting Grounds and Herb Garden (and from fights),
// then make consumables (instant) and weapons and armour (timed) at the Forge. Crafting level 1-20 rises as you gather and craft.
// The server (supabase/p26_crafting.sql) holds the same numbers in its own tables; keep the two in step.

export const MATERIALS = {
  iron_ore: { name: 'Iron Ore', tier: 1, spot: 'mine', desc: 'Common ore from the village mine.' },
  leather: { name: 'Leather', tier: 1, spot: 'hunt', desc: 'Tanned hide from forest game.' },
  herb: { name: 'Healing Herb', tier: 1, spot: 'garden', desc: 'A bitter leaf used in pills.' },
  steel_ore: { name: 'Black Steel Ore', tier: 2, spot: 'mine', desc: 'Dark, heavy ore from the deep mine.' },
  hide: { name: 'Tough Hide', tier: 2, spot: 'hunt', desc: 'Thick boar hide that turns a blade.' },
  blossom: { name: 'Chakra Blossom', tier: 2, spot: 'garden', desc: 'A blue flower that hums with chakra.' },
  chakra_ore: { name: 'Chakra Ore', tier: 3, spot: 'mine', desc: 'Glowing crystal ore. Holds chakra like a battery.' },
  thunder_hide: { name: 'Thunder Hide', tier: 3, spot: 'hunt', desc: 'Crackling hide from the storm beasts of the peaks.' },
  moonpetal: { name: 'Moonpetal', tier: 3, spot: 'garden', desc: 'A silver petal that only opens at night.' },
  storm_scale: { name: 'Storm Scale', tier: 4, spot: null, desc: 'A golden scale that crackles with lightning. Only level 55+ enemies and the Storm Dragon drop it.' },
  spirit_resin: { name: 'Spirit Resin', tier: 2, spot: 'garden', desc: 'Warm amber resin from the old trees of the Spirit Grove.' },
  deep_pearl: { name: 'Deep Pearl', tier: 3, spot: null, desc: 'A pearl-white stone that sometimes turns up in the Chakra Caverns.' },
  raven_feather: { name: 'Raven Feather', tier: 2, spot: null, desc: 'A glossy black feather; ravens drop them at the Forest Edge.' },
  blast_powder: { name: 'Blast Powder', tier: 2, spot: null, desc: 'Explosive powder. Dropped by enemy ninja, sometimes found in the deep mine.' },
};
export const MAT_CAP = 999;

export const SPOTS = {
  mine: { name: 'Mine', icon: '⛏️', verb: 'Mine' },
  hunt: { name: 'Hunting Grounds', icon: '🏹', verb: 'Hunt' },
  garden: { name: 'Herb Garden', icon: '🌿', verb: 'Pick herbs' },
};
// v0.23.0 gathering tools (supabase/p43_gathering_tools.sql): +materials a full trip and better rare finds
export const TOOLS = {
  mine: { name: 'Pickaxe', icon: '⛏️', mats: ['iron_ore', 'steel_ore', 'chakra_ore'] },
  hunt: { name: 'Snare Kit', icon: '🪤', mats: ['leather', 'hide', 'thunder_hide'] },
  garden: { name: 'Herb Sickle', icon: '🌾', mats: ['herb', 'blossom', 'moonpetal'] },
};
export const TOOL_RYO = [400, 1500, 5000], TOOL_RANK = [0, 2, 3], TOOL_QTY = 10, TOOL_BONUS = [0, 1, 1, 2];
export const rareChance = (lv) => 0.03 + 0.04 * lv;
export const NEXT_MAT = { iron_ore: 'steel_ore', steel_ore: 'chakra_ore', leather: 'hide', hide: 'thunder_hide', herb: 'blossom', blossom: 'moonpetal' };
export function toolCost(spot, level) { if (level < 1 || level > 3 || !TOOLS[spot]) return null; return { ryo: TOOL_RYO[level - 1], rank: TOOL_RANK[level - 1], mat: TOOLS[spot].mats[level - 1], qty: TOOL_QTY }; }
// gathering areas: one trip takes TRIP_SECS; yields lo-hi of the material (+ a chance of an extra)
export const TRIP_SECS = 120, TRIPS_PER_DAY = 12;
export const AREAS = {
  mine1: { spot: 'mine', name: 'Village Mine', rank: 0, mat: 'iron_ore', lo: 2, hi: 4, xp: 5 },
  mine2: { spot: 'mine', name: 'Deep Mine', rank: 2, mat: 'steel_ore', lo: 2, hi: 3, extra: 'blast_powder', chance: 0.25, xp: 8 },
  mine3: { spot: 'mine', name: 'Chakra Caverns', rank: 3, mat: 'chakra_ore', lo: 2, hi: 3, extra: 'deep_pearl', chance: 0.25, xp: 12 },
  hunt1: { spot: 'hunt', name: 'Forest Edge', rank: 0, mat: 'leather', lo: 2, hi: 4, extra: 'raven_feather', chance: 0.2, xp: 5 },
  hunt2: { spot: 'hunt', name: 'Boar Ridge', rank: 2, mat: 'hide', lo: 2, hi: 3, xp: 8 },
  hunt3: { spot: 'hunt', name: 'Storm Peaks', rank: 3, mat: 'thunder_hide', lo: 2, hi: 3, xp: 12 },
  garden1: { spot: 'garden', name: 'Herb Beds', rank: 0, mat: 'herb', lo: 3, hi: 5, xp: 5 },
  garden2: { spot: 'garden', name: 'Blossom Terrace', rank: 2, mat: 'blossom', lo: 2, hi: 3, xp: 8 },
  garden4: { spot: 'garden', name: 'Spirit Grove', rank: 2, mat: 'spirit_resin', lo: 1, hi: 3, xp: 8 },
  garden3: { spot: 'garden', name: 'Moon Garden', rank: 3, mat: 'moonpetal', lo: 2, hi: 3, xp: 12 },
};

// crafting level: xp needed to go from level n to n+1 is 40 * n; level 20 is the top
export const CRAFT_MAX = 20;
export const craftNeed = (lv) => 40 * lv;
export function craftLevel(xp) { let lv = 1, left = xp || 0; while (lv < CRAFT_MAX && left >= craftNeed(lv)) { left -= craftNeed(lv); lv++; } return { level: lv, into: left, need: lv < CRAFT_MAX ? craftNeed(lv) : 0 }; }

// recipes. kind 'item': made at once, `qty` of item `out`. kind 'gear': takes `mins` at the Forge, plus a ryo fee.
const R = (id, o) => ({ id, rank: 0, fee: 0, mins: 0, qty: 1, ...o });
export const RECIPES = [
  R('r_kunai', { kind: 'item', out: 'kunai', qty: 5, mats: { iron_ore: 2 }, lv: 1, xp: 6 }),
  R('r_shuriken', { kind: 'item', out: 'shuriken', qty: 5, mats: { iron_ore: 2 }, lv: 1, xp: 6 }),
  R('r_pill_heal', { kind: 'item', out: 'pill_heal', qty: 2, mats: { herb: 3 }, lv: 2, xp: 8 }),
  R('r_antidote', { kind: 'item', out: 'antidote', qty: 2, mats: { herb: 2, leather: 1 }, lv: 2, xp: 8 }),
  R('r_pill_chakra', { kind: 'item', out: 'pill_chakra', qty: 2, mats: { herb: 4 }, lv: 3, xp: 8 }),
  R('r_smoke', { kind: 'item', out: 'smoke', qty: 2, mats: { herb: 2, blast_powder: 1 }, lv: 4, xp: 10 }),
  R('r_kunai_x', { kind: 'item', out: 'kunai_x', qty: 3, mats: { steel_ore: 2, blast_powder: 2 }, lv: 8, rank: 2, xp: 18 }),
  R('r_shuriken_w', { kind: 'item', out: 'shuriken_w', qty: 2, mats: { steel_ore: 3 }, lv: 8, rank: 2, xp: 18 }),
  R('r_pill_heal2', { kind: 'item', out: 'pill_heal2', qty: 2, mats: { moonpetal: 2, blossom: 2 }, lv: 15, rank: 3, xp: 30 }),
  R('r_pill_chakra2', { kind: 'item', out: 'pill_chakra2', qty: 2, mats: { moonpetal: 2, blossom: 3 }, lv: 15, rank: 3, xp: 30 }),
  // v0.34.0 tonics (p68)
  R('r_tonic_might', { kind: 'item', out: 'tonic_might', qty: 2, mats: { blossom: 2, herb: 2 }, lv: 6, rank: 2, xp: 16 }),
  R('r_tonic_iron', { kind: 'item', out: 'tonic_iron', qty: 2, mats: { hide: 2, herb: 2 }, lv: 6, rank: 2, xp: 16 }),
  R('r_tonic_eagle', { kind: 'item', out: 'tonic_eagle', qty: 2, mats: { moonpetal: 2, blossom: 1 }, lv: 12, rank: 3, xp: 26 }),
  // v0.39.0 (p79)
  R('r_tonic_swift', { kind: 'item', out: 'tonic_swift', qty: 2, mats: { hide: 1, blossom: 2 }, lv: 8, rank: 2, xp: 18 }),
  R('r_tonic_regen', { kind: 'item', out: 'tonic_regen', qty: 2, mats: { herb: 3, blossom: 1 }, lv: 7, rank: 2, xp: 17 }),
  // v0.51.0 (p99): recipes that use the new materials
  R('r_feather_dart', { kind: 'item', out: 'feather_dart', qty: 4, mats: { raven_feather: 2, iron_ore: 3 }, lv: 9, rank: 2, xp: 20 }),
  R('r_resin_salve', { kind: 'item', out: 'resin_salve', qty: 2, mats: { spirit_resin: 2, herb: 2 }, lv: 10, rank: 2, xp: 22 }),
];
// gear: three crafted sets with a weapon each
for (const [set, rank, lv, wlv, mins, ore, skin, extra, fee, xp, wname, wmats, wfee, wxp] of [
  ['leather', 1, 3, 5, 5, 'iron_ore', 'leather', null, 60, 30, 'Iron Kodachi', { iron_ore: 10, leather: 2 }, 150, 50],
  ['steel', 2, 10, 12, 15, 'steel_ore', 'hide', null, 250, 90, 'Black Steel Katana', { steel_ore: 12, hide: 3 }, 800, 150],
  ['chakra', 3, 16, 18, 30, 'chakra_ore', 'thunder_hide', 'moonpetal', 800, 220, 'Chakra Blade', { chakra_ore: 14, thunder_hide: 3, moonpetal: 2 }, 2500, 400],
]) {
  for (const slot of ['head', 'chest', 'arms', 'legs']) {
    const big = slot === 'chest';
    // leather is mostly hide with a little metal; the metal sets are mostly ore
    const mats = set === 'leather' ? { [skin]: big ? 8 : 5, [ore]: big ? 4 : 2 } : { [ore]: big ? 8 : 5, [skin]: big ? 5 : 3, ...(extra ? { [extra]: big ? 2 : 1 } : {}) };
    RECIPES.push(R(`r_${set}_${slot}`, { kind: 'gear', out: `${set}_${slot}`, mats, lv, rank, mins, fee: big ? fee * 2 : fee, xp: big ? Math.round(xp * 1.6) : xp }));
  }
  RECIPES.push(R(`r_${set}_weapon`, { kind: 'gear', out: { leather: 'kodachi', steel: 'steel_katana', chakra: 'chakra_blade' }[set], mats: wmats, lv: wlv, rank, mins, fee: wfee, xp: wxp, name: wname }));
}
// v0.22.0 legendary: the Storm-Forged set needs Storm Scales on top of the Chakra-Forged materials
for (const slot of ['head', 'chest', 'arms', 'legs']) {
  const big = slot === 'chest';
  RECIPES.push(R(`r_storm_${slot}`, { kind: 'gear', out: `storm_${slot}`, mats: { chakra_ore: big ? 10 : 6, thunder_hide: big ? 6 : 4, moonpetal: big ? 3 : 2, storm_scale: big ? 3 : 2 }, lv: 18, rank: 3, mins: 60, fee: big ? 6000 : 3000, xp: big ? 640 : 400 }));
}
RECIPES.push(R('r_storm_weapon', { kind: 'gear', out: 'stormbrand', mats: { chakra_ore: 16, thunder_hide: 4, moonpetal: 3, storm_scale: 5 }, lv: 20, rank: 3, mins: 90, fee: 8000, xp: 700, name: 'Stormbrand' }));
export const RECIPE = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

// what a won fight can drop: material family by enemy kind, tier by enemy level
export function dropTier(enemyLevel) { return enemyLevel < 16 ? 1 : enemyLevel < 30 ? 2 : 3; }
export const TIER_MATS = { mine: ['iron_ore', 'steel_ore', 'chakra_ore'], hunt: ['leather', 'hide', 'thunder_hide'], garden: ['herb', 'blossom', 'moonpetal'] };

// v0.37.0 Smith's Order (mirror of p75): today's item recipe, picked from what the ninja can make. Day = days since 1970 by London date.
export const orderDay = (now = new Date()) => Math.floor(Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now)) / 864e5);
export function todaysOrder(rankIndex, craftLv, day = orderDay()) {
  const list = RECIPES.filter((r) => r.kind === 'item' && r.rank <= rankIndex && r.lv <= craftLv).sort((a, b) => a.lv - b.lv || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  if (!list.length) return null;
  const r = list[day % list.length]; return { recipe: r, ryo: 120 + 30 * r.lv, xp: 15 };
}

// v0.52.0 Today's Quests (mirror of p100 daily_quests): up to 3 a day from item recipes the ninja can already make.
// Quest 1: craft one batch. Quest 2: craft two batches (one if a batch is 3+ items). Quest 3: hand in 2 of an item. Pays ~1.5x a Smith's Order.
export function dailyQuests(rankIndex, craftLv, day = orderDay()) {
  const list = RECIPES.filter((r) => r.kind === 'item' && r.rank <= rankIndex && r.lv <= craftLv).sort((a, b) => a.lv - b.lv || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const n = list.length, out = [];
  for (let k = 0; k < Math.min(3, n); k++) {
    const r = list[(day * 7 + k) % n], base = 120 + 30 * r.lv;
    if (k === 2) out.push({ kind: 'deliver', item: r.out, need: 2, ryo: Math.round(base * 1.5), xp: 12 });
    else { const b = k === 1 && r.qty <= 2 ? 2 : 1; out.push({ kind: 'craft', item: r.out, need: r.qty * b, ryo: Math.round(base * 1.5 * b), xp: 12 * b }); }
  }
  return out;
}
export function questState(char, day = orderDay()) { const q = char.quest_data || {}; return q.day === day ? { made: q.made || {}, claimed: q.claimed || [] } : { made: {}, claimed: [] }; }

import * as CR from './crafting.js';
import * as G from './engine.js';
// Offline test mode only (?offline): local copy of the server's rules and catalogue.
export const MOVES = Object.entries(G.MOVES).map(([id, m], i) => ({ id, name: m.name, style: m.style, tier: m.tier, power: m.power, stamina: m.stamina, chakra: m.chakra,
  acc: m.acc, crit: m.crit, element: m.element, bloodline: m.bloodline, range_min: m.range[0], range_max: m.range[1], aoe: m.aoe, ap: m.ap, target: m.target, description: m.desc, sort: i + 1 }));
const Q = (id, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_look, xp, ryo, sort, enemy_kit = 'ninja', enemy_element = null) =>
  ({ id, grade, name, description, min_level, min_rank, enemy_name, enemy_kind, enemy_level, enemy_hp, enemy_atk, enemy_def, enemy_look, xp, ryo, sort, enemy_kit, enemy_element });
const foe = (m) => ({ hp: m.enemy_hp, atk: m.enemy_atk, def: m.enemy_def, kit: m.enemy_kit, element: m.enemy_element, level: m.enemy_level });
export const MISSIONS = [
  Q('d1', 'D', 'Lost Cat Rescue', 'A noble\'s cat climbed into the old watchtower. Something else is up there too.', 1, 0, 'Feral Tom', 'beast_cat', 1, 75, 20, 1, { tint: '#c8892f' }, 35, 30, 1, 'beast', null),
  Q('d2', 'D', 'Farm Field Pests', 'A giant boar is wrecking the rice fields outside the gate.', 1, 0, 'Field Boar', 'beast_boar', 2, 90, 17, 2, { tint: '#7a4a2a' }, 45, 40, 2, 'beast', null),
  Q('d3', 'D', 'Escort the Merchant', 'Bandits have been robbing carts on the forest road.', 2, 0, 'Road Bandit', 'ninja', 3, 110, 20, 3, { hairStyle: 1, hair: 1, skin: 2, outfit: 6, band: 1, bandSpot: 3 }, 60, 55, 3, 'ninja', 'earth'),
  Q('d4', 'D', 'Night Watch', 'Something has been howling near the village walls at night.', 3, 0, 'Shadow Wolf', 'beast_wolf', 4, 132, 27, 4, { tint: '#4a4a5a' }, 75, 60, 4, 'beast', null),
  Q('c1', 'C', 'Smugglers\' Cove', 'Smugglers are hiding stolen scrolls in a sea cave.', 5, 1, 'Smuggler Chief', 'ninja', 6, 156, 28, 6, { hairStyle: 0, hair: 4, skin: 3, outfit: 4, band: 2, bandSpot: 1 }, 120, 110, 10, 'ninja', 'water'),
  Q('c0', 'C', '🎖 Rank-up: A Genin\'s First Orders', 'Your new headband is barely tied when the village sends you out: a masked courier has stolen a supply scroll.', 5, 1, 'Masked Courier', 'ninja', 6, 150, 26, 6, { hairStyle: 1, hair: 2, skin: 1, outfit: 2, band: 0, bandSpot: 1 }, 160, 140, 9, 'ninja', 'earth'),
  Q('b0', 'B', '🎖 Rank-up: The Chunin\'s Vest', 'Your first patrol as a Chunin: scouts from a rival village are testing the border, and their leader wants to meet the new vest.', 15, 2, 'Border Scout Captain', 'ninja', 16, 640, 75, 16, { hairStyle: 3, hair: 3, skin: 2, outfit: 6, band: 2, bandSpot: 0 }, 470, 105, 19, 'swordsman', 'wind'),
  Q('a0', 'A', '🎖 Rank-up: The Jonin\'s Burden', 'The council gives its newest Jonin a quiet task: a missing-nin master has been seen near the old shrine road.', 30, 3, 'Shrine Road Assassin', 'ninja', 31, 2900, 140, 28, { hairStyle: 4, hair: 1, skin: 0, outfit: 7, band: 1, bandSpot: 2 }, 1350, 290, 29, 'ranged', 'lightning'),
  Q('c3', 'C', 'The Swamp Serpent', 'A huge snake is blocking the trade river.', 9, 1, 'Swamp Serpent', 'beast_snake', 10, 309, 51, 10, { tint: '#3a8a4a' }, 200, 170, 12, 'snake', null),
  Q('b5', 'B', 'The Ronin of Red Bridge', 'A wandering swordsman demands a toll of blood from everyone who crosses the river.', 20, 2, 'Ronin Kagemaru', 'ninja', 22, 980, 76, 22, { hairStyle: 2, hair: 0, skin: 1, outfit: 3, band: 2, bandSpot: 3 }, 620, 130, 22, 'swordsman', null),
  Q('b6', 'B', 'Hounds of the Burned Hills', 'A pack leader the size of a horse hunts the shepherds on the burned hills.', 24, 2, 'Ash Hound Alpha', 'beast_wolf', 26, 1480, 93, 26, { tint: '#6a5a52' }, 720, 155, 24, 'hound', null),
  Q('b8', 'B', 'Fog Over the Harbour', 'A thick, unnatural mist has swallowed the harbour town and ships are vanishing from it. A mist-ninja is hiding inside the fog.', 16, 2, 'Mist Stalker Hazu', 'ninja', 17, 600, 72, 17, { band: 2, hair: 7, skin: 0, outfit: 5, bandSpot: 2, hairStyle: 1 }, 400, 90, 20, 'mistnin', 'water'),
  Q('b9', 'B', 'The Storm Caller of Hollow Ridge', 'Lightning keeps striking the same farm on Hollow Ridge, always on a clear day. Someone up there is calling it down.', 19, 2, 'Storm Caller Raiha', 'ninja', 21, 950, 80, 21, { band: 1, hair: 4, skin: 2, outfit: 7, bandSpot: 1, hairStyle: 4 }, 590, 125, 21, 'stormcaller', 'lightning'),
  Q('b10', 'B', 'The Poisoned Wells', 'Three village wells have turned bitter overnight. A travelling alchemist sold the cure and it was the cause.', 21, 2, 'Alchemist Tsubaki', 'ninja', 22, 1250, 92, 22, { band: 0, hair: 6, skin: 1, outfit: 4, bandSpot: 3, hairStyle: 2 }, 640, 135, 22, 'alchemist', null),
  Q('b11', 'B', 'The Lantern Cult', 'Pilgrims walk out to a hill shrine at night and come back with empty eyes. The cult\'s priest does not like visitors.', 25, 2, 'Lantern Priest Mugen', 'ninja', 26, 1600, 98, 26, { band: 2, hair: 0, skin: 3, outfit: 2, bandSpot: 0, hairStyle: 3 }, 740, 160, 24, 'cultist', 'fire'),
  Q('b7', 'B', 'The Archer of Crow Tower', 'A deserter holds the old border tower and shoots at anyone on the road.', 28, 2, 'Crow Tower Archer', 'ninja', 30, 2100, 118, 29, { hairStyle: 4, hair: 5, skin: 0, outfit: 6, band: 1, bandSpot: 2 }, 840, 180, 26, 'ranged', 'wind'),
].sort((a, b) => a.sort - b.sort || a.min_level - b.min_level);
export const EXAMS = [
  Q('eg1', 'X', 'Genin Exam · Round 1', 'Prove your basics against the exam proctor.', 5, 0, 'Proctor Ume', 'ninja', 5, 157, 24, 5, { hairStyle: 3, hair: 7, skin: 1, outfit: 1, band: 0, bandSpot: 0 }, 0, 0, 100, 'ninja', 'wind'),
  Q('eg2', 'X', 'Genin Exam · Round 2', 'Survive Sensei Hiro\'s final test.', 5, 0, 'Sensei Hiro', 'ninja', 6, 174, 26, 7, { hairStyle: 1, hair: 6, skin: 2, outfit: 4, band: 0, bandSpot: 0 }, 0, 0, 101, 'ranged', 'earth'),
  Q('ec1', 'X', 'Chunin Exam · Forest of Thorns', 'Cross the forest. Something huge guards the scroll.', 15, 1, 'Thorn Serpent', 'beast_snake', 15, 360, 47, 15, { tint: '#5a3a6a' }, 0, 0, 110, 'snake', null),
  Q('ec2', 'X', 'Chunin Exam · Preliminaries', 'Duel a rival Genin from another village.', 15, 1, 'Rival Sayo', 'ninja', 16, 415, 51, 18, { hairStyle: 4, hair: 4, skin: 0, outfit: 7, band: 2, bandSpot: 2 }, 0, 0, 111, 'ninja', 'lightning'),
  Q('ec3', 'X', 'Chunin Exam · Finals', 'The whole village is watching the final bout.', 15, 1, 'Taro the Iron Fist', 'ninja', 17, 499, 55, 21, { hairStyle: 0, hair: 5, skin: 3, outfit: 5, band: 1, bandSpot: 1 }, 0, 0, 112, 'ranged', 'water'),
];
const RANKS = ['Academy Student', 'Genin', 'Chunin', 'Jonin'];
let lastExamFail = 0;
export function examInfo(c) {
  const ri = Math.max(0, RANKS.indexOf(c.rank)), nxt = RANKS[ri + 1] || null;
  return { next_rank: nxt, level: c.level, needed_level: LCAP[ri], ready: !!nxt && c.level >= LCAP[ri], wait_seconds: Math.max(0, 300 - Math.floor((Date.now() - lastExamFail) / 1000)),
    rounds: EXAMS.filter((e) => e.min_rank === ri).map((e) => ({ id: e.id, name: e.name, description: e.description, enemy: e.enemy_name, enemy_level: e.enemy_level })) };
}
function examBattle(c, round, pools) {
  const x = enrich(c), ri = x.rank_index, list = EXAMS.filter((e) => e.min_rank === ri), m = list[round - 1];
  const st = { php: Math.min(x.hp_max, pools.php), pmax: x.hp_max, pst: Math.min(x.stamina_max, pools.pst), pstmax: x.stamina_max, pch: Math.min(x.chakra_max, pools.pch), pchmax: x.chakra_max,
    foe: foe(m), enemy: { name: m.enemy_name, kind: m.enemy_kind, level: m.enemy_level, look: m.enemy_look, element: m.enemy_element },
    mission: { id: m.id, name: m.name, grade: 'X', xp: 0, ryo: 0 }, exam: { to: RANKS[ri + 1], round, rounds: list.length } };
  return hexInit(c, { id: 'b' + Date.now(), status: 'active', state: st, m });
}
export function mockStartExam(c) {
  const i = examInfo(c); if (!i.next_rank) throw new Error('You are already a Jonin.');
  if (!i.ready) throw new Error(`You must reach level ${i.needed_level} before taking the ${i.next_rank} exam.`);
  if (i.wait_seconds > 0 && lastExamFail) throw new Error(`Rest before retrying: ${i.wait_seconds} more seconds.`);
  const x = enrich(c); return examBattle(c, 1, { php: x.hp_max, pst: x.stamina_max, pch: x.chakra_max });
}
export function mockExamContinue(c, b) {
  const st = b.state; if (b.status !== 'won' || !st.exam || st.continued) throw new Error('Cannot continue this exam.'); st.continued = true;
  return examBattle(c, st.exam.round + 1, { php: st.php + Math.round(0.3 * st.pmax), pst: st.pst + Math.round(0.3 * st.pstmax), pch: st.pch + Math.round(0.3 * st.pchmax) });
}
const LCAP = [5, 15, 30, 60], SCAP = [20, 50, 100, 200];
const R = Math.random;
const TM = [0.4, 1, 1.5, 2.5];
const tierOf = (id) => (MOVES.find((m) => m.id === id) || { tier: 0 }).tier;
const jnext = (lv, id) => Math.round((3 + lv * 2) * 10 * TM[tierOf(id)]);
export const pointCost = (v) => v < 10 ? 40 : v < 15 ? 120 : v < 20 ? 200 : v < 50 ? 200 + 5 * (v - 20) : v < 100 ? 350 + 2 * (v - 50) : 450 + (v - 100);

export function enrich(c) {
  enrichEl(c); c.element2_prog = c.element2_prog || 0;
  const ri = Math.max(0, RANKS.indexOf(c.rank));
  c.energy_at = c.energy_at || Date.now();
  const ecap = 100 + 10 * Math.max(0, Math.min(7, c.home | 0)), energy = Math.min(ecap, c.energy + Math.floor((Date.now() - c.energy_at) / 9000 * (c.asleep_since && c.home ? 1 + 0.2 * c.home : 1)));
  c.jutsu = c.jutsu || {};
  for (const k in c.jutsu) c.jutsu[k].next = jnext(c.jutsu[k].level, k);
  const bonus = new URLSearchParams(location.search).has('bonus') ? { place: 1, mult: 1.5 } : null;
  return { ...c, energy, energy_max: ecap, energy_regen_sec: +(9 / ((bonus ? 1.5 : 1) * (c.asleep_since && c.home ? 1 + 0.2 * c.home : 1))).toFixed(2), home_regen: 1, sleep_mult: c.home ? +(1 + 0.2 * c.home).toFixed(1) : 1, arena_bonus: bonus, hp_max: 80 + c.level * 10 + c.strength * 4 + c.willpower,
    stamina_max: 40 + c.level * 3 + c.strength * 2 + c.agility * 2, chakra_max: 40 + c.level * 3 + c.intelligence * 2 + c.willpower * 2,
    craft: CR.craftLevel(c.craft_xp || 0), materials: c.materials || {}, gather_today: c.gather_day === new Date().toDateString() ? c.gather_trips || 0 : 0, gather_limit: CR.TRIPS_PER_DAY,
    stat_cap: SCAP[ri], level_cap: LCAP[ri], rank_index: ri, train_energy: 10, train_prog: c.train_prog || {}, injured_secs: Math.max(0, Math.ceil(((c.injured_until || 0) - Date.now()) / 1000)), _loadedAt: Date.now(),
    point_cost: { strength: pointCost(c.strength), agility: pointCost(c.agility), intelligence: pointCost(c.intelligence), willpower: pointCost(c.willpower) } };
}
function gain(c, id, n) {
  const j = c.jutsu[id] || (c.jutsu[id] = { level: 1, xp: 0 }); let up = 0;
  if (j.level >= 10) return { level: 10, up: 0 };
  j.xp += n; while (j.level < 10 && j.xp >= jnext(j.level, id)) { j.xp -= jnext(j.level, id); j.level++; up++; }
  return { level: j.level, up };
}
function takeEnergy(c, times) { const e = enrich(c).energy, n = Math.min(Math.max(1, times), Math.floor(e / 10)); if (n < 1) throw new Error('Not enough energy. It refills over time.'); c.energy = e - n * 10; c.energy_at = Date.now(); return n; }
// v0.24.0 (mirror of p49): double XP for Academy students and Genin on weekends and winter festival days.
// Offline flags: ?double forces a weekend, ?winter the festival, ?nodouble turns both off.
function mockXpMult(c) { const e = mockEventsSync(); return e.double_xp && (e.all_ranks || ['Academy Student', 'Genin'].includes(c.rank || 'Academy Student')) ? 2 : 1; }
function mockEventsSync() {
  const q = new URLSearchParams(location.search), now = new Date(), day = now.getDay(), winter = q.has('winter');
  const weekend = !q.has('nodouble') && (q.has('double') || day === 0 || day === 6);
  const on = weekend || winter, mid = new Date(now); mid.setHours(0, 0, 0, 0);
  const toSat = (6 - day + 7) % 7 || 7, toMon = day === 0 ? 1 : day === 6 ? 2 : (8 - day) % 7;
  const edge = new Date(mid.getTime() + (on ? (winter ? 3 : q.has('double') && day !== 0 && day !== 6 ? 2 : toMon) : toSat) * 864e5);
  return { now: now.toISOString(), double_xp: on, reason: winter ? 'winter' : on ? 'weekend' : null, ends: on ? edge.toISOString() : null, next: on ? null : edge.toISOString(),
    all_ranks: winter, double_ryo: winter, ranks: ['Academy Student', 'Genin'], snow: winter, gifts: winter, gift_days: 9, gifts_end: new Date(mid.getTime() + 3 * 864e5).toISOString() };
}
export function mockEvents() { return mockEventsSync(); }
export function mockFestive() {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), e = mockEventsSync(), d = new Date().toISOString().slice(0, 10);
  if (!e.gifts) return { active: false };
  c.festive_days = c.festive_days || []; c.titles = c.titles || [];
  const again = new URLSearchParams(location.search).has('gift');
  if (c.festive_days.includes(d) && !again) return { active: true, claimed: false, count: c.festive_days.length, total: 9, title: c.titles.includes('Winter Wanderer') };
  const ryo = (20 + 8 * Math.max(1, c.level)) * 3, t = c.rank === 'Jonin' ? ['chakra_ore', 'thunder_hide', 'moonpetal'] : c.rank === 'Chunin' ? ['steel_ore', 'hide', 'blossom'] : ['iron_ore', 'leather', 'herb'], mats = {};
  c.materials = c.materials || {}; for (const k of t) { c.materials[k] = (c.materials[k] || 0) + 2; mats[k] = 2; }
  c.ryo = (c.ryo || 0) + ryo; c.festive_days.push(again ? d + '#' + c.festive_days.length : d);
  const n = c.festive_days.length, nt = n >= 5 && !c.titles.includes('Winter Wanderer'); if (nt) c.titles.push('Winter Wanderer');
  sessionStorage.setItem('mockChar', JSON.stringify(c));
  return { active: true, claimed: true, count: n, total: 9, reward: { ryo, materials: mats }, new_title: nt, title: c.titles.includes('Winter Wanderer') };
}
function mockGrantXp(c, xp) {
  xp = Math.round(xp * mockXpMult(c));
  const cap = { 'Academy Student': 5, Genin: 15, Chunin: 30, Jonin: 60 }[c.rank] || 5, lv0 = c.level;
  c.xp = (c.xp || 0) + xp;
  while (c.level < cap && c.xp >= G.xpNeed(c.level)) { c.xp -= G.xpNeed(c.level); c.level++; }
  if (c.level >= cap) c.xp = Math.min(c.xp, G.xpNeed(c.level));
  if (c.level > lv0) { c.energy = 100 + 10 * (c.home | 0); c.energy_at = Date.now(); }
  return { xp, leveled: c.level - lv0, level: c.level, capped: c.level >= cap, double: mockXpMult(c) > 1 };
}
export function trainStat(c, s, times = 1) {
  if ((c.injured_until || 0) > Date.now()) throw new Error(`You are in the Hospital recovering (${Math.ceil((c.injured_until - Date.now()) / 60e3)} min left). Rest, or pay to heal before training.`);
  const x = enrich(c); if (c[s] >= x.stat_cap) throw new Error('That stat is at the cap for your rank. Rank up to train further.');
  const e = x.energy, n = Math.min(Math.max(1, times), Math.floor(e / 10)); if (n < 1) throw new Error('Not enough energy. It refills over time.');
  c.train_prog = c.train_prog || {}; let prog = c.train_prog[s] || 0, gained = 0, used = 0;
  for (let i = 0; i < n && c[s] < x.stat_cap; i++) { prog += 10; used++; if (prog >= pointCost(c[s])) { prog -= pointCost(c[s]); c[s]++; gained++; } }
  if (c[s] >= x.stat_cap) prog = 0;
  c.train_prog[s] = prog; c.energy = e - used * 10; c.energy_at = Date.now();
  const xg = mockGrantXp(c, used * G.trainingXp(c.level));
  return { ...enrich(c), gained, xp_gain: xg };
}
export function trainElement(c, el, times = 1) {
  const x = enrich(c); if (x.rank_index < 2) throw new Error('You can learn a second element once you are a Chunin.');
  if (c.element2) throw new Error('You already command two elements.'); if (el === c.element) throw new Error('Choose a different element.');
  let prog = c.element2_target === el ? c.element2_prog || 0 : 0; const n = Math.min(Math.max(1, times), Math.floor(x.energy / 10), Math.ceil((1000 - prog) / 10));
  if (n < 1) throw new Error('Not enough energy. It refills over time.');
  prog += n * 10; c.energy = x.energy - n * 10; c.energy_at = Date.now(); c.element2_target = el;
  if (prog >= 1000) { c.element2 = el; c.element2_prog = 0; } else c.element2_prog = prog;
  return { ...enrich(c), element_learned: !!c.element2 };
}
export function trainJutsu(c, id, times = 1) { const x = enrich(c); if (!G.knownMoves({ rankIndex: x.rank_index, elements: [c.element, c.element2].filter(Boolean), bloodline: c.bloodline }).includes(id)) throw new Error('You cannot learn that jutsu yet.'); const n = takeEnergy(c, times); const g = gain(c, id, n * 4); return { ...enrich(c), trained: g }; }

function hexInit(c, b) {
  const jl = {}; for (const k in c.jutsu || {}) jl[k] = c.jutsu[k].level;
  b.state.engine = G.newBattle({ seed: (Math.random() * 2 ** 32) >>> 0, a: G.playerSpec(enrichEl(c), jl, b.state), b: G.enemySpec(b.state), aStarts: true });
  b.state.used = {};
  return b;
}
const enrichEl = (c) => { if (!c.element) c.element = G.ELEMENTS[Math.floor(Math.random() * 5)]; return c; };
export function mockStart(c, mid) {
  const m = MISSIONS.find((x) => x.id === mid), x = enrich(c);
  if (x.rank_index < m.min_rank) throw new Error('Your rank is too low for this mission.');
  if (c.level < m.min_level) throw new Error(`You need to be level ${m.min_level} for this mission.`);
  const st = { php: x.hp_max, pmax: x.hp_max, pst: x.stamina_max, pstmax: x.stamina_max, pch: x.chakra_max, pchmax: x.chakra_max, foe: foe(m),
    enemy: { name: m.enemy_name, kind: m.enemy_kind, level: m.enemy_level, look: m.enemy_look, element: m.enemy_element }, mission: { id: m.id, name: m.name, grade: m.grade, xp: m.xp, ryo: m.ryo } };
  return hexInit(c, { id: 'b' + Date.now(), status: 'active', state: st, m });
}
// Endless Tower (mirror of p110): floor n has a foe of level 3+n
export function towerFoe(fl) {
  const lv = 3 + fl, boss = fl % 10 === 0, K = ['ninja', 'ranged', 'swordsman', 'ninja', 'ranged', 'swordsman', 'mistnin', 'cultist', 'stormcaller', 'alchemist', 'puppeteer', 'oracle'], k = fl <= 9 ? 1 + (fl % 3) : 1 + (fl % 12);
  let hp = 2 * lv * lv + 25 * lv, atk = 0.85 * (20 + 0.1 * lv * lv + 2.2 * lv);
  if (boss) { hp *= 1.6; atk *= 1.15; }
  return { floor: fl, level: lv, boss, name: boss ? 'Guardian of Floor ' + fl : ['Tower Scout', 'Tower Archer', 'Tower Blade', 'Tower Sentry', 'Tower Hunter', 'Tower Duelist', 'Mist Warden', 'Tower Cultist', 'Storm Warden', 'Tower Alchemist', 'Tower Puppeteer', 'Tower Oracle'][k - 1], kit: K[k - 1],
    element: G.ELEMENTS ? ['fire', 'wind', 'lightning', 'earth', 'water'][fl % 5] : null, hp: Math.round(hp), atk: Math.round(atk), def: lv, look: { band: fl % 4, hair: fl % 5, skin: fl % 3, outfit: fl % 7, bandSpot: fl % 4, hairStyle: fl % 4 } };
}
export function mockStartTower(c) {
  const x = enrich(c); if (x.rank_index < 1) throw new Error('The Endless Tower is open to Genin and above.');
  const fl = (c.tower_best || 0) + 1, t = towerFoe(fl);
  const st = { php: x.hp_max, pmax: x.hp_max, pst: x.stamina_max, pstmax: x.stamina_max, pch: x.chakra_max, pchmax: x.chakra_max,
    foe: { hp: t.hp, atk: t.atk, def: t.def, kit: t.kit, element: t.element, level: t.level }, enemy: { name: t.name, kind: 'ninja', level: t.level, look: t.look, element: t.element },
    mission: { id: 'tower', name: 'Endless Tower: floor ' + fl, grade: 'T', xp: 0, ryo: 0, description: t.boss ? 'A Guardian blocks the stairs. Beat it to pass floor ' + fl + '.' : 'Floor ' + fl + '. Win to climb higher.' }, tower: { floor: fl, boss: t.boss } };
  return hexInit(c, { id: 'b' + Date.now(), status: 'active', state: st, m: { id: 'tower', kind: 'tower', xp: 0, ryo: 0 } });
}
export function mockTowerBoard(c) {
  const rows = Array.from({ length: 8 }, (_, i) => ({ place: i + 1, floor: 30 - i * 3, name: NAMES[i], village: ['pine', 'dune', 'tide'][i % 3], level: 10 + i * 3, rank: 'Chunin', look: fakeLook(i), me: false }));
  const best = c.tower_best || 0, nx = towerFoe(best + 1);
  return { rows, me: best ? { place: rows.filter((r) => r.floor > best).length + 1, floor: best } : null, best, next: { floor: nx.floor, level: nx.level, boss: nx.boss, name: nx.name, element: nx.element } };
}
// same flow as the battle server
export function mockAct(c, b, action) {
  if (b.status !== 'active') throw new Error('This fight is over.');
  const s = b.state.engine, events = G.act(s, 'a', action);
  if (action.t === 'use') b.state.used[action.move] = (b.state.used[action.move] || 0) + 1;
  if (s.status === 'active' && s.side === 'b') events.push(...G.aiTurn(s, 'b', 14));
  if (s.status === 'active' && s.side === 'b') events.push(...G.act(s, 'b', { t: 'end' }));
  let result = null, status = 'active';
  if (s.status === 'over') {
    const win = s.winner === 'a', p = s.units.a;
    status = action.t === 'flee' ? 'fled' : win ? 'won' : 'lost';
    Object.assign(b.state, { php: p.hp, pst: p.st, pch: p.ch });
    if (status !== 'fled') result = finish(c, b, win);
    else if (b.state.exam) lastExamFail = Date.now();
  }
  b.status = status;
  return { id: b.id, status, state: b.state, events, result };
}
function finish(c, b, win) {
  const st = b.state, m = b.m, ups = {};
  for (const [k, n] of Object.entries(st.used)) if (G.MOVES[k] && G.MOVES[k].style !== 'none') { const g = gain(c, k, 3 * Math.min(n, 40)); if (g.up) ups[k] = g.level; }
  let r;
  if (m.kind === 'lesson') {
    c.lessons_done = c.lessons_done || []; const first = win && !c.lessons_done.includes(m.id), before = c.level, cap = LCAP[RANKS.indexOf(c.rank)];
    const lx = Math.round(m.xp * mockXpMult(c));
    if (first) { c.lessons_done.push(m.id); c.xp += lx; c.ryo += m.ryo * (mockEventsSync().double_ryo ? 2 : 1); while (c.level < cap && c.xp >= G.xpNeed(c.level)) { c.xp -= G.xpNeed(c.level); c.level++; } }
    r = { lesson: true, first, double: first && mockXpMult(c) > 1, xp: first ? lx : 0, ryo: first ? m.ryo * (mockEventsSync().double_ryo ? 2 : 1) : 0, double_ryo: mockEventsSync().double_ryo, level: c.level, leveled: c.level - before };
  } else if (win && st.exam) {
    if (st.exam.round < st.exam.rounds) r = { exam_round: st.exam.round, exam_rounds: st.exam.rounds, next: true };
    else {
      const ryo = { Genin: 200, Chunin: 600, Jonin: 1500 }[st.exam.to]; let bl = null;
      const force = new URLSearchParams(location.search).get('bloodline');
      if ((st.exam.to === 'Genin' || st.exam.to === 'Chunin') && !c.bloodline) bl = force && G.BLOODLINES[force] ? force : G.rollBloodline(Math.random(), Math.random(), st.exam.to === 'Genin' ? 1 : 0.5);
      c.rank = st.exam.to; c.ryo += ryo; c.energy = 100 + 10 * (c.home | 0); c.energy_at = Date.now(); if (bl) c.bloodline = bl;
      r = { promoted: st.exam.to, ryo, exam_round: st.exam.round, exam_rounds: st.exam.rounds, bloodline_test: st.exam.to === 'Genin' || (st.exam.to === 'Chunin' && (!!bl || !c.bloodline)), bloodline: bl };
    }
  } else if (win) {
    const before = c.level, cap = LCAP[RANKS.indexOf(c.rank)];
    const xm = st.xmas, cx = xmasXp(c), gx = xm ? Math.round(xm.xp * mockXpMult(c) * cx) : Math.round(Math.round(m.xp * G.missionXpMult(c.level) * (m.kind === 'mission' || !m.kind ? G.missionLevelFactor(c.level, m.enemy_level) : 1)) * mockXpMult(c) * cx); c.xp += gx; c.ryo += xm ? 0 : m.ryo;
    while (c.level < cap && c.xp >= G.xpNeed(c.level)) { c.xp -= G.xpNeed(c.level); c.level++; }
    if (c.level >= cap) c.xp = Math.min(c.xp, G.xpNeed(c.level));
    if (c.level > before) { c.energy = 100 + 10 * (c.home | 0); c.energy_at = Date.now(); }
    let gr = xm ? xm.ryo : Math.round(m.ryo * G.missionRyoMult(c.level)); c.ryo += xm ? gr : gr - m.ryo; { const rm = mockEventsSync().double_ryo ? 2 : 1; c.ryo += gr * (rm - 1); gr *= rm; }
    // v0.23.0 daily bounties (mirror of p38): 3x ryo once per bounty per day
    let bounty = false;
    if (m.kind === 'mission' || !m.kind) { const b = bountyState(c); if (b.ids.includes(m.id) && !b.done.includes(m.id)) { c.ryo += gr * 2; gr *= 3; c.bounty_done = [...b.done, m.id]; c.bounty_day = b.day; bounty = true; } }
    r = { xp: gx, ryo: gr, level: c.level, leveled: c.level - before, capped: c.level >= cap, bounty, double: mockXpMult(c) > 1, double_ryo: mockEventsSync().double_ryo };
    if (st.quest) r.quest = questAdvance(c, st.quest);
    if (xm) r.xmas = xmasAfterWin(c, xm); else if ((m.kind === 'mission' || m.kind === 'quest') && xmasActive() && Math.random() < 0.1) { const k = Math.random() < 0.5 ? 'red' : 'green'; xmasAddCanes(c, k === 'red' ? 1 : 0, k === 'green' ? 1 : 0); r.cane = k; }
    r.cane_xp = cx > 1;
  } else if (st.tower) {
    const f = st.tower.floor, best = c.tower_best || 0;
    if (!win || f !== best + 1) r = { tower: true, won: win, floor: f, best };
    else {
      const before = c.level, cap = LCAP[RANKS.indexOf(c.rank)], boss = st.tower.boss; let xg = 40 + 14 * f, rg = 25 + 6 * f; if (boss) { xg *= 3; rg *= 4; }
      xg = Math.round(xg * mockXpMult(c)); rg = Math.round(rg * (mockEventsSync().double_ryo ? 2 : 1)); c.xp += xg; c.ryo += rg;
      while (c.level < cap && c.xp >= G.xpNeed(c.level)) { c.xp -= G.xpNeed(c.level); c.level++; }
      if (c.level >= cap) c.xp = Math.min(c.xp, G.xpNeed(c.level));
      c.tower_best = f;
      r = { tower: true, won: true, floor: f, best: f, boss, xp: xg, ryo: rg, level: c.level, leveled: c.level - before, capped: c.level >= cap, double: mockXpMult(c) > 1, double_ryo: mockEventsSync().double_ryo, drops: {} };
    }
  } else if (st.exam) { lastExamFail = Date.now(); r = { ryo_lost: 0 }; }
  else { const lost = Math.min(c.ryo, Math.round(m.ryo * 0.2)); c.ryo -= lost; if (m.kind === 'mission' || m.kind === 'quest' || !m.kind) c.injured_until = Date.now() + 15 * 60e3; r = { ryo_lost: lost }; }
  return { ...r, jutsu_up: ups };
}

// ---------- offline duels against a bot ----------
const watchers = new Set();
let duel = null, botTimer = null;
const emit = () => { const d = JSON.parse(JSON.stringify(duel)); for (const w of watchers) if (w.id === '*' || w.id === d.id) w.cb(d); };
export function mockWatch(id, cb) { const w = { id, cb }; watchers.add(w); return () => watchers.delete(w); }
const botChar = (name, level) => ({ user_id: 'bot-' + name, name, rank: level >= 5 ? 'Genin' : 'Academy Student', level, element: G.ELEMENTS[name.length % 5], strength: 8 + level, agility: 8 + level, intelligence: 8 + level, willpower: 8 + level, appearance: { hairStyle: 2, hair: 3, skin: 2, outfit: 5, band: 1, bandSpot: 0 } });
function botPlays() {
  clearTimeout(botTimer);
  if (!duel || duel.status !== 'active') return;
  const s = duel.state.engine, bot = duel.a.startsWith('bot') ? 'a' : 'b';
  if (s.side !== bot) return;
  botTimer = setTimeout(() => {
    s.seed = (Math.random() * 2 ** 32) >>> 0;
    const ev = G.aiTurn(s, bot, 14); if (s.status === 'active' && s.side === bot) ev.push(...G.act(s, bot, { t: 'end' }));
    step(ev);
  }, new URLSearchParams(location.search).has('slowbot') ? 70000 : 1800);
}
function step(events, reason = null) {
  const s = duel.state.engine; delete s.seed;
  duel.state.events = events; duel.seq++;
  if (events.some((e) => e.t === 'turn')) duel.deadline = new Date(Date.now() + 60000).toISOString();
  if (s.status === 'over') { duel.status = 'over'; duel.winner = s.winner === 'a' ? duel.a : duel.b; duel.reason = reason || 'ko'; duel.points = { gain: 15, loss: 0 }; }
  emit(); botPlays();
}
export function mockDuelOp(c, body) {
  const me = c.user_id;
  if (body.op === 'duel_challenge') {
    const name = { bot0: 'Ren', bot1: 'Mika', bot2: 'Sora' }[body.target] || 'Rival';
    duel = { id: 'duel' + Date.now(), a: me, b: 'bot-' + name, a_name: c.name, b_name: name, status: 'pending', seq: 0, misses: { a: 0, b: 0 }, deadline: new Date(Date.now() + 60000).toISOString(), state: null };
    const b = botChar(name, 4);
    setTimeout(() => { if (duel.status !== 'pending') return;
      duel.state = { engine: G.newDuel(1 + ((Math.random() * 1e9) | 0), c, {}, b, {}), events: [] }; delete duel.state.engine.seed;
      duel.status = 'active'; duel.seq = 1; duel.deadline = new Date(Date.now() + 60000).toISOString(); emit(); botPlays(); }, 1500);
    return JSON.parse(JSON.stringify(duel));
  }
  if (body.op === 'duel_cancel') { duel.status = 'cancelled'; emit(); return duel; }
  if (body.op === 'duel_invite') { // test hook: a bot challenges me
    const b = botChar('Kaito', 3);
    duel = { id: 'duel' + Date.now(), a: b.user_id, b: me, a_name: 'Kaito', b_name: c.name, status: 'pending', seq: 0, misses: { a: 0, b: 0 }, deadline: new Date(Date.now() + 60000).toISOString(), state: null, _bot: b };
    emit(); return duel;
  }
  if (body.op === 'duel_accept') {
    duel.state = { engine: G.newDuel(7 + ((Math.random() * 1e9) | 0), duel._bot, {}, enrich(c), {}), events: [] }; delete duel.state.engine.seed;
    duel.status = 'active'; duel.seq = 1; duel.deadline = new Date(Date.now() + 60000).toISOString(); emit(); botPlays(); return JSON.parse(JSON.stringify(duel));
  }
  if (body.op === 'duel_act' || body.op === 'duel_timeout') {
    const s = duel.state.engine, my = duel.a === me ? 'a' : 'b';
    if (body.op === 'duel_timeout') { if (Date.now() < new Date(duel.deadline).getTime() + 1500) return duel; const late = s.side; duel.misses[late]++; const ev = [{ t: 'timeout', who: late, n: duel.misses[late] }];
      s.seed = 5; if (duel.misses[late] >= 3) ev.push(...G.act(s, late, { t: 'flee' })); else ev.push(...G.act(s, late, { t: 'end' })); step(ev, 'timeout'); return JSON.parse(JSON.stringify(duel)); }
    const a = body.action; if (a.t !== 'flee' && s.side !== my) throw new Error('Wait for your turn.');
    if (a.t === 'flee') s.side = my;
    s.seed = (Math.random() * 2 ** 32) >>> 0;
    const ev = G.act(s, my, a); duel.misses[my] = 0; step(ev, a.t === 'flee' ? 'forfeit' : null);
    return JSON.parse(JSON.stringify(duel));
  }
  return duel;
}

// ---------- offline arena boards ----------
const NAMES = ['Ren', 'Mika', 'Sora', 'Kaito', 'Yumi', 'Haru', 'Aki', 'Nori', 'Tama', 'Riku', 'Suzu', 'Ken'];
const fakeLook = (i) => ({ hairStyle: i % 5, hair: (i * 3) % 8, skin: i % 6, outfit: (i * 5) % 8, band: i % 3, bandSpot: i % 3 });
export function mockBoard(period, rank, c) {
  const n = period === 'month' ? 12 : rank === 'Jonin' ? 0 : 8, mult = period === 'month' ? 9 : 1;
  const rows = Array.from({ length: n }, (_, i) => ({ place: i + 1, points: (n - i) * 15 * mult, name: NAMES[i], village: ['pine', 'dune', 'tide'][i % 3], level: 6 + i, look: fakeLook(i), me: false }));
  if (c && c.rank === rank && n > 4) { rows[3] = { ...rows[3], name: c.name, village: c.village, look: c.appearance, me: true }; }
  const d = new Date(); d.setHours(24, 0, 0, 0);
  return { rows, me: rows.find((r) => r.me) || null, ends_at: d.toISOString(), period, rank };
}
export function mockChampions() {
  return { Genin: { name: 'Mika', village: 'tide', look: fakeLook(1), points: 345, level: 12 }, Chunin: { name: 'Kaito', village: 'dune', look: fakeLook(3), points: 1210, level: 27 } };
}

// ---------- offline sparring lessons (mirror of the server) ----------
const LL = (id, name, description, min_level, enemy_name, enemy_level, atk, look, xp, ryo, el, moves, ranged) => ({ id, name, description, min_level, enemy_name, enemy_level, atk, enemy_look: look, xp, ryo, el, moves, ranged });
export const LESSONS = [
  LL('l1', 'Lesson 1 · Footwork', 'Glowing yellow hexes show where you can move (blue water is slow: 2 AP), 1 AP per step. Palm Strike (👊) needs you right next to your foe; Kunai Throw (🗡️) reaches 3 hexes. Press End turn when you are done.', 1, 'Hana', 1, 1, { hairStyle: 4, hair: 2, skin: 1, outfit: 3, band: 0, bandSpot: 0 }, 30, 20, null, ['palm', 'kunai', 'guard', 'focus'], false),
  LL('l2', 'Lesson 2 · Chakra Natures', 'Kenji\'s element is weak to yours. Use your element jutsu for "Super effective" hits, and tap him to check his element.', 1, 'Kenji', 1, 0, { hairStyle: 0, hair: 5, skin: 2, outfit: 6, band: 1, bandSpot: 1 }, 30, 20, 'weak', ['palm', 'kunai', 'ELEM', 'focus'], false),
  LL('l3', 'Lesson 3 · Cover', 'Rin fights from range. Rocks block thrown and cast attacks: step behind one, then close the gap.', 2, 'Rin', 1, 2, { hairStyle: 2, hair: 7, skin: 0, outfit: 1, band: 2, bandSpot: 0 }, 40, 30, null, ['kunai', 'mist', 'focus', 'guard'], true),
  LL('l4', 'Lesson 4 · Buffs and Debuffs', 'Daichi confuses foes with Mist Veil and braces with Guard. Watch the status icons, use Focus when low, and strike when his armour is down.', 2, 'Daichi', 1, 0, { hairStyle: 1, hair: 1, skin: 4, outfit: 5, band: 0, bandSpot: 2 }, 50, 40, 'random', ['palm', 'kunai', 'mist', 'ELEM', 'focus', 'guard'], false),
  LL('l5', 'Lesson 5 · Graduation Spar', 'Aya\'s element beats yours, just like a tough Arena rival. Win with range, cover and smart use of AP.', 3, 'Aya', 2, 1, { hairStyle: 3, hair: 4, skin: 1, outfit: 0, band: 1, bandSpot: 0 }, 80, 80, 'strong', ['palm', 'kunai', 'mist', 'ELEM', 'focus', 'guard'], false),
];
export function mockStartLesson(c, id) {
  const L = LESSONS.find((x) => x.id === id), x = enrich(c), E5 = G.ELEMENTS, i = E5.indexOf(x.element);
  if (c.level < L.min_level) throw new Error(`You need to be level ${L.min_level} for this lesson.`);
  const el = L.el === 'weak' ? E5[(i + 1) % 5] : L.el === 'strong' ? E5[(i + 4) % 5] : L.el === 'random' ? E5[(Math.random() * 5) | 0] : null;
  const elemMove = el ? Object.keys(G.MOVES).find((k) => G.MOVES[k].element === el && G.MOVES[k].tier === 0) : null;
  const st = { php: x.hp_max, pmax: x.hp_max, pst: x.stamina_max, pstmax: x.stamina_max, pch: x.chakra_max, pchmax: x.chakra_max,
    foe: { kit: 'student', atk: L.atk, level: L.enemy_level, element: el, moves: L.moves.map((m) => (m === 'ELEM' ? elemMove : m)), ranged: L.ranged },
    enemy: { name: L.enemy_name, kind: 'ninja', level: L.enemy_level, look: L.enemy_look, element: el },
    mission: { id: L.id, name: L.name, grade: 'L', xp: L.xp, ryo: L.ryo, description: L.description }, lesson: true };
  return hexInit(c, { id: 'b' + Date.now(), status: 'active', state: st, m: { ...L, kind: 'lesson' } });
}

// ---------- offline quests (mirror of the server tables) ----------
export const QUEST_LINES = [
  { id: 'iron', name: 'The Iron Bandits', description: '', min_rank: 2, lair: 'stronghold', boss_name: 'Warlord Gorou', reward: 'riches', sort: 1 },
  { id: 'serpent', name: "The Serpent's Coil", description: '', min_rank: 2, lair: 'serpent_cave', boss_name: 'Venomfang the Cave Wyrm', reward: 'scroll', sort: 2 },
  { id: 'shrine', name: 'Shadow of the Fallen Shrine', description: '', min_rank: 3, lair: 'shadow_fortress', boss_name: 'The Hollow Shogun', reward: 'title', sort: 3 },
  { id: 'mist', name: 'The Mist Reapers', description: '', min_rank: 3, min_level: 30, lair: 'mist_isle', boss_name: 'Kirishima the Mist Reaper', reward: 'gear', sort: 4 },
  { id: 'sands', name: 'Sands of the Scorpion King', description: '', min_rank: 3, min_level: 40, lair: 'scorpion_tomb', boss_name: 'Sekiryu the Scorpion King', reward: 'gear', sort: 5 },
  { id: 'eclipse', name: 'The Eclipse Covenant', description: '', min_rank: 3, min_level: 50, lair: 'moon_temple', boss_name: 'Mother Yoru, the Eclipse Sage', reward: 'gear', sort: 6 },
  // v0.19.0 (8 Dec 2026): Genin get quest lines of their own, and Chunin earn the right to summon
  { id: 'caravan', name: 'The Missing Caravan', description: 'A rice caravan never reached the village. Follow the wagon tracks.', min_rank: 1, min_level: 6, lair: 'bandit_hideout', boss_name: 'Bandit Queen Akane', reward: 'riches', sort: -2 },
  { id: 'wolves', name: 'Wolves of the Old Forest', description: 'Wolves are coming down from the hills at night, led by something bigger.', min_rank: 1, min_level: 10, lair: 'greyfang_den', boss_name: 'Greyfang the Alpha', reward: 'riches', sort: -1 },
  // v0.22.0 (9 Dec 2026): end-game Jonin line
  { id: 'storm', name: 'The Thousand-Year Storm', description: 'A storm has circled the northern peaks for three days. Something ancient is waking inside it.', min_rank: 3, min_level: 55, lair: 'storm_spire', boss_name: 'Raiju, the Storm Dragon', reward: 'gear', sort: 7 },
  { id: 'summon', name: 'The Elder of Beasts', description: 'The old trials at the shrine. Pass them and the Elder of Beasts himself will face you. For veteran Jonin.', min_rank: 3, min_level: 50, lair: 'beast_shrine', boss_name: 'Kurogane, Elder of Beasts', reward: 'riches', sort: 0 },
  // v0.53.0: every animal has its own 3-part contract quest line (tier 1 at level 15, tier 2 at level 30, tier 3 for level 50+ Jonin)
  { id: 'sum_hound', name: 'Contract of the Hound', description: 'The hound packs of Beast Valley lend their trackers to ninja who prove themselves, in three trials.', min_rank: 2, min_level: 15, lair: 'beast_shrine', boss_name: 'Kurogane, Elder of Beasts', reward: 'riches', sort: 20 },
  { id: 'sum_boar', name: 'Contract of the Boar', description: 'The great boars of Beast Valley will answer only to those who stand their ground, in three trials.', min_rank: 2, min_level: 15, lair: 'beast_shrine', boss_name: 'Kurogane, Elder of Beasts', reward: 'riches', sort: 21 },
  { id: 'sum_serpent', name: 'Contract of the Serpent', description: 'The serpents of Coiled Falls coil around any ninja who comes to bargain. Three trials await.', min_rank: 2, min_level: 15, lair: 'beast_shrine', boss_name: 'Kurogane, Elder of Beasts', reward: 'riches', sort: 22 },
  { id: 'sum_cow', name: 'Contract of the Cow', description: 'The sacred herds of Beast Valley lend their toughest to ninja who can outlast them, in three trials.', min_rank: 2, min_level: 15, lair: 'beast_shrine', boss_name: 'Kurogane, Elder of Beasts', reward: 'riches', sort: 24 },
  { id: 'sum_cat', name: 'Contract of the Cat', description: 'The shadow cats stalk the mist above Coiled Falls and judge every ninja who passes, in three trials.', min_rank: 2, min_level: 15, lair: 'beast_shrine', boss_name: 'Kurogane, Elder of Beasts', reward: 'riches', sort: 23 },
];
const QS = (line, step, kind, title, story, location, mission_id, need) => ({ line, step, kind, title, story, location, mission_id, need });
const QSG = (line, step, title, story, location, mission_id, min_level, min_rank) => ({ ...QS(line, step, 'fight', title, story, location, mission_id, 1), min_level, min_rank });
export const QUEST_STEPS = [
  QS('iron', 1, 'fight', 'Ambush on the Road', 'Merchants on the Bandit Road keep vanishing. Ride with the next caravan and catch the ambushers in the act.', 'bandit_road', 'qa1', 1),
  QS('iron', 2, 'hunt', 'Thin Their Ranks', 'The scout talked: a raider camp guards the road. Defeat 3 Bandit Raiders.', 'bandit_road', 'qa2', 3),
  QS('iron', 3, 'fight', 'The Watchtower Lieutenant', 'The raiders answer to a lieutenant hiding in the Old Watchtower.', 'watchtower', 'qa3', 1),
  QS('serpent', 1, 'hunt', 'Gather Moonherbs', 'Defeat 3 Marsh Vipers and gather the Moonherbs they guard.', 'misty_marsh', 'qb1', 3),
  QS('serpent', 2, 'fight', 'The Swamp Witch', 'A witch has been breeding the vipers. Find her deep in the marsh.', 'misty_marsh', 'qb2', 1),
  QS('serpent', 3, 'fight', 'The Coil Cultist', 'Defeat the cult leader in the Whispering Woods.', 'whispering_woods', 'qb3', 1),
  QS('shrine', 1, 'fight', 'Restless Spirits', 'Lights burn at the ruined shrine every night.', 'ruined_shrine', 'qc1', 1),
  QS('shrine', 2, 'hunt', 'Ash Wolves', 'Defeat 3 Ash Wolves blocking the pass.', 'ashen_peak', 'qc2', 3),
  QS('shrine', 3, 'fight', "The Shogun's Herald", 'The herald guards the Shadow Fortress gate.', 'ashen_peak', 'qc3', 1),
  QS('mist', 1, 'fight', "Silent Harbour", "Boats come back to the Drowned Pier empty. Wait in the fog and catch whoever is taking the fishermen.", 'drowned_pier', 'qd1', 1),
  QS('mist', 2, 'hunt', "Ghosts in the Fog", "The scout was not alone. Defeat 3 Mist Assassins prowling the pier.", 'drowned_pier', 'qd2', 3),
  QS('mist', 3, 'fight', "The Poisoned Well", "The Reapers are poisoning the marsh villages so no one dares follow them. Stop their alchemist.", 'misty_marsh', 'qd3', 1),
  QS('mist', 4, 'hunt', "Frozen Sentries", "Frost wolves guard the hidden cove where the Reapers moor their boats. Defeat 3 of them.", 'ice_cove', 'qd4', 3),
  QS('mist', 5, 'fight', "Blade of the Seventh Mist", "The Reapers' best swordsman holds the last boat to Mist Isle. Beat him and take it.", 'ice_cove', 'qd5', 1),
  QS('sands', 1, 'fight', "Caravan of Bones", "Whole caravans are buried in the Glass Dunes. Ride out and find who is attacking them.", 'glass_dunes', 'qe1', 1),
  QS('sands', 2, 'hunt', "Sand Wyrms", "The raiders herd giant sand wyrms. Defeat 3 before they swallow another caravan.", 'glass_dunes', 'qe2', 3),
  QS('sands', 3, 'fight', "The Puppet Maker", "A puppet master in Red Canyon builds the King's army. Cut his strings.", 'red_canyon', 'qe3', 1),
  QS('sands', 4, 'hunt', "Canyon Puppets", "His war puppets still march. Smash 3 of them.", 'red_canyon', 'qe4', 3),
  QS('sands', 5, 'fight', "The Tomb Guardian", "A stone giant guards the road to the King's tomb. It does not sleep.", 'red_canyon', 'qe5', 1),
  QS('sands', 6, 'fight', "The Royal Vizier", "The King's vizier holds the tomb key and will not give it up.", 'glass_dunes', 'qe6', 1),
  QS('eclipse', 1, 'fight', "Vanishing Monks", "Monks keep disappearing from the Ruined Shrine. Someone in a black robe was seen leading them north.", 'ruined_shrine', 'qf1', 1),
  QS('eclipse', 2, 'hunt', "Shades of the Pass", "Living shadows haunt the frozen pass. Destroy 3 Pass Shades.", 'frost_pass', 'qf2', 3),
  QS('eclipse', 3, 'fight', "The Frozen Oracle", "An oracle trapped in the ice knows the way to the Moon Temple. She will not give it freely.", 'frost_pass', 'qf3', 1),
  QS('eclipse', 4, 'hunt', "Eclipse Hounds", "Black hounds howl at the Eclipse Gate. Defeat 3 of them.", 'eclipse_gate', 'qf4', 3),
  QS('eclipse', 5, 'fight', "Twin Blades of Dusk", "The Covenant's blademaster stands watch at the gate. Her swords are as fast as lightning.", 'eclipse_gate', 'qf5', 1),
  QS('eclipse', 6, 'fight', "High Priest of the Covenant", "The high priest is starting the ritual. Stop him before the moon goes dark.", 'eclipse_gate', 'qf6', 1),
  QS('caravan', 1, 'fight', 'Broken Wagons', 'Overturned rice wagons lie at the edge of the fields. A robber is still picking through the sacks.', 'rice_fields', 'qg1', 1),
  QS('caravan', 2, 'hunt', 'Eyes in the Paddies', 'Lookouts hide in the tall rice, whistling warnings to their gang. Silence 3 of them.', 'rice_fields', 'qg2', 3),
  QS('caravan', 3, 'fight', 'The Mill Fence', 'A crooked trader is selling the stolen rice from the old mill. Make him talk.', 'old_mill', 'qg3', 1),
  QS('caravan', 4, 'fight', 'Hideout Gatekeeper', 'The trader gave up the hideout. A giant with a cleaver guards the only door.', 'old_mill', 'qg4', 1),
  QS('wolves', 1, 'hunt', 'Wolf Tracks', 'Grey wolves prowl the ridge above the village. Drive off 3 of them.', 'pine_ridge', 'qh1', 3),
  QS('wolves', 2, 'fight', "The Woodcutter's Cry", 'A woodcutter is trapped up a tree by a huge dire wolf. Get him down safely.', 'pine_ridge', 'qh2', 1),
  QS('wolves', 3, 'hunt', 'The Shadow Pack', 'Black-furred wolves gather in the moonlit hollow. Scatter 3 of them.', 'moon_hollow', 'qh3', 3),
  QS('wolves', 4, 'fight', 'Packmother', 'The silver packmother guards the path to the alpha\'s den. She will not let you pass.', 'moon_hollow', 'qh4', 1),
  QS('summon', 1, 'fight', 'Trial of the Hound', 'The shrine keeper sets a tracker hound on your trail. Prove you can keep up with it.', 'beast_valley', 'qi1', 1),
  QS('summon', 2, 'fight', 'Trial of the Boar', 'An armoured boar charges anyone who enters the valley. Stand your ground.', 'beast_valley', 'qi2', 1),
  QS('summon', 3, 'fight', 'Trial of the Serpent', 'A great serpent coils beneath the falls. Do not let it pin you down.', 'coiled_falls', 'qi3', 1),
  QS('storm', 1, 'fight', 'Wreckers of the Coast', 'Ships are being driven onto the rocks of the Storm Coast. Someone on the cliffs is calling the lightning down.', 'storm_coast', 'qj1', 1),
  QS('storm', 2, 'hunt', 'Thunder Beasts', 'Beasts with crackling fur roam the coast since the storm began. Defeat 3 of them.', 'storm_coast', 'qj2', 3),
  QS('storm', 3, 'fight', 'The Lightning Priestess', 'A priestess of the storm cult guards the cliff path. She says the dragon must not be disturbed.', 'storm_coast', 'qj3', 1),
  QS('storm', 4, 'hunt', 'Storm Wardens', 'Masked wardens patrol the Thunder Peaks. Break through 3 of them.', 'thunder_peaks', 'qj4', 3),
  QS('storm', 5, 'fight', 'Guardian of the Spire', 'A giant made of storm-cloud and stone blocks the stair to the spire.', 'thunder_peaks', 'qj5', 1),
  QS('storm', 6, 'fight', 'The Storm Cult Master', 'The cult master is feeding the dragon with stolen chakra. Stop him before it fully wakes.', 'thunder_peaks', 'qj6', 1),
  QS('summon', 4, 'fight', 'Trial of the Cat', 'A shadow cat stalks the mist above the falls. Pass its test and the beasts will answer your call.', 'coiled_falls', 'qi4', 1),
  // v0.53.0 summoning contracts: one fight per tier, the tier unlocks that tier's contract at the Library (step gates: level / rank)
  QSG('sum_hound', 1, 'Pack Runner Trial', 'A young pack runner tests whether you can keep up with the hounds. Win and the Library will sign the Ninja Hound contract.', 'beast_valley', 'qs_h1', 15, 2),
  QSG('sum_hound', 2, 'Trial of the Ember Alpha', 'The pack alpha has a mane of living embers. Beat it and the pack will lend you the Ember Hound.', 'beast_valley', 'qs_h2', 30, 2),
  QSG('sum_hound', 3, 'Trial of the Storm Alpha', 'Lightning crackles across the oldest hound of the valley. Only a veteran Jonin has any hope of earning the Storm Hound.', 'beast_valley', 'qs_h3', 50, 3),
  QSG('sum_boar', 1, 'Young Iron Tusk', 'A young boar charges anyone who enters the valley. Stand your ground to earn the War Boar contract.', 'beast_valley', 'qs_b1', 15, 2),
  QSG('sum_boar', 2, 'Trial of the Ironhide Bull', 'A bull in plates of hardened hide blocks the valley path. Break its charge to earn the Ironhide Boar.', 'beast_valley', 'qs_b2', 30, 2),
  QSG('sum_boar', 3, 'Trial of the Titan', 'The Titan Boar has not been challenged in a hundred years. Earn the Titan Boar if you can survive it.', 'beast_valley', 'qs_b3', 50, 3),
  QSG('sum_serpent', 1, 'Trial of the Valley Serpent', 'A serpent coils in the shallows under Coiled Falls. Do not let it pin you down, and the Great Serpent contract is yours.', 'coiled_falls', 'qs_s1', 15, 2),
  QSG('sum_serpent', 2, 'Trial of the Venom Matron', 'The Matron\'s coils drip with venom. Defeat her to earn the Venom Serpent.', 'coiled_falls', 'qs_s2', 30, 2),
  QSG('sum_serpent', 3, 'Trial of the Falls Wyrm', 'Something huge moves behind the waterfall. Beat the Falls Wyrm to earn the Coiled Wyrm.', 'coiled_falls', 'qs_s3', 50, 3),
  QSG('sum_cow', 1, 'Trial of the Stubborn Cow', 'A cow plants herself in the middle of the valley road and will not budge. Outlast her and the Taunting Cow will answer your call.', 'beast_valley', 'qs_w1', 15, 2),
  QSG('sum_cow', 2, 'Trial of the Highland Bull', 'A shaggy bull with horns like a rack of spears. Beat it to earn the Highland Bull.', 'beast_valley', 'qs_w2', 30, 2),
  QSG('sum_cow', 3, 'Trial of the Golden Ox', 'A golden ox older than the village walls. Only a veteran Jonin can earn the Golden Ox.', 'beast_valley', 'qs_w3', 50, 3),
  QSG('sum_cat', 1, 'Trial of the Mist Stalker', 'A shadow cat stalks the mist above the falls. Pass its test and the Shadow Cat will answer your call.', 'coiled_falls', 'qs_c1', 15, 2),
  QSG('sum_cat', 2, 'Trial of the Dusk Panther', 'A panther that is only visible when it strikes. Defeat it to earn the Dusk Panther.', 'coiled_falls', 'qs_c2', 30, 2),
  QSG('sum_cat', 3, 'Trial of Moonfang', 'A white tiger the size of a house prowls the highest ledge. Earn the Moonfang Tiger.', 'coiled_falls', 'qs_c3', 50, 3),
];
// v0.19.0 quest fights: [name, kind, level, hp, atk, def, kit, element, xp, ryo, look]
export const QM_NEW = {
  qg1: ['Wagon Robber', 'ninja', 7, 190, 33, 6, 'ninja', null, 90, 70, { band: 0, hair: 2, skin: 2, outfit: 6, bandSpot: 3, hairStyle: 1 }],
  qg2: ['Bandit Lookout', 'ninja', 8, 200, 40, 8, 'ranged', null, 50, 35, { band: 0, hair: 1, skin: 3, outfit: 6, bandSpot: 2, hairStyle: 2 }],
  qg3: ['Fence Doro', 'ninja', 10, 280, 37, 8, 'ninja', 'earth', 140, 110, { band: 0, hair: 4, skin: 1, outfit: 5, bandSpot: 1, hairStyle: 0 }],
  qg4: ['Gatekeeper Ganta', 'ninja', 11, 300, 41, 9, 'swordsman', null, 140, 110, { band: 0, hair: 0, skin: 4, outfit: 7, bandSpot: 0, hairStyle: 4 }],
  qh1: ['Grey Wolf', 'beast_wolf', 11, 230, 46, 10, 'beast', null, 60, 40, { tint: '#8a8a8a' }],
  qh2: ['Dire Wolf', 'beast_wolf', 12, 360, 47, 11, 'hound', null, 150, 120, { tint: '#6a5a4a' }],
  qh3: ['Shadow Pack Wolf', 'beast_wolf', 13, 300, 56, 12, 'beast', null, 70, 45, { tint: '#3a3a4a' }],
  qh4: ['Packmother Silvermane', 'beast_wolf', 14, 440, 50, 13, 'hound', null, 160, 130, { tint: '#c8ccd4' }],
  qj1: ['Cliff Wrecker', 'ninja', 56, 8700, 455, 55, 'stormcaller', 'lightning', 1500, 1400, { band: 2, hair: 3, skin: 2, outfit: 4, bandSpot: 1, hairStyle: 2 }],
  qj2: ['Thunder Beast', 'beast_cat', 57, 6000, 460, 56, 'thunderbeast', 'lightning', 650, 600, { tint: '#d8b030' }],
  qj3: ['Priestess Inazuma', 'ninja', 58, 9200, 490, 57, 'stormcaller', 'lightning', 1650, 1500, { band: 2, hair: 6, skin: 0, outfit: 3, bandSpot: 0, hairStyle: 2 }],
  qj4: ['Storm Warden', 'ninja', 59, 6500, 470, 58, 'swordsman', 'wind', 700, 650, { band: 2, hair: 0, skin: 5, outfit: 4, bandSpot: 2, hairStyle: 3 }],
  qj5: ['Spire Guardian', 'beast_boar', 60, 11000, 530, 64, 'golem', 'earth', 1800, 1650, { tint: '#4a4a6a' }],
  qj6: ['Cult Master Raikou', 'ninja', 62, 10400, 540, 60, 'cultist', 'lightning', 1950, 1800, { band: 2, hair: 1, skin: 3, outfit: 3, bandSpot: 0, hairStyle: 4 }],
  qi1: ['Trial Hound', 'beast_wolf', 19, 900, 95, 18, 'hound', null, 230, 210, { tint: '#a8946a' }],
  qi2: ['Iron Tusk', 'beast_boar', 21, 1200, 98, 26, 'golem', null, 230, 210, { tint: '#5a5a62' }],
  qi3: ['Coil Matriarch', 'beast_snake', 23, 1150, 106, 20, 'snake', null, 240, 220, { tint: '#6a4a9a' }],
  qi4: ['Night Prowler', 'beast_cat', 25, 1250, 112, 22, 'beast', null, 250, 230, { tint: '#3a3a5a' }],
  // v0.53.0 contract fights: [name, kind, level, hp, atk, def, kit, element, xp, ryo, look]
  qs_h1: ['Pack Runner', 'beast_wolf', 16, 540, 64, 13, 'hound', null, 300, 250, { tint: '#a8946a' }],
  qs_h2: ['Ember Alpha', 'beast_wolf', 31, 2100, 130, 28, 'hound', null, 1000, 800, { tint: '#d0703a' }],
  qs_h3: ['Storm Alpha', 'beast_wolf', 54, 8200, 460, 50, 'hound', 'lightning', 2200, 1900, { tint: '#d8c030' }],
  qs_w1: ['Stubborn Cow', 'beast_cow', 16, 680, 56, 17, 'cattle', null, 300, 250, { tint: '#f2ece0' }],
  qs_w2: ['Highland Bull', 'beast_cow', 31, 2700, 112, 36, 'cattle', null, 1000, 800, { tint: '#a8662e' }],
  qs_w3: ['Golden Ox', 'beast_cow', 54, 10500, 400, 66, 'cattle', 'earth', 2200, 1900, { tint: '#e8c040' }],
  qs_b1: ['Young Iron Tusk', 'beast_boar', 16, 680, 58, 17, 'golem', null, 300, 250, { tint: '#7a5a3a' }],
  qs_b2: ['Ironhide Bull', 'beast_boar', 31, 2700, 115, 36, 'golem', null, 1000, 800, { tint: '#4a4a52' }],
  qs_b3: ['Titan of the Valley', 'beast_boar', 54, 10500, 410, 66, 'golem', 'earth', 2200, 1900, { tint: '#2a2a32' }],
  qs_s1: ['Valley Serpent', 'beast_snake', 16, 560, 60, 13, 'snake', null, 300, 250, { tint: '#6a4a9a' }],
  qs_s2: ['Venom Matron', 'beast_snake', 31, 2300, 125, 30, 'snake', null, 1000, 800, { tint: '#2f9a6a' }],
  qs_s3: ['Falls Wyrm', 'beast_snake', 54, 9000, 440, 54, 'snake', 'water', 2200, 1900, { tint: '#2a5ad0' }],
  qs_c1: ['Mist Stalker', 'beast_cat', 16, 500, 66, 12, 'beast', null, 300, 250, { tint: '#3a3a5a' }],
  qs_c2: ['Dusk Panther', 'beast_cat', 31, 2000, 138, 26, 'beast', null, 1000, 800, { tint: '#5a4a8a' }],
  qs_c3: ['Moonfang', 'beast_cat', 54, 7600, 480, 46, 'beast', 'wind', 2200, 1900, { tint: '#d8d8ee' }],
};
const QM = { ...Object.fromEntries(Object.entries(QM_NEW).map(([k, v]) => [k, v.slice(0, 8)])), qa1: ['Bandit Scout', 'ninja', 17, 673, 79, 14, 'ranged', null], qa2: ['Bandit Raider', 'ninja', 16, 331, 80, 14, 'ninja', 'earth'], qa3: ['Lieutenant Senzo', 'ninja', 21, 866, 86, 18, 'ninja', 'wind'],
  qb1: ['Marsh Viper', 'beast_snake', 16, 334, 75, 14, 'snake', null], qb2: ['Swamp Witch Mirei', 'ninja', 19, 732, 84, 16, 'ranged', 'water'], qb3: ['Cult Leader Jabami', 'ninja', 23, 955, 92, 20, 'ninja', 'fire'],
  qc1: ['Shrine Wraith', 'ninja', 31, 2152, 154, 28, 'ninja', 'lightning'], qc2: ['Ash Wolf', 'beast_wolf', 31, 1107, 170, 28, 'beast', null], qc3: ['Herald Kurogane', 'ninja', 35, 2995, 174, 32, 'ranged', 'wind'],
  qd1: ["Reaper Scout","ninja",32,3901,210,30,"mistnin","water"], qd2: ["Mist Assassin","ninja",33,2444,173,31,"swordsman","water"], qd3: ["Reaper Alchemist","ninja",35,4429,237,33,"alchemist","water"], qd4: ["Frost Wolf","beast_wolf",36,2767,201,34,"frostbeast","water"], qd5: ["Swordsman Raizo","ninja",38,4986,247,36,"swordsman","water"], qe1: ["Dune Raider","ninja",41,5570,296,39,"ninja","wind"], qe2: ["Sand Wyrm","beast_snake",42,3462,242,40,"scorpion","earth"], qe3: ["Puppet Master Ayatsu","ninja",44,6182,328,42,"puppeteer","wind"], qe4: ["War Puppet","ninja",45,3835,288,43,"puppet","earth"], qe5: ["Stone Guardian","ninja",47,6822,382,45,"golem","earth"], qe6: ["Vizier Kazahana","ninja",49,7264,360,47,"cultist","wind"], qf1: ["Covenant Monk","ninja",51,7719,407,48,"cultist","fire"], qf2: ["Pass Shade","ninja",52,4770,377,49,"shade",null], qf3: ["Oracle Shirayuki","ninja",54,8424,469,51,"oracle","water"], qf4: ["Eclipse Hound","beast_wolf",55,5199,360,52,"hound",null], qf5: ["Dusk Blade Tsubame","ninja",57,9157,447,54,"swordsman","lightning"], qf6: ["High Priest Kagerou","ninja",59,9661,506,56,"cultist","fire"] };
export function mockStartQuest(c, line) {
  const x = enrich(c), L = QUEST_LINES.find((l) => l.id === line); if (x.rank_index < L.min_rank) throw new Error(`Only a ${G.RANKS[L.min_rank]} or higher may take this quest.`); if (c.level < (L.min_level || 0)) throw new Error(`Reach level ${L.min_level} to take this quest.`);
  const p = (c.quests || {})[line] || {}, cur = p.step || 1, qs = QUEST_STEPS.find((s) => s.line === line && s.step === cur), [n, kind, lv, hp, atk, def, kit, el] = QM[qs.mission_id];
  if (c.level < (qs.min_level || 0)) throw new Error(`Reach level ${qs.min_level} to take this step.`); if (x.rank_index < (qs.min_rank || 0)) throw new Error(`Only a ${G.RANKS[qs.min_rank]} or higher may take this step.`);
  const look = kind === 'ninja' ? { hairStyle: lv % 5, hair: lv % 8, skin: lv % 6, outfit: 4, band: 2, bandSpot: 0 } : { tint: '#5a5050' };
  const m = { id: qs.mission_id, xp: 200, ryo: 150, kind: 'quest' };
  const st = { php: x.hp_max, pmax: x.hp_max, pst: x.stamina_max, pstmax: x.stamina_max, pch: x.chakra_max, pchmax: x.chakra_max,
    foe: { hp, atk, def, kit, element: el, level: lv }, enemy: { name: n, kind, level: lv, look, element: el },
    mission: { id: m.id, name: qs.title, grade: 'Q', xp: m.xp, ryo: m.ryo, description: qs.story }, quest: { line, step: cur, need: qs.need, count: p.count || 0, kind: qs.kind } };
  return hexInit(c, { id: 'b' + Date.now(), status: 'active', state: st, m });
}
function questAdvance(c, q) {
  c.quests = c.quests || {}; const p = c.quests[q.line] || { step: 1, count: 0 }; if ((p.step || 1) !== q.step) return null;
  const max = Math.max(...QUEST_STEPS.filter((s) => s.line === q.line).map((s) => s.step)); let cnt = (p.count || 0) + 1, cur = p.step || 1, done = false;
  if (cnt >= q.need) { cur++; cnt = 0; } if (cur > max) { done = true; cur = max; }
  c.quests[q.line] = { step: cur, count: cnt, done }; return { ...c.quests[q.line], line: q.line };
}

// ---------- offline boss fights: you plus two AI teammates ----------
let raid = null, raidTimer = null;
const remit = () => { const d = JSON.parse(JSON.stringify(raid)); for (const w of watchers) if (w.id === '*' || w.id === d.id) w.cb(d); };
export function mockLobbies() { return raid && ['lobby', 'active'].includes(raid.status) ? [JSON.parse(JSON.stringify(raid))] : []; }
function raidStep(events) {
  const s = raid.state.engine; delete s.seed; raid.state.events = events; raid.seq++;
  if (events.some((e) => e.t === 'turn')) raid.deadline = new Date(Date.now() + 60000).toISOString();
  if (s.status === 'over') { raid.status = 'over'; raid.winner = s.winner; raid.rewards = { [raid.leader]: s.winner === 'A' ? { win: true, xp: 900, ryo: 1200, claims_left: 2, scroll: raid.line === 'serpent' ? 'serpentfang' : null, title: raid.line === 'shrine' ? 'Shogun Slayer' : { mist: 'Mist Breaker', sands: 'Tomb Raider of the Sands', eclipse: 'Dawnbringer', storm: 'Stormbreaker' }[raid.line] || null, gear: (G.BOSS_DROPS[raid.line] || [])[0] || null } : { win: false } }; }
  remit(); raidAI();
}
function raidAI() {
  clearTimeout(raidTimer);
  if (!raid || raid.status !== 'active') return;
  const s = raid.state.engine, u = s.units[s.side];
  if (u.uid === raid.leader) return;
  raidTimer = setTimeout(() => { s.seed = (Math.random() * 2 ** 32) >>> 0; const ev = G.aiTurn(s, s.side, 16); if (s.status === 'active' && s.side === u.id) ev.push(...G.act(s, u.id, { t: 'end' })); raidStep(ev); }, 1500);
}
export function mockRaidOp(c, body) {
  const me = c.user_id, x = enrich(c);
  if (body.op === 'raid_create') { raid = { id: 'raid' + Date.now(), line: body.line, leader: me, status: 'lobby', seq: 0, misses: {}, members: [{ id: me, name: c.name, level: c.level, rank: c.rank, element: x.element }], state: null };
    setTimeout(() => { if (raid.status !== 'lobby') return; raid.members.push({ id: 'ally1', name: 'Ren', level: c.level, rank: c.rank, element: 'fire' }); raid.seq++; remit(); }, 1200);
    setTimeout(() => { if (raid.status !== 'lobby') return; raid.members.push({ id: 'ally2', name: 'Mika', level: c.level, rank: c.rank, element: 'water' }); raid.seq++; remit(); }, 2400);
    return JSON.parse(JSON.stringify(raid)); }
  if (body.op === 'raid_leave') { raid.status = 'closed'; remit(); return raid; }
  if (body.op === 'raid_start') {
    const specs = raid.members.map((m) => (m.id === me ? G.playerSpec(x, {}, G.poolsOf(x)) : { ...G.playerSpec({ ...botChar(m.name, c.level), rank: c.rank, element: m.element, strength: x.strength, agility: x.agility, intelligence: x.intelligence, willpower: x.willpower }, {}, G.poolsOf({ ...x })), uid: m.id, name: m.name }));
    specs[0].uid = me;
    raid.state = { engine: G.newRaid({ seed: (Math.random() * 2 ** 32) >>> 0, players: specs, boss: G.bossSpec(raid.line, specs.length) }), events: [] }; delete raid.state.engine.seed;
    raid.status = 'active'; raid.seq++; raid.deadline = new Date(Date.now() + 60000).toISOString(); remit(); raidAI(); return JSON.parse(JSON.stringify(raid));
  }
  if (body.op === 'raid_act') {
    const s = raid.state.engine, my = Object.values(s.units).find((u) => u.uid === me);
    if (body.action.t !== 'flee' && s.side !== my.id) throw new Error('Wait for your turn.');
    s.seed = (Math.random() * 2 ** 32) >>> 0; const ev = G.act(s, my.id, body.action);
    let g = 0; while (s.status === 'active' && s.units[s.side].npc && g++ < 3) { ev.push(...G.aiTurn(s, s.side, 16)); if (s.status === 'active' && s.units[s.side].npc) ev.push(...G.act(s, s.side, { t: 'end' })); }
    raidStep(ev); return JSON.parse(JSON.stringify(raid));
  }
  return raid;
}

// ---------- village wars (offline mirror of the village_* / war_* functions) ----------
const VCOST = [300, 600, 1000, 1500, 2500];
const TERR = [['ashen_peak', 'Ashen Peak'], ['bandit_road', 'Bandit Road'], ['misty_marsh', 'Misty Marsh'], ['watchtower', 'Old Watchtower'], ['whispering_woods', 'Whispering Woods']];
function vstate(c) {
  let s = JSON.parse(sessionStorage.getItem('mockVillages') || 'null');
  if (!s) {
    const day = 864e5, now = Date.now();
    s = {
      villages: {
        dune: { score: 3120, month: 1480, treasury: 640, upgrades: { missions: 2, training: 1 }, ninjas: 41, kage: { id: 'k-dune', name: 'Kazan', level: 52, look: { hairStyle: 2, hair: 3, skin: 2, outfit: 1, band: 1, bandSpot: 0 }, online: true } },
        pine: { score: 2870, month: 1610, treasury: 1340, upgrades: { training: 2, springs: 1 }, ninjas: 38, kage: null },
        tide: { score: 2410, month: 1150, treasury: 420, upgrades: { library: 1 }, ninjas: 35, kage: { id: 'k-tide', name: 'Mizuha', level: 47, look: { hairStyle: 1, hair: 5, skin: 1, outfit: 3, band: 2, bandSpot: 1 }, online: false } },
      },
      terr: { bandit_road: { holder: 'dune', cooldown_until: null }, watchtower: { holder: 'dune', cooldown_until: new Date(now + 9 * day).toISOString() }, misty_marsh: { holder: 'tide', cooldown_until: null }, whispering_woods: { holder: 'pine', cooldown_until: new Date(now + 3 * day).toISOString() }, ashen_peak: { holder: null, cooldown_until: null } },
      wars: [{ id: 'w1', territory: 'bandit_road', attacker: 'tide', defender: 'dune', started_at: new Date(now - 7 * 3600e3).toISOString(), ends_at: new Date(now + 17 * 3600e3).toISOString(), att_score: 85, def_score: 110, status: 'active' }],
      over: [{ id: 'w0', territory: 'whispering_woods', attacker: 'pine', defender: 'dune', att_score: 140, def_score: 95, status: 'over', winner: 'pine', ends_at: new Date(now - 11 * day).toISOString() }],
      top: [['Ren', 212], ['Mika', 168], ['Sora', 131], ['Haru', 96], ['Kaito', 77]],
    };
  }
  return s;
}
const vsave = (s) => sessionStorage.setItem('mockVillages', JSON.stringify(s));
function vinfo(c, s) {
  const mine = c.village;
  return {
    mine, me: { id: c.user_id, rank: c.rank },
    villages: ['dune', 'pine', 'tide'].map((id) => ({ id, ...s.villages[id], territories: Object.keys(s.terr).filter((t) => s.terr[t].holder === id), challenge_at: null })),
    top: [{ name: c.name, points: 54 }, ...s.top.map(([name, points]) => ({ name, points }))].sort((a, b) => b.points - a.points),
    my_month: 54,
    territories: TERR.map(([id, name]) => ({ id, name, ...s.terr[id], war: s.wars.find((w) => w.territory === id && w.status === 'active') || null })),
    recent_wars: s.over,
  };
}
export function mockVillage(c, fn, args) {
  const s = vstate(c), v = s.villages[c.village];
  if (new URLSearchParams(location.search).has('kage') && !v.kage) v.kage = { id: c.user_id, name: c.name, level: c.level, look: c.appearance, online: true };
  const isKage = v.kage && v.kage.id === c.user_id;
  if (fn === 'kage_claim') { if (c.rank !== 'Jonin') throw new Error('Only a Jonin can become Kage.'); if (v.kage && !isKage) throw new Error('Your village already has a Kage. Challenge them to a duel for the seat.'); v.kage = { id: c.user_id, name: c.name, level: c.level, look: c.appearance, online: true }; }
  if (fn === 'village_upgrade') {
    if (!isKage) throw new Error('Only the Kage can spend the village treasury.');
    const lv = v.upgrades[args.p_building] || 0; if (lv >= 5) throw new Error('That building is fully upgraded.');
    if (v.treasury < VCOST[lv]) throw new Error(`Not enough in the treasury (needs ${VCOST[lv]}).`);
    v.treasury -= VCOST[lv]; v.upgrades[args.p_building] = lv + 1;
  }
  if (fn === 'war_declare') {
    if (!isKage) throw new Error('Only the Kage can declare war.');
    const t = s.terr[args.p_territory];
    if (t.holder === c.village) throw new Error('Your village already holds that territory.');
    if (s.wars.some((w) => w.territory === args.p_territory)) throw new Error('There is already a war there.');
    if (t.cooldown_until && new Date(t.cooldown_until) > new Date()) throw new Error('That territory is recovering from the last war.');
    if (s.wars.some((w) => w.attacker === c.village)) throw new Error('Your village is already attacking somewhere. Finish that war first.');
    if (v.treasury < 500) throw new Error('Declaring war costs 500 from the treasury.');
    v.treasury -= 500;
    s.wars.push({ id: 'w' + Date.now(), territory: args.p_territory, attacker: c.village, defender: t.holder, started_at: new Date().toISOString(), ends_at: new Date(Date.now() + 864e5).toISOString(), att_score: 0, def_score: 0, status: 'active' });
  }
  if (fn === 'war_status' || fn === 'war_hold' || fn === 'war_leave') {
    const w = s.wars.find((x) => x.id === args.p_war) || s.over.find((x) => x.id === args.p_war);
    const side = c.village === w.attacker ? 'attacker' : c.village === w.defender ? 'defender' : null;
    if (fn === 'war_hold' && !side) throw new Error('Your village is not part of this war.');
    if (fn === 'war_hold' && side === 'attacker' && !w._held) { w.att_score += 5; w._held = 1; }
    vsave(s);
    const L = (n, h, k, o) => ({ hairStyle: h, hair: k, skin: o % 4, outfit: o, band: 1, bandSpot: 0, _n: n });
    const others = [
      { id: 'p1', name: 'Kaito', level: 34, rank: 'Jonin', village: w.attacker, side: 'attacker', look: L('k', 1, 2, 3) },
      { id: 'p2', name: 'Suzu', level: 27, rank: 'Chunin', village: w.attacker, side: 'attacker', look: L('s', 3, 6, 5) },
      ...(w.defender ? [{ id: 'p3', name: 'Goro', level: 31, rank: 'Chunin', village: w.defender, side: 'defender', look: L('g', 0, 0, 6) },
        { id: 'p4', name: 'Akane', level: 22, rank: 'Genin', village: w.defender, side: 'defender', look: L('a', 2, 4, 2) }] : []),
    ];
    if (side) others.push({ id: c.user_id, name: c.name, level: c.level, rank: c.rank, village: c.village, side, look: c.appearance });
    return { war: w, side, now: new Date().toISOString(), present: others };
  }
  vsave(s);
  return vinfo(c, s);
}

// ---------- ANBU squads (offline mirror) ----------
export function mockAnbu(c, fn, a) {
  let st = JSON.parse(sessionStorage.getItem('mockAnbu') || 'null');
  const L = (h, k, o) => ({ hairStyle: h, hair: k, skin: o % 4, outfit: o, band: 1, bandSpot: 0 });
  if (!st) st = { squads: [{ id: 'sq1', name: 'Night Owls', leader: 'p9', members: [{ id: 'p9', name: 'Kaito', rank: 'Jonin', level: 38, look: L(1, 2, 3) }, { id: 'p8', name: 'Suzu', rank: 'Chunin', level: 27, look: L(3, 6, 5) }], applications: [{ id: 'p7', name: 'Goro', rank: 'Chunin', level: 24 }], applied: false }] };
  const isKage = new URLSearchParams(location.search).has('kage');
  const me = { id: c.user_id, name: c.name, rank: c.rank, level: c.level, look: c.appearance };
  let mine = st.squads.find((s) => s.members.some((m) => m.id === c.user_id));
  if (fn === 'anbu_create') { const leader = a.p_leader === c.user_id ? me : { id: a.p_leader, name: 'Haru', rank: 'Jonin', level: 33, look: L(2, 4, 2) }; st.squads.push({ id: 'sq' + Date.now(), name: a.p_name, leader: leader.id, members: [leader], applications: [] }); }
  if (fn === 'anbu_apply') st.squads.find((s) => s.id === a.p_squad).applied = true;
  if (fn === 'anbu_decide') { const s = st.squads.find((x) => x.id === a.p_squad), ap = s.applications.find((x) => x.id === a.p_user); s.applications = s.applications.filter((x) => x !== ap); if (a.p_accept) s.members.push({ ...ap, look: L(0, 0, 6) }); }
  if (fn === 'anbu_leave' && mine) mine.members = mine.members.filter((m) => m.id !== (a.p_user || c.user_id));
  if (fn === 'anbu_disband') st.squads = st.squads.filter((s) => s.id !== a.p_squad);
  sessionStorage.setItem('mockAnbu', JSON.stringify(st));
  mine = st.squads.find((s) => s.members.some((m) => m.id === c.user_id));
  return { me: c.user_id, my_squad: mine ? mine.id : null, is_kage: isKage, rank: c.rank,
    squads: st.squads.map((s) => ({ ...s, applications: s.leader === c.user_id || isKage ? s.applications : [] })),
    candidates: isKage ? [{ id: c.user_id, name: c.name, rank: c.rank, level: c.level }, { id: 'p5', name: 'Haru', rank: 'Jonin', level: 33 }, { id: 'p6', name: 'Mika', rank: 'Chunin', level: 22 }] : [] };
}

// pretend Auction House for offline mode
const MK = { list: null };
export function mockMarket(c) {
  if (!MK.list) {
    const t = (h) => new Date(Date.now() + h * 3600e3).toISOString();
    MK.list = [
      { id: 'm1', seller: 'npc1', seller_name: 'Kaito', kind: 'gear', item_id: 'reaper_hood', qty: 1, price: 4500, status: 'active', expires_at: t(31) },
      { id: 'm2', seller: 'npc2', seller_name: 'Sora', kind: 'gear', item_id: 'fangblade', qty: 1, price: 2800, status: 'active', expires_at: t(12) },
      { id: 'm3', seller: 'npc3', seller_name: 'Hikari', kind: 'item', item_id: 'pill_heal', qty: 5, price: 520, status: 'active', expires_at: t(40) },
      { id: 'm4', seller: 'npc4', seller_name: 'Ren', kind: 'item', item_id: 'kunai_x', qty: 3, price: 420, status: 'active', expires_at: t(5) },
      { id: 'm5', seller: 'npc1', seller_name: 'Kaito', kind: 'gear', item_id: 'kings_mantle', qty: 1, price: 9800, status: 'active', expires_at: t(46) },
    ];
  }
  const me = c.user_id;
  const giveBack = (l) => { if (l.kind === 'gear') { c.owned_gear = [...new Set([...(c.owned_gear || []), l.item_id])]; } else { c.items = { ...(c.items || {}), [l.item_id]: ((c.items || {})[l.item_id] || 0) + l.qty }; } };
  return {
    browse: () => ({ listings: MK.list.filter((l) => l.status === 'active' && l.seller !== me), mine: MK.list.filter((l) => l.seller === me), bought: MK.list.filter((l) => l.buyer === me), tax: 0.1 }),
    list(kind, item, qty, price) {
      if (MK.list.filter((l) => l.seller === me && l.status === 'active').length >= 10) throw new Error('You can have at most 10 listings at a time.');
      if (kind === 'gear') { if (!(c.owned_gear || []).includes(item)) throw new Error('You do not own that.'); if (Object.values(c.gear || {}).includes(item)) throw new Error('Take it off first (Equipment).'); c.owned_gear = c.owned_gear.filter((x) => x !== item); qty = 1; }
      else { const have = (c.items || {})[item] || 0; if (have < qty) throw new Error(`You only have ${have} of those.`); c.items = { ...c.items, [item]: have - qty }; }
      MK.list.unshift({ id: 'm' + Date.now(), seller: me, seller_name: c.name, kind, item_id: item, qty, price, status: 'active', expires_at: new Date(Date.now() + 48 * 3600e3).toISOString() });
    },
    buy(id) {
      const l = MK.list.find((x) => x.id === id && x.status === 'active'); if (!l) throw new Error('Sorry, that listing is gone.');
      if (c.ryo < l.price) throw new Error('Not enough ryo.');
      if (l.kind === 'gear' && (c.owned_gear || []).includes(l.item_id)) throw new Error('You already own one of those.');
      if (l.kind === 'item' && ((c.items || {})[l.item_id] || 0) + l.qty > 10) throw new Error('You can carry at most 10 of each item.');
      c.ryo -= l.price; giveBack(l); Object.assign(l, { status: 'sold', buyer: me, buyer_name: c.name, tax: Math.ceil(l.price * 0.1) });
    },
    cancel(id) { const l = MK.list.find((x) => x.id === id && x.seller === me && x.status === 'active'); if (!l) throw new Error('Listing not found.'); giveBack(l); l.status = 'cancelled'; },
  };
}

// offline crafting, mirroring supabase/p26_crafting.sql (add ?fast to the address for 5-second trips and forging)
export function mockCraft(c) {
  const fast = new URLSearchParams(location.search).has('fast'), ri = Math.max(0, RANKS.indexOf(c.rank));
  const lv = () => CR.craftLevel(c.craft_xp || 0).level;
  const addXp = (x) => { const before = lv(); c.craft_xp = (c.craft_xp || 0) + x; return lv() > before; };
  const add = (id, n) => { c.materials = { ...(c.materials || {}), [id]: Math.min(CR.MAT_CAP, ((c.materials || {})[id] || 0) + n) }; };
  const pay = (mats, t) => { for (const [k, n] of Object.entries(mats)) if (((c.materials || {})[k] || 0) < n * t) throw new Error(`Not enough ${CR.MATERIALS[k].name}: you have ${(c.materials || {})[k] || 0}, need ${n * t}.`); for (const [k, n] of Object.entries(mats)) add(k, -n * t); };
  const check = (r) => { if (ri < r.rank) throw new Error(`That recipe is for ${RANKS[r.rank]} and above.`); if (lv() < r.lv) throw new Error(`You need crafting level ${r.lv} for that.`); };
  const api = {
    gatherCollect() {
      if (!c.gather) throw new Error('You are not on a gathering trip.');
      if (new Date(c.gather.ends_at) > new Date()) throw new Error('Still out gathering.');
      const a = CR.AREAS[c.gather.area], today = new Date().toDateString();
      if (c.gather_day !== today) c.gather_trips = 0; c.gather_trips = (c.gather_trips || 0) + 1; c.gather_day = today;
      const reduced = c.gather_trips > CR.TRIPS_PER_DAY; let n = a.lo + Math.floor(Math.random() * (a.hi - a.lo + 1)); if (reduced) n = Math.max(1, Math.round(n * 0.2));
      let rare = false, nx = null; // v0.23.0 tools and rare finds (mirror of p43)
      if (!reduced) { const tl = Math.min(3, (c.tools || {})[a.spot] || 0); n += CR.TOOL_BONUS[tl]; if (Math.random() < CR.rareChance(tl) || new URLSearchParams(location.search).has('rare')) { rare = true; n *= 2; nx = CR.NEXT_MAT[a.mat] || null; } }
      const got = { [a.mat]: n }; add(a.mat, n); if (a.extra && !reduced && Math.random() < a.chance) { got[a.extra] = 1; add(a.extra, 1); }
      if (nx) { got[nx] = (got[nx] || 0) + 1; add(nx, 1); }
      const x = reduced ? Math.max(1, Math.round(a.xp * 0.2)) : a.xp; c.gather = null;
      return { gathered: got, craft_xp: x, area: a.name, reduced, rare, craft_up: addXp(x) };
    },
    toolUpgrade(spot) {
      const lv = ((c.tools || {})[spot] || 0) + 1, k = CR.toolCost(spot, lv); if (!k) throw new Error('That tool is already at its best.');
      if (ri < k.rank) throw new Error(`Only a ${RANKS[k.rank]} or higher can use a level ${lv} tool.`); if ((c.ryo || 0) < k.ryo) throw new Error('Not enough ryo.');
      const have = (c.materials || {})[k.mat] || 0; if (have < k.qty) throw new Error(`You need ${k.qty - have} more of that material.`);
      c.ryo -= k.ryo; add(k.mat, -k.qty); c.tools = { ...(c.tools || {}), [spot]: lv }; return { tool_up: { spot, level: lv } };
    },
    gatherStart(area) {
      const a = CR.AREAS[area]; if (!a) throw new Error('Unknown place.'); if (ri < a.rank) throw new Error(`Only a ${RANKS[a.rank]} or higher may gather at the ${a.name}.`);
      let back = {}; if (c.gather) { if (new Date(c.gather.ends_at) > new Date()) throw new Error('You are already out gathering.'); back = api.gatherCollect(); }
      c.gather = { area, ends_at: new Date(Date.now() + (fast ? 5 : CR.TRIP_SECS) * 1000).toISOString() }; return back;
    },
    craftItem(id, times = 1) {
      const r = CR.RECIPE[id], t = Math.min(10, Math.max(1, times)); check(r);
      const have = (c.items || {})[r.out] || 0; if (have + r.qty * t > 99) throw new Error(`You can keep 99 of each item (you have ${have}).`);
      pay(r.mats, t); c.items = { ...(c.items || {}), [r.out]: have + r.qty * t };
      return { made: { id: r.out, qty: r.qty * t }, craft_xp: r.xp * t, craft_up: addXp(r.xp * t) };
    },
    forgeStart(id) {
      const r = CR.RECIPE[id]; if (c.forge) throw new Error('The anvil is busy. Collect what is on it first.'); check(r);
      if (c.ryo < r.fee) throw new Error(`The smith's fee is ${r.fee} ryo.`); pay(r.mats, 1); c.ryo -= r.fee;
      c.forge = { recipe: id, out: r.out, ready_at: new Date(Date.now() + (fast ? 5 : r.mins * 60) * 1000).toISOString() }; return {};
    },
    orderClaim() {
      const d = CR.orderDay(), o = CR.todaysOrder(ri, lv()); if (!o) throw new Error('No order today.'); if (c.order_day === d) throw new Error("You already filled today's order.");
      const have = (c.items || {})[o.recipe.out] || 0; if (have < 1) throw new Error(`You need 1 ${o.recipe.out} in your pouch.`);
      c.items = { ...c.items, [o.recipe.out]: have - 1 }; c.ryo = (c.ryo || 0) + o.ryo; c.order_day = d;
      return { order_done: { item: o.recipe.out, ryo: o.ryo }, craft_xp: o.xp, craft_up: addXp(o.xp) };
    },
    forgeCollect() {
      if (!c.forge) throw new Error('Nothing is on the anvil.'); if (new Date(c.forge.ready_at) > new Date()) throw new Error('Not ready yet.');
      const r = CR.RECIPE[c.forge.recipe]; c.owned_gear = [...(c.owned_gear || []), r.out]; c.forge = null;
      return { forged: r.out, craft_xp: r.xp, craft_up: addXp(r.xp) };
    },
  };
  return api;
}

// ---------- v0.20.0 daily rewards and achievements (offline mock of p30) ----------
export async function mockDaily() {
  const R = await import('./rewards.js');
  const c = JSON.parse(sessionStorage.getItem('mockChar')), d = new Date().toISOString().slice(0, 10);
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10), week = [1, 2, 3, 4, 5, 6, 7].map((i) => R.dailyReward(i, c.level, c.rank));
  if (c.daily_last === d && !new URLSearchParams(location.search).has('daily')) return { claimed: false, day: c.daily_day, week };
  const nd = c.daily_last === y || new URLSearchParams(location.search).has('daily') ? (c.daily_day || 0) % 7 + 1 : 1, r = R.dailyReward(nd, c.level, c.rank);
  c.ryo = (c.ryo || 0) + r.ryo; c.materials = c.materials || {}; for (const [k, n] of Object.entries(r.materials)) c.materials[k] = (c.materials[k] || 0) + n;
  c.daily_day = nd; c.daily_last = d; if (nd === 7) { c.badges = [...new Set([...(c.badges || []), 'devoted'])]; c.unseen = [...(c.unseen || []), 'devoted']; c.ryo += 1000; }
  sessionStorage.setItem('mockChar', JSON.stringify(c));
  return { claimed: true, day: nd, reward: r, week };
}
export async function mockAchievements() {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), R = await import('./rewards.js'), got = new Set(c.badges || []), add = [];
  const want = { rank_genin: c.rank !== 'Academy Student', rank_chunin: ['Chunin', 'Jonin'].includes(c.rank), rank_jonin: c.rank === 'Jonin', level_20: c.level >= 20, level_40: c.level >= 40,
    beast_tamer: (c.scrolls || []).some((x) => x.startsWith('summon_')), quest_1: Object.values(c.quests || {}).some((q) => q.done) };
  for (const [k, ok] of Object.entries(want)) if (ok && !got.has(k)) { got.add(k); add.push(k); c.ryo = (c.ryo || 0) + R.ACH[k].ryo; }
  const unseen = [...(c.unseen || []), ...add]; c.badges = [...got]; c.unseen = []; sessionStorage.setItem('mockChar', JSON.stringify(c));
  return { new: unseen.map((id) => ({ id, ryo: R.ACH[id] ? R.ACH[id].ryo : 0 })), ryo: c.ryo };
}

// ---------- v0.21.0 clans (offline mock of p33) ----------
export function mockClan(fn, a) {
  const c = JSON.parse(sessionStorage.getItem('mockChar')); let k = JSON.parse(sessionStorage.getItem('mockClan') || 'null');
  const save = () => { sessionStorage.setItem('mockClan', JSON.stringify(k)); sessionStorage.setItem('mockChar', JSON.stringify(c)); };
  const log = (t) => k.log.unshift({ at: new Date().toISOString(), text: t });
  const view = () => {
    if (!k) return { clan: null, invites: c.rank === 'Academy Student' ? [] : [{ clan: 'bot-clan', name: 'Hidden Lanterns', tag: 'LTN', emblem: 'moon', motto: 'We light the way', by: 'Ren', members: 6 }] };
    const goals = [{ id: 'fights', label: 'Win fights (missions, quests, lessons)', progress: 17, target: 20 + 5 * k.members.length, reward: 3000 },
      { id: 'quests', label: 'Win quest fights', progress: 2, target: 4 + k.members.length, reward: 3000 }, { id: 'bosses', label: 'Defeat lair bosses', progress: 0, target: 2, reward: 5000 }];
    return { clan: { id: k.id, name: k.name, tag: k.tag, emblem: k.emblem, motto: k.motto, bank: k.bank, banner_until: k.banner_until, size: k.members.length, max: 20 },
      me: k.members.find((m) => m.user_id === c.user_id).role, members: k.members, goals: goals.map((g) => ({ ...g, done: false })),
      week_ends: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10), log: k.log, invited: k.invited || [], ryo: c.ryo };
  };
  const me = { user_id: c.user_id, name: c.name, level: c.level, rank: c.rank, village: c.village, online: true };
  const bots = [['Ren', 14, 'Genin'], ['Aya', 27, 'Chunin'], ['Taro', 9, 'Genin']].map(([name, level, rank], i) => ({ user_id: 'bot' + i, name, level, rank, village: 'tide', role: i === 1 ? 'officer' : 'member', online: i === 0 }));
  if (fn === 'clan_leaderboard') { const mk = (i, name, tag, em, score) => ({ clan: i === 2 && k ? k.id : 'c' + i, name, tag, emblem: em, size: 8 + i, score }); const top = [mk(0, 'Crimson Leaf', 'CRL', 'leaf', 61), mk(1, 'Storm Crows', 'CRW', 'bolt', 44), mk(2, k ? k.name : 'Night Foxes', k ? k.tag : 'NFX', 'fox', 37), mk(3, 'Iron Tide', 'ITD', 'wave', 21)]; return { mine: k ? k.id : null, this_week: top, last_week: top.slice(0, 3), week_ends: new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10), prizes: [6000, 4000, 2000] }; }
  if (fn === 'clan_my') return view();
  if (fn === 'clan_create') {
    if (!['Chunin', 'Jonin'].includes(c.rank)) throw new Error('Only a Chunin or Jonin can found a clan.');
    if ((c.ryo || 0) < 10000) throw new Error(`Founding a clan costs 10,000 ryo. You have ${c.ryo}.`);
    if (!/^[A-Za-z0-9' -]{3,20}$/.test(a.p_name)) throw new Error('Clan names are 3-20 letters, numbers, spaces, hyphens or apostrophes.');
    if (!/^[A-Z0-9]{2,4}$/.test(a.p_tag)) throw new Error('The tag is 2-4 letters or numbers.');
    c.ryo -= 10000; k = { id: 'my-clan', name: a.p_name, tag: a.p_tag, emblem: a.p_emblem, motto: a.p_motto, bank: 0, members: [{ ...me, role: 'leader' }, ...bots], log: [] };
    log(`${c.name} founded the clan.`); save(); return view();
  }
  if (fn === 'clan_answer') {
    if (!a.p_accept) return { clan: null, invites: [] };
    k = { id: 'bot-clan', name: 'Hidden Lanterns', tag: 'LTN', emblem: 'moon', motto: 'We light the way', bank: 4200, members: [{ ...bots[1], role: 'leader' }, bots[0], bots[2], { ...me, role: 'member' }], log: [] };
    log(`${c.name} joined the clan.`); save(); return view();
  }
  if (!k) throw new Error('You are not in a clan.');
  const my = k.members.find((m) => m.user_id === c.user_id);
  if (fn === 'clan_invite') { if (my.role === 'member') throw new Error('Only the leader and officers can invite.'); k.invited = [...(k.invited || []), a.p_name]; log(`${c.name} invited ${a.p_name}.`); save(); return view(); }
  if (fn === 'clan_donate') { if (c.ryo < a.p_amount) throw new Error(`You only have ${c.ryo} ryo.`); c.ryo -= a.p_amount; k.bank += a.p_amount; log(`${c.name} donated ${a.p_amount} ryo.`); save(); return view(); }
  if (fn === 'clan_banner') { if (k.bank < 15000) throw new Error(`The War Banner costs 15,000 ryo from the clan bank. The bank has ${k.bank}.`); k.bank -= 15000; k.banner_until = new Date(Date.now() + 7 * 864e5).toISOString(); log(`${c.name} raised the War Banner.`); save(); return view(); }
  // v0.23.0 clan perks (mock of p42)
  if (fn === 'clan_perks') return { teahouse_until: k.teahouse_until || null, shrine: k.shrine || null, shrine_label: k.shrine ? G.BLOODLINES[k.shrine]?.label : null, tea_price: 12000, shrine_price: 20000,
    choices: Object.entries(G.BLOODLINES).filter(([, b]) => b.tier !== 'S').map(([id, b]) => ({ id, tier: b.tier, label: b.label })) };
  if (fn === 'clan_teahouse') { if (my.role === 'member') throw new Error('Only the leader and officers can open the Tea House.'); if (k.bank < 12000) throw new Error(`The Tea House costs 12,000 ryo from the clan bank. The bank has ${k.bank}.`); k.bank -= 12000; k.teahouse_until = new Date(Math.max(Date.now(), Date.parse(k.teahouse_until || 0)) + 7 * 864e5).toISOString(); log(`${c.name} opened the Tea House.`); save(); return { ...view(), perks: mockClan('clan_perks') }; }
  if (fn === 'clan_shrine') { if (my.role === 'member') throw new Error('Only the leader and officers can dedicate the shrine.'); if (k.bank < 20000) throw new Error(`The Bloodline Shrine costs 20,000 ryo from the clan bank. The bank has ${k.bank}.`); k.bank -= 20000; k.shrine = a.p_bloodline; log(`${c.name} dedicated the Bloodline Shrine.`); save(); return { ...view(), perks: mockClan('clan_perks') }; }
  if (fn === 'clan_manage') {
    const t = k.members.find((m) => m.user_id === a.p_user);
    if (a.p_action === 'kick') k.members = k.members.filter((m) => m !== t); else if (a.p_action === 'leader') { my.role = 'officer'; t.role = 'leader'; } else t.role = a.p_action === 'promote' ? 'officer' : 'member';
    log(`${c.name} changed ${t.name}: ${a.p_action}.`); save(); return view();
  }
  if (fn === 'clan_leave') { if (my.role === 'leader' && k.members.length > 1) throw new Error('Make another member leader first (Members tab), or remove everyone to close the clan.'); k = null; sessionStorage.removeItem('mockClan'); return view(); }
  if (fn === 'clan_public') return k && a.p_user === c.user_id ? { id: k.id, name: k.name, tag: k.tag, emblem: k.emblem, role: my.role, size: k.members.length } : null;
  throw new Error('Unknown clan request.');
}

// ---------- v0.23.0 invite a friend (offline mock of p36) ----------
export function mockInvite(fn, a) {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), save = () => sessionStorage.setItem('mockChar', JSON.stringify(c));
  if (fn === 'invite_join') {
    if (c.invited_by) return { ok: false, why: 'already' };
    if (c.rank !== 'Academy Student') return { ok: false, why: 'too_late' };
    if (String(a.p_name).toLowerCase() === String(c.name).toLowerCase()) return { ok: false, why: 'self' };
    c.invited_by = a.p_name; save(); return { ok: true, inviter: a.p_name, village: 'leaf' };
  }
  if (fn === 'invite_check') {
    if (!c.invited_by || c.invite_paid || c.rank === 'Academy Student' || c.trial) return { paid: false };
    c.invite_paid = true; c.ryo = (c.ryo || 0) + 500; save();
    return { paid: true, ryo: 500, inviter: c.invited_by, inviter_paid: true, total: c.ryo };
  }
  if (fn === 'invite_status') {
    const demo = new URLSearchParams(location.search).has('friends');
    return { name: c.name, trial: !!c.trial, invited_by: c.invited_by || null, cap: 10,
      friends: demo ? [{ name: 'Kaito', rank: 'Genin', level: 12, paid: true }, { name: 'Mirae', rank: 'Academy Student', level: 3, paid: false }] : [], paid: demo ? 1 : 0 };
  }
  return null;
}

// ---------- v0.23.0 daily bounties (offline mock of p38) ----------
function bountyState(c) {
  const day = new Date().toISOString().slice(0, 10), ri = Math.max(0, RANKS.indexOf(c.rank));
  const ok = MISSIONS.filter((m) => (m.min_rank || 0) === ri && m.min_level <= c.level);
  const more = MISSIONS.filter((m) => (m.min_rank || 0) < ri && m.min_level <= c.level).sort((a, b) => (b.min_rank || 0) - (a.min_rank || 0) || b.min_level - a.min_level);
  const ids = [...ok.slice(0, 3), ...more].slice(0, 3).map((m) => m.id);
  return { ids, done: c.bounty_day === day ? (c.bounty_done || []) : [], day };
}
export function mockWanted() {
  const open = new URLSearchParams(location.search).has('wanted');
  return { caught: open ? 5 : 3, need: 5, claimed: false, open, boss: { name: 'Crimson Fang Rokuro', level: 16, kit: 'swordsman', element: 'fire' }, resets: '2027-01-04' };
}
export function mockStartWanted(c) {
  const b = mockStartTower(c); b.state.mission = { id: 'wanted', name: 'Most Wanted: Crimson Fang Rokuro', grade: 'W', xp: 0, ryo: 0, description: 'Five posters caught, and now the big one.' };
  b.state.enemy.name = 'Crimson Fang Rokuro'; return b;
}
export function mockBounties() {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), b = bountyState(c);
  return { ids: b.ids, done: b.done, mult: 3 };
}


// v0.23.0 player homes (matches supabase/p47_player_homes.sql)
export function mockHome(tier) {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), price = [0, 1500, 8000, 30000, 80000, 200000, 500000, 1200000][tier];
  if (!price) throw new Error('Unknown home.');
  if (tier <= (c.home | 0)) throw new Error('You already have that home.');
  if (tier > (c.home | 0) + 1) throw new Error('Upgrade your home one step at a time.');
  if ((c.ryo || 0) < price) throw new Error(`Not enough ryo (needs ${price}).`);
  const now = enrich(c).energy;
  c.ryo -= price; c.home = tier; c.energy = now; c.energy_at = Date.now(); sessionStorage.setItem('mockChar', JSON.stringify(c));
  return { ...enrich(c), bought: tier, paid: price };
}

// ---------- v0.25.0 the Santa Claws Christmas quest (matches supabase/p52_santa_claws.sql) ----------
const xmasActive = () => !new URLSearchParams(location.search).has('noxmas');
const xmasX = (c) => { c.xmas = c.xmas || {}; const x = c.xmas; x.elves = x.elves || 0; x.cookies = x.cookies || 0; x.milk = x.milk || 0; x.canes = x.canes || { red: 0, green: 0 }; return x; };
const xmasXp = (c) => ((c.xmas || {}).xp_until || 0) > Date.now() ? 1.25 : 1;
function xmasAddCanes(c, red, green) { const x = xmasX(c); x.canes.red = Math.min(20, x.canes.red + red); x.canes.green = Math.min(20, x.canes.green + green); }
function xmasAfterWin(c, xm) {
  const x = xmasX(c);
  if (xm.what === 'elf') { if (x.elves >= 3) return { what: 'elf', elves: 3 }; x.elves++; const r = Math.random() < 0.5 ? 1 : 0; xmasAddCanes(c, r, 1 - r); return { what: 'elf', elves: x.elves, canes: { red: r, green: 1 - r } }; }
  if (x.done || !x.offered) return { what: 'santa', repeat: true };
  x.done = true; xmasAddCanes(c, 3, 3); c.owned_gear = c.owned_gear || []; if (!c.owned_gear.includes('santa_hat_2026')) c.owned_gear.push('santa_hat_2026');
  c.titles = c.titles || []; if (!c.titles.includes('Yuletide Hero')) c.titles.push('Yuletide Hero');
  return { what: 'santa', hat: true, title: 'Yuletide Hero', canes: { red: 3, green: 3 } };
}
function xmasInfoOf(c) {
  const x = xmasX(c), part = x.done ? 4 : x.offered ? 3 : x.elves >= 3 ? 2 : 1, now = Date.now();
  const trip = x.trip ? { kind: x.trip.kind, ends_at: new Date(x.trip.ends_at).toISOString() } : null;
  return { active: xmasActive(), now: new Date().toISOString(), starts: '2026-12-20', ends: '2027-01-06', ends_at: new Date('2027-01-07T00:00:00Z').toISOString(), part, elves: x.elves, cookies: x.cookies, milk: x.milk, need: 8,
    trip, done: !!x.done, canes: x.canes, xp_secs: Math.max(0, Math.ceil(((x.xp_until || 0) - now) / 1000)), regen_secs: Math.max(0, Math.ceil(((c.regen_until || 0) - now) / 1000)), regen_boost: (c.regen_until || 0) > now ? c.regen_boost || 0 : 0,
    hat: (c.owned_gear || []).includes('santa_hat_2026'), level: c.level, foe: G.xmasFoe(c.level, part >= 3) };
}
export function mockXmas(a) {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), op = typeof a === 'string' ? a : a.op, x = xmasX(c), save = () => sessionStorage.setItem('mockChar', JSON.stringify(c));
  if (op === 'info') return xmasInfoOf(c);
  if (!xmasActive()) throw new Error('The Santa Claws quest is only open until 6 January.');
  if (op === 'gather') {
    if (x.elves < 3) throw new Error('Find the three helper elves first.');
    if (x.offered) throw new Error('The treats are already out. Santa Claws is on his way!');
    let brought = null;
    if (x.trip) { if (x.trip.ends_at > Date.now()) throw new Error('You are already out.'); const n = 3 + Math.floor(Math.random() * 2); x[x.trip.kind] = Math.min(12, x[x.trip.kind] + n); brought = { kind: x.trip.kind, n }; x.trip = null; }
    if (a.kind) x.trip = { kind: a.kind, ends_at: Date.now() + (new URLSearchParams(location.search).has('fast') ? 3000 : 90000) };
    save(); return { ...xmasInfoOf(c), brought };
  }
  if (op === 'offer') { if (x.offered) throw new Error('The treats are already out.'); if (x.cookies < 8 || x.milk < 8) throw new Error('You need 8 cookies and 8 milk.'); x.offered = true; x.cookies -= 8; x.milk -= 8; save(); return xmasInfoOf(c); }
  if (op === 'cane') {
    if (!x.canes[a.kind]) throw new Error('You have none of those.');
    if (a.kind === 'red') { if ((c.regen_until || 0) > Date.now() && (c.regen_boost || 0) > 0.3) throw new Error('A stronger energy boost is already active. Keep the candy cane for later.'); c.regen_boost = 0.3; c.regen_until = Date.now() + 30 * 60e3; }
    else x.xp_until = Math.max(Date.now(), x.xp_until || 0) + 30 * 60e3;
    x.canes[a.kind]--; save(); return { ...enrich(c), xmas_info: xmasInfoOf(c) };
  }
  throw new Error('Unknown request.');
}
export function mockStartXmas(c, what) {
  if (!xmasActive()) throw new Error('The Santa Claws quest is only open until 6 January.');
  const x = enrich(c), xs = xmasX(c), boss = what === 'santa';
  if (xs.done) throw new Error('You already beat Santa Claws this year!');
  if (boss && !xs.offered) throw new Error('Santa Claws has not come out yet. Leave out the cookies and milk first.');
  if (!boss && xs.elves >= 3) throw new Error('You found all three helper elves.');
  const f = G.xmasFoe(c.level, boss), nm = boss ? 'Santa Claws' : ['Jingle', 'Tinsel', 'Nutmeg'][xs.elves] + ' the Helper Elf';
  const look = boss ? { hairStyle: 3, hair: 7, skin: 1, outfit: 3, band: 2, bandSpot: 3 } : [{ hairStyle: 1, hair: 3, skin: 2, outfit: 4, band: 2, bandSpot: 3 }, { hairStyle: 2, hair: 5, skin: 0, outfit: 4, band: 2, bandSpot: 3 }, { hairStyle: 4, hair: 1, skin: 3, outfit: 4, band: 2, bandSpot: 3 }][xs.elves];
  const m = { id: boss ? 'xm3' : 'xm1', xp: 0, ryo: 0, kind: 'quest' }, el = boss ? 'water' : null;
  const st = { php: x.hp_max, pmax: x.hp_max, pst: x.stamina_max, pstmax: x.stamina_max, pch: x.chakra_max, pchmax: x.chakra_max,
    foe: { hp: f.hp, atk: f.atk, def: f.def, kit: f.kit, element: el, level: f.level }, enemy: { name: nm, kind: 'ninja', level: f.level, look, element: el },
    mission: { id: m.id, name: boss ? 'Santa Claws' : 'Helper Elf Hunt', grade: 'Q', xp: 0, ryo: 0, description: boss ? 'Cookies and milk sit by the fire. A figure in red drops from the chimney, claws gleaming. "Ho. Ho. HO!"' : 'A helper elf is scurrying about with a sack of gifts. Catch it before it gets away!' },
    xmas: { what, n: xs.elves + 1, xp: f.xp, ryo: f.ryo } };
  return hexInit(c, { id: 'b' + Date.now(), status: 'active', state: st, m });
}

// ---------- v0.39.0 sensei and students (offline mock of p80) ----------
export function mockSensei(fn, a) {
  const c = JSON.parse(sessionStorage.getItem('mockChar')), save = () => sessionStorage.setItem('mockChar', JSON.stringify(c));
  const demo = new URLSearchParams(location.search).get('sensei'); // ?sensei=jonin shows a Jonin with students, ?sensei=genin a Genin with a sensei
  const st = () => {
    if (demo === 'jonin') return { rank: 'Jonin', level: 40, cap: 3, trial: false, sensei: null, asked: null, lesson_done: false, lesson_xp: 5, grads: 1,
      students: [{ name: 'Kaito', level: 9, rank: 'Genin', lesson_done: true }, { name: 'Mirae', level: 4, rank: 'Genin', lesson_done: false }], requests: [{ name: 'Daichi', level: 6 }] };
    return { rank: c.rank === 'Academy Student' ? c.rank : (demo === 'genin' ? 'Genin' : c.rank), level: c.level, cap: 3, trial: !!c.trial,
      sensei: demo === 'genin' || c.sensei ? { name: c.sensei || 'Master Haru', level: 41 } : null, asked: c.sensei_asked || null, lesson_done: !!c.lesson_done, lesson_xp: 42, students: [], requests: [], grads: 0 };
  };
  if (fn === 'sensei_status') return st();
  if (fn === 'sensei_request') { c.sensei_asked = a.p_name; save(); return st(); }
  if (fn === 'sensei_leave') { c.sensei_asked = null; c.sensei = null; save(); return st(); }
  if (fn === 'sensei_lesson') { c.lesson_done = true; save(); return { lesson: { xp: 42, leveled: 0 } }; }
  if (fn === 'sensei_check') return { graduated: false };
  return st();
}

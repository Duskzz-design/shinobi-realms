// Shinobi Realms tactical combat engine. Pure functions, shared by the browser and the server.
// Hex grid (odd-r offset), action points, ranges, areas, elements, buffs/debuffs, simple AI.
export const GW = 9, GH = 7;
export const ELEMENTS = ['fire', 'wind', 'lightning', 'earth', 'water'];
export const ELEMENT_INFO = {
  fire: { label: 'Fire', icon: '🔥', color: '#e8542c' }, wind: { label: 'Wind', icon: '🌪️', color: '#4cbf8c' },
  lightning: { label: 'Lightning', icon: '⚡', color: '#e8c22c' }, earth: { label: 'Earth', icon: '🪨', color: '#9a6a3a' },
  water: { label: 'Water', icon: '💧', color: '#3a8fd0' },
};
// each element beats the next one in the list (CEO confirmed 15 Dec 2026): fire beats wind, wind beats lightning, lightning beats earth, earth beats water, water beats fire
export function elementMult(att, def) {
  if (!att || !def) return 1;
  const i = ELEMENTS.indexOf(att), j = ELEMENTS.indexOf(def);
  if ((i + 1) % 5 === j) return 1.25;
  if ((j + 1) % 5 === i) return 0.8;
  return 1;
}
export const STATUS = {
  atk_up: { label: 'Power up', icon: '⬆️', good: true }, def_up: { label: 'Armour', icon: '🛡️', good: true }, speed_up: { label: 'Haste', icon: '💨', good: true },
  focus_up: { label: 'Keen eye', icon: '🎯', good: true }, regen: { label: 'Regenerate', icon: '💚', good: true },
  burn: { label: 'Burning', icon: '🔥' }, poison: { label: 'Poisoned', icon: '☠️' }, slow: { label: 'Slowed', icon: '🐌' }, root: { label: 'Rooted', icon: '🌿' },
  stun: { label: 'Stunned', icon: '💫' }, confuse: { label: 'Confused', icon: '🌀' }, weaken: { label: 'Weakened', icon: '⬇️' }, armor_break: { label: 'Armour broken', icon: '💔' },
  sub: { label: 'Substitution ready', icon: '🪵', good: true }, steady: { label: 'Steadfast (cannot be stunned)', icon: '🧘', good: true },
  // v0.19.0
  silence: { label: 'Silenced (no chakra jutsu)', icon: '🤐' }, taunt: { label: 'Provoking (enemies attack you)', icon: '😤', good: true }, mark: { label: 'Marked (takes 20% more damage)', icon: '🎯' }, shield: { label: 'Water Barrier', icon: '🫧', good: true },
};
// PvP fairness: no debuff lands more than 75% of the time, and a stunned ninja can't be stunned again straight away
export const DEBUFF_CAP = 0.75;
export const SUB_STEP = 1; // v0.52.0: Substitution / Phantom Double move you at most this many hexes (was 3)
export const STEADY_TURNS = 3; // v0.52.0: after a stun you can't be stunned again for your next two real turns (was one)
export const STUN_CAP = 0.5; // v0.20.0: no stun lands more than half the time
export const DOT = { burn: 0.045, poison: 0.0375 }; // fallback only: share of max health a turn when no hit set the amount
export const DOT_HIT = { burn: 0.15, poison: 0.12 }; // v0.20.0: a burn/poison deals this share of the hit that caused it, each turn
export const DEBUFFS = ['burn', 'poison', 'slow', 'root', 'weaken', 'confuse', 'armor_break', 'silence', 'mark'];
export const BUFFS = ['atk_up', 'def_up', 'speed_up', 'focus_up', 'regen', 'sub', 'shield', 'taunt'];
const E = (k, turns, chance = 1, on = 'target') => ({ k, turns, chance, on });
const J = (o) => ({ ap: 3, stamina: 0, chakra: 0, range: [1, 1], aoe: 0, power: 0, acc: 0.92, crit: 0.05, target: 'enemy', effects: [], heal: 0, element: null, bloodline: null, ...o });
// style: taijutsu | bukijutsu | ninjutsu | genjutsu | bloodline | none ; tier 0..3 = Academy..Jonin
export const MOVES = {
  // Taijutsu (STR main, AGI secondary)
  palm: J({ name: 'Palm Strike', style: 'taijutsu', tier: 0, ap: 2, stamina: 4, power: 14, acc: 0.95, desc: 'A quick close-range blow.' }),
  whirl: J({ name: 'Whirlwind Kick', style: 'taijutsu', tier: 1, ap: 3, stamina: 8, power: 18, aoe: 1, range: [0, 0], target: 'hex', desc: 'Spin and hit every enemy next to you.' }),
  gate: J({ name: 'Inner Gate', style: 'taijutsu', tier: 2, ap: 2, stamina: 14, target: 'self', effects: [E('atk_up', 2), E('speed_up', 2)], desc: 'Unlock hidden strength: more damage and +2 AP for 2 turns.' }),
  ironbody: J({ name: 'Iron Body Rush', style: 'taijutsu', tier: 3, ap: 4, stamina: 20, chakra: 4, power: 48, crit: 0.12, effects: [E('stun', 1, 0.35)], desc: 'A crushing charge that may stun.' }),
  // Bukijutsu (AGI main, STR secondary)
  kunai: J({ name: 'Kunai Throw', style: 'bukijutsu', tier: 0, ap: 2, stamina: 3, range: [1, 3], power: 13, acc: 0.97, crit: 0.15, desc: 'Reliable thrown blade. Often critical.' }),
  shuriken: J({ name: 'Shuriken Storm', style: 'bukijutsu', tier: 1, ap: 3, stamina: 6, range: [2, 4], power: 20, crit: 0.18, effects: [E('armor_break', 2, 0.3)], desc: 'Long-range spray of stars that can break armour.' }),
  tag: J({ name: 'Explosive Tag', style: 'bukijutsu', tier: 2, ap: 3, stamina: 6, chakra: 4, range: [2, 3], aoe: 1, target: 'hex', power: 30, acc: 0.9, effects: [E('burn', 2, 0.4)], desc: 'Throw a tag that explodes in an area.' }),
  venomblade: J({ name: 'Venom Blade Dance', style: 'bukijutsu', tier: 3, ap: 4, stamina: 12, chakra: 4, power: 44, crit: 0.25, effects: [E('poison', 2, 0.6)], desc: 'Poisoned twin blades at close range.' }),
  // Genjutsu (WIL main, INT secondary)
  mist: J({ name: 'Mist Veil', style: 'genjutsu', tier: 0, ap: 2, chakra: 8, range: [1, 4], power: 6, acc: 1, effects: [E('confuse', 2)], desc: 'Confuses the target: their attacks often miss.' }),
  petal: J({ name: 'Petal Illusion', style: 'genjutsu', tier: 1, ap: 3, chakra: 12, range: [1, 3], power: 16, acc: 0.95, effects: [E('stun', 1, 0.2)], desc: 'Swirling petals may freeze them for a turn.' }),
  fear: J({ name: 'Fear Mirage', style: 'genjutsu', tier: 2, ap: 3, chakra: 16, range: [1, 4], power: 14, acc: 0.95, effects: [E('weaken', 2), E('slow', 2)], desc: 'Terror weakens their attacks and slows them.' }),
  mirror: J({ name: 'Mirror World', style: 'genjutsu', tier: 3, ap: 4, chakra: 24, range: [1, 5], power: 36, acc: 0.95, effects: [E('confuse', 2, 0.7), E('stun', 1, 0.2)], desc: 'They fight their own reflection.' }),
  // Ninjutsu by element (INT main, WIL secondary)
  ember: J({ name: 'Ember Shot', style: 'ninjutsu', element: 'fire', tier: 0, ap: 3, chakra: 9, range: [1, 4], power: 26, effects: [E('burn', 2, 0.25)], desc: 'A fireball that may set them alight.' }),
  firewall: J({ name: 'Flame Wall', style: 'ninjutsu', element: 'fire', tier: 1, ap: 3, chakra: 14, range: [2, 4], aoe: 1, target: 'hex', power: 27, effects: [E('burn', 2, 0.6)], desc: 'A wall of fire burns an area.' }),
  blaze: J({ name: 'Blazing Spirit', style: 'ninjutsu', element: 'fire', tier: 2, ap: 2, chakra: 16, target: 'self', effects: [E('atk_up', 4)], desc: 'Your chakra burns hotter: more damage for 4 turns.' }),
  inferno: J({ name: 'Inferno Dragon', style: 'ninjutsu', element: 'fire', tier: 3, ap: 4, chakra: 28, range: [2, 5], aoe: 1, target: 'hex', power: 56, effects: [E('burn', 2, 0.6)], desc: 'A dragon of flame engulfs an area.' }),
  gale: J({ name: 'Gale Blade', style: 'ninjutsu', element: 'wind', tier: 0, ap: 2, chakra: 8, range: [1, 3], power: 18, crit: 0.2, desc: 'A razor of wind. Cheap and often critical.' }),
  tailwind: J({ name: 'Tailwind', style: 'ninjutsu', element: 'wind', tier: 1, ap: 1, chakra: 12, target: 'self', effects: [E('speed_up', 1)], desc: '+2 AP on your next turn.' }),
  vacuum: J({ name: 'Vacuum Shot', style: 'ninjutsu', element: 'wind', tier: 2, ap: 3, chakra: 16, range: [2, 6], power: 38, effects: [E('armor_break', 2, 0.5)], desc: 'Long-range shot that breaks armour.' }),
  tempest: J({ name: 'Tempest', style: 'ninjutsu', element: 'wind', tier: 3, ap: 3, chakra: 26, range: [1, 4], aoe: 1, target: 'hex', power: 62, effects: [E('slow', 2, 0.8)], desc: 'A storm that cuts and slows an area.' }),
  spark: J({ name: 'Spark Needle', style: 'ninjutsu', element: 'lightning', tier: 0, ap: 3, chakra: 10, range: [1, 4], power: 20, effects: [E('stun', 1, 0.12)], desc: 'A jolt that may stun.' }),
  cloak: J({ name: 'Thunder Cloak', style: 'ninjutsu', element: 'lightning', tier: 1, ap: 2, chakra: 14, target: 'self', effects: [E('focus_up', 3)], desc: 'Sharper senses: more accuracy and more crits for 3 turns.' }),
  chain: J({ name: 'Chain Bolt', style: 'ninjutsu', element: 'lightning', tier: 2, ap: 3, chakra: 18, range: [1, 5], power: 42, effects: [E('stun', 1, 0.05)], desc: 'Lightning arcs to the target. Rarely stuns.' }),
  heavenspear: J({ name: "Heaven's Spear", style: 'ninjutsu', element: 'lightning', tier: 3, ap: 4, chakra: 28, range: [2, 6], power: 64, crit: 0.12, desc: 'A spear of lightning from the sky.' }),
  stonefist: J({ name: 'Stone Fist', style: 'ninjutsu', element: 'earth', tier: 0, ap: 2, chakra: 8, range: [1, 2], power: 17, effects: [E('slow', 1, 0.4)], desc: 'A rock-clad punch that may slow.' }),
  rockarmor: J({ name: 'Rock Armour', style: 'ninjutsu', element: 'earth', tier: 1, ap: 2, chakra: 12, target: 'self', effects: [E('def_up', 4)], desc: 'Take much less damage for 4 turns.' }),
  swamp: J({ name: 'Mud Swamp', style: 'ninjutsu', element: 'earth', tier: 2, ap: 3, chakra: 16, range: [1, 4], aoe: 1, target: 'hex', power: 20, effects: [E('root', 2), E('slow', 2)], desc: 'Ground turns to mud: rooted and slowed.' }),
  mountain: J({ name: 'Mountain Crush', style: 'ninjutsu', element: 'earth', tier: 3, ap: 4, chakra: 28, range: [1, 4], aoe: 1, target: 'hex', power: 54, effects: [E('stun', 1, 0.4)], desc: 'A boulder rain that may stun.' }),
  bullet: J({ name: 'Water Bullet', style: 'ninjutsu', element: 'water', tier: 0, ap: 3, chakra: 9, range: [1, 4], power: 20, effects: [E('weaken', 1, 0.3)], desc: 'A pressurised shot that may weaken.' }),
  tide: J({ name: 'Healing Tide', style: 'ninjutsu', element: 'water', tier: 1, ap: 3, chakra: 16, target: 'self', heal: 0.22, effects: [E('regen', 2)], desc: 'Heal 22% now, then a little each turn.' }),
  prison: J({ name: 'Water Prison', style: 'ninjutsu', element: 'water', tier: 2, ap: 3, chakra: 18, range: [1, 3], power: 28, effects: [E('root', 2), E('stun', 1, 0.3)], desc: 'Trap them in a sphere of water.' }),
  wave: J({ name: 'Great Wave', style: 'ninjutsu', element: 'water', tier: 3, ap: 4, chakra: 26, range: [1, 4], aoe: 1, target: 'hex', power: 50, effects: [E('weaken', 2, 0.7)], desc: 'A crashing wave that weakens all it hits.' }),
  // ---- v0.23.0 (12 Dec 2026): team roles for boss raids (tank and healer) ----
  provoke: J({ name: 'Provoke', style: 'taijutsu', tier: 1, ap: 2, stamina: 10, target: 'self', effects: [E('taunt', 2), E('def_up', 1)], desc: 'Shout a challenge: enemies must attack you for 2 turns, and you brace to take less damage. For tanking bosses so your team can strike.' }),
  mendlight: J({ name: 'Mending Light', style: 'ninjutsu', tier: 1, ap: 3, chakra: 16, range: [0, 3], target: 'ally', heal: 0.16, effects: [E('regen', 2)], desc: 'Medical ninjutsu any ninja can learn: heal yourself or a teammate up to 3 hexes away by 16%, then a little each turn. Heals more as you master it (+8% per level).' }),
  warcry: J({ name: 'Battle Cry', style: 'taijutsu', tier: 2, ap: 2, stamina: 12, range: [0, 3], target: 'ally', effects: [E('atk_up', 2)], desc: 'A rallying shout: you or a teammate up to 3 hexes away deal 30% more damage for 2 turns. The damage role\'s partner for tanks and healers in boss raids.' }),
  // ---- v0.23.0 (12 Dec 2026): more depth for duels: area, control and burst (no stuns) ----
  shadowplay: J({ name: 'Shadow Theatre', style: 'genjutsu', tier: 3, ap: 4, chakra: 24, range: [1, 4], aoe: 1, target: 'hex', power: 34, acc: 0.95, effects: [E('weaken', 2, 0.6), E('confuse', 1, 0.35)], desc: 'Puppets of shadow dance through an area: everyone caught is weakened and may be confused.' }),
  legsweep: J({ name: 'Leg Sweep', style: 'taijutsu', tier: 2, ap: 2, stamina: 10, power: 20, effects: [E('slow', 1, 0.5)], desc: 'Knock their legs out: may slow them for a turn (-2 AP).' }),
  needles: J({ name: 'Thousand Needles', style: 'bukijutsu', tier: 3, ap: 4, stamina: 14, chakra: 4, range: [1, 4], power: 20, hits: 3, crit: 0.15, desc: 'A storm of senbon: three quick hits (power 20 each) from range, each can crit.' }),
  // ---- v0.32.0 (15 Dec 2026): 7 more jutsu, no stuns ----
  // ---- v0.36.0 (16 Dec 2026): 5 more element jutsu, no stuns ----
  fireblossom: J({ name: 'Fire Blossoms', style: 'ninjutsu', element: 'fire', tier: 2, ap: 3, chakra: 18, range: [2, 4], power: 14, hits: 3, effects: [E('burn', 2, 0.3)], desc: 'Three small fireballs from range. Each may set them alight.' }),
  flamebomb: J({ name: 'Flame Burst', style: 'ninjutsu', element: 'fire', tier: 2, ap: 4, chakra: 22, range: [1, 4], aoe: 1, target: 'hex', power: 26, effects: [E('burn', 2, 0.4)], desc: 'A ball of fire that bursts over an area and may set everyone alight.' }),
  chakrapalm: J({ name: 'Chakra Palm', style: 'ninjutsu', tier: 1, ap: 2, chakra: 10, range: [1, 2], power: 18, acc: 0.95, desc: 'A palm strike wrapped in raw chakra. Close range, cheap, and any Genin can learn it, whatever their element.' }),
  chakrashot: J({ name: 'Chakra Shot', style: 'ninjutsu', tier: 1, ap: 3, chakra: 12, range: [2, 4], power: 26, acc: 0.92, desc: 'Fire a ball of raw chakra across the field. Any Genin can learn it, whatever their element.' }),
  chakrapulse: J({ name: 'Chakra Pulse', style: 'ninjutsu', tier: 2, ap: 4, chakra: 20, range: [0, 0], aoe: 2, target: 'hex', power: 27, acc: 0.95, desc: 'A pulse of raw chakra bursts out from you. Any Chunin can learn it, whatever their element.' }),
  windscythe: J({ name: 'Wind Scythe', style: 'ninjutsu', element: 'wind', tier: 1, ap: 3, chakra: 12, range: [1, 3], power: 20, crit: 0.25, desc: 'A curved blade of wind with a high chance to crit.' }),
  rockspear: J({ name: 'Rock Spear', style: 'ninjutsu', element: 'earth', tier: 2, ap: 3, chakra: 16, range: [1, 3], power: 31, effects: [E('armor_break', 2, 0.3)], desc: 'A spear of stone that may break armour.' }),
  rainspear: J({ name: 'Rain Spear', style: 'ninjutsu', element: 'water', tier: 1, ap: 3, chakra: 13, range: [2, 4], power: 29, desc: 'A lance of rain from a distance.' }),
  stormpalm: J({ name: 'Thunder Palm', style: 'ninjutsu', element: 'lightning', tier: 2, ap: 3, chakra: 16, range: [1, 2], power: 34, crit: 0.1, effects: [E('weaken', 1, 0.3)], desc: 'A crackling palm strike that may weaken.' }),
  lowkick: J({ name: 'Low Kick', style: 'taijutsu', tier: 0, ap: 2, stamina: 4, power: 12, acc: 0.95, effects: [E('slow', 1, 0.3)], desc: 'A quick kick at the knees. May slow.' }),
  heel: J({ name: 'Crushing Heel', style: 'taijutsu', tier: 2, ap: 3, stamina: 12, power: 30, effects: [E('armor_break', 2, 0.5)], desc: 'A heel drop that may break their armour.' }),
  smokebomb: J({ name: 'Smoke Bomb', style: 'bukijutsu', tier: 1, ap: 2, stamina: 6, range: [1, 3], aoe: 1, target: 'hex', power: 6, acc: 0.95, effects: [E('confuse', 1, 0.5)], desc: 'A burst of smoke over an area. May confuse everyone in it (they miss more).' }),
  wiresnare: J({ name: 'Wire Snare', style: 'bukijutsu', tier: 2, ap: 3, stamina: 8, range: [2, 4], power: 14, effects: [E('root', 2, 0.6)], desc: 'Throw ninja wire that may pin their feet for 2 turns.' }),
  phantom: J({ name: 'Phantom Double', style: 'genjutsu', tier: 1, ap: 2, chakra: 14, target: 'self', cd: 3, effects: [E('sub', 3)], desc: 'An illusory double takes the next hit meant for you, and you reappear away from the attacker.' }),
  dreamdrain: J({ name: 'Dream Drain', style: 'genjutsu', tier: 2, ap: 3, chakra: 16, range: [1, 4], power: 24, acc: 0.95, drain: 0.4, desc: 'Feed on their dreams: you heal for 40% of the damage.' }),
  hellview: J({ name: 'Hell Viewing', style: 'genjutsu', tier: 3, ap: 4, chakra: 26, range: [1, 5], power: 40, acc: 0.95, effects: [E('weaken', 2, 0.6), E('silence', 2, 0.4)], desc: 'A vision of hell: weakens them and may seal their chakra.' }),
  // ---- v0.39.0 (17 Dec 2026): 8 more Jonin jutsu, none stun ----
  starkick: J({ name: 'Falling Star Kick', style: 'taijutsu', tier: 3, ap: 4, stamina: 18, range: [1, 4], power: 50, dash: true, effects: [E('armor_break', 2, 0.35)], desc: 'Leap up to 4 hexes and crash down on an enemy. May break armour.' }),
  shadowstar: J({ name: 'Shadow Shuriken', style: 'bukijutsu', tier: 3, ap: 4, stamina: 14, chakra: 4, range: [2, 5], power: 27, hits: 2, crit: 0.2, effects: [E('mark', 2, 0.5)], desc: 'Two shuriken that hide in each other\'s shadow, from range. Each can crit; may mark the target.' }),
  soulwither: J({ name: 'Soul Wither', style: 'genjutsu', tier: 3, ap: 4, chakra: 24, range: [1, 4], power: 34, acc: 0.95, drain: 0.3, effects: [E('weaken', 2, 0.5)], desc: 'Drain their spirit: you heal for 30% of the damage, and they may be weakened.' }),
  crimsonlotus: J({ name: 'Crimson Lotus', style: 'ninjutsu', element: 'fire', tier: 3, ap: 3, chakra: 24, range: [1, 3], power: 41, effects: [E('burn', 3, 0.5)], desc: 'A blooming flower of flame that burns for 3 turns.' }),
  galebarrage: J({ name: 'Gale Barrage', style: 'ninjutsu', element: 'wind', tier: 3, ap: 4, chakra: 24, range: [1, 4], power: 22, hits: 3, crit: 0.15, desc: 'Three slicing gusts, each can crit.' }),
  quakefist: J({ name: 'Quake Fist', style: 'ninjutsu', element: 'earth', tier: 3, ap: 3, chakra: 24, range: [1, 2], power: 39, effects: [E('armor_break', 2, 0.5), E('slow', 1, 0.4)], desc: 'The ground splits under a mighty punch: may break armour and slow.' }),
  waterdragon: J({ name: 'Water Dragon', style: 'ninjutsu', element: 'water', tier: 3, ap: 4, chakra: 26, range: [2, 5], power: 52, effects: [E('weaken', 2, 0.5)], desc: 'A dragon of water strikes from afar and may weaken.' }),
  lightningblade: J({ name: 'Lightning Blade', style: 'ninjutsu', element: 'lightning', tier: 3, ap: 3, chakra: 26, range: [1, 1], power: 56, crit: 0.2, desc: 'A hand crackling with lightning: huge damage, at melee range only.' }),
  // ---- v0.19.0 (8 Dec 2026): new techniques with new mechanics ----
  dynamic: J({ name: 'Dynamic Entry', style: 'taijutsu', tier: 1, ap: 3, stamina: 8, range: [1, 4], power: 18, dash: true, effects: [E('slow', 1, 0.3)], desc: 'Leap up to 4 hexes to an enemy and kick them as you land. May slow.' }),
  lotus: J({ name: 'Hidden Lotus', style: 'taijutsu', tier: 3, ap: 4, stamina: 22, chakra: 6, power: 16, hits: 4, crit: 0.12, recoil: 0.05, desc: 'Four lightning-fast blows (power 16 each). The strain costs you 5% of your health.' }),
  markshot: J({ name: "Hunter's Mark", style: 'bukijutsu', tier: 1, ap: 2, stamina: 5, range: [1, 5], power: 14, acc: 0.98, effects: [E('mark', 3, 1)], desc: 'A tagged needle marks the target: they take 20% more damage for 3 turns.' }),
  chainsickle: J({ name: 'Chain Sickle', style: 'bukijutsu', tier: 2, ap: 3, stamina: 8, range: [2, 4], power: 32, pull: 2, effects: [E('slow', 1, 0.4)], desc: 'Hook them with a chain and drag them up to 2 hexes towards you.' }),
  nightmare: J({ name: 'Nightmare Seal', style: 'genjutsu', tier: 2, ap: 3, chakra: 16, range: [1, 4], power: 18, acc: 0.95, effects: [E('silence', 2, 0.7)], desc: 'A waking nightmare seals their chakra: no chakra jutsu for 2 turns.' }),
  risingkick: J({ name: 'Rising Dragon Kick', style: 'taijutsu', tier: 2, ap: 3, stamina: 14, power: 33, crit: 0.15, desc: 'An upward kick with a high chance of a critical hit.' }),
  twinpalm: J({ name: 'Twin Palm Strike', style: 'taijutsu', tier: 2, ap: 2, stamina: 10, power: 21, effects: [E('weaken', 2, 0.4)], desc: 'Two quick palms that may sap their strength.' }),
  kunairain: J({ name: 'Kunai Rain', style: 'bukijutsu', tier: 2, ap: 4, stamina: 14, range: [1, 4], aoe: 1, target: 'hex', power: 22, desc: 'Throw a volley of kunai over a small area.' }),
  poisonneedles: J({ name: 'Poison Needles', style: 'bukijutsu', tier: 2, ap: 3, stamina: 8, range: [2, 5], power: 18, effects: [E('poison', 2, 0.6)], desc: 'Long-range needles that may poison.' }),
  mirrormaze: J({ name: 'Mirror Maze', style: 'genjutsu', tier: 2, ap: 3, chakra: 16, range: [1, 4], power: 16, acc: 0.95, effects: [E('confuse', 1, 0.5)], desc: 'Endless reflections that may confuse them.' }),
  sleepmist: J({ name: 'Sleeping Mist', style: 'genjutsu', tier: 2, ap: 3, chakra: 20, range: [1, 4], aoe: 1, target: 'hex', power: 22, acc: 0.95, effects: [E('slow', 2, 0.6)], desc: 'A drowsy mist over an area that may slow everyone in it.' }),
  phoenix: J({ name: 'Phoenix Flowers', style: 'ninjutsu', element: 'fire', tier: 1, ap: 3, chakra: 12, range: [1, 4], power: 8, hits: 3, effects: [E('burn', 2, 0.15)], desc: 'Three small fireballs (power 8 each). Each one may burn.' }),
  cyclone: J({ name: 'Cyclone Push', style: 'ninjutsu', element: 'wind', tier: 2, ap: 3, chakra: 16, range: [1, 3], power: 32, push: 2, desc: 'A blast of wind hurls them 2 hexes away. Slamming into a rock or a ninja hurts extra.' }),
  static: J({ name: 'Static Field', style: 'ninjutsu', element: 'lightning', tier: 2, ap: 3, chakra: 16, range: [1, 4], aoe: 1, target: 'hex', power: 22, effects: [E('silence', 1, 0.25)], desc: 'Crackling static over an area. May seal their chakra for a turn.' }),
  earthwall: J({ name: 'Earth Wall', style: 'ninjutsu', element: 'earth', tier: 2, ap: 2, chakra: 14, range: [1, 3], target: 'hex', wall: 3, desc: 'Raise a wall of up to three rocks for 3 turns. Blocks movement and ranged attacks.' }),
  watershield: J({ name: 'Water Barrier', style: 'ninjutsu', element: 'water', tier: 2, ap: 2, chakra: 16, target: 'self', shield: 0.07, effects: [E('shield', 3)], desc: 'A swirling barrier soaks up damage worth 7% of your health for 3 turns.' }),
  // summoning contracts (signed at the Library after the Summoning Trials quest line): call a beast that fights beside you
  summon_hound: J({ name: 'Summon: Ninja Hound', style: 'summon', scroll: true, summon: 'hound', tier: 2, ap: 4, chakra: 28, target: 'self', cd: 7, desc: 'A swift tracker hound. Pounces from 2 hexes and slows its prey. Stays 4 turns.' }),
  summon_boar: J({ name: 'Summon: War Boar', style: 'summon', scroll: true, summon: 'boar', tier: 2, ap: 4, chakra: 28, target: 'self', cd: 7, desc: 'A huge armoured boar that soaks up hits and can stun with its tusks. Stays 4 turns.' }),
  summon_serpent: J({ name: 'Summon: Great Serpent', style: 'summon', scroll: true, summon: 'serpent', tier: 2, ap: 4, chakra: 28, target: 'self', cd: 7, desc: 'A giant snake that coils around enemies to slow them or pin them in place. Stays 4 turns.' }),
  summon_cow: J({ name: 'Summon: Taunting Cow', style: 'summon', scroll: true, summon: 'cow', tier: 2, ap: 4, chakra: 28, target: 'self', cd: 7, desc: 'A sturdy cow that bellows to taunt enemies into attacking it, then soaks up the hits. Stays 4 turns.' }),
  summon_cat: J({ name: 'Summon: Shadow Cat', style: 'summon', scroll: true, summon: 'cat', tier: 2, ap: 4, chakra: 28, target: 'self', cd: 7, desc: 'A sleek shadow cat that hits hard, often critically, and breaks armour. Stays 4 turns.' }),
  // v0.53.0: each animal comes in three tiers (contract 1 = level 15 quest, 2 = level 30 quest, 3 = level 50 Jonin quest). Tier 2 and 3 beasts are bigger, hit harder and stay longer.
  summon_cow2: J({ name: 'Summon: Highland Bull', style: 'summon', scroll: true, summon: 'cow2', tier: 2, ap: 4, chakra: 36, target: 'self', cd: 7, desc: 'A shaggy highland bull with a bigger bellow and a much thicker hide. Taunts enemies and tanks. Stays 5 turns.' }),
  summon_cow3: J({ name: 'Summon: Golden Ox', style: 'summon', scroll: true, summon: 'cow3', tier: 2, ap: 4, chakra: 46, target: 'self', cd: 7, desc: 'A golden ox of legend. No enemy can ignore its bellow and almost nothing hurts it. Stays 6 turns.' }),
  summon_hound2: J({ name: 'Summon: Ember Hound', style: 'summon', scroll: true, summon: 'hound2', tier: 2, ap: 4, chakra: 36, target: 'self', cd: 7, desc: 'A fire-maned hound, faster and fiercer than the Ninja Hound. Pounces and slows its prey. Stays 5 turns.' }),
  summon_hound3: J({ name: 'Summon: Storm Hound', style: 'summon', scroll: true, summon: 'hound3', tier: 2, ap: 4, chakra: 46, target: 'self', cd: 7, desc: 'A giant hound crackling with lightning. The strongest hunter of the pack. Stays 6 turns.' }),
  summon_boar2: J({ name: 'Summon: Ironhide Boar', style: 'summon', scroll: true, summon: 'boar2', tier: 2, ap: 4, chakra: 36, target: 'self', cd: 7, desc: 'A boar in plates of iron-hard hide. Soaks up even more hits and can stun with its tusks. Stays 5 turns.' }),
  summon_boar3: J({ name: 'Summon: Titan Boar', style: 'summon', scroll: true, summon: 'boar3', tier: 2, ap: 4, chakra: 46, target: 'self', cd: 7, desc: 'A mountain of a boar that shrugs off blows and crushes what it charges. Stays 6 turns.' }),
  summon_serpent2: J({ name: 'Summon: Venom Serpent', style: 'summon', scroll: true, summon: 'serpent2', tier: 2, ap: 4, chakra: 36, target: 'self', cd: 7, desc: 'A larger, green-scaled snake that coils around enemies to slow or pin them. Stays 5 turns.' }),
  summon_serpent3: J({ name: 'Summon: Coiled Wyrm', style: 'summon', scroll: true, summon: 'serpent3', tier: 2, ap: 4, chakra: 46, target: 'self', cd: 7, desc: 'The wyrm of the falls, huge enough to pin a whole squad. Stays 6 turns.' }),
  summon_cat2: J({ name: 'Summon: Dusk Panther', style: 'summon', scroll: true, summon: 'cat2', tier: 2, ap: 4, chakra: 36, target: 'self', cd: 7, desc: 'A panther that melts into the dusk, hits harder than the Shadow Cat and often crits. Stays 5 turns.' }),
  summon_cat3: J({ name: 'Summon: Moonfang Tiger', style: 'summon', scroll: true, summon: 'cat3', tier: 2, ap: 4, chakra: 46, target: 'self', cd: 7, desc: 'A great white tiger of the moonlit mist. Brutal claws that break armour. Stays 6 turns.' }),
  // Bloodlines (main/secondary set per bloodline below): one jutsu per rank, as strong as normal jutsu of that rank,
  // special in what they do rather than how hard they hit. Cooldown is one turn longer than normal (see cooldownOf).
  thornbind: J({ name: 'Thorn Bind', style: 'bloodline', bloodline: 'verdant', tier: 0, ap: 3, chakra: 10, range: [1, 4], power: 14, effects: [E('root', 1, 0.4), E('poison', 2, 0.25)], desc: 'Living roots may seize and poison.' }),
  barkskin: J({ name: 'Bark Skin', style: 'bloodline', bloodline: 'verdant', tier: 1, ap: 2, chakra: 14, target: 'self', heal: 0.05, effects: [E('def_up', 1), E('regen', 1)], desc: 'Wooden armour that slowly heals you.' }),
  forest: J({ name: 'Thorn Forest', style: 'bloodline', bloodline: 'verdant', tier: 2, ap: 4, chakra: 22, range: [1, 4], aoe: 1, target: 'hex', power: 28, effects: [E('root', 1, 0.5)], desc: 'A forest bursts from the ground.' }),
  grove: J({ name: 'Ancient Grove', style: 'bloodline', bloodline: 'verdant', tier: 3, ap: 4, chakra: 28, range: [1, 4], aoe: 1, target: 'hex', power: 46, effects: [E('root', 1, 0.5), E('poison', 2, 0.4)], desc: 'An ancient forest crushes and binds an area.' }),
  icelance: J({ name: 'Ice Lances', style: 'bloodline', bloodline: 'frost', tier: 0, ap: 3, chakra: 10, range: [1, 5], power: 15, effects: [E('slow', 1, 0.35)], desc: 'Long-range ice shards that may slow.' }),
  icemirror: J({ name: 'Ice Mirror', style: 'bloodline', bloodline: 'frost', tier: 1, ap: 2, chakra: 14, target: 'self', effects: [E('def_up', 1), E('focus_up', 2)], desc: 'Mirrors of ice: armour and keen aim.' }),
  blizzard: J({ name: 'Blizzard', style: 'bloodline', bloodline: 'frost', tier: 2, ap: 4, chakra: 22, range: [1, 4], aoe: 1, target: 'hex', power: 24, effects: [E('slow', 1, 0.45)], desc: 'A freezing storm that chills an area.' }),
  coffin: J({ name: 'Frozen Coffin', style: 'bloodline', bloodline: 'frost', tier: 3, ap: 4, chakra: 28, range: [1, 3], power: 46, effects: [E('root', 2, 0.5), E('stun', 1, 0.3)], desc: 'Seal the target in ice. May root and freeze them.' }),
  lavaspit: J({ name: 'Lava Spit', style: 'bloodline', bloodline: 'magma', tier: 0, ap: 3, chakra: 10, range: [1, 4], power: 17, effects: [E('burn', 2, 0.3)], desc: 'A glob of molten rock that may burn.' }),
  moltenarmor: J({ name: 'Molten Armour', style: 'bloodline', bloodline: 'magma', tier: 1, ap: 2, chakra: 14, target: 'self', effects: [E('def_up', 1), E('atk_up', 1)], desc: 'Armour of magma: tougher and stronger for a turn.' }),
  lavaflow: J({ name: 'Lava Flow', style: 'bloodline', bloodline: 'magma', tier: 2, ap: 3, chakra: 18, range: [1, 4], power: 28, effects: [E('burn', 2, 0.4), E('armor_break', 2, 0.3)], desc: 'A river of lava that burns and melts armour.' }),
  eruption: J({ name: 'Eruption', style: 'bloodline', bloodline: 'magma', tier: 3, ap: 4, chakra: 28, range: [1, 4], aoe: 1, target: 'hex', power: 48, effects: [E('burn', 2, 0.5)], desc: 'The ground erupts in lava.' }),
  gaze: J({ name: 'Paralysing Gaze', style: 'bloodline', bloodline: 'stormeye', tier: 0, ap: 3, chakra: 10, range: [1, 4], power: 12, acc: 1, effects: [E('confuse', 1, 0.35)], desc: 'A piercing look that may confuse.' }),
  truesight: J({ name: 'True Sight', style: 'bloodline', bloodline: 'stormeye', tier: 1, ap: 1, chakra: 12, target: 'self', effects: [E('focus_up', 2)], desc: 'Your eyes see every move: +accuracy and more critical hits for 2 turns.' }),
  eyestorm: J({ name: 'Storm Eye', style: 'bloodline', bloodline: 'stormeye', tier: 2, ap: 4, chakra: 22, range: [1, 6], power: 27, crit: 0.15, desc: 'Lightning answers your gaze, from far away.' }),
  thousandeyes: J({ name: 'Thousand Eyes', style: 'bloodline', bloodline: 'stormeye', tier: 3, ap: 4, chakra: 28, range: [1, 5], power: 42, acc: 1, crit: 0.15, effects: [E('confuse', 2, 0.5), E('stun', 1, 0.3)], desc: 'Every eye in the storm turns on them.' }),
  bladearms: J({ name: 'Blade Arms', style: 'bloodline', bloodline: 'steel', tier: 0, ap: 3, stamina: 8, power: 17, crit: 0.15, effects: [E('armor_break', 2, 0.3)], desc: 'Arms become blades that may break armour.' }),
  steelskin: J({ name: 'Steel Skin', style: 'bloodline', bloodline: 'steel', tier: 1, ap: 1, stamina: 10, target: 'self', effects: [E('def_up', 1)], desc: 'Your skin hardens to steel for a turn.' }),
  spikeburst: J({ name: 'Spike Burst', style: 'bloodline', bloodline: 'steel', tier: 2, ap: 4, stamina: 16, range: [0, 0], aoe: 2, target: 'hex', power: 28, effects: [E('poison', 2, 0.3)], desc: 'Steel spikes burst out in all directions.' }),
  ironmaiden: J({ name: 'Iron Maiden', style: 'bloodline', bloodline: 'steel', tier: 3, ap: 4, stamina: 20, chakra: 4, power: 48, crit: 0.12, effects: [E('armor_break', 2, 0.5), E('stun', 1, 0.25)], desc: 'A cage of blades closes around the target.' }),
  // v0.20.0 S tier: Dragon Blood
  dragonclaw: J({ name: 'Dragon Claw', style: 'bloodline', bloodline: 'dragon', tier: 0, ap: 3, chakra: 10, range: [1, 3], power: 18, effects: [E('armor_break', 2, 0.3)], desc: 'Claws of chakra tear through armour.' }),
  dragonscale: J({ name: 'Dragon Scales', style: 'bloodline', bloodline: 'dragon', tier: 1, ap: 2, chakra: 14, target: 'self', shield: 0.12, effects: [E('shield', 3)], desc: 'Shining scales soak up damage worth 12% of your health for 3 turns.' }),
  dragonroar: J({ name: 'Dragon Roar', style: 'bloodline', bloodline: 'dragon', tier: 2, ap: 4, chakra: 22, range: [0, 0], aoe: 2, target: 'hex', power: 30, effects: [E('weaken', 2, 0.5)], desc: 'A roar that shakes everything around you and saps their strength.' }),
  heavendragon: J({ name: 'Heavenly Dragon', style: 'bloodline', bloodline: 'dragon', tier: 3, ap: 4, chakra: 30, range: [2, 5], aoe: 1, target: 'hex', power: 54, effects: [E('armor_break', 2, 0.5)], desc: 'A dragon of pure chakra dives on an area.' }),
  // S tier: Void Eye
  voidstep: J({ name: 'Void Step', style: 'bloodline', bloodline: 'void', tier: 0, ap: 3, chakra: 10, range: [1, 4], power: 16, dash: true, desc: 'Fold space: appear next to an enemy up to 4 hexes away and strike.' }),
  riftpull: J({ name: 'Rift Pull', style: 'bloodline', bloodline: 'void', tier: 1, ap: 3, chakra: 14, range: [2, 5], power: 20, pull: 2, desc: 'A rift drags them up to 2 hexes towards you.' }),
  nullseal: J({ name: 'Null Seal', style: 'bloodline', bloodline: 'void', tier: 2, ap: 3, chakra: 20, range: [1, 4], power: 26, effects: [E('silence', 2, 0.6)], desc: 'Seal their chakra in the void: no chakra jutsu for 2 turns.' }),
  eventhorizon: J({ name: 'Event Horizon', style: 'bloodline', bloodline: 'void', tier: 3, ap: 4, chakra: 30, range: [1, 5], aoe: 1, target: 'hex', power: 50, effects: [E('slow', 2, 0.6), E('weaken', 2, 0.4)], desc: 'Space collapses on an area, slowing and weakening everyone in it.' }),
  // B tier: Beast Blood
  fangrush: J({ name: 'Fang Rush', style: 'bloodline', bloodline: 'beast', tier: 1, ap: 3, stamina: 8, range: [1, 3], power: 18, dash: true, desc: 'Pounce on an enemy up to 3 hexes away.' }),
  feralhowl: J({ name: 'Feral Howl', style: 'bloodline', bloodline: 'beast', tier: 2, ap: 2, stamina: 12, target: 'self', effects: [E('atk_up', 2)], desc: 'Let the beast out: more damage for 2 turns.' }),
  rendingclaws: J({ name: 'Rending Claws', style: 'bloodline', bloodline: 'beast', tier: 3, ap: 4, stamina: 18, power: 16, hits: 3, crit: 0.1, effects: [E('armor_break', 2, 0.2)], desc: 'Three savage swipes (power 16 each).' }),
  // B tier: Crystal Blood
  crystalshard: J({ name: 'Crystal Shard', style: 'bloodline', bloodline: 'crystal', tier: 1, ap: 3, chakra: 12, range: [1, 4], power: 19, crit: 0.1, desc: 'A sharp crystal flies at the target.' }),
  prismguard: J({ name: 'Prism Guard', style: 'bloodline', bloodline: 'crystal', tier: 2, ap: 2, chakra: 16, target: 'self', shield: 0.14, effects: [E('shield', 3)], desc: 'A crystal shell soaks up damage worth 14% of your health for 3 turns.' }),
  crystalcage: J({ name: 'Crystal Cage', style: 'bloodline', bloodline: 'crystal', tier: 3, ap: 4, chakra: 26, range: [1, 4], power: 40, effects: [E('root', 2, 0.6)], desc: 'Crystals grow around the target and may pin them in place.' }),
  // B tier: Shadow Blood
  shadowbind: J({ name: 'Shadow Bind', style: 'bloodline', bloodline: 'shadow', tier: 1, ap: 3, chakra: 12, range: [1, 4], power: 14, effects: [E('root', 1, 0.5)], desc: 'Your shadow grabs theirs and may hold them still.' }),
  shadestep: J({ name: 'Shade Step', style: 'bloodline', bloodline: 'shadow', tier: 2, ap: 3, chakra: 16, range: [1, 4], power: 26, dash: true, effects: [E('confuse', 1, 0.3)], desc: 'Step through the shadows to an enemy up to 4 hexes away.' }),
  nightveil: J({ name: 'Night Veil', style: 'bloodline', bloodline: 'shadow', tier: 3, ap: 4, chakra: 26, range: [0, 0], aoe: 2, target: 'hex', power: 36, effects: [E('confuse', 2, 0.5)], desc: 'Darkness floods everything around you.' }),
  // B tier: Bone Blood
  bonespear: J({ name: 'Bone Spear', style: 'bloodline', bloodline: 'bone', tier: 1, ap: 3, stamina: 8, range: [1, 2], power: 20, crit: 0.1, desc: 'A spear of bone from your own arm.' }),
  bonearmor: J({ name: 'Bone Armour', style: 'bloodline', bloodline: 'bone', tier: 2, ap: 2, stamina: 12, target: 'self', effects: [E('def_up', 2)], desc: 'Bone plates cover you for 2 turns.' }),
  boneforest: J({ name: 'Bone Forest', style: 'bloodline', bloodline: 'bone', tier: 3, ap: 4, stamina: 18, range: [1, 3], aoe: 1, target: 'hex', power: 42, effects: [E('slow', 2, 0.5)], desc: 'Sharp bones burst from the ground in an area.' }),
  // C tier: Swift Blood
  swiftstrike: J({ name: 'Swift Strike', style: 'bloodline', bloodline: 'swift', tier: 1, ap: 2, stamina: 6, power: 14, crit: 0.1, desc: 'A strike too fast to see.' }),
  windfeet: J({ name: 'Wind Feet', style: 'bloodline', bloodline: 'swift', tier: 2, ap: 1, stamina: 10, target: 'self', effects: [E('speed_up', 1)], desc: 'Run like the wind: +2 AP next turn.' }),
  // C tier: Keen Eye
  pinpoint: J({ name: 'Pinpoint Throw', style: 'bloodline', bloodline: 'keen', tier: 1, ap: 3, stamina: 6, range: [2, 4], power: 17, acc: 1, crit: 0.15, desc: 'A throw that never misses.' }),
  hawkeye: J({ name: 'Hawk Eye', style: 'bloodline', bloodline: 'keen', tier: 2, ap: 1, chakra: 10, target: 'self', effects: [E('focus_up', 2)], desc: 'Better aim and more critical hits for 2 turns.' }),
  // C tier: Hardy Blood
  headbutt: J({ name: 'Iron Headbutt', style: 'bloodline', bloodline: 'hardy', tier: 1, ap: 3, stamina: 8, power: 19, effects: [E('weaken', 1, 0.3)], desc: 'A headbutt that may leave them dizzy and weak.' }),
  endure: J({ name: 'Endure', style: 'bloodline', bloodline: 'hardy', tier: 2, ap: 2, stamina: 12, target: 'self', heal: 0.06, effects: [E('def_up', 1)], desc: 'Grit your teeth: heal 6% and take less damage for a turn.' }),
  // C tier: Spirit Blood
  spiritbolt: J({ name: 'Spirit Bolt', style: 'bloodline', bloodline: 'spirit', tier: 1, ap: 3, chakra: 10, range: [1, 4], power: 17, desc: 'A bolt of pure spirit energy.' }),
  calmmind: J({ name: 'Calm Mind', style: 'bloodline', bloodline: 'spirit', tier: 2, ap: 2, chakra: 12, target: 'self', effects: [E('regen', 2)], desc: 'Breathe deep and heal a little each turn for 2 turns.' }),
  // v0.40.0: the four common (C-tier) bloodlines get a Jonin jutsu too (p82)
  afterimage: J({ name: 'Afterimage Rush', style: 'bloodline', bloodline: 'swift', tier: 3, ap: 3, stamina: 14, range: [1, 4], power: 36, crit: 0.15, dash: true, desc: 'Blur across up to 4 hexes and strike before they can react. Good chance to crit.' }),
  deadaim: J({ name: 'Dead Aim', style: 'bloodline', bloodline: 'keen', tier: 3, ap: 3, stamina: 12, range: [3, 6], power: 41, acc: 1, crit: 0.25, effects: [E('mark', 2, 0.5)], desc: 'A perfect throw from far away that never misses and may mark the target.' }),
  mountainstance: J({ name: 'Mountain Stance', style: 'bloodline', bloodline: 'hardy', tier: 3, ap: 3, stamina: 16, target: 'self', heal: 0.1, effects: [E('def_up', 1), E('atk_up', 1)], desc: 'Dig in like a mountain: heal 10%, take less damage and hit harder for a turn.' }),
  spiritwave: J({ name: 'Spirit Wave', style: 'bloodline', bloodline: 'spirit', tier: 3, ap: 4, chakra: 24, range: [1, 4], aoe: 1, target: 'hex', power: 41, effects: [E('weaken', 2, 0.4)], desc: 'A wave of spirit energy washes over an area and may weaken everyone in it.' }),
  bloomoflife: J({ name: 'Bloom of Life', style: 'bloodline', bloodline: 'verdant', tier: 3, ap: 3, chakra: 24, target: 'self', heal: 0.14, effects: [E('regen', 2), E('def_up', 1)], desc: 'Flowers burst from your skin: heal 14%, then heal a little each turn and take less damage.' }),
  glacialspear: J({ name: 'Glacial Spear', style: 'bloodline', bloodline: 'frost', tier: 3, ap: 3, chakra: 24, range: [2, 6], power: 44, acc: 1, effects: [E('slow', 2, 0.4)], desc: 'A spear of ice from far away that never misses and may slow.' }),
  magmafist: J({ name: 'Magma Fist', style: 'bloodline', bloodline: 'magma', tier: 3, ap: 3, chakra: 22, power: 46, effects: [E('burn', 2, 0.4), E('armor_break', 2, 0.3)], desc: 'A fist of molten rock that burns and melts armour.' }),
  eyeofstorm: J({ name: 'Eye of the Storm', style: 'bloodline', bloodline: 'stormeye', tier: 3, ap: 4, chakra: 26, range: [0, 0], aoe: 2, target: 'hex', power: 36, effects: [E('confuse', 2, 0.4)], desc: 'Lightning rings you in and may confuse everything around you.' }),
  bladestorm: J({ name: 'Blade Storm', style: 'bloodline', bloodline: 'steel', tier: 3, ap: 4, stamina: 20, power: 17, hits: 3, crit: 0.12, effects: [E('armor_break', 2, 0.3)], desc: 'Three whirling blade strikes (power 17 each) that may break armour.' }),
  dragonbreath: J({ name: 'Dragon Breath', style: 'bloodline', bloodline: 'dragon', tier: 3, ap: 3, chakra: 26, range: [1, 4], power: 42, effects: [E('weaken', 2, 0.5)], desc: 'Breathe pure dragon chakra that may sap their strength.' }),
  dimensionslash: J({ name: 'Dimension Slash', style: 'bloodline', bloodline: 'void', tier: 3, ap: 4, chakra: 28, range: [1, 5], power: 30, dash: true, effects: [E('silence', 2, 0.3)], desc: 'Cut through space to an enemy up to 5 hexes away and may seal their chakra.' }),
  // v0.44.0: a second Jonin jutsu for each B-tier bloodline
  packhunt: J({ name: 'Pack Hunt', style: 'bloodline', bloodline: 'beast', tier: 3, ap: 4, stamina: 20, range: [1, 3], power: 22, hits: 2, crit: 0.15, dash: true, effects: [E('mark', 2, 0.5)], desc: 'Leap in and strike twice, and you may mark the target.' }),
  prismburst: J({ name: 'Prism Burst', style: 'bloodline', bloodline: 'crystal', tier: 3, ap: 4, chakra: 28, range: [1, 4], aoe: 1, target: 'hex', power: 40, effects: [E('weaken', 2, 0.4)], desc: 'A crystal bursts into light and shards, and may weaken everyone hit.' }),
  umbralstrike: J({ name: 'Umbral Strike', style: 'bloodline', bloodline: 'shadow', tier: 3, ap: 3, chakra: 20, range: [1, 4], power: 36, dash: true, crit: 0.1, effects: [E('confuse', 1, 0.3)], desc: 'Slip through the shadows and strike from behind.' }),
  bonefortress: J({ name: 'Bone Fortress', style: 'bloodline', bloodline: 'bone', tier: 3, ap: 3, stamina: 20, target: 'self', heal: 0.04, effects: [E('def_up', 1)], desc: 'Grow a shell of bone: heal 4% and take less damage for a turn.' }),
  // Always available
  focus: J({ name: 'Focus', style: 'none', tier: 0, ap: 2, target: 'self', desc: 'Restore stamina and chakra.' }),
  guard: J({ name: 'Guard', style: 'none', tier: 0, ap: 1, target: 'self', effects: [E('def_up', 1)], desc: 'Brace: take less damage until your next turn.' }),
  slash: J({ name: 'Sword Slash', style: 'bukijutsu', gear: true, tier: 0, ap: 2, stamina: 6, power: 0, crit: 0.1, desc: 'Strike with your equipped sword. Its power depends on the sword.' }),
  // counter scrolls (bought at the Library, always ready: they don't use a loadout slot)
  substitution: J({ name: 'Substitution', style: 'none', scroll: true, counter: true, price: 800, tier: 0, ap: 2, chakra: 10, target: 'self', effects: [E('sub', 1)], cd: 3, desc: 'Swap with a log: the next hit on you misses and you reappear away from your attacker.' }),
  release: J({ name: 'Chakra Release', style: 'none', scroll: true, counter: true, price: 1500, tier: 0, ap: 2, chakra: 12, target: 'self', cleanse: true, cd: 3, desc: 'Flush your chakra to clear burning, poison, slow, root, weaken, confusion and armour break.' }),
  dispel: J({ name: 'Dispel', style: 'none', scroll: true, counter: true, price: 2000, tier: 0, ap: 2, chakra: 12, range: [1, 4], acc: 1, dispel: true, cd: 2, desc: 'Break the enemy\'s jutsu: removes all their buffs (power, armour, haste, keen eye, regenerate, substitution).' }),
  // boss scrolls (learned only from boss drops)
  serpentfang: J({ name: 'Serpent Fang', style: 'bukijutsu', scroll: true, tier: 2, ap: 3, stamina: 8, chakra: 6, range: [1, 3], power: 40, crit: 0.2, effects: [E('poison', 3, 0.8), E('armor_break', 2, 0.5)], desc: 'Boss scroll: a coiling strike that poisons and breaks armour.' }),
};
// cooldowns by rank tier: Academy 0, Genin 1, Chunin 2, Jonin 3 turns (players only)
export function cooldownOf(id) { const m = MOVES[id]; if (!m || m.gear || id === 'focus' || id === 'guard') return 0; return m.cd ?? ([0, 1, 2, 3][m.tier] ?? 0) + (m.style === 'bloodline' ? 1 : 0); }
export const COUNTERS = Object.keys(MOVES).filter((id) => MOVES[id].counter);
// consumable items: bought in the Tool Shop, 3 kinds can be packed per fight, each use costs AP
export const ITEMS = {
  pill_heal: { name: 'Healing Pill', icon: '💊', ap: 2, price: 120, desc: 'Heal 30% of your health.' },
  pill_chakra: { name: 'Chakra Pill', icon: '🔷', ap: 1, price: 100, desc: 'Restore 40% of your chakra and stamina.' },
  smoke: { name: 'Smoke Bomb', icon: '💨', ap: 2, price: 150, desc: 'Confuse every enemy next to you for 2 turns.' },
  antidote: { name: 'Antidote', icon: '🧪', ap: 1, price: 80, desc: 'Cure burning, poison, slow, root, weaken and confusion.' },
  // crafted only (Forge, Jonin): no shop price
  pill_heal2: { name: 'Greater Healing Pill', icon: '❤️‍🩹', ap: 2, crafted: true, rank: 3, desc: 'Heal 50% of your health. Crafted at the Forge.' },
  pill_chakra2: { name: 'Greater Chakra Pill', icon: '💠', ap: 1, crafted: true, rank: 3, desc: 'Restore 70% of your chakra and stamina. Crafted at the Forge.' },
  // v0.34.0 crafted tonics: a team-sport style boost for a few turns
  tonic_might: { name: 'Tonic of Might', icon: '🧃', ap: 2, crafted: true, rank: 2, buff: { k: 'atk_up', turns: 2 }, desc: 'Deal 30% more damage for 2 turns. Crafted at the Forge.' },
  tonic_iron: { name: 'Iron Skin Tonic', icon: '🥛', ap: 2, crafted: true, rank: 2, buff: { k: 'def_up', turns: 1 }, desc: 'Take much less damage for 1 turn. Crafted at the Forge.' },
  tonic_eagle: { name: 'Eagle Eye Tonic', icon: '🍵', ap: 1, crafted: true, rank: 3, buff: { k: 'focus_up', turns: 3 }, desc: 'Better accuracy and more crits for 3 turns. Crafted at the Forge.' },
  // v0.39.0 two more crafted tonics (p79)
  tonic_swift: { name: 'Swift Tonic', icon: '🥤', ap: 1, crafted: true, rank: 2, buff: { k: 'speed_up', turns: 1 }, desc: '+2 AP on your next turn. Crafted at the Forge.' },
  tonic_regen: { name: 'Mending Brew', icon: '🍶', ap: 2, crafted: true, rank: 2, buff: { k: 'regen', turns: 3 }, desc: 'Heal 6% of your health every turn for 3 turns. Crafted at the Forge.' },
  // v0.51.0 crafted with the new materials (p99): Forge only, no shop price
  resin_salve: { name: 'Resin Salve', icon: '🍯', ap: 2, crafted: true, rank: 2, desc: 'Heal 25% of your health and cure burning, poison, slow, root, weaken and confusion. Crafted at the Forge.' },
  feather_dart: { name: 'Feather Dart', icon: '🪶', ap: 1, crafted: true, rank: 2, range: [2, 4], power: 18, acc: 0.95, crit: 0.25, effects: [], desc: 'A light dart fletched with raven feathers. Range 2-4. Crafted at the Forge.' },
  // thrown weapons: aimed like a weapon technique, then used up
  kunai: { name: 'Kunai', icon: '🔪', ap: 1, price: 40, rank: 0, range: [1, 3], power: 12, acc: 0.95, crit: 0.1, effects: [], desc: 'A thrown blade. Range 1-3.' },
  shuriken: { name: 'Shuriken', icon: '✴️', ap: 1, price: 30, rank: 0, range: [2, 4], power: 10, acc: 0.95, crit: 0.25, effects: [], desc: 'A throwing star that often lands a critical hit. Range 2-4.' },
  kunai_x: { name: 'Explosive Kunai', icon: '🧨', ap: 2, price: 160, rank: 2, range: [2, 3], aoe: 1, power: 26, acc: 0.9, crit: 0.05, effects: [E('burn', 2, 0.4)], desc: 'Explodes in an area and may burn. Range 2-3.' },
  shuriken_w: { name: 'Windmill Shuriken', icon: '🌀', ap: 2, price: 110, rank: 2, range: [2, 5], power: 30, acc: 0.92, crit: 0.15, effects: [E('armor_break', 2, 0.5)], desc: 'A huge spinning star that may break armour. Range 2-5.' },
};
// equipment: 1 weapon + head, chest, arms and legs. Bought once and kept.
const GP = (o) => ({ def: 0, boost: 0, slash: 0, ...o });
export const GEAR = {
  tanto: GP({ slot: 'weapon', name: 'Tanto', icon: '🗡️', tier: 'basic', price: 400, boost: 0.1, slash: 20 }),
  katana: GP({ slot: 'weapon', name: 'Katana', icon: '⚔️', tier: 'adv', price: 2500, boost: 0.2, slash: 40 }),
  anbu_blade: GP({ slot: 'weapon', name: 'ANBU Blade', icon: '🔱', tier: 'anbu', price: 8000, boost: 0.25, slash: 48 }),
  cleaver: GP({ slot: 'weapon', name: "Warlord's Cleaver", icon: '🪓', tier: 'boss', boss: 'iron', boost: 0.25, slash: 60, slashFx: [E('stun', 1, 0.25)], note: 'Slash may stun' }),
  fangblade: GP({ slot: 'weapon', name: 'Venomfang Fang-Blade', icon: '🐍', tier: 'boss', boss: 'serpent', boost: 0.25, slash: 58, slashFx: [E('poison', 3, 0.6)], note: 'Slash may poison' }),
  thunderclap: GP({ slot: 'weapon', name: 'Thunderclap Blade', icon: '⚡', tier: 'boss', boss: 'shrine', boost: 0.3, slash: 70, slashFx: [E('stun', 1, 0.3)], note: 'Slash may stun' }),
};
for (const [set, tier, def, price, label] of [['genin', 'basic', 4, 100, 'Genin'], ['flak', 'adv', 8, 500, 'Flak'], ['anbu', 'anbu', 10, 2000, 'ANBU']])
  for (const [slot, nm, icon] of [['head', 'Headband', '🎽'], ['chest', 'Vest', '🦺'], ['arms', 'Bracers', '🧤'], ['legs', 'Greaves', '👖']])
    GEAR[`${set}_${slot}`] = GP({ slot, set, name: `${label} ${nm}`, icon, tier, def, price: slot === 'chest' ? price * 2 : price });
Object.assign(GEAR, {
  iron_helm: GP({ slot: 'head', name: 'Iron Helm', icon: '⛑️', tier: 'boss', boss: 'iron', def: 12, stunResist: 0.3, note: 'Shrugs off 30% of stuns' }),
  scale_bracers: GP({ slot: 'arms', name: 'Scale Bracers', icon: '🐉', tier: 'boss', boss: 'serpent', def: 12, poisonImmune: true, note: 'Immune to poison' }),
  hollow_plate: GP({ slot: 'chest', name: 'Hollow Breastplate', icon: '🛡️', tier: 'boss', boss: 'shrine', def: 14, lightningResist: 0.15, note: 'Lightning hurts 15% less' }),
  // Jonin boss drops: Mist Reaper (lv 30 line), Scorpion King (lv 40), Eclipse Sage (lv 50)
  mistcutter: GP({ slot: 'weapon', name: 'Mistcutter', icon: '🌫️', tier: 'boss', boss: 'mist', boost: 0.32, slash: 76, slashFx: [E('slow', 1, 0.35)], note: 'Slash may chill (slow)' }),
  reaper_hood: GP({ slot: 'head', name: 'Reaper Hood', icon: '🥷', tier: 'boss', boss: 'mist', def: 15, dodge: 0.03, note: '+3% dodge' }),
  tidewalker_greaves: GP({ slot: 'legs', name: 'Tidewalker Greaves', icon: '🌊', tier: 'boss', boss: 'mist', def: 15, immune: ['slow'], note: 'Cannot be slowed' }),
  stingblade: GP({ slot: 'weapon', name: "Scorpion King's Stinger", icon: '🦂', tier: 'boss', boss: 'sands', boost: 0.36, slash: 84, slashFx: [E('armor_break', 2, 0.4)], note: 'Slash may break armour' }),
  sandshell_bracers: GP({ slot: 'arms', name: 'Sandshell Bracers', icon: '🏜️', tier: 'boss', boss: 'sands', def: 17, resist: { earth: 0.2 }, immune: ['root'], note: 'Earth hurts 20% less, cannot be rooted' }),
  kings_mantle: GP({ slot: 'chest', name: "King's Mantle", icon: '👘', tier: 'boss', boss: 'sands', def: 18, hp: 0.05, note: '+5% max HP' }),
  duskfang: GP({ slot: 'weapon', name: 'Duskfang', icon: '🌒', tier: 'boss', boss: 'eclipse', boost: 0.4, slash: 92, slashFx: [E('weaken', 2, 0.4)], note: 'Slash may weaken' }),
  eclipse_crown: GP({ slot: 'head', name: 'Eclipse Crown', icon: '👑', tier: 'boss', boss: 'eclipse', def: 20, immune: ['confuse'], note: 'Cannot be confused' }),
  moonshadow_greaves: GP({ slot: 'legs', name: 'Moonshadow Greaves', icon: '🌙', tier: 'boss', boss: 'eclipse', def: 20, dodge: 0.04, note: '+4% dodge' }),
  // v0.22.0: Raiju, the Storm Dragon
  raijin_fang: GP({ slot: 'weapon', name: 'Raijin Fang', icon: '⚡', tier: 'boss', boss: 'storm', boost: 0.44, slash: 100, slashFx: [E('slow', 1, 0.4)], note: 'Slash may slow' }),
  stormcaller_mask: GP({ slot: 'head', name: 'Stormcaller Mask', icon: '🎭', tier: 'boss', boss: 'storm', def: 22, immune: ['silence'], note: 'Cannot be silenced' }),
  dragonscale_mail: GP({ slot: 'chest', name: 'Dragonscale Mail', icon: '🐉', tier: 'boss', boss: 'storm', def: 22, hp: 0.06, resist: { lightning: 0.2 }, note: '+6% max HP, lightning hurts 20% less' }),
});
// crafted at the Forge (v0.18.0): a step above the shop gear of the same rank, below boss drops. minRank: who may wear it.
for (const [set, label, def, minRank] of [['leather', 'Studded Leather', 6, 1], ['steel', 'Black Steel', 10, 2], ['chakra', 'Chakra-Forged', 14, 3], ['storm', 'Storm-Forged', 18, 3]])
  for (const [slot, nm, icon] of [['head', 'Helm', '🪖'], ['chest', 'Armour', '🦺'], ['arms', 'Bracers', '🧤'], ['legs', 'Greaves', '👖']])
    GEAR[`${set}_${slot}`] = GP({ slot, set, name: `${label} ${nm}`, icon, tier: 'crafted', minRank, def });
Object.assign(GEAR, {
  kodachi: GP({ slot: 'weapon', name: 'Iron Kodachi', icon: '🗡️', tier: 'crafted', minRank: 1, boost: 0.14, slash: 28 }),
  steel_katana: GP({ slot: 'weapon', name: 'Black Steel Katana', icon: '⚔️', tier: 'crafted', minRank: 2, boost: 0.24, slash: 50 }),
  chakra_blade: GP({ slot: 'weapon', name: 'Chakra Blade', icon: '🔷', tier: 'crafted', minRank: 3, boost: 0.3, slash: 64 }),
  stormbrand: GP({ slot: 'weapon', name: 'Stormbrand', icon: '🌩️', tier: 'crafted', minRank: 3, boost: 0.38, slash: 82, legendary: true }),
});
// v0.25.0: the Santa Claws quest reward. Limited edition: only ever given out in the 2026 festival.
GEAR.santa_hat_2026 = GP({ slot: 'head', name: '2026 Edition Santa Hat', icon: '🎅', tier: 'event', def: 6, note: 'Limited edition: Christmas 2026', limited: true });
export const GEAR_SETS = { genin: { name: 'Genin Uniform', hp: 0.05 }, flak: { name: 'Flak Uniform', hp: 0.08 }, anbu: { name: 'ANBU Uniform', hp: 0.1, dodge: 0.05 },
  leather: { name: 'Studded Leather set', hp: 0.06 }, steel: { name: 'Black Steel set', hp: 0.09 }, chakra: { name: 'Chakra-Forged set', hp: 0.1, dodge: 0.03 }, storm: { name: 'Storm-Forged set (legendary)', hp: 0.12, dodge: 0.04 } };
export const GEAR_SLOTS = ['weapon', 'head', 'chest', 'arms', 'legs'];
export const BOSS_DROPS = { iron: ['cleaver', 'iron_helm'], serpent: ['fangblade', 'scale_bracers'], shrine: ['thunderclap', 'hollow_plate'],
  mist: ['mistcutter', 'reaper_hood', 'tidewalker_greaves'], sands: ['stingblade', 'sandshell_bracers', 'kings_mantle'], eclipse: ['duskfang', 'eclipse_crown', 'moonshadow_greaves'], storm: ['raijin_fang', 'stormcaller_mask', 'dragonscale_mail'] };
// who may wear a piece: basic for everyone, advanced from Chunin, ANBU for squad members, boss drops for whoever owns them
export function canWear(id, rankIndex, anbu) { const g = GEAR[id]; if (!g) return false; return g.tier === 'anbu' ? !!anbu : g.tier === 'adv' ? rankIndex >= 2 : g.minRank ? rankIndex >= g.minRank : true; }
// combined bonuses of what a character is wearing
export function gearStats(c) {
  const eq = c.gear || {}, ri = Math.max(0, RANKS.indexOf(c.rank)), out = { def: 0, hp: 0, dodge: 0, boost: 0, slash: 0, slashFx: [], weapon: null, sets: {} };
  for (const slot of GEAR_SLOTS) {
    const id = eq[slot], g = GEAR[id]; if (!g || g.slot !== slot || !canWear(id, ri, c.anbu || c.anbu_squad)) continue;
    out.def += g.def; if (g.set) out.sets[g.set] = (out.sets[g.set] || 0) + 1;
    if (slot === 'weapon') Object.assign(out, { weapon: id, boost: g.boost, slash: g.slash, slashFx: g.slashFx || [] });
    if (g.stunResist) out.stunResist = g.stunResist; if (g.poisonImmune) out.poisonImmune = true; if (g.lightningResist) out.lightningResist = g.lightningResist;
    if (g.dodge) out.dodge += g.dodge; if (g.hp) out.hp += g.hp;
    if (g.immune) out.immune = [...(out.immune || []), ...g.immune];
    if (g.resist) out.resist = { ...(out.resist || {}), ...g.resist };
  }
  for (const [set, n] of Object.entries(out.sets)) if (n >= 4) { out.hp += GEAR_SETS[set].hp || 0; out.dodge += GEAR_SETS[set].dodge || 0; out.fullSet = set; }
  return out;
}
// ITEM_STACK: how many of one item a fight takes. ITEM_STORE: how many of one crafted item you may keep (v0.51.2, CEO 22 Dec).
export const ITEM_SLOTS = 3, ITEM_STACK = 10, ITEM_STORE = 99;
// v0.20.0: bloodlines come in four tiers. Rarer tiers get stronger passives and more jutsu.
// odds: chance of awakening a bloodline of that tier at the Genin exam (halved for a second try at the Chunin exam)
export const BLOOD_TIERS = {
  S: { label: 'S-tier', color: '#e8b030', odds: 0.005, desc: 'Legendary. About 1 ninja in 200.' },
  A: { label: 'A-tier', color: '#a05ad8', odds: 0.02, desc: 'Rare. About 1 ninja in 50.' },
  B: { label: 'B-tier', color: '#3c8ad8', odds: 0.05, desc: 'Uncommon. About 1 ninja in 20.' },
  C: { label: 'C-tier', color: '#4aa858', odds: 0.12, desc: 'Common for a bloodline. About 1 ninja in 8.' },
};
// passives: dmg (+damage), dr (damage taken down), acc, dodge, crit, hp (+max health), ch (+max chakra), regen (health a turn)
export const BLOODLINES = {
  // S tier (4 jutsu, Academy to Jonin)
  dragon: { tier: 'S', label: 'Dragon Blood', icon: '🐉', main: 'intelligence', sec: 'strength', desc: 'The blood of the old sky dragons.', passive: '+6% damage, and take 3% less damage.', dmg: 0.06, dr: 0.03 },
  void: { tier: 'S', label: 'Void Eye', icon: '🌀', main: 'willpower', sec: 'agility', desc: 'An eye that folds space itself.', passive: '+5% dodge and +5% accuracy.', dodge: 0.05, acc: 0.05 },
  // A tier (the original five; 4 jutsu each)
  verdant: { tier: 'A', label: 'Verdant Blood', icon: '🌳', main: 'willpower', sec: 'strength', desc: 'Living wood answers your call.', passive: 'Heal 1.5% of your health at the start of each turn.', regen: 0.015 },
  frost: { tier: 'A', label: 'Frost Blood', icon: '❄️', main: 'intelligence', sec: 'agility', desc: 'Your chakra freezes the air.', passive: '+4% accuracy with every attack.', acc: 0.04 },
  magma: { tier: 'A', label: 'Magma Blood', icon: '🌋', main: 'intelligence', sec: 'strength', desc: 'Molten rock flows in your veins.', passive: '+4% damage with every attack.', dmg: 0.04 },
  stormeye: { tier: 'A', label: 'Storm Eye', icon: '👁️', main: 'agility', sec: 'willpower', desc: 'Eyes that read every move.', passive: '+4% chance to dodge.', dodge: 0.04 },
  steel: { tier: 'A', label: 'Steel Blood', icon: '⚔️', main: 'strength', sec: 'agility', desc: 'A body forged like a blade.', passive: 'Take 4% less damage.', dr: 0.04 },
  // B tier (3 jutsu, Genin to Jonin)
  beast: { tier: 'B', label: 'Beast Blood', icon: '🐺', main: 'strength', sec: 'agility', desc: 'A wild spirit runs in your family.', passive: '+2% damage and +3% critical hits.', dmg: 0.02, crit: 0.03 },
  crystal: { tier: 'B', label: 'Crystal Blood', icon: '💎', main: 'intelligence', sec: 'willpower', desc: 'Your chakra hardens into crystal.', passive: '+5% maximum health.', hp: 0.05 },
  shadow: { tier: 'B', label: 'Shadow Blood', icon: '🌑', main: 'agility', sec: 'willpower', desc: 'Your shadow moves on its own.', passive: '+2% dodge and +2% accuracy.', dodge: 0.02, acc: 0.02 },
  bone: { tier: 'B', label: 'Bone Blood', icon: '🦴', main: 'strength', sec: 'willpower', desc: 'Bones as hard as iron.', passive: 'Take 3% less damage.', dr: 0.03 },
  // C tier (3 jutsu, Genin to Jonin)
  swift: { tier: 'C', label: 'Swift Blood', icon: '💨', main: 'agility', sec: 'strength', desc: 'Your family was always the fastest.', passive: '+2% dodge.', dodge: 0.02 },
  keen: { tier: 'C', label: 'Keen Eye', icon: '🎯', main: 'agility', sec: 'intelligence', desc: 'Eyes like a hawk.', passive: '+3% accuracy.', acc: 0.03 },
  hardy: { tier: 'C', label: 'Hardy Blood', icon: '🪨', main: 'strength', sec: 'willpower', desc: 'Tough as the mountains.', passive: '+4% maximum health.', hp: 0.04 },
  spirit: { tier: 'C', label: 'Spirit Blood', icon: '🕯️', main: 'willpower', sec: 'intelligence', desc: 'Deep wells of chakra.', passive: '+10% maximum chakra and +2% damage.', ch: 0.1, dmg: 0.02 },
};
export const bloodBonus = (u, k) => (!u || u.npc || !u.bloodline || !BLOODLINES[u.bloodline] ? 0 : BLOODLINES[u.bloodline][k] || 0);
// pick a bloodline (or none) from one roll in [0,1): tiers by odds, then evenly within the tier. oddsScale 0.5 = Chunin re-test
export function rollBloodline(r1, r2, oddsScale = 1) {
  let acc = 0;
  for (const t of ['S', 'A', 'B', 'C']) {
    acc += BLOOD_TIERS[t].odds * oddsScale;
    if (r1 < acc) { const ids = Object.keys(BLOODLINES).filter((k) => BLOODLINES[k].tier === t); return ids[Math.min(ids.length - 1, Math.floor(r2 * ids.length))]; }
  }
  return null;
}
export const STYLE_STATS = { taijutsu: ['strength', 'agility'], bukijutsu: ['agility', 'strength'], ninjutsu: ['intelligence', 'willpower'], genjutsu: ['willpower', 'intelligence'] };
// Enemy techniques: f = multiplier of the enemy's attack stat
const EM = (o) => ({ ap: 2, range: [1, 1], aoe: 0, f: 1, acc: 0.92, target: 'enemy', effects: [], ...o });
export const ENEMY_MOVES = {
  claw: EM({ name: 'Claw', ap: 2, f: 1 }), bite: EM({ name: 'Savage Bite', ap: 3, f: 1.35, effects: [E('poison', 2, 0.3)] }),
  strike: EM({ name: 'Strike', ap: 2, f: 1 }), heavy: EM({ name: 'Heavy Blow', ap: 3, f: 1.45 }),
  throw: EM({ name: 'Throwing Knives', ap: 2, range: [1, 3], f: 0.85 }), venom: EM({ name: 'Venom Spit', ap: 3, range: [1, 2], f: 0.9, effects: [E('poison', 3, 0.7)] }),
  elem: EM({ name: 'Element Jutsu', ap: 3, range: [1, 4], f: 1.25 }), roar: EM({ name: 'War Cry', ap: 2, target: 'self', effects: [E('atk_up', 2)] }),
  guard: EM({ name: 'Guard', ap: 1, target: 'self', effects: [E('def_up', 1)] }),
  slam: EM({ name: 'Crushing Sweep', ap: 3, range: [0, 0], aoe: 1, target: 'hex', f: 1.1 }),
  rain: EM({ name: 'Barrage', ap: 4, range: [1, 5], aoe: 1, target: 'hex', f: 0.9, effects: [E('burn', 2, 0.3)] }),
  ice: EM({ name: 'Frost Needles', ap: 3, range: [1, 3], f: 0.95, effects: [E('slow', 1, 0.45)] }),
  mend: EM({ name: 'Mending Mist', ap: 3, target: 'self', heal: 0.12 }),
  mist: EM({ name: 'Veil of Mist', ap: 3, target: 'self', heal: 0.04, effects: [E('def_up', 1)] }),
  sever: EM({ name: 'Severing Blade', ap: 3, f: 1.4, effects: [E('armor_break', 2, 0.4)] }),
  hex: EM({ name: 'Curse Seal', ap: 3, range: [1, 3], f: 0.8, effects: [E('weaken', 2, 0.55)] }),
  illusion: EM({ name: 'Demon Illusion', ap: 3, range: [1, 4], f: 0.75, effects: [E('confuse', 1, 0.45)] }),
  puppet: EM({ name: 'Puppet Strings', ap: 3, range: [1, 3], f: 1.05, effects: [E('root', 1, 0.35)] }),
  sting: EM({ name: 'Scorpion Sting', ap: 3, f: 1.4, effects: [E('poison', 3, 0.6)] }),
  quake: EM({ name: 'Earth Ripple', ap: 4, range: [1, 3], aoe: 1, target: 'hex', f: 1, effects: [E('slow', 1, 0.4)] }),
  drain: EM({ name: 'Soul Drain', ap: 3, range: [1, 2], f: 1, drain: 0.5 }),
  howl: EM({ name: 'Moon Howl', ap: 2, target: 'self', effects: [E('atk_up', 2), E('speed_up', 1)] }),
  eclipse: EM({ name: 'Black Eclipse', ap: 5, range: [0, 0], aoe: 2, target: 'hex', f: 1.2, effects: [E('weaken', 2, 0.4)] }),
  // summoned beasts and new bosses (v0.19.0)
  pounce: EM({ name: 'Pounce', ap: 3, range: [1, 2], f: 1.1, effects: [E('slow', 1, 0.4)] }),
  gore: EM({ name: 'Gore', ap: 3, f: 1.25, effects: [E('stun', 1, 0.2)] }),
  constrict: EM({ name: 'Constrict', ap: 3, f: 1, effects: [E('root', 1, 0.3), E('slow', 1, 0.4)] }),
  shadowclaw: EM({ name: 'Shadow Claw', ap: 3, f: 1.2, crit: 0.2, effects: [E('armor_break', 2, 0.35)] }),
  hamstring: EM({ name: 'Hamstring', ap: 2, f: 0.9, effects: [E('slow', 2, 0.5)] }),
  bellow: EM({ name: 'Taunting Bellow', ap: 2, target: 'self', effects: [E('taunt', 2), E('def_up', 1)] }),
  headbutt: EM({ name: 'Headbutt', ap: 2, f: 0.95, effects: [E('slow', 1, 0.25)] }),
  smokebomb: EM({ name: 'Smoke Bomb', ap: 3, range: [1, 3], aoe: 1, target: 'hex', f: 0.6, effects: [E('confuse', 1, 0.5)] }),
  // v0.22.0 storm enemies
  skybolt: EM({ name: 'Sky Bolt', ap: 3, range: [1, 5], f: 1.2, effects: [E('slow', 1, 0.3)] }),
  thunderclap: EM({ name: 'Thunderclap', ap: 3, range: [0, 0], aoe: 1, target: 'hex', f: 1.1, effects: [E('stun', 1, 0.15)] }),
  stormbreath: EM({ name: 'Storm Breath', ap: 5, range: [1, 4], aoe: 1, target: 'hex', f: 1.15, effects: [E('slow', 1, 0.4)] }),
  seal: EM({ name: 'Chakra Seal', ap: 3, range: [1, 3], f: 0.8, effects: [E('silence', 2, 0.5)] }),
  // v0.25.0 Christmas: helper elves and Santa Claws
  snowball: EM({ name: 'Snowball', ap: 2, range: [1, 3], f: 0.85 }),
  tinsel: EM({ name: 'Tinsel Snare', ap: 3, range: [1, 3], f: 0.6, effects: [E('root', 1, 0.35)] }),
  clawflurry: EM({ name: 'Claw Flurry', ap: 3, f: 1.3, crit: 0.15 }),
  frostclaw: EM({ name: 'Frostbite Claws', ap: 3, f: 1.15, effects: [E('slow', 1, 0.45)] }),
  giftbomb: EM({ name: 'Gift Bomb', ap: 3, range: [1, 3], aoe: 1, target: 'hex', f: 0.7, effects: [E('confuse', 1, 0.4)] }),
  cocoa: EM({ name: 'Hot Cocoa', ap: 3, target: 'self', heal: 0.1 }),
};
// NPC techniques that need chakra (blocked by Silence)
export const NPC_CHAKRA = ['elem', 'ice', 'mend', 'mist', 'hex', 'illusion', 'drain', 'eclipse', 'seal', 'skybolt', 'stormbreath'];
// summoned beasts: hp/def are fractions of the summoner's, atk scales with level; they act right after their summoner each turn
export const SUMMONS = {
  hound: { name: 'Ninja Hound', kind: 'beast_wolf', tint: '#a8946a', hp: 0.3, atk: 0.62, def: 0.9, ap: 5, moves: ['claw', 'pounce', 'hamstring'] },
  boar: { name: 'War Boar', kind: 'beast_boar', tint: '#7a5a3a', hp: 0.5, atk: 0.72, def: 1.5, ap: 4, moves: ['gore', 'claw'] },
  serpent: { name: 'Great Serpent', kind: 'beast_snake', tint: '#6a4a9a', hp: 0.34, atk: 0.75, def: 1, ap: 4, moves: ['constrict', 'claw'] },
  cow: { name: 'Taunting Cow', kind: 'beast_cow', tint: '#f2ece0', hp: 0.7, atk: 0.35, def: 2.2, ap: 4, moves: ['bellow', 'headbutt'] },
  cat: { name: 'Shadow Cat', kind: 'beast_cat', tint: '#3a3a5a', hp: 0.26, atk: 0.58, def: 0.7, ap: 5, moves: ['shadowclaw', 'claw'] },
};
// v0.53.0: tier 2 and tier 3 versions of each animal (bigger, stronger, stay longer)
{
  const TIERS = { 2: { hp: 1.35, atk: 1.3, def: 1.2, ttl: 5, tint: { hound: '#d0703a', boar: '#4a4a52', serpent: '#2f9a6a', cat: '#5a4a8a', cow: '#a8662e' }, name: { hound: 'Ember Hound', boar: 'Ironhide Boar', serpent: 'Venom Serpent', cat: 'Dusk Panther', cow: 'Highland Bull' } },
    3: { hp: 1.8, atk: 1.7, def: 1.5, ttl: 6, tint: { hound: '#d8c030', boar: '#2a2a32', serpent: '#2a5ad0', cat: '#d8d8ee', cow: '#e8c040' }, name: { hound: 'Storm Hound', boar: 'Titan Boar', serpent: 'Coiled Wyrm', cat: 'Moonfang Tiger', cow: 'Golden Ox' } } };
  for (const base of ['hound', 'boar', 'serpent', 'cat', 'cow']) for (const t of [2, 3]) { const B = SUMMONS[base], T = TIERS[t];
    SUMMONS[base + t] = { ...B, name: T.name[base], tint: T.tint[base], hp: B.hp * T.hp, atk: B.atk * T.atk, def: B.def * T.def, ttl: T.ttl }; }
}
export const SUMMON_TURNS = 4;
const avgStat = (u) => { const t = u.stats || {}; return ((t.strength || 0) + (t.agility || 0) + (t.intelligence || 0) + (t.willpower || 0)) / 4; };
export function summonSpec(owner, which, jl = 1, nick = '') {
  const S = SUMMONS[which], L = owner.level || 1;
  return { name: nick || S.name, kind: S.kind, look: { tint: S.tint }, level: L, npc: true, summon: true, apBase: S.ap, moves: S.moves, ai: 'melee',
    // hits like a summoner's basic jutsu (same formula as player damage), so it is fair against monsters and ninja alike
    hpmax: Math.max(20, Math.round(owner.hpmax * S.hp)), atk: Math.round(20 * S.atk * (1 + jl * 0.08) * (1 + (avgStat(owner) * 1.5) / 40) * (1 + L * 0.02)), def: Math.round((3 + L * 1.2) * S.def) };
}
export const BOSS_KITS = { alpha: ['bite', 'pounce', 'howl', 'slam'], banditqueen: ['throw', 'smokebomb', 'heavy', 'roar'], elderbeast: ['gore', 'quake', 'seal', 'roar', 'slam'], stormdragon: ['skybolt', 'stormbreath', 'claw', 'roar', 'drain'],
  warlord: ['heavy', 'slam', 'throw', 'roar'], wyrm: ['bite', 'venom', 'slam', 'rain'], shogun: ['strike', 'elem', 'slam', 'rain', 'roar'],
  reaper: ['sever', 'ice', 'mist', 'rain', 'strike'], scorpionking: ['sting', 'quake', 'puppet', 'rain', 'roar'], eclipse: ['illusion', 'hex', 'eclipse', 'drain', 'elem'] };
const ELEM_RIDER = { fire: E('burn', 2, 0.3), wind: E('armor_break', 2, 0.3), lightning: E('stun', 1, 0.15), earth: E('slow', 1, 0.4), water: E('weaken', 1, 0.3) };

// ---------- hex maths ----------
export const key = (c, r) => c + ',' + r;
export function toCube(c, r) { const x = c - (r - (r & 1)) / 2; return [x, -x - r, r]; }
export function dist(a, b) { const [x1, y1, z1] = toCube(a[0], a[1]), [x2, y2, z2] = toCube(b[0], b[1]); return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2), Math.abs(z1 - z2)); }
export function neighbors(c, r) {
  const d = r & 1 ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
  return d.map(([dc, dr]) => [c + dc, r + dr]).filter(([x, y]) => x >= 0 && y >= 0 && x < GW && y < GH);
}
export function blockedHex(s, c, r, ignore = null) {
  if (s.rocks.includes(key(c, r))) return true;
  for (const u of Object.values(s.units)) if (u !== ignore && u.hp > 0 && u.c === c && u.r === r) return true;
  return false;
}
// all reachable hexes with step cost, from unit u within budget
export function reachable(s, u, budget) {
  const out = new Map([[key(u.c, u.r), { c: u.c, r: u.r, cost: 0, prev: null }]]), q = [[u.c, u.r]];
  if (hasStatus(u, 'root')) return out;
  while (q.length) { // cheapest-first (wading into shallow water costs 2 AP)
    q.sort((a, b) => out.get(key(a[0], a[1])).cost - out.get(key(b[0], b[1])).cost);
    const [c, r] = q.shift(), cur = out.get(key(c, r));
    if (cur.cost >= budget) continue;
    for (const [nc, nr] of neighbors(c, r)) {
      const k = key(nc, nr); if (blockedHex(s, nc, nr, u)) continue;
      const cost = cur.cost + stepCost(s, nc, nr);
      if (cost > budget) continue;
      const old = out.get(k); if (old && old.cost <= cost) continue;
      out.set(k, { c: nc, r: nr, cost, prev: key(c, r) }); q.push([nc, nr]);
    }
  }
  return out;
}
// ---------- terrain (v0.19.0): tall grass hides you (+10% dodge); shallow water is slow (2 AP to enter), powers up
// water jutsu cast from it (+20%) and conducts lightning into anyone standing in it (+20%)
export const TERRAIN = { grass: { label: 'Tall grass', icon: '🌾', desc: 'Harder to hit while standing here (+10% dodge).' },
  water: { label: 'Shallow water', icon: '💧', desc: 'Costs 2 AP to wade in. Water jutsu cast from here hit 20% harder, and lightning hits anyone standing here 20% harder.' } };
export const terrainAt = (s, c, r) => (s.terrain && s.terrain[key(c, r)]) || null;
const stepCost = (s, c, r) => (terrainAt(s, c, r) === 'water' ? 2 : 1);
function genTerrain(s, R, avoid) {
  s.terrain = {};
  const free = (c, r) => c >= 1 && c <= GW - 2 && r >= 0 && r < GH && !s.rocks.includes(key(c, r)) && !avoid.some(([a, b]) => a === c && b === r) && !s.terrain[key(c, r)];
  const patch = (kind, size) => {
    for (let tries = 0; tries < 20; tries++) {
      const c = 2 + Math.floor(R() * (GW - 4)), r = Math.floor(R() * GH); if (!free(c, r)) continue;
      s.terrain[key(c, r)] = kind; let cur = [c, r];
      for (let i = 1; i < size; i++) { const nb = neighbors(cur[0], cur[1]).filter(([a, b]) => free(a, b)); if (!nb.length) break; cur = nb[Math.floor(R() * nb.length)]; s.terrain[key(cur[0], cur[1])] = kind; }
      return;
    }
  };
  patch('water', 3 + Math.floor(R() * 2)); patch('grass', 3 + Math.floor(R() * 2)); if (R() < 0.6) patch('grass', 2 + Math.floor(R() * 2));
}
export function pathTo(map, c, r) { const p = []; let k = key(c, r); while (k && map.get(k).prev) { const n = map.get(k); p.unshift([n.c, n.r]); k = n.prev; } return p; }

// ---------- rng ----------
function rand(s) { let t = (s.seed += 0x6D2B79F5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

// ---------- setup ----------
// unit spec: {name, look, kind, level, stats{strength,agility,intelligence,willpower}, elements[], bloodline, moves[], jl{}, hpmax, stmax, chmax, hp?, st?, ch?}
// enemy spec: {name, look, kind, level, hpmax, atk, def, element, moves[], ai:'melee'|'ranged', npc:true}
export function apMax(u) { return u.npc ? u.apBase || 5 : 5 + Math.min(4, Math.floor((u.stats.agility || 0) / 50)); }
export function newBattle({ seed, a, b, aStarts = null }) {
  const s = { v: 1, seed: seed >>> 0, turn: 1, side: 'a', status: 'active', winner: null, rocks: [], units: {}, log: [] };
  const R = () => rand(s);
  // terrain: 5-7 rocks in the middle columns, never fully blocking a row
  const n = 5 + Math.floor(R() * 3);
  while (s.rocks.length < n) { const c = 2 + Math.floor(R() * 5), r = Math.floor(R() * GH), k = key(c, r); if (!s.rocks.includes(k) && !(r === 3 && (c === 1 || c === 7))) s.rocks.push(k); }
  genTerrain(s, R, [[1, 3], [7, 3]]);
  s.units.a = mkUnit('a', a, 1, 3, 'A'); s.units.b = mkUnit('b', b, 7, 3, 'B'); s.order = ['a', 'b'];
  const first = aStarts !== null ? (aStarts ? 'a' : 'b') : ((a.stats?.agility || 0) >= (b.npc ? 0 : b.stats?.agility || 0) ? 'a' : 'b');
  s.side = first;
  startTurn(s, first, []);
  return s;
}
// team boss fight: up to 3 players (p1..p3, acting in order) against one boss
export function newRaid({ seed, players, boss }) {
  const s = { v: 1, seed: seed >>> 0, turn: 1, side: 'p1', status: 'active', winner: null, rocks: [], units: {}, log: [], raid: true };
  const R = () => rand(s), starts = [[1, 3], [1, 1], [1, 5]];
  const n = 5 + Math.floor(R() * 3);
  while (s.rocks.length < n) { const c = 2 + Math.floor(R() * 4), r = Math.floor(R() * GH), k = key(c, r); if (!s.rocks.includes(k)) s.rocks.push(k); }
  genTerrain(s, R, [...starts, [7, 3]]);
  s.order = [];
  players.forEach((p, i) => { const id = 'p' + (i + 1); s.units[id] = mkUnit(id, p, starts[i][0], starts[i][1], 'A'); s.order.push(id); });
  s.units.boss = mkUnit('boss', boss, 7, 3, 'B'); s.order.push('boss');
  s.side = s.order[0];
  startTurn(s, s.side, []);
  return s;
}
function mkUnit(id, spec, c, r, team) {
  const u = { id, c, r, team, boss: !!spec.boss, apBase: spec.apBase || 0, uid: spec.uid || null, name: spec.name, look: spec.look || {}, kind: spec.kind || 'ninja', level: spec.level || 1, npc: !!spec.npc,
    stats: spec.stats || {}, elements: spec.elements || (spec.element ? [spec.element] : []), bloodline: spec.bloodline || null,
    moves: spec.moves || [], jl: spec.jl || {}, atk: spec.atk || 0, def: spec.def || 0, ai: spec.ai || 'melee',
    hpmax: spec.hpmax, stmax: spec.stmax || 0, chmax: spec.chmax || 0, effects: [], cd: {}, ap: 0, items: { ...(spec.items || {}) }, usedItems: {}, gear: spec.gear || null, summonNames: spec.summonNames || null };
  u.hp = Math.min(u.hpmax, spec.hp ?? u.hpmax); u.st = Math.min(u.stmax, spec.st ?? u.stmax); u.ch = Math.min(u.chmax, spec.ch ?? u.chmax);
  return u;
}
export const other = (side) => (side === 'a' ? 'b' : 'a');
export function hasStatus(u, k) { return u.effects.some((e) => e.k === k && e.turns > 0); }
function addStatus(u, k, turns, amt) { const e = u.effects.find((x) => x.k === k); if (e) { e.turns = Math.max(e.turns, turns); if (amt) e.amt = Math.max(e.amt || 0, amt); } else u.effects.push(amt ? { k, turns, amt } : { k, turns }); }

export const foesOf = (s, u) => Object.values(s.units).filter((x) => x.team !== u.team && x.hp > 0);
const teamAlive = (s, team) => Object.values(s.units).some((x) => x.team === team && x.hp > 0 && !x.summon); // summons never keep a team in the fight
function finishTeam(s, team, ev) { s.status = 'over'; s.winner = s.raid ? team : team === 'A' ? 'a' : 'b'; ev.push({ t: 'end', winner: s.winner }); return ev; }
function checkWipe(s, ev) {
  if (!teamAlive(s, 'B')) { finishTeam(s, 'A', ev); return true; }
  if (!teamAlive(s, 'A')) { finishTeam(s, 'B', ev); return true; }
  return false;
}
function startTurn(s, side, ev) {
  const u = s.units[side];
  u.ap = apMax(u) + (hasStatus(u, 'speed_up') ? 2 : 0) - (hasStatus(u, 'slow') ? 2 : 0);
  if (!u.npc) { u.st = Math.min(u.stmax, u.st + 3); u.ch = Math.min(u.chmax, u.ch + 2); }
  for (const k of ['burn', 'poison']) if (hasStatus(u, k)) {
    const e = u.effects.find((x) => x.k === k);
    const d = e && e.amt ? e.amt : Math.max(1, Math.round(u.hpmax * DOT[k] * (u.boss ? 0.25 : 1) * (s.pvp && !u.npc ? pvpScale(u.level) : 1))); u.hp = Math.max(0, u.hp - d);
    ev.push({ t: 'dot', who: side, k, dmg: d });
  }
  if (bloodBonus(u, 'regen') && u.hp > 0 && u.hp < u.hpmax) { const h = Math.max(1, Math.round(u.hpmax * bloodBonus(u, 'regen') * (s.pvp ? pvpScale(u.level) : 1))); u.hp = Math.min(u.hpmax, u.hp + h); ev.push({ t: 'heal', who: side, amount: h, bl: true }); }
  if (hasStatus(u, 'regen')) { const h = Math.round(u.hpmax * 0.06 * (s.pvp && !u.npc ? pvpScale(u.level) : 1)); u.hp = Math.min(u.hpmax, u.hp + h); ev.push({ t: 'heal', who: side, amount: h }); }
  if (u.hp <= 0) { ev.push({ t: 'down', who: side }); if (checkWipe(s, ev)) return; return endTurn(s, ev); }
  if (s.raid && u.boss && u.level >= BLAST_MIN_LEVEL) { // v0.37.0: a telegraphed team blast every 4th boss turn
    u.bt = (u.bt || 0) + 1;
    if (u.bt % 4 === 3) { s.charging = true; ev.push({ t: 'charge', who: side }); }
    else if (u.bt % 4 === 0) { s.charging = false; blastTeam(s, u, ev); if (checkWipe(s, ev)) return; }
  }
  if (hasStatus(u, 'stun')) { u.ap = 0; addStatus(u, 'steady', STEADY_TURNS); ev.push({ t: 'stunned', who: side }); }
  ev.push({ t: 'turn', who: side, ap: u.ap });
}
// Boss Blast (v0.37.0): high-level raid bosses wind up for a turn, then hit the whole team for 9% of each
// ninja's health. Armour or a shield cuts it, and the team's healer tops everyone up. Needs a balanced team.
const BLAST_MIN_LEVEL = 30, BLAST_PCT = 0.09;
function blastTeam(s, boss, ev) {
  const hits = [];
  for (const t of Object.values(s.units)) {
    if (t.team === boss.team || t.hp <= 0 || t.summon) continue;
    let d = Math.round(t.hpmax * BLAST_PCT);
    if (hasStatus(t, 'def_up')) d = Math.round(d * 0.5);
    let absorbed = 0;
    if (hasStatus(t, 'shield') && t.shieldHp > 0) { absorbed = Math.min(d, t.shieldHp); t.shieldHp -= absorbed; d -= absorbed; if (t.shieldHp <= 0) t.effects = t.effects.filter((x) => x.k !== 'shield'); }
    t.hp = Math.max(0, t.hp - d);
    hits.push({ who: t.id, dmg: d, absorbed });
    if (t.hp <= 0) ev.push({ t: 'down', who: t.id });
  }
  ev.push({ t: 'blast', who: boss.id, hits });
}
function endTurn(s, ev) {
  summonActs(s, s.side, ev); if (s.status !== 'active') return;
  tickWalls(s, s.side, ev);
  const u = s.units[s.side];
  for (const e of u.effects) e.turns--;
  if (u.cd) for (const k of Object.keys(u.cd)) if (--u.cd[k] <= 0) delete u.cd[k];
  u.effects = u.effects.filter((e) => e.turns > 0);
  let i = s.order.indexOf(s.side);
  for (let k = 0; k < s.order.length; k++) { i = (i + 1) % s.order.length; if (i === 0) s.turn++; if (s.units[s.order[i]].hp > 0) break; }
  s.side = s.order[i];
  startTurn(s, s.side, ev);
  if (s.status === 'active' && s.units[s.side].ap <= 0 && hasStatus(s.units[s.side], 'stun')) { ev.push({ t: 'skip', who: s.side }); endTurn(s, ev); }
}
function finish(s, winner, ev) { return finishTeam(s, s.units[winner].team, ev); }
// a summoner's beast acts on its own right after its summoner's turn, then counts down its stay
function summonActs(s, side, ev) {
  const sid = side + '_s', m = s.units[sid], owner = s.units[side];
  if (!m || m.hp <= 0 || !m.summon) return;
  if (!owner || owner.hp <= 0) { m.hp = 0; ev.push({ t: 'unsummon', who: sid }); return; }
  m.ap = apMax(m) + (hasStatus(m, 'speed_up') ? 2 : 0) - (hasStatus(m, 'slow') ? 2 : 0);
  for (const k of ['burn', 'poison']) if (hasStatus(m, k)) { const e = m.effects.find((x) => x.k === k); const d = e && e.amt ? e.amt : Math.max(1, Math.round(m.hpmax * DOT[k] * (s.pvp && m.level ? pvpScale(m.level) : 1))); m.hp = Math.max(0, m.hp - d); ev.push({ t: 'dot', who: sid, k, dmg: d }); }
  if (m.hp > 0 && !hasStatus(m, 'stun')) {
    const real = s.side; s.side = sid; ev.push({ t: 'sturn', who: sid });
    for (let i = 0; i < 8 && s.status === 'active' && m.hp > 0; i++) {
      let a; try { a = aiChoose(s, sid); } catch { break; }
      if (!a || a.t === 'end') break;
      try { ev.push(...act(s, sid, a)); } catch { break; }
    }
    s.side = real;
  } else if (m.hp > 0) ev.push({ t: 'stunned', who: sid });
  if (s.status !== 'active') return;
  for (const e of m.effects) e.turns--; m.effects = m.effects.filter((e) => e.turns > 0);
  if (m.hp <= 0) { ev.push({ t: 'down', who: sid }); return; }
  if (--m.ttl <= 0) { m.hp = 0; ev.push({ t: 'unsummon', who: sid }); }
}
// Earth Walls crumble after their caster's turns run out
function tickWalls(s, side, ev) {
  if (!s.walls || !s.walls.length) return;
  const gone = [];
  for (const w of s.walls) if (w.owner === side && --w.ttl <= 0) gone.push(...w.keys);
  if (!gone.length) return;
  s.walls = s.walls.filter((w) => w.ttl > 0); s.rocks = s.rocks.filter((k) => !gone.includes(k));
  ev.push({ t: 'wallgone', keys: gone });
}
const liveSummon = (s, side) => { const m = s.units[side + '_s']; return m && m.hp > 0 ? m : null; };

// ---------- move helpers ----------
export function moveDef(u, id) { return u.npc ? ENEMY_MOVES[id] : MOVES[id]; }
export function canUse(s, u, id) {
  const m = moveDef(u, id); if (!m) return 'Unknown technique.';
  if (!u.moves.includes(id)) return 'You have not learned that.';
  if (u.cd && u.cd[id] > 0) return `${m.name} is recharging (${cdLeft(u, id)} turn${cdLeft(u, id) === 1 ? '' : 's'}).`;
  if (u.ap < m.ap) return 'Not enough AP.';
  if (!u.npc && u.st < (m.stamina || 0)) return 'Not enough stamina.';
  if (!u.npc && u.ch < (m.chakra || 0)) return 'Not enough chakra.';
  if (hasStatus(u, 'silence') && (u.npc ? NPC_CHAKRA.includes(id) : (m.chakra || 0) > 0)) return 'You are silenced: chakra jutsu are sealed for now.';
  if (m.summon && liveSummon(s, u.id)) return 'Your summon is already here.';
  return null;
}
// own turns still to wait before a technique can be used again
export function cdLeft(u, id) { return u.cd && u.cd[id] > 0 ? Math.min(u.cd[id], cooldownOf(id)) : 0; }
export function inRange(m, from, to) { const d = dist(from, to); return d >= m.range[0] && d <= m.range[1]; }
// rocks block line of sight for anything thrown or cast further than one hex
function cubeRound(x, y, z) { let rx = Math.round(x), ry = Math.round(y), rz = Math.round(z); const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry; return [rx, ry, rz]; }
export function lineHexes(a, b) {
  const A = toCube(a[0], a[1]), B = toCube(b[0], b[1]), n = dist(a, b), out = [];
  for (let i = 1; i < n; i++) { const t = i / n + 1e-6; const [x, , z] = cubeRound(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); out.push([x + (z - (z & 1)) / 2, z]); }
  return out;
}
export function hasLOS(s, a, b) { return lineHexes(a, b).every(([c, r]) => !s.rocks.includes(key(c, r))); }
export function canHitFrom(s, m, from, to) { return inRange(m, from, to) && (dist(from, to) <= 1 || hasLOS(s, from, to)); }
export function areaHexes(center, radius) {
  const out = []; for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) if (dist(center, [c, r]) <= radius) out.push([c, r]); return out;
}
function statsFor(u, m) {
  if (m.style === 'bloodline') { const b = BLOODLINES[m.bloodline]; return [u.stats[b.main] || 0, u.stats[b.sec] || 0]; }
  const p = STYLE_STATS[m.style]; return p ? [u.stats[p[0]] || 0, u.stats[p[1]] || 0] : [0, 0];
}
export function defenceOf(u) { return u.npc ? u.def : 3 + u.level * 1.5 + (u.stats.strength || 0) * 0.6 + (u.gear ? u.gear.def : 0); }
export function dodgeOf(u) { return u.npc ? 0.05 : Math.min(0.3, (u.stats.agility || 0) * 0.004 + (u.gear ? u.gear.dodge : 0) + bloodBonus(u, 'dodge')); }
// player-vs-player damage scale by level: keeps duels around 5-6 turns at every rank
const PVP_TABLE = [[20, 1], [25, 0.72], [30, 0.6], [40, 0.33], [50, 0.26], [60, 0.22]];
export function pvpScale(level) {
  if (level <= PVP_TABLE[0][0]) return 1;
  for (let i = 1; i < PVP_TABLE.length; i++) { const [l1, v1] = PVP_TABLE[i - 1], [l2, v2] = PVP_TABLE[i]; if (level <= l2) return v1 + ((level - l1) / (l2 - l1)) * (v2 - v1); }
  return PVP_TABLE[PVP_TABLE.length - 1][1];
}
// v0.62.3: Mending Light heals more as its mastery level rises (+8% per level above 1, so +72% at the top level 10)
function healMastery(u, m) { const jl = (u.jl && u.jl[m.id || m.key]) || 1; return u.npc || (m.id || m.key) !== 'mendlight' ? 1 : 1 + (jl - 1) * 0.08; }
// v0.63.2: one line telling players that a jutsu gets stronger as it levels (words only, no numbers changed)
export function levelNote(id, lv = 1, short = false) {
  const m = MOVES[id]; if (!m) return '';
  if (short) return id === 'mendlight' ? `heals ${Math.round(m.heal * (1 + (lv - 1) * 0.08) * 100)}% at Lv ${lv}, +8% per level` : m.power ? `+8% per level` : '';
  if (id === 'mendlight') { const pct = Math.round(m.heal * (1 + (lv - 1) * 0.08) * 100); return `Heals ${pct}% of the target's max health at Lv ${lv}, and more with every level (Lv 10: ${Math.round(m.heal * 1.72 * 100)}%). Less in duels between ninjas.`; }
  if (m.power) { const up = (l) => Math.round(((1 + l * 0.08) / 1.08 - 1) * 100); return `Grows about 8% stronger with every level: ${lv > 1 ? `+${up(lv)}% damage over Lv 1 now, ` : ''}+${up(10)}% at Lv 10.`; }
  return '';
}
// expected / rolled damage of move m from u to t
const FATIGUE_FROM = 25; // duels: round after which hits grow 6% stronger each round
export function damage(s, u, t, m, roll = true) {
  let base;
  if (u.npc) base = u.atk * (m.f || 1) * (roll ? 0.85 + rand(s) * 0.3 : 1);
  else {
    const [a, b] = statsFor(u, m), jl = u.jl[m.id || m.key] || 1;
    base = m.power * (1 + jl * 0.08) * (1 + (a + b * 0.5) / 40) * (1 + u.level * 0.02) * (roll ? 0.9 + rand(s) * 0.2 : 1);
    if (m.style === 'bukijutsu' && u.gear && u.gear.boost) base *= 1 + u.gear.boost; // a sword sharpens every weapon technique
  }
  const el = m.element || (u.npc && m === ENEMY_MOVES.elem ? u.elements[0] : null);
  let mult = elementMult(el, t.elements[0]);
  if (hasStatus(u, 'atk_up')) mult *= 1.3;
  if (hasStatus(u, 'weaken')) mult *= 0.75;
  if (hasStatus(t, 'armor_break')) mult *= 1.25;
  if (hasStatus(t, 'def_up')) mult *= 0.65;
  if (hasStatus(t, 'mark')) mult *= 1.2;
  if (el === 'water' && terrainAt(s, u.c, u.r) === 'water') mult *= 1.2;
  if (el === 'lightning' && terrainAt(s, t.c, t.r) === 'water') mult *= 1.2;
  if (el === 'lightning' && t.gear && t.gear.lightningResist) mult *= 1 - t.gear.lightningResist;
  if (el && t.gear && t.gear.resist && t.gear.resist[el]) mult *= 1 - t.gear.resist[el];
  mult *= (1 + bloodBonus(u, 'dmg')) * (1 - bloodBonus(t, 'dr'));
  if (s.pvp && (!u.npc || u.summon) && (!t.npc || t.summon)) mult *= pvpScale(u.level); // ninja vs ninja (and their summons): longer, more tactical duels
  if (s.pvp && s.turn > FATIGUE_FROM && !u.npc) mult *= 1 + (s.turn - FATIGUE_FROM) * 0.06; // v0.27.4: duels that drag on get more dangerous every round, so nobody can out-heal forever
  const raw = base * mult; // v0.27.4: armour can soak at most 80% of a blow, so high-level duels cannot stall at 1-2 damage a hit
  return { dmg: Math.max(1, Math.round(Math.max(raw * 0.2, raw - defenceOf(t) * 0.5))), mult: elementMult(el, t.elements[0]) };
}

// ---------- actions ----------
// action: {t:'move', to:[c,r]} | {t:'use', move, at:[c,r]} | {t:'end'} | {t:'flee'}
// roll every hit of a technique (or thrown weapon) on its targets; returns true if someone went down
function strike(s, u, m, moveId, targets, e) {
  let downed = false;
  const n = m.hits || 1; // multi-hit techniques roll every blow separately
  const mAll = n > 1 ? { ...m, power: m.power * n } : m; // ...but armour counts once for the whole flurry, so many small hits are not wasted on tough targets
  for (const foe of targets) {
    let landed = false;
    for (let i = 0; i < n && foe.hp > 0; i++) {
      const acc = m.acc + bloodBonus(u, 'acc') + (hasStatus(u, 'focus_up') ? 0.1 : 0) - (hasStatus(u, 'confuse') ? 0.4 : 0) - dodgeOf(foe) - (terrainAt(s, foe.c, foe.r) === 'grass' ? 0.1 : 0);
      let hit = rand(s) < acc;
      const h = { who: foe.id, hit, dodge: !hit && rand(s) < 0.5 };
      if (hit && hasStatus(foe, 'sub')) { // the log takes the hit; the ninja reappears away from the attacker
        foe.effects = foe.effects.filter((x) => x.k !== 'sub'); h.hit = false; h.dodge = false; h.sub = true;
        let best = null;
        for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) {
          if (blockedHex(s, c, r, foe) || dist([c, r], [foe.c, foe.r]) > SUB_STEP) continue;
          const sc = dist([c, r], [u.c, u.r]) * 2 - dist([c, r], [foe.c, foe.r]);
          if (!best || sc > best.sc) best = { sc, c, r };
        }
        if (best) { foe.c = best.c; foe.r = best.r; h.to = [best.c, best.r]; }
        e.hits.push(h); break;
      }
      if (hit) {
        const critC = (m.crit || 0) + (u.npc ? 0 : (u.stats.agility || 0) * 0.002) + bloodBonus(u, 'crit') + (hasStatus(u, 'focus_up') ? 0.15 : 0);
        const { dmg: d0, mult } = damage(s, u, foe, mAll), dmg = n > 1 ? Math.max(1, Math.round(d0 / n)) : d0;
        const crit = rand(s) < critC; let d = crit ? Math.round(dmg * 1.6) : dmg;
        if (hasStatus(foe, 'shield') && foe.shieldHp > 0) { // Water Barrier soaks the blow first
          const ab = Math.min(d, foe.shieldHp); foe.shieldHp -= ab; d -= ab; h.absorbed = ab;
          if (foe.shieldHp <= 0) { foe.effects = foe.effects.filter((x) => x.k !== 'shield'); h.shieldBroken = true; }
        }
        foe.hp = Math.max(0, foe.hp - d); Object.assign(h, { dmg: d, crit, mult });
        if (m.drain) { const g = Math.round(d * m.drain); u.hp = Math.min(u.hpmax, u.hp + g); h.drain = g; }
        const effs = landed ? [] : [...(m.effects || [])]; if (!landed && u.npc && moveId === 'elem' && ELEM_RIDER[u.elements[0]]) effs.push(ELEM_RIDER[u.elements[0]]);
        if (n > 1 && landed) for (const x of m.effects || []) if (x.chance < 1) effs.push(x); // multi-hit: each blow may add its effect
        h.effects = [];
        for (const x of effs) {
          if (foe.boss && (x.k === 'stun' || x.k === 'root' || x.k === 'silence') && rand(s) < 0.5) continue; // bosses shrug off half of all stuns, roots and seals
          if (foe.gear && foe.gear.poisonImmune && x.k === 'poison') continue;
          if (foe.gear && foe.gear.immune && foe.gear.immune.includes(x.k)) continue;
          if (foe.gear && foe.gear.stunResist && x.k === 'stun' && rand(s) < foe.gear.stunResist) continue;
          if (x.k === 'stun' && hasStatus(foe, 'steady')) continue;
          if (hasStatus(foe, x.k) && h.effects.includes(x.k)) continue;
          const chance = Math.min(x.k === 'stun' ? STUN_CAP : DEBUFF_CAP, x.chance + (!u.npc && x.chance < 1 ? (u.stats.willpower || 0) * (x.k === 'stun' ? 0.0015 : 0.003) : 0));
          if (rand(s) < chance) { addStatus(foe, x.k, x.turns, DOT_HIT[x.k] && h.dmg ? Math.max(1, Math.round(h.dmg * DOT_HIT[x.k])) : 0); h.effects.push(x.k); }
        }
        landed = true;
        if (foe.boss && !foe.enraged && foe.hp > 0 && foe.hp < foe.hpmax / 2) { foe.enraged = true; addStatus(foe, 'atk_up', 99); h.enrage = true; }
        if (foe.hp <= 0) downed = true;
      }
      e.hits.push(h);
    }
    // push / pull: bosses are too heavy to move
    if (landed && foe.hp > 0 && (m.push || m.pull)) {
      const last = e.hits[e.hits.length - 1];
      if (foe.boss) last.resisted = true;
      else {
        const steps = m.push || m.pull; let moved = false, slam = false;
        for (let k = 0; k < steps; k++) {
          const here = dist([u.c, u.r], [foe.c, foe.r]);
          if (m.pull && here <= 1) break;
          let best = null;
          for (const [nc, nr] of neighbors(foe.c, foe.r)) {
            const d = dist([u.c, u.r], [nc, nr]);
            if (m.push ? d <= here : d >= here) continue;
            if (blockedHex(s, nc, nr, foe)) { if (m.push) slam = true; continue; }
            if (!best || (m.push ? d > best.d : d < best.d)) best = { c: nc, r: nr, d };
          }
          if (!best) { if (m.push && !neighbors(foe.c, foe.r).some(([nc, nr]) => dist([u.c, u.r], [nc, nr]) > here)) slam = true; break; }
          foe.c = best.c; foe.r = best.r; moved = true; slam = false;
        }
        if (moved) last.moved = [foe.c, foe.r];
        if (m.push && slam && foe.hp > 0) { const x = Math.max(1, Math.round((last.dmg || 0) * 0.4)); foe.hp = Math.max(0, foe.hp - x); last.slam = x; last.dmg = (last.dmg || 0) + x; if (foe.hp <= 0) downed = true; }
      }
    }
  }
  return downed;
}
export function act(s, side, a) {
  const ev = [];
  if (s.status !== 'active') throw new Error('This fight is over.');
  if (s.side !== side) throw new Error('It is not your turn.');
  const u = s.units[side];
  if (a.t === 'flee') {
    ev.push({ t: 'flee', who: side });
    if (!s.raid) return finish(s, other(side), ev);
    u.hp = 0; ev.push({ t: 'down', who: side }); if (!checkWipe(s, ev)) endTurn(s, ev); return ev;
  }
  if (a.t === 'end') { ev.push({ t: 'endturn', who: side }); endTurn(s, ev); return ev; }
  if (a.t === 'item') {
    const it = ITEMS[a.item];
    if (!it || !(u.items && u.items[a.item] > 0)) throw new Error('You have none of that item left.');
    if (u.ap < it.ap) throw new Error('Not enough AP.');
    if (it.power) { // thrown weapon
      const m = { ...it, id: 'it:' + a.item, style: 'bukijutsu', target: it.aoe ? 'hex' : 'enemy' }, target = a.at;
      if (!target) throw new Error('Choose a target.');
      if (!canHitFrom(s, m, [u.c, u.r], target)) throw new Error(inRange(m, [u.c, u.r], target) ? 'A rock is in the way.' : 'Out of range.');
      const foes = foesOf(s, u), tgt = foes.find((f) => f.c === target[0] && f.r === target[1]);
      if (!it.aoe && !tgt) throw new Error('No enemy there.');
      u.ap -= it.ap; u.items[a.item]--; u.usedItems = u.usedItems || {}; u.usedItems[a.item] = (u.usedItems[a.item] || 0) + 1;
      const e = { t: 'use', who: side, move: 'it:' + a.item, item: a.item, name: it.name, style: 'bukijutsu', element: null, at: target, aoe: it.aoe || 0, hits: [] };
      ev.push(e);
      if (strike(s, u, m, m.id, it.aoe ? foes.filter((f) => dist(target, [f.c, f.r]) <= it.aoe) : [tgt], e)) { pushDowns(s, e, ev); checkWipe(s, ev); }
      return ev;
    }
    u.ap -= it.ap; u.items[a.item]--; u.usedItems = u.usedItems || {}; u.usedItems[a.item] = (u.usedItems[a.item] || 0) + 1;
    const e = { t: 'item', who: side, item: a.item, name: it.name, hits: [] };
    if (a.item === 'pill_heal' || a.item === 'pill_heal2' || a.item === 'resin_salve') { const h = Math.round(u.hpmax * (a.item === 'pill_heal2' ? 0.5 : a.item === 'resin_salve' ? 0.25 : 0.3)); u.hp = Math.min(u.hpmax, u.hp + h); e.heal = h; }
    if (a.item === 'pill_chakra' || a.item === 'pill_chakra2') { const f = a.item === 'pill_chakra2' ? 0.7 : 0.4, g = Math.round(u.chmax * f), g2 = Math.round(u.stmax * f); u.ch = Math.min(u.chmax, u.ch + g); u.st = Math.min(u.stmax, u.st + g2); e.focus = g; }
    if (a.item === 'antidote' || a.item === 'resin_salve') { const bad = ['burn', 'poison', 'slow', 'root', 'weaken', 'confuse']; e.cured = u.effects.filter((x) => bad.includes(x.k)).map((x) => x.k); u.effects = u.effects.filter((x) => !bad.includes(x.k)); }
    if (it.buff) { addStatus(u, it.buff.k, it.buff.turns + 1); e.self = [it.buff.k]; }
    if (a.item === 'smoke') for (const f of foesOf(s, u)) if (dist([u.c, u.r], [f.c, f.r]) <= 1) { if (!(f.boss && rand(s) < 0.5)) { addStatus(f, 'confuse', 2); e.hits.push({ who: f.id, effects: ['confuse'] }); } }
    ev.push(e);
    return ev;
  }
  if (a.t === 'move') {
    if (hasStatus(u, 'root')) throw new Error('You are rooted and cannot move.');
    const map = reachable(s, u, u.ap), k = key(a.to[0], a.to[1]);
    if (!map.has(k)) throw new Error('You cannot reach that hex.');
    const path = pathTo(map, a.to[0], a.to[1]), cost = map.get(k).cost;
    u.c = a.to[0]; u.r = a.to[1]; u.ap -= cost;
    ev.push({ t: 'move', who: side, path });
    return ev;
  }
  if (a.t === 'use') {
    const err = canUse(s, u, a.move); if (err) throw new Error(err);
    const m = { ...moveDef(u, a.move), id: a.move };
    if (a.move === 'slash') { if (!u.gear || !u.gear.slash) throw new Error('Equip a sword first.'); m.power = u.gear.slash; m.effects = u.gear.slashFx || []; }
    let target = a.at;
    if (m.target === 'self') target = [u.c, u.r];
    if (m.target === 'hex' && m.range[1] === 0) target = [u.c, u.r];
    if (!target) throw new Error('Choose a target.');
    if (m.target !== 'self' && !(m.range[1] === 0) && !inRange(m, [u.c, u.r], target)) throw new Error('Out of range.');
    if (m.target !== 'self' && !(m.range[1] === 0) && !m.dash && !canHitFrom(s, m, [u.c, u.r], target)) throw new Error('A rock is in the way.');
    const foes = foesOf(s, u), tgt = m.target === 'enemy' ? foes.find((f) => f.c === target[0] && f.r === target[1]) : null;
    if (m.target === 'enemy' && !tgt) throw new Error('No enemy there.');
    // v0.23.0: support jutsu aimed at yourself or a teammate (summons included)
    const ally = m.target === 'ally' ? Object.values(s.units).find((x) => x.team === u.team && x.hp > 0 && x.c === target[0] && x.r === target[1]) : null;
    if (m.target === 'ally' && !ally) throw new Error('Choose yourself or a teammate.');
    // v0.19.0 mechanics: work out where a leap lands, where a wall goes, where a summon appears
    let dashPath = null, wallKeys = null, spot = null;
    if (m.dash && dist([u.c, u.r], target) > 1) {
      if (hasStatus(u, 'root')) throw new Error('You are rooted and cannot leap.');
      const map = reachable(s, u, m.range[1]); let best = null;
      for (const [, h] of map) if (dist([h.c, h.r], target) === 1 && (!best || h.cost < best.cost)) best = h;
      if (!best) throw new Error('There is no way to reach them.');
      dashPath = pathTo(map, best.c, best.r);
    }
    if (m.wall) {
      if (blockedHex(s, target[0], target[1])) throw new Error('Choose an empty hex for the wall.');
      const d0 = dist([u.c, u.r], target);
      wallKeys = [key(target[0], target[1]), ...neighbors(target[0], target[1]).filter(([c, r]) => dist([u.c, u.r], [c, r]) === d0 && !blockedHex(s, c, r)).slice(0, 2).map(([c, r]) => key(c, r))];
    }
    if (m.summon) {
      const near = foes.reduce((acc, f) => (!acc || dist([u.c, u.r], [f.c, f.r]) < dist([u.c, u.r], [acc.c, acc.r]) ? f : acc), null);
      for (const [c, r] of neighbors(u.c, u.r)) { if (blockedHex(s, c, r)) continue; const d = near ? dist([c, r], [near.c, near.r]) : 0; if (!spot || d < spot.d) spot = { c, r, d }; }
      if (!spot) throw new Error('There is no room next to you to summon.');
    }
    u.ap -= m.ap; if (!u.npc) { u.st -= m.stamina || 0; u.ch -= m.chakra || 0; const n = cooldownOf(a.move); if (n) { u.cd = u.cd || {}; u.cd[a.move] = n + 1; } }
    const e = { t: 'use', who: side, move: a.move, name: u.npc ? enemyMoveName(u, a.move) : m.name, style: m.style, element: m.element || (u.npc && a.move === 'elem' ? u.elements[0] : null), at: target, aoe: m.aoe, hits: [] };
    if (dashPath && dashPath.length) { const [lc, lr] = dashPath[dashPath.length - 1]; u.c = lc; u.r = lr; ev.push({ t: 'move', who: side, path: dashPath, dash: true }); }
    ev.push(e);
    if (m.summon) {
      const sid = side + '_s', su = mkUnit(sid, summonSpec(u, m.summon, u.jl[a.move] || 1, (u.summonNames || {})[a.move] || ''), spot.c, spot.r, u.team);
      su.summon = true; su.owner = side; su.ttl = (SUMMONS[m.summon] && SUMMONS[m.summon].ttl) || SUMMON_TURNS; s.units[sid] = su;
      ev.push({ t: 'summon', who: side, unit: JSON.parse(JSON.stringify(su)) });
      return ev;
    }
    if (ally) {
      const hl = Math.round(ally.hpmax * m.heal * healMastery(u, m) * (s.pvp && !ally.npc ? pvpScale(ally.level) : 1)), before = ally.hp;
      ally.hp = Math.min(ally.hpmax, ally.hp + hl);
      for (const x of m.effects) addStatus(ally, x.k, x.turns + (ally === u ? 1 : 0));
      if (ally === u) { e.heal = ally.hp - before; e.self = m.effects.map((x) => x.k); }
      else { e.ally = ally.id; if (m.heal) ev.push({ t: 'heal', who: ally.id, amount: ally.hp - before, by: side }); else e.buff = ally.id; }
      return ev;
    }
    if (wallKeys) { s.rocks.push(...wallKeys); s.walls = s.walls || []; s.walls.push({ owner: side, ttl: m.wall + 1, keys: wallKeys }); ev.push({ t: 'wall', who: side, keys: wallKeys }); return ev; }
    if (a.move === 'focus') { const g = 12 + u.level; u.st = Math.min(u.stmax, u.st + g); u.ch = Math.min(u.chmax, u.ch + g); e.focus = g; }
    if (m.heal) { const h = Math.round(u.hpmax * m.heal * healMastery(u, m) * (s.pvp && !u.npc ? pvpScale(u.level) : 1)); u.hp = Math.min(u.hpmax, u.hp + h); e.heal = h; }
    if (m.cleanse) { e.cured = u.effects.filter((x) => DEBUFFS.includes(x.k)).map((x) => x.k); u.effects = u.effects.filter((x) => !DEBUFFS.includes(x.k)); }
    if (m.dispel) { const gone = tgt.effects.filter((x) => BUFFS.includes(x.k)).map((x) => x.k); tgt.effects = tgt.effects.filter((x) => !BUFFS.includes(x.k)); e.hits.push({ who: tgt.id, hit: true, dmg: 0, dispelled: gone, effects: [] }); return ev; }
    if (m.target === 'self') { for (const x of m.effects) addStatus(u, x.k, x.turns + 1); e.self = m.effects.map((x) => x.k); if (m.shield) { u.shieldHp = Math.round(u.hpmax * m.shield); e.shield = u.shieldHp; } }
    else {
      const downed = strike(s, u, m, a.move, m.aoe ? foes.filter((f) => dist(target, [f.c, f.r]) <= m.aoe) : [tgt], e);
      if (m.recoil && u.hp > 0) { const r = Math.round(u.hpmax * m.recoil); u.hp = Math.max(1, u.hp - r); e.recoil = r; }
      if (downed) { pushDowns(s, e, ev); if (checkWipe(s, ev)) return ev; }
    }
    return ev;
  }
  throw new Error('Unknown action.');
}

function dashLanding(s, u, m, target) {
  if (hasStatus(u, 'root')) return null;
  const map = reachable(s, u, m.range[1]); let best = null;
  for (const [, h] of map) if (dist([h.c, h.r], target) === 1 && (!best || h.cost < best.cost)) best = h;
  return best;
}
function pushDowns(s, e, ev) { const seen = new Set(); for (const h of e.hits) if (!seen.has(h.who) && s.units[h.who] && s.units[h.who].hp <= 0) { seen.add(h.who); ev.push({ t: 'down', who: h.who }); } }

// ---------- AI (used for enemies, and for simulations) ----------
export function aiTurn(s, side, maxSteps = 12) {
  const ev = [];
  for (let i = 0; i < maxSteps && s.status === 'active' && s.side === side; i++) {
    const a = aiChoose(s, side);
    ev.push(...act(s, side, a));
  }
  return ev;
}
export function aiChoose(s, side) {
  const u = s.units[side], foes = foesOf(s, u);
  if (s.raid && s.charging && !u.npc && !u.summon && !hasStatus(u, 'def_up') && !hasStatus(u, 'shield') && !canUse(s, u, 'guard') && !(u.guarded === s.turn)) { u.guarded = s.turn; return { t: 'use', move: 'guard' }; }
  const map = reachable(s, u, u.ap);
  let best = null;
  for (const id of u.moves) {
    const m0 = moveDef(u, id); if (!m0) continue;
    const m = { ...m0, id };
    if (canUse(s, u, id)) continue;
    if (m.dispel || m.cleanse || m.wall) continue; // left to human players
    if (m.target === 'ally' && !m.heal) continue; // team buffs (Battle Cry) are left to human players
    if (m.target === 'ally') { // heal the most hurt teammate in reach (yourself included), if anyone is below half health
      const hurt = Object.values(s.units).filter((x) => x.team === u.team && x.hp > 0 && x.hp < x.hpmax * 0.5 && inRange(m, [u.c, u.r], [x.c, x.r]) && canHitFrom(s, m, [u.c, u.r], [x.c, x.r]))
        .sort((a, b) => a.hp / a.hpmax - b.hp / b.hpmax)[0];
      if (hurt) best = pick(best, { score: 40, a: { t: 'use', move: id, at: [hurt.c, hurt.r] } });
      continue;
    }
    if (m.summon) { if (neighbors(u.c, u.r).some(([c, r]) => !blockedHex(s, c, r))) best = pick(best, { score: 36, a: { t: 'use', move: id } }); continue; }
    if (m.target === 'self') {
      if (id === 'focus') { if (!u.npc && (u.ch < u.chmax * 0.25 || u.st < u.stmax * 0.2)) best = pick(best, { score: 30, a: { t: 'use', move: id } }); continue; }
      const useful = m.heal ? (u.hp < u.hpmax * 0.5 ? 40 : 0) : m.effects.every((x) => hasStatus(u, x.k)) ? 0 : (s.turn <= 3 || u.hp > u.hpmax * 0.4 ? 18 : 6);
      if (id === 'guard') continue;
      if (u.summon && m.effects.some((x) => x.k === 'taunt')) { const tn = u.effects.find((x) => x.k === 'taunt'); if (!tn || tn.turns <= 1) best = pick(best, { score: 60, a: { t: 'use', move: id } }); continue; } // a taunting beast keeps its bellow going every turn
      if (useful) best = pick(best, { score: useful, a: { t: 'use', move: id } });
      continue;
    }
    for (const foe of foes) {
      const fpos = [foe.c, foe.r];
      let opt = null;
      if (m.dash && dist([u.c, u.r], fpos) > 1 && !dashLanding(s, u, m, fpos)) continue;
      for (const [k, h] of map) {
        const from = [h.c, h.r];
        if (u.ap - h.cost < m.ap) continue;
        if (m.dash && h.cost > 0) continue; // a leap is taken from where you stand
        const ok = m.range[1] === 0 ? dist(from, fpos) <= m.aoe : canHitFrom(s, m, from, fpos);
        if (!ok) continue;
        const keepAway = u.ai === 'ranged' || m.range[1] >= 3 ? dist(from, fpos) * 0.6 : 0;
        const sc = -h.cost + keepAway;
        if (!opt || sc > opt.sc) opt = { sc, h };
      }
      if (!opt) continue;
      const from = [opt.h.c, opt.h.r], center = m.range[1] === 0 ? from : fpos;
      const n = m.aoe ? foes.filter((f) => dist(center, [f.c, f.r]) <= m.aoe).length : 1;
      const fresh = m.effects.some((x) => !hasStatus(foe, x.k)); // an effect the target already has is worth nothing (stops endless Mist Veil loops)
      const exp = damage(s, u, foe, m, false).dmg * (m.acc || 0.9) * n + (fresh ? 6 : 0) + (1 - foe.hp / foe.hpmax) * 8;
      // v0.23.0: a provoking ninja draws computer enemies' attacks
      const taunted = u.npc && foes.some((f) => hasStatus(f, 'taunt')) && !hasStatus(foe, 'taunt');
      const score = (exp - opt.h.cost * 0.5) * (foe.summon && foe.hp > exp ? 0.6 : 1) * (taunted ? 0.2 : 1); // go for the summoner, not the beast (unless it can be finished off)
      const act = opt.h.cost > 0 ? { t: 'move', to: [opt.h.c, opt.h.r] } : { t: 'use', move: id, at: m.range[1] === 0 ? null : fpos };
      best = pick(best, { score, a: act });
    }
  }
  if (best) return best.a;
  let step = null;
  const tnt = u.npc ? foes.find((f) => hasStatus(f, 'taunt')) : null;
  const near = tnt || foes.reduce((a, f) => (!a || dist([u.c, u.r], [f.c, f.r]) < dist([u.c, u.r], [a.c, a.r]) ? f : a), null);
  if (!near) return { t: 'end' };
  const fpos = [near.c, near.r];
  for (const [k, h] of map) {
    if (h.cost === 0) continue;
    const d = dist([h.c, h.r], fpos), want = u.ai === 'ranged' ? 3 : 1;
    const sc = -Math.abs(d - want) * 3 - h.cost * 0.2;
    if (!step || sc > step.sc) step = { sc, h };
  }
  if (step && (u.ai !== 'ranged' || dist([u.c, u.r], fpos) !== 3)) return { t: 'move', to: [step.h.c, step.h.r] };
  return { t: 'end' };
}
const pick = (a, b) => (!a || b.score > a.score ? b : a);

// ---------- what a player knows ----------
export function knownMoves({ rankIndex = 0, elements = [], bloodline = null, scrolls = [] }) {
  return Object.entries(MOVES).filter(([id, m]) => {
    if (m.gear) return false;
    if (m.scroll) return scrolls.includes(id);
    if (m.style === 'none') return true;
    if (m.style === 'bloodline') return m.bloodline === bloodline && m.tier <= rankIndex;
    if (m.tier > rankIndex) return false;
    if (m.style === 'ninjutsu') return !m.element || elements.includes(m.element); // v0.23.0: medical ninjutsu has no element
    return true;
  }).map(([id]) => id);
}

// ---------- building fighters from game data (shared by server and offline mode) ----------
export const RANKS = ['Academy Student', 'Genin', 'Chunin', 'Jonin'];
export const KITS = { beast: ['claw', 'bite', 'roar'], ninja: ['strike', 'throw', 'elem', 'heavy'], snake: ['claw', 'venom', 'bite'], ranged: ['throw', 'elem', 'guard', 'strike'],
  // Jonin-era enemies
  mistnin: ['strike', 'ice', 'throw', 'mend'], alchemist: ['venom', 'hex', 'throw', 'mend'], frostbeast: ['bite', 'ice', 'claw'], swordsman: ['sever', 'strike', 'heavy', 'guard'],
  scorpion: ['claw', 'sting', 'quake'], puppeteer: ['puppet', 'throw', 'hex', 'guard'], puppet: ['strike', 'puppet', 'heavy'], golem: ['heavy', 'quake', 'guard'],
  cultist: ['hex', 'illusion', 'elem', 'strike'], shade: ['illusion', 'drain', 'strike'], oracle: ['illusion', 'ice', 'mend', 'elem'], hound: ['bite', 'claw', 'howl'],
  stormcaller: ['skybolt', 'elem', 'strike', 'guard'], thunderbeast: ['claw', 'thunderclap', 'bite'],
  cattle: ['headbutt', 'claw', 'roar'],
  // v0.25.0 Christmas
  elf: ['snowball', 'tinsel', 'guard', 'strike'], santaclaws: ['clawflurry', 'frostclaw', 'giftbomb', 'cocoa', 'roar'] };
export const RANGED_KITS = ['ranged', 'mistnin', 'alchemist', 'puppeteer', 'oracle', 'cultist', 'stormcaller', 'elf'];
// c: character row; jl: {move: level}; pools: {php,pmax,pst,pstmax,pch,pchmax}
export const ALWAYS = ['focus', 'guard'];
// the jutsu a character takes into a fight: their saved loadout, or (if none) their strongest known jutsu
export function loadoutMoves(c) {
  const ri = Math.max(0, RANKS.indexOf(c.rank)), elements = [c.element, c.element2].filter(Boolean);
  const known = knownMoves({ rankIndex: ri, elements, bloodline: c.bloodline, scrolls: c.scrolls || [] }).filter((m) => !ALWAYS.includes(m) && !MOVES[m].counter);
  const slots = c.jutsu_slots || 6, saved = (c.loadout && c.loadout.jutsu) || [];
  let pick = saved.filter((m) => known.includes(m)).slice(0, slots);
  if (!pick.length) { // summons only when chosen. v0.41.0: jutsu you have trained come first, so a new Genin keeps Ember Shot instead of a level-1 rank jutsu
    const lv = (m) => (c.jutsu && c.jutsu[m] && c.jutsu[m].level) || 1;
    pick = [...known].filter((m) => !MOVES[m].summon).sort((a, b) => lv(b) - lv(a) || MOVES[b].tier - MOVES[a].tier).slice(0, slots);
  }
  return { known, pick, slots };
}
export function loadoutItems(c) {
  const owned = c.items || {}, saved = (c.loadout && c.loadout.items) || [], out = {};
  for (const id of saved.slice(0, ITEM_SLOTS)) if (ITEMS[id] && owned[id] > 0) out[id] = Math.min(owned[id], ITEM_STACK);
  return out;
}
// v0.60.0: players can name the beasts they have signed; names are plain letters, numbers and spaces, 2 to 14 long
export const SUMMON_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 '\-]{1,13}$/;
export function cleanSummonNames(n) { const o = {}; if (n && typeof n === 'object') for (const [k, v] of Object.entries(n)) if (MOVES[k] && MOVES[k].summon && typeof v === 'string' && SUMMON_NAME_RE.test(v)) o[k] = v; return o; }
export function playerSpec(c, jl, pools) {
  const elements = [c.element, c.element2].filter(Boolean);
  const g = gearStats(c), bl = BLOODLINES[c.bloodline] || {}, hpx = 1 + g.hp + (bl.hp || 0), chx = 1 + (bl.ch || 0);
  return { uid: c.user_id || null, name: c.name, look: c.appearance, kind: 'ninja', level: c.level, stats: { strength: c.strength, agility: c.agility, intelligence: c.intelligence, willpower: c.willpower },
    elements, bloodline: c.bloodline || null, moves: [...loadoutMoves(c).pick, ...(g.weapon ? ['slash'] : []), ...ALWAYS, ...COUNTERS.filter((id) => (c.scrolls || []).includes(id))], items: loadoutItems(c), jl: jl || {}, gear: g, summonNames: cleanSummonNames((c.loadout || {}).names),
    hpmax: Math.round(pools.pmax * hpx), stmax: pools.pstmax, chmax: Math.round(pools.pchmax * chx), hp: Math.round(pools.php * hpx), st: pools.pst, ch: Math.round(pools.pch * chx) };
}
// st: battle state with foe {hp,atk,def,kit,element,level} and enemy {name,kind,look}
export function enemySpec(st) {
  const f = st.foe, e = st.enemy;
  // academy sparring partners fight exactly like players (same techniques and rules)
  if (f.kit === 'student') {
    const v = f.atk, c = { name: e.name, rank: 'Academy Student', level: f.level || 1, strength: v, agility: v, intelligence: v, willpower: v, element: f.element, appearance: e.look };
    const sp = playerSpec(c, {}, poolsOf(c));
    if (f.moves && f.moves.length) sp.moves = f.moves.filter((m) => MOVES[m]);
    return { ...sp, ai: f.ranged ? 'ranged' : 'melee' };
  }
  return { name: e.name, look: e.look, kind: e.kind, level: f.level || e.level, npc: true, hpmax: f.hp, atk: f.atk, def: f.def, element: f.element || null,
    moves: KITS[f.kit] || KITS.ninja, ai: RANGED_KITS.includes(f.kit) ? 'ranged' : 'melee' };
}
export function enemyMoveName(u, id) { return id === 'elem' && u.elements[0] ? `${ELEMENT_INFO[u.elements[0]].label} Jutsu` : ENEMY_MOVES[id]?.name || id; }
// full fight pools for a character row (same formulas as the database)
export function poolsOf(c) {
  const hp = 80 + c.level * 10 + c.strength * 4 + c.willpower, st = 40 + c.level * 3 + c.strength * 2 + c.agility * 2, ch = 40 + c.level * 3 + c.intelligence * 2 + c.willpower * 2;
  return { php: hp, pmax: hp, pst: st, pstmax: st, pch: ch, pchmax: ch };
}
// a duel: both sides are players; faster (higher Agility) ninja moves first
export function newDuel(seed, ca, jla, cb, jlb) {
  const s = newBattle({ seed, a: playerSpec(ca, jla, poolsOf(ca)), b: playerSpec(cb, jlb, poolsOf(cb)), aStarts: ca.agility >= cb.agility });
  s.pvp = true;
  return s;
}
export const DUEL_TURN_SEC = 60;
// XP to go from level lv to lv+1 (same formula as the database's xp_need)
export function xpNeed(lv) { return 100 * lv * (lv < 5 ? 3 : lv < 15 ? 22 : lv < 30 ? 85 : 190); }
export const MISSION_DAILY_LIMIT = 10, MISSION_AFTER_LIMIT = 0.2;
// XP for one training session (10 energy), same as the database's training_xp
export function trainingXp(lv) { return Math.ceil(xpNeed(lv) / (lv < 5 ? 80 : lv < 15 ? 225 : lv < 30 ? 450 : 650)); }
// mission, quest and boss XP grow with level (same as the database's reward_mult)
export function rewardMult(lv) { return lv < 5 ? 3 : lv < 15 ? 3.96 : lv < 30 ? 4.5 : 5.9; }
// missions only (same as the database's mission_xp_mult): about 3.4x, so each rank takes half as long (19 Nov 2026)
export function missionRyoMult(lv) { return lv < 5 ? 1 : lv < 15 ? 2.2 : 1.7; }
// CEO 18 Dec 2026: farming easy missions is allowed, so there is no weak-foe reduction (mirrors public.mission_level_factor, p86)
export function missionLevelFactor() { return 1; }
export function missionXpMult(lv) { return lv < 5 ? 3 : lv < 15 ? 13.66 : lv < 30 ? 15.3 : 19.77; }

// boss for a team of n players (1-3): smaller teams face a weaker boss
export const BOSSES = {
  // v0.19.0
  caravan: { name: 'Bandit Queen Akane', kind: 'ninja', kit: 'banditqueen', hp: 2200, atk: 41, def: 11, element: 'wind', level: 13, look: { hairStyle: 2, hair: 3, skin: 1, outfit: 3, band: 0, bandSpot: 2 } },
  wolves: { name: 'Greyfang the Alpha', kind: 'beast_wolf', kit: 'alpha', hp: 2500, atk: 50, def: 14, element: null, level: 16, look: { tint: '#5a5a62' } },
  // v0.22.0 end-game: level 55+ Jonin
  storm: { name: 'Raiju, the Storm Dragon', kind: 'beast_snake', kit: 'stormdragon', hp: 86000, atk: 500, def: 56, element: 'lightning', level: 64, look: { tint: '#d8b030' } },
  summon: { name: 'Kurogane, Elder of Beasts', kind: 'beast_boar', kit: 'elderbeast', hp: 13000, atk: 118, def: 28, element: 'earth', level: 28, look: { tint: '#3a3a3a' } },
  iron: { name: 'Warlord Gorou', kind: 'ninja', kit: 'warlord', hp: 7600, atk: 85, def: 22, element: 'earth', level: 26, look: { hairStyle: 0, hair: 0, skin: 3, outfit: 6, band: 1, bandSpot: 1 } },
  serpent: { name: 'Venomfang', kind: 'beast_snake', kit: 'wyrm', hp: 8000, atk: 86, def: 22, element: null, level: 26, look: { tint: '#3a6a3a' } },
  shrine: { name: 'The Hollow Shogun', kind: 'ninja', kit: 'shogun', hp: 14600, atk: 188, def: 36, element: 'lightning', level: 40, look: { hairStyle: 3, hair: 0, skin: 5, outfit: 4, band: 2, bandSpot: 0 } },
  mist: { name: 'Kirishima the Mist Reaper', kind: 'ninja', kit: 'reaper', hp: 40000, atk: 285, def: 40, element: 'water', level: 42, look: { hairStyle: 1, hair: 7, skin: 0, outfit: 5, band: 2, bandSpot: 2 } },
  sands: { name: 'Sekiryu the Scorpion King', kind: 'ninja', kit: 'scorpionking', hp: 54000, atk: 330, def: 46, element: 'earth', level: 52, look: { hairStyle: 4, hair: 3, skin: 2, outfit: 6, band: 1, bandSpot: 1 } },
  eclipse: { name: 'Mother Yoru, the Eclipse Sage', kind: 'ninja', kit: 'eclipse', hp: 80000, atk: 490, def: 52, element: 'wind', level: 62, look: { hairStyle: 2, hair: 6, skin: 4, outfit: 3, band: 1, bandSpot: 0 } },
};
// ---------- v0.25.0 Christmas quest: foes that scale with the player's level, from Academy to Jonin ----------
// anchors: [level, hp, atk, def, xp] of a regular mission enemy at that level (taken from the mission board; xp is what a win pays at that level)
const XMAS_CURVE = [[1, 75, 20, 1, 105], [2, 102, 20, 2, 135], [3, 130, 24, 3, 180], [4, 143, 30, 4, 225], [6, 172, 32, 6, 1639], [8, 279, 36, 8, 2186], [10, 309, 51, 10, 2732], [13, 453, 52, 13, 4098], [15, 481, 67, 15, 5508],
  [16, 540, 70, 16, 5508], [20, 774, 72, 20, 8568], [22, 980, 76, 22, 9486], [24, 1300, 90, 24, 10404], [26, 1480, 93, 26, 11016], [28, 1820, 112, 28, 11628], [30, 2100, 118, 29, 16607], [33, 3282, 160, 32, 20758],
  [38, 4900, 225, 36, 24712], [45, 6300, 300, 43, 27678], [48, 7600, 400, 46, 32620], [54, 8400, 430, 51, 31632], [60, 10000, 520, 58, 36000]];
export const XMAS_SCALE = { elf: [0.7, 0.95, 0.95], boss: [1.35, 1.0, 1.0] }; // hp, atk, def against a regular mission enemy
export function xmasFoe(level, boss) {
  const L = Math.max(1, Math.min(60, level | 0)), C = XMAS_CURVE; let i = 0; while (i < C.length - 2 && C[i + 1][0] <= L) i++;
  const a = C[i], b = C[i + 1], t = Math.max(0, Math.min(1, (L - a[0]) / (b[0] - a[0]))), lerp = (k) => a[k] + (b[k] - a[k]) * t, [fh, fa, fd] = XMAS_SCALE[boss ? 'boss' : 'elf'];
  // rewards: an elf pays what a regular mission pays, Santa Claws four times that; ryo is 1x (elf) or 6x (Santa) the price of a bowl of Small Ramen's base (20 + 8 x level)
  return { hp: Math.round(lerp(1) * fh), atk: Math.round(lerp(2) * fa), def: Math.round(lerp(3) * fd), level: boss ? L + 1 : L, kit: boss ? 'santaclaws' : 'elf',
    xp: Math.round(lerp(4) * (boss ? 4 : 1)), ryo: (20 + 8 * L) * (boss ? 6 : 1) };
}
const BOSS_SCALE = { 1: [0.3, 0.65], 2: [0.6, 0.85], 3: [1, 1] };
export function bossSpec(line, n) {
  const b = BOSSES[line], [hf, af] = BOSS_SCALE[Math.max(1, Math.min(3, n))];
  return { name: b.name, look: b.look, kind: b.kind, level: b.level, npc: true, boss: true, apBase: 7, hpmax: Math.round(b.hp * hf), atk: Math.round(b.atk * af), def: b.def,
    element: b.element, moves: BOSS_KITS[b.kit], ai: 'melee' };
}

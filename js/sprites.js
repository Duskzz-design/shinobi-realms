// Procedural pixel-art ninja sprites. 22x28 grid (body 18 wide + room for a drawn weapon), auto-outlined.
// look = appearance from the creator, plus optional look.eq = equipped gear ids {weapon, head, chest, arms, legs}.
import { ART, ART_N, hd, up2, upN, tagLogical } from './art.js';
export const W = 22, H = 28;

export const PALETTES = {
  hair: ['#1d1a2b', '#5b3a24', '#c8892f', '#f2d04b', '#d8452f', '#3b6fd4', '#e9e3d8', '#d86fae'],
  skin: ['#ffe0c2', '#f5c99b', '#e0a878', '#c38556', '#8f5a35', '#5e3a22'],
  outfit: ['#e8742c', '#2f5fa8', '#3a8a4a', '#7a3ea0', '#2b2b38', '#c23a3a', '#8a6a3a', '#3fa3a3'],
  band: ['#2b4fa0', '#1d1d24', '#c23a3a', '#e8e0cf'],
};
export const HAIR_STYLES = ['Spiky', 'Short', 'Long', 'Topknot', 'Ponytail'];
export const BAND_SPOTS = ['Forehead', 'Neck', 'Arm', 'None'];

export const VILLAGES = {
  pine: { name: 'Hidden Pine', short: 'Pine', color: '#3a8a4a', dark: '#245c30', desc: 'Forest village of balance. Gentle valleys, tall pines, quick feet.' },
  dune: { name: 'Hidden Ember', short: 'Ember', color: '#e07a2c', dark: '#9a4a14', desc: 'Canyon fortress in the red sands. Patient, fierce, unbreakable.' },
  tide: { name: 'Hidden Tide', short: 'Tide', color: '#2f7fc4', dark: '#1d4f80', desc: 'Island harbour wrapped in sea fog. Silent, fluid, deadly.' },
};

export const DEFAULT_LOOK = { hairStyle: 0, hair: 0, skin: 1, outfit: 0, band: 0, bandSpot: 0 };

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// How each piece of gear looks on a ninja. Weapons: len short|long|big; colours for blade, hilt, guard, sheath.
const WEAPON_LOOK = {
  tanto: { len: 'short', blade: '#d6dae2', hilt: '#3a2a1e', guard: '#8a8f9c', sheath: '#6a4024' },
  katana: { len: 'long', blade: '#e4e8ee', hilt: '#e8e0cf', wrap: '#2b2b38', guard: '#f2c14a', sheath: '#2b2b38' },
  anbu_blade: { len: 'long', blade: '#c9ccd4', hilt: '#3a3e48', wrap: '#1d1d24', guard: '#8a8f9c', sheath: '#1d1d24' },
  cleaver: { len: 'big', blade: '#b4b9c2', hilt: '#5a3a22', guard: '#3a2a1e' },
  fangblade: { len: 'long', blade: '#8be08f', hilt: '#2e5a34', wrap: '#1d3a22', guard: '#e8e0cf', sheath: '#2e5a34' },
  thunderclap: { len: 'long', blade: '#ffe07a', hilt: '#2b2b38', wrap: '#f2c14a', guard: '#f2c14a', sheath: '#33335a' },
  mistcutter: { len: 'long', blade: '#c8ecf6', hilt: '#3a5a7a', wrap: '#e8f4ff', guard: '#e8f4ff', sheath: '#4a6a8a' },
  stingblade: { len: 'long', blade: '#f0a848', hilt: '#5a2a1a', wrap: '#c43c32', guard: '#c43c32', sheath: '#7a3a1a' },
  duskfang: { len: 'long', blade: '#c49af0', hilt: '#2a1a3a', wrap: '#9a5ad0', guard: '#f2c14a', sheath: '#3a2a5a' },
  kodachi: { len: 'short', blade: '#c9ccd4', hilt: '#a8703a', guard: '#6a4024', sheath: '#5a3a1a' },
  steel_katana: { len: 'long', blade: '#5a6478', hilt: '#2b2b38', wrap: '#6a8ab4', guard: '#8a8f9c', sheath: '#2b2f3a' },
  chakra_blade: { len: 'long', blade: '#7cc4ff', hilt: '#2b2f4a', wrap: '#7cc4ff', guard: '#e8ecf0', sheath: '#3a5a8a' },
  stormbrand: { len: 'long', blade: '#ffe07a', hilt: '#22224a', wrap: '#6a6ab4', guard: '#f2c14a', sheath: '#3a3a6a' },
  raijin_fang: { len: 'long', blade: '#fff6c8', hilt: '#1a1a3a', wrap: '#f2c14a', guard: '#ffe07a', sheath: '#22224a' },
};
// armour: main colour, light, dark, and an optional accent
const ARMOUR_LOOK = {
  genin_head: { c: '#2b4fa0' }, flak_head: { c: '#4e5e34', big: true }, anbu_head: { mask: true },
  iron_helm: { helm: true, c: '#8a8f9c', l: '#c9ccd4', d: '#5a5f6a' }, reaper_hood: { hood: true, c: '#3a3e4a', l: '#545a6a', d: '#24262e' },
  stormcaller_mask: { helm: true, c: '#22224a', l: '#f2c14a', d: '#14142e' }, storm_head: { helm: true, c: '#3a3a6a', l: '#6a6ab4', d: '#22224a' },
  santa_hat_2026: { santa: true, c: '#c43c32', l: '#ff6a5a', d: '#8a2a22' },
  eclipse_crown: { crown: true, c: '#f2c14a', l: '#fff1a8', d: '#b8862a', a: '#9a5ad0' },
  genin_chest: { strap: true, c: '#6a4024', a: '#c8a070' }, flak_chest: { vest: true, c: '#5f7040', l: '#7a8c52', d: '#44522c' },
  anbu_chest: { plate: true, c: '#d8dce2', l: '#f4f6f8', d: '#9aa0aa' }, hollow_plate: { plate: true, c: '#4a4e5a', l: '#6a707c', d: '#30333c', a: '#ffe07a' },
  dragonscale_mail: { plate: true, c: '#c89a2a', l: '#f2c14a', d: '#7a5a1a', a: '#3a3a6a' }, storm_chest: { plate: true, c: '#3a3a6a', l: '#6a6ab4', d: '#22224a', a: '#ffe07a' },
  kings_mantle: { cape: true, c: '#a8282a', d: '#701a1c', a: '#f2c14a' },
  genin_arms: { c: '#e8e0cf', d: '#c2b8a4' }, flak_arms: { c: '#7a8088', d: '#5a5f68', l: '#a0a6ae' }, anbu_arms: { c: '#e8ecf0', d: '#a8aeb8', l: '#ffffff' },
  storm_arms: { c: '#3a3a6a', d: '#22224a', l: '#6a6ab4' },
  scale_bracers: { c: '#3a8a5a', d: '#245c3a', l: '#6ac08a' }, sandshell_bracers: { c: '#d8b070', d: '#a8803e', l: '#f0d49a' },
  genin_legs: { c: '#e8e0cf', d: '#c2b8a4' }, flak_legs: { c: '#7a8088', d: '#5a5f68', l: '#a0a6ae' }, anbu_legs: { c: '#3a3e48', d: '#24262e', l: '#6a707c' },
  storm_legs: { c: '#3a3a6a', d: '#22224a', l: '#6a6ab4' },
  tidewalker_greaves: { c: '#2f6fb4', d: '#1d4f80', l: '#6aa8e8' }, moonshadow_greaves: { c: '#4a2a6a', d: '#2e1a44', l: '#8a6ac8' },
  // crafted at the Forge (v0.18.0)
  leather_head: { c: '#8a5a2a', big: true }, steel_head: { helm: true, c: '#4a4e5a', l: '#7a8090', d: '#2b2f3a' }, chakra_head: { helm: true, c: '#3a5a8a', l: '#6a9ad4', d: '#1d2f4a' },
  leather_chest: { vest: true, c: '#8a5a2a', l: '#b47a42', d: '#5a3a1a' }, steel_chest: { plate: true, c: '#4a4e5a', l: '#7a8090', d: '#2b2f3a', a: '#6a8ab4' }, chakra_chest: { plate: true, c: '#3a5a8a', l: '#6a9ad4', d: '#1d2f4a', a: '#7cc4ff' },
  leather_arms: { c: '#8a5a2a', d: '#5a3a1a', l: '#b47a42' }, steel_arms: { c: '#4a4e5a', d: '#2b2f3a', l: '#7a8090' }, chakra_arms: { c: '#3a5a8a', d: '#1d2f4a', l: '#6a9ad4' },
  leather_legs: { c: '#8a5a2a', d: '#5a3a1a', l: '#b47a42' }, steel_legs: { c: '#4a4e5a', d: '#2b2f3a', l: '#7a8090' }, chakra_legs: { c: '#3a5a8a', d: '#1d2f4a', l: '#6a9ad4' },
};

// dir: 0 down, 1 left, 2 right, 3 up. frame: 0 idle, 1/2 walk, 3 attack
export function drawNinjaRaw(look, dir = 0, frame = 0, nn = ART_N) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  // body coordinates: head top at y=1, feet at y=26; x 0..17 is the body box (centred at 8.5), shifted 2 right
  const P = (col, px, py, w = 1, h = 1) => { if (!col) return; x.fillStyle = col; x.fillRect(px + 2, py + 1, w, h); };
  const line = (col, x0, y0, x1, y1, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) P(col, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); };
  const L = { ...DEFAULT_LOOK, ...look };
  const eq = L.eq || {};
  const A = (slot) => ARMOUR_LOOK[eq[slot]] || null;
  const wpn = WEAPON_LOOK[eq.weapon] || null;
  const head = A('head'), chest = A('chest'), arms = A('arms'), legs = A('legs');
  const fullAnbu = ['head', 'chest', 'arms', 'legs'].every((s) => String(eq[s] || '').startsWith('anbu_'));
  // special bodies for non-human enemies: wooden puppet, stone golem, living shadow, pale wraith
  const BODY = { puppet: { skin: '#c8945a', hair: '#5a3418', out: '#7a4a2a' }, golem: { skin: '#9a9282', hair: '#6a6252', out: '#7a7266' },
    shade: { skin: '#3a3450', hair: '#1d1828', out: '#241e34' }, wraith: { skin: '#cfe0ea', hair: '#e8f0f4', out: '#8aa4b8' } }[L.body] || null;
  const hair = BODY ? BODY.hair : PALETTES.hair[L.hair] || PALETTES.hair[0];
  const skin = BODY ? BODY.skin : PALETTES.skin[L.skin] || PALETTES.skin[1];
  const out = L.robe || (BODY ? BODY.out : fullAnbu ? '#3a3d48' : PALETTES.outfit[L.outfit] || PALETTES.outfit[0]);
  const band = PALETTES.band[L.band] || PALETTES.band[0];
  const pants = '#33334a', pantsD = '#232333', pantsL = '#47476a';
  const metal = '#d6dae2', metalD = '#8a8f9c', metalL = '#ffffff';
  const outD = shade(out, -40), outDD = shade(out, -70), outL = shade(out, 32);
  const skinD = shade(skin, -28), skinDD = shade(skin, -60), skinL = shade(skin, 14);
  const hairD = shade(hair, -38), hairL = shade(hair, 38);
  const eye = L.glow || (L.body === 'shade' ? '#d8b0ff' : L.body === 'wraith' ? '#7ce8ff' : L.body === 'golem' ? '#ffb04a' : '#20162a');
  const blush = BODY ? skin : mix(skin, '#ff6a6a', 0.28), mouth = shade(skin, -70);
  const sandal = '#4a3020', sandalD = '#2e1c12';
  const side = dir === 1 || dir === 2, back = dir === 3, front = dir === 0;
  const walkA = frame === 1, walkB = frame === 2, atk = frame === 3;
  const hs = L.hairStyle;
  const covered = head && (head.helm || head.hood);

  // ---------- behind the body ----------
  if (L.tail === 'scorpion') { // segmented tail arcing up over the shoulder, stinger raised
    const tc = L.tailCol || '#c8892f', td = shade(tc, -45), tl = shade(tc, 40);
    const segs = side ? [[4, 19], [2, 16], [1, 12], [1, 8], [2, 5], [4, 3], [6, 2]] : [[12, 20], [15, 18], [17, 14], [18, 10], [17, 6], [15, 3], [13, 2]];
    segs.forEach(([a, b], i) => { P(tc, a - 1, b - 1, 3, 3); P(tl, a - 1, b - 1, 1, 1); P(td, a + 1, b + 1, 1, 1); if (i % 2) P(td, a - 1, b, 3, 1); });
    const [sx, sy] = segs[segs.length - 1]; P('#c43c32', sx + (side ? 2 : -2), sy, 2, 2); P('#ffd36b', sx + (side ? 3 : -2), sy + 2, 1, 2);
  }
  if (chest && chest.cape) { // royal mantle hangs behind
    if (front) { P(chest.d, 2, 13, 2, 11); P(chest.d, 14, 13, 2, 11); P(chest.c, 3, 13, 1, 10); P(chest.c, 14, 13, 1, 10); }
    if (side) { P(chest.c, 3, 12, 3, 12); P(chest.d, 3, 21, 3, 3); P(chest.d, 3, 12, 1, 12); }
  }
  if (hs === 2 && !covered) { // long hair behind the shoulders
    if (front) { P(hairD, 3, 5, 2, 10); P(hairD, 13, 5, 2, 10); P(hair, 3, 5, 1, 8); P(hair, 14, 5, 1, 8); }
    if (side) { P(hair, 4, 5, 4, 10); P(hairD, 4, 12, 4, 3); }
  }
  if (hs === 4 && !covered && side) { P(hair, 2, 4, 2, 2); P(hair, 1, 6, 2, 3); P(hairD, 1, 9, 2, 2); }
  const sheathed = wpn && !atk;
  const drawSheath = (x0, y0, x1, y1, hx0, hy0, hx1, hy1) => { // sheath line + hilt line
    if (wpn.len === 'big') { line(wpn.blade, x0, y0, x1, y1, 2); line(shade(wpn.blade, -45), x0 + 1, y0 + 1, x1 + 1, y1, 1); }
    else line(wpn.sheath, x0, y0, x1, y1, 1);
    line(wpn.hilt, hx0, hy0, hx1, hy1, 1);
    if (wpn.wrap) P(wpn.wrap, Math.round((hx0 + hx1) / 2), Math.round((hy0 + hy1) / 2));
    P(wpn.guard, hx1, hy1 + 1); P(wpn.guard, hx1 - 1, hy1 + 1);
  };
  if (sheathed && wpn.len !== 'short') {
    if (front) drawSheath(14, 9, 2, 21, 17, 5, 15, 7);
    if (side) drawSheath(6, 9, 13, 21, 3, 5, 5, 7);
  }

  // ---------- legs + feet ----------
  if (L.body === 'wraith') { // fading ghostly trail instead of legs
    P(out, side ? 6 : 5, 20, side ? 6 : 8, 2); P(shade(out, 25), side ? 6 : 5, 22, side ? 5 : 7, 2); P(shade(out, 45), side ? 7 : 6, 24, side ? 3 : 5, 1); P(shade(out, 60), side ? 8 : 7, 25, side ? 2 : 3, 1);
  } else if (!side) {
    const lU = walkA ? 1 : 0, rU = walkB ? 1 : 0;
    // crotch + legs
    P(pants, 5, 20, 8, 2); P(pantsD, 8, 21, 2, 1);
    P(pants, 5, 21, 3, 4 - lU); P(pantsL, 5, 21, 1, 3 - lU); P(pantsD, 7, 22, 1, 3 - lU);
    P(pants, 10, 21, 3, 4 - rU); P(pantsD, 12, 21, 1, 4 - rU); P(pantsL, 10, 22, 1, 2 - rU);
    const shin = (lx, up) => {
      if (!legs) return;
      P(legs.c, lx, 22 - up, 3, 3); P(legs.d, lx, 24 - up, 3, 1); if (legs.l) P(legs.l, lx, 22 - up, 1, 2);
      if (!legs.l) { P(legs.d, lx, 23 - up, 3, 1); } // bandage wraps
    };
    shin(5, lU); shin(10, rU);
    // sandals with toes
    P(sandal, 5, 25 - lU, 3, 1); P(sandalD, 5, 26 - lU, 3, 1); P(skin, 6, 25 - lU, 1, 1);
    P(sandal, 10, 25 - rU, 3, 1); P(sandalD, 10, 26 - rU, 3, 1); P(skin, 11, 25 - rU, 1, 1);
  } else {
    const legPair = (fx, bx) => { // fx/bx: x of front and back leg
      P(pantsD, bx, 20, 3, 5); P(sandalD, bx, 25, 4, 2);
      P(pants, fx, 20, 3, 5); P(pantsL, fx, 20, 1, 4);
      if (legs) { P(shade(legs.c, -25), bx, 22, 3, 3); P(legs.c, fx, 22, 3, 3); if (legs.l) P(legs.l, fx, 22, 1, 2); else P(legs.d, fx, 23, 3, 1); }
      P(sandal, fx, 25, 4, 1); P(sandalD, fx, 26, 4, 1); P(skin, fx + 3, 25, 1, 1);
    };
    P(pants, 6, 19, 6, 2);
    if (walkA) legPair(9, 5); else if (walkB) legPair(5, 9); else legPair(7, 8);
  }

  // long robe over the legs (cultists, witches, priests, oracles)
  if (L.robe) {
    const rD = shade(L.robe, -40), rL = shade(L.robe, 28);
    if (!side) { P(L.robe, 4, 19, 10, 7); P(rL, 4, 19, 1, 6); P(rD, 13, 19, 1, 7); P(rD, 8, 21, 1, 5); P(rD, 4, 25, 10, 1); }
    else { P(L.robe, 5, 19, 8, 7); P(rL, 6, 19, 1, 6); P(rD, 5, 25, 8, 1); P(rD, 10, 21, 1, 4); }
  }
  // ---------- torso ----------
  const tx0 = side ? 6 : 4, tw = side ? 6 : 10;
  P(out, tx0, 12, tw, 8); P(outL, tx0 + 1, 13, 1, 5); P(outD, tx0 + tw - 1, 13, 1, 6); P(outD, tx0, 18, tw, 1);
  if (front) { P(outDD, 8, 12, 2, 1); P(skinD, 8, 12, 2, 1); P(outD, 7, 12, 1, 2); P(outD, 10, 12, 1, 2); P('#3a3a48', 8, 13, 2, 1); } // collar + mesh undershirt
  if (side) P(outD, 10, 12, 2, 1);
  // belt
  P('#3a2a1e', tx0, 19, tw, 1);
  if (front) { P(metalD, 8, 19, 2, 1); } else if (back) { P('#3a2a1e', 8, 18, 2, 1); } else P(metalD, 10, 19, 1, 1);
  // chest armour
  if (chest) {
    if (chest.strap) { line(chest.c, tx0 + 1, 12, tx0 + tw - 2, 18); if (front) { P(chest.a, 11, 16, 2, 2); P(shade(chest.a, -40), 11, 17, 2, 1); } }
    if (chest.vest) {
      P(chest.c, tx0, 12, tw, 7); P(chest.d, tx0 + tw - 1, 12, 1, 7); P(chest.l, tx0, 13, 1, 5);
      if (front) { P(chest.l, 5, 12, 3, 1); P(chest.l, 10, 12, 3, 1); P(skinD, 8, 12, 2, 1); P(chest.d, 8, 13, 2, 6); P(chest.l, 5, 15, 2, 2); P(chest.d, 5, 15, 2, 1); P(chest.l, 11, 15, 2, 2); P(chest.d, 11, 15, 2, 1); }
      if (back) { P(chest.l, 5, 12, 8, 1); P(chest.d, 6, 15, 6, 1); }
      if (side) { P(chest.l, 7, 12, 4, 1); P(chest.l, 9, 15, 2, 2); }
    }
    if (chest.plate) {
      const px0 = side ? 7 : 5, pw = side ? 5 : 8;
      P(chest.c, px0, 13, pw, 5); P(chest.l, px0, 13, pw, 1); P(chest.l, px0, 13, 1, 4); P(chest.d, px0, 17, pw, 1); P(chest.d, px0 + pw - 1, 13, 1, 5);
      if (!side) { P('#2b2b38', 5, 12, 2, 1); P('#2b2b38', 11, 12, 2, 1); }
      if (chest.a && front) { P(chest.a, 9, 14); P(chest.a, 8, 15); P(chest.a, 9, 16); }
    }
    if (chest.cape) {
      if (front) { P(chest.a, 5, 12, 8, 1); P(shade(chest.a, -40), 8, 13, 2, 1); }
      if (back) { P(chest.c, 3, 12, 12, 12); P(chest.d, 3, 21, 12, 3); P(chest.d, 8, 13, 1, 10); P(chest.a, 4, 12, 10, 1); }
      if (side) { P(chest.a, 6, 12, 5, 1); }
    }
  }

  // ---------- arms ----------
  const sw = walkA ? 1 : walkB ? -1 : 0;
  const armWear = (ax, ay, w) => { if (!arms) return; P(arms.c, ax, ay + 3, w, 3); P(arms.d, ax, ay + 5, w, 1); if (arms.l) P(arms.l, ax, ay + 3, 1, 2); else P(arms.d, ax, ay + 4, w, 1); };
  if (!side) {
    const ly = 12 + Math.max(0, sw), ry = 12 + Math.max(0, -sw);
    P(out, 2, ly, 2, 6); P(outL, 2, ly, 1, 4); P(outD, 3, ly + 5, 1, 1); armWear(2, ly, 2); P(skin, 2, ly + 6, 2, 1); P(skinD, 3, ly + 7, 1, 1); P(skin, 2, ly + 7, 1, 1);
    if (atk) { // right arm thrust forward/up
      P(out, 14, 12, 2, 2); P(out, 15, 11, 2, 2); P(outD, 15, 12, 2, 1); P(skin, 16, 10, 2, 2); P(skinD, 17, 11, 1, 1);
    } else {
      P(out, 14, ry, 2, 6); P(outD, 15, ry, 1, 6); armWear(14, ry, 2); P(skin, 14, ry + 6, 2, 1); P(skinD, 15, ry + 6, 1, 2); P(skin, 14, ry + 7, 1, 1);
    }
  } else if (atk) {
    P(out, 9, 13, 5, 2); P(outD, 9, 14, 5, 1); if (arms) { P(arms.c, 11, 13, 3, 2); P(arms.d, 11, 14, 3, 1); } P(skin, 14, 13, 2, 2); P(skinD, 15, 14, 1, 1);
  } else {
    const ax = 8 + sw;
    P(outD, ax, 13, 3, 5); P(out, ax, 13, 2, 5); P(outL, ax, 13, 1, 3); armWear(ax, 13, 3); P(skin, ax, 18, 2, 2); P(skinD, ax + 1, 19, 1, 1);
  }
  // cosmetic bands on neck / arm
  if (L.bandSpot === 1) { P(band, side ? 6 : 5, 12, side ? 6 : 8, 1); P(shade(band, 30), side ? 7 : 6, 12, 2, 1); }
  if (L.bandSpot === 2) { if (!side) P(band, 2, 14 + Math.max(0, sw), 2, 1); else P(band, 8 + sw, 14, 3, 1); }
  // short blade at the hip
  if (sheathed && wpn.len === 'short') {
    if (front) { P(wpn.sheath, 12, 19, 3, 1); P(wpn.hilt, 15, 18, 1, 1); P(wpn.hilt, 16, 17, 1, 1); P(wpn.guard, 15, 19, 1, 1); }
    if (side) { P(wpn.sheath, 4, 19, 3, 1); P(wpn.hilt, 3, 18, 1, 1); P(wpn.guard, 4, 18, 1, 1); }
    if (back) { P(wpn.sheath, 3, 19, 3, 1); P(wpn.hilt, 2, 18, 1, 1); }
  }

  // ---------- head ----------
  if (!side) {
    P(skin, 6, 1, 6, 1); P(skin, 5, 2, 8, 1); P(skin, 4, 3, 10, 8); P(skin, 5, 11, 8, 1);
    P(skinL, 5, 3, 2, 2); P(skinD, 13, 4, 1, 7); P(skinD, 6, 11, 6, 1); P(skinDD, 7, 12, 4, 0);
    P(skinD, 8, 12, 2, 1); // neck shadow
    if (front) {
      // eyes: dark with a white catch-light, brows, mouth, cheeks
      P(eye, 6, 7, 2, 2); P('#ffffff', 6, 7, 1, 1); P(eye, 10, 7, 2, 2); P('#ffffff', 10, 7, 1, 1);
      P(hairD, 6, 6, 2, 1); P(hairD, 10, 6, 2, 1);
      P(mouth, 8, 10, 2, 1);
      P(blush, 5, 9, 1, 1); P(blush, 12, 9, 1, 1);
    }
  } else {
    P(skin, 7, 1, 5, 1); P(skin, 6, 2, 7, 1); P(skin, 5, 3, 9, 8); P(skin, 6, 11, 7, 1);
    P(skinL, 11, 3, 2, 2); P(skinD, 6, 11, 5, 1); P(skinD, 8, 12, 2, 1);
    P(skin, 14, 7, 1, 2); P(skinD, 14, 8, 1, 1); // nose
    P(eye, 11, 7, 1, 2); P('#ffffff', 12, 7, 1, 1); P(eye, 12, 8, 1, 1); P(hairD, 11, 6, 2, 1);
    P(mouth, 12, 10, 1, 1); P(blush, 11, 9, 1, 1);
    P(skinD, 8, 7, 1, 2); P(skinDD, 8, 8, 1, 1); // ear
  }

  // special-body details: puppet joints, golem cracks, wraith/shade glow
  if (L.body === 'puppet' && !back) { P(shade(skin, -45), front ? 4 : 6, 9, front ? 10 : 8, 1); P(shade(skin, -45), front ? 8 : 12, 10, 1, 2); if (front) { P('#c43c32', 5, 9, 1, 1); P('#c43c32', 12, 9, 1, 1); } }
  if (L.body === 'golem' && !back) { P(shade(skin, -40), front ? 6 : 10, 3, 1, 3); P(shade(skin, -40), front ? 11 : 12, 9, 2, 1); P('#6aa04a', front ? 4 : 6, 3, 2, 1); }
  if ((L.body === 'shade' || L.body === 'wraith' || L.glow) && !back) { if (front) { P(eye, 6, 7, 2, 1); P(eye, 10, 7, 2, 1); P(shade(eye, 60), 6, 7, 1, 1); P(shade(eye, 60), 10, 7, 1, 1); } else { P(eye, 11, 7, 2, 1); } }
  // face masks: cloth over nose and mouth, or a horned oni mask
  if (L.mask === 'cloth' && !back) { const mc = L.maskCol || '#3a3e48'; if (front) { P(mc, 4, 9, 10, 3); P(shade(mc, 30), 4, 9, 10, 1); P(shade(mc, -30), 5, 11, 8, 1); } else { P(mc, 9, 9, 6, 3); P(shade(mc, 30), 9, 9, 6, 1); P(mc, 7, 9, 2, 1); } }
  if (L.mask === 'oni' && !back) {
    if (front) { P('#c43c32', 4, 4, 10, 8); P('#e0584a', 4, 4, 10, 1); P('#8a2a22', 13, 5, 1, 7); P('#ffe07a', 6, 7, 2, 1); P('#ffe07a', 10, 7, 2, 1); P('#2a1a1a', 7, 6, 1, 1); P('#2a1a1a', 10, 6, 1, 1); P('#fff4dc', 6, 10, 6, 1); P('#2a1a1a', 7, 10, 1, 1); P('#2a1a1a', 10, 10, 1, 1); P('#fff4dc', 4, 1, 1, 3); P('#fff4dc', 13, 1, 1, 3); }
    else { P('#c43c32', 9, 4, 6, 8); P('#e0584a', 9, 4, 6, 1); P('#ffe07a', 11, 7, 2, 1); P('#fff4dc', 12, 10, 3, 1); P('#fff4dc', 10, 1, 1, 3); }
  }
  // ---------- hair ----------
  if (!covered) {
    if (back) {
      P(hair, 6, 1, 6, 1); P(hair, 5, 2, 8, 1); P(hair, 4, 3, 10, 7); P(hairD, 4, 10, 10, 1); P(hairD, 5, 11, 8, 1);
      P(hairL, 6, 2, 3, 1); P(hairL, 5, 3, 2, 2); P(hairD, 13, 3, 1, 7);
      if (hs === 0) { P(hair, 5, 0, 1, 1); P(hair, 8, 0, 1, 1); P(hair, 11, 0, 1, 1); P(hair, 3, 2, 1, 2); P(hair, 14, 2, 1, 2); P(hairD, 6, 11, 1, 1); P(hairD, 10, 11, 1, 1); }
      if (hs === 2) { P(hair, 4, 10, 10, 5); P(hairD, 4, 14, 10, 1); P(hairD, 8, 11, 1, 3); }
      if (hs === 3) { P(hair, 7, -1, 4, 2); P(hairL, 7, -1, 2, 1); P(band, 8, 1, 2, 1); }
      if (hs === 4) { P(band, 8, 6, 2, 1); P(hair, 8, 7, 2, 6); P(hairD, 9, 8, 1, 5); P(hair, 8, 13, 2, 1); }
    } else if (front) {
      P(hair, 6, 0, 6, 1); P(hair, 5, 1, 8, 1); P(hair, 4, 2, 10, 3); P(hairL, 6, 1, 3, 1); P(hairL, 5, 2, 2, 1); P(hairD, 13, 2, 1, 3);
      P(hair, 4, 5, 1, 4); P(hair, 13, 5, 1, 4); P(hairD, 4, 8, 1, 1); P(hairD, 13, 5, 1, 4);
      // fringe
      if (hs === 0) { P(hair, 4, -1, 1, 1); P(hair, 7, -1, 1, 1); P(hair, 10, -1, 1, 1); P(hair, 13, -1, 1, 1); P(hair, 3, 1, 1, 3); P(hair, 14, 1, 1, 3); P(hair, 2, 2, 1, 1); P(hair, 15, 2, 1, 1); P(hair, 6, 5, 1, 1); P(hair, 9, 5, 1, 1); P(hair, 11, 5, 1, 1); P(hairD, 9, 5, 1, 0); }
      if (hs === 1) { P(hair, 5, 5, 8, 1); P(hairD, 5, 5, 1, 1); P(hairD, 8, 5, 1, 1); P(hairD, 11, 5, 1, 1); }
      if (hs === 2) { P(hair, 5, 5, 2, 1); P(hair, 11, 5, 2, 1); P(hair, 3, 4, 1, 9); P(hair, 14, 4, 1, 9); P(hairD, 3, 10, 1, 3); P(hairD, 14, 10, 1, 3); }
      if (hs === 3) { P(hair, 7, -1, 4, 1); P(band, 8, 0, 2, 0); P(hair, 6, 5, 6, 1); P(hairD, 7, 5, 1, 1); P(hairD, 10, 5, 1, 1); }
      if (hs === 4) { P(hair, 5, 5, 3, 1); P(hair, 10, 5, 3, 1); P(hair, 14, 4, 2, 2); P(hair, 15, 6, 1, 4); P(hairD, 15, 8, 1, 2); }
    } else { // side, facing right
      P(hair, 7, 0, 5, 1); P(hair, 6, 1, 7, 1); P(hair, 5, 2, 9, 3); P(hair, 5, 5, 3, 5); P(hairD, 5, 9, 3, 1); P(hair, 9, 5, 1, 2);
      P(hairL, 9, 1, 3, 1); P(hairL, 7, 2, 2, 1); P(hairD, 5, 3, 1, 6); P(hair, 13, 5, 1, 1);
      if (hs === 0) { P(hair, 3, 2, 2, 1); P(hair, 2, 3, 2, 1); P(hair, 3, 5, 2, 1); P(hair, 4, 7, 1, 1); P(hair, 8, -1, 1, 1); P(hair, 11, -1, 1, 1); P(hair, 13, 4, 2, 1); }
      if (hs === 2) { P(hair, 4, 5, 3, 9); P(hairD, 4, 12, 3, 2); }
      if (hs === 3) { P(hair, 7, -1, 3, 1); P(band, 8, 0, 1, 1); }
      if (hs === 4) { P(hair, 3, 4, 2, 2); P(band, 4, 5, 1, 1); }
    }
  }

  // ---------- headgear ----------
  const plate = (big) => { // forehead protector plate
    if (back) return;
    if (front) { const x0 = big ? 6 : 7, w = big ? 6 : 4; P(metal, x0, 4, w, 3); P(metalL, x0, 4, w, 1); P(metalD, x0, 6, w, 1); P(metalD, x0 + w - 1, 4, 1, 3); P(metalD, 8, 5, 2, 1); }
    else { P(metal, 11, 4, 3, 3); P(metalL, 11, 4, 3, 1); P(metalD, 11, 6, 3, 1); P(metalD, 12, 5, 1, 1); }
  };
  const headband = (col, big) => {
    if (back) { P(col, 4, 5, 10, 1); P(col, 8, 6, 2, 1); P(col, 7, 7, 1, 2); P(col, 10, 7, 1, 2); return; }
    if (front) P(col, 4, 5, 10, 1); else { P(col, 5, 5, 9, 1); P(col, 3, 5, 2, 1); P(col, 2, 6, 2, 1); P(col, 3, 7, 1, 1); }
    plate(big);
  };
  // Santa hat / elf hat: a cone that flops over to the right, a trim band and a pompom (v0.25.0)
  const santaHat = (c, l, d, trim, pom) => {
    P(c, 4, 1, 10, 2); P(c, 5, 0, 7, 1); P(c, 6, -1, 5, 1); P(l, 5, 1, 3, 1); P(l, 6, 0, 2, 1); P(d, 12, 1, 2, 2); P(c, 11, -1, 3, 1); P(c, 13, 0, 2, 1);
    P(pom, 14, 0, 3, 2); P(pom === '#ffffff' ? '#d8dce2' : '#b8862a', 15, 1, 2, 1);
    P(trim, 3, 3, 12, 2); P(trim === '#ffffff' ? '#d8dce2' : '#8a2a22', 3, 4, 12, 1);
  };
  if (head) {
    if (head.mask) { // ANBU porcelain mask
      if (front) { P('#eef0f2', 5, 5, 8, 6); P('#eef0f2', 6, 11, 6, 1); P('#c8ccd4', 12, 5, 1, 6); P(eye, 6, 7, 2, 1); P(eye, 10, 7, 2, 1); P('#c43c32', 6, 8, 1, 2); P('#c43c32', 11, 8, 1, 2); P('#c43c32', 8, 4, 2, 1); }
      if (side) { P('#eef0f2', 9, 5, 6, 6); P('#c8ccd4', 9, 10, 6, 1); P(eye, 11, 7, 2, 1); P('#c43c32', 12, 8, 1, 2); }
      headband('#1d1d24', false);
    } else if (head.helm) {
      const hx = side ? 5 : 4, hw = side ? 9 : 10;
      P(head.c, hx + 2, -1, hw - 4, 1); P(head.c, hx + 1, 0, hw - 2, 1); P(head.c, hx, 1, hw, 4);
      P(head.l, hx + 2, -1, 3, 1); P(head.l, hx + 1, 0, 2, 1); P(head.l, hx, 1, 1, 2); P(head.d, hx + hw - 1, 1, 1, 4); P(head.d, hx + hw - 2, 0, 1, 1);
      P(head.d, hx - 1, 5, hw + 2, 1); P(head.c, hx - 1, 4, hw + 2, 1); P(head.l, hx, 4, 3, 1); P(head.d, hx + 4, 0, 1, 4);
      if (front) { P(head.c, 8, 6, 2, 3); P(head.d, 9, 6, 1, 3); P(head.c, 3, 6, 1, 4); P(head.c, 14, 6, 1, 4); }
      if (side) { P(head.c, 5, 6, 3, 4); P(head.d, 5, 9, 3, 1); P(head.c, 13, 6, 1, 3); }
      if (back) P(head.c, 4, 6, 10, 4);
    } else if (head.hood) {
      if (back) { P(head.c, 3, -1, 12, 13); P(head.l, 5, 0, 4, 1); P(head.d, 3, 10, 12, 2); P(head.d, 8, 1, 2, 9); }
      else if (front) { P(head.c, 4, -1, 10, 6); P(head.c, 3, 1, 1, 11); P(head.c, 14, 1, 1, 11); P(head.c, 4, 5, 1, 7); P(head.c, 13, 5, 1, 7); P(head.l, 5, 0, 4, 1); P(head.d, 4, 4, 10, 1); P(head.d, 14, 3, 1, 9); P(head.d, 5, 11, 8, 1); P('#2a1a2a', 5, 5, 8, 1); }
      else { P(head.c, 5, -1, 9, 6); P(head.c, 3, 1, 6, 11); P(head.l, 7, 0, 4, 1); P(head.d, 3, 9, 6, 3); P(head.d, 13, 3, 1, 2); P('#2a1a2a', 9, 5, 4, 1); }
    } else if (head.crown) {
      if (!side) { P(head.c, 4, 3, 10, 2); P(head.d, 4, 4, 10, 1); P(head.c, 5, 1, 1, 2); P(head.c, 8, 0, 2, 3); P(head.c, 12, 1, 1, 2); P(head.l, 8, 0, 1, 1); if (front) P(head.a, 8, 3, 2, 1); }
      else { P(head.c, 5, 3, 9, 2); P(head.d, 5, 4, 9, 1); P(head.c, 6, 1, 1, 2); P(head.c, 9, 0, 2, 3); P(head.c, 13, 1, 1, 2); P(head.a, 12, 3, 1, 1); }
    } else if (head.santa) santaHat(head.c, head.l, head.d, '#ffffff', '#ffffff');
    else headband(head.c, head.big); // genin / flak forehead protectors
  } else if (L.bandSpot === 0) headband(band, false);

  if (L.hat === 'elf') santaHat('#2e8a3e', '#5ac46a', '#1d5a28', '#c43c32', '#f2c14a'); // helper elves (v0.25.0)
  if (L.hat === 'straw') { // conical straw hat (wandering swordsmen, scouts, monks)
    const hc = '#d8b070', hl = '#f0d49a', hd = '#a8803e';
    P(hc, 7, -1, 4, 1); P(hc, 5, 0, 8, 1); P(hc, 3, 1, 12, 1); P(hc, 1, 2, 16, 2); P(hl, 4, 1, 4, 1); P(hl, 2, 2, 5, 1); P(hd, 1, 3, 16, 1); P(hd, 12, 1, 2, 1); P(hd, 14, 2, 2, 1);
    P('#7a4a24', 8, 0, 2, 1); if (front) { P('#7a4a24', 4, 4, 1, 4); P('#7a4a24', 13, 4, 1, 4); }
  }
  // ---------- in front of the body ----------
  if (sheathed && wpn.len !== 'short' && back) drawSheath(15, 8, 3, 20, 17, 4, 16, 6);
  if (wpn && atk) { // blade drawn and raised
    const bl = wpn.len === 'short' ? 4 : wpn.len === 'big' ? 7 : 8;
    if (front) { line(wpn.hilt, 17, 11, 18, 10); P(wpn.guard, 16, 9, 3, 1); line(wpn.blade, 18, 8, 18 + Math.round(bl / 3), 8 - bl, wpn.len === 'big' ? 2 : 1); P(metalL, 18, 7); }
    else if (side) { line(wpn.hilt, 15, 13, 16, 12); P(wpn.guard, 16, 10, 1, 3); line(wpn.blade, 17, 11, 17 + Math.round(bl / 2.5), 11 - bl, wpn.len === 'big' ? 2 : 1); P(metalL, 17, 10); }
  }

  // ---------- option C: twice the detail ----------
  // The body above is the 1x design. At ART=2 it is smoothed (Scale2x) and then painted over with half-pixel detail:
  // eyes with lids and catch-lights, hair strands, cloth folds, seams, knee creases, belt shine, sandal straps.
  let body = c;
  if (ART > 1) {
    body = upN(c, nn >> 1); const x2 = body.getContext('2d'); x2.scale(nn, nn);
    const Q = (col, px, py, w = 0.5, h = 0.5) => { if (!col) return; x2.fillStyle = col; x2.fillRect(px + 2, py + 1, w, h); };
    const lt = (cc, t) => mix(cc, '#ffffff', t), dk = (cc, t) => mix(cc, '#1a0f08', t);
    const plain = !BODY && !L.robe;
    const faceOpen = !BODY && !covered && !(head && head.mask) && !L.mask && !L.glow;
    if (faceOpen && front) {
      Q(dk(skin, 0.45), 5.5, 6.5, 3, 0.5); Q(dk(skin, 0.45), 9.5, 6.5, 3, 0.5);           // upper lids
      Q(eye, 5.5, 7, 0.5, 1.5); Q(eye, 11.5, 7, 0.5, 1.5);                                  // lashes at the outer corners
      Q('#ffffff', 7.5, 8, 0.5, 0.5); Q('#ffffff', 11.5, 8, 0.5, 0.5);                      // second catch-light
      Q(lt(eye, 0.3), 6.5, 8.5, 1, 0.5); Q(lt(eye, 0.3), 10.5, 8.5, 1, 0.5);               // iris glow
      Q(dk(skin, 0.28), 8.5, 8.5, 1, 0.5); Q(lt(skin, 0.4), 8.5, 8, 0.5, 0.5);              // nose
      Q(mouth, 7.5, 9.5, 0.5, 0.5); Q(mouth, 10, 9.5, 0.5, 0.5); Q(dk(mouth, 0.2), 8, 10, 2, 0.5); Q(lt(skin, 0.3), 8, 10.5, 2, 0.5);
      Q(blush, 5, 9.5, 1.5, 0.5); Q(blush, 11.5, 9.5, 1.5, 0.5);
      Q(dk(skin, 0.18), 12.5, 4, 0.5, 6.5); Q(lt(skin, 0.3), 4.5, 4, 0.5, 4);               // face shading
    }
    if (faceOpen && side) { Q(dk(skin, 0.45), 11, 6.5, 2, 0.5); Q(eye, 12.5, 7, 0.5, 1.5); Q('#ffffff', 11.5, 7.5, 0.5, 0.5); Q(dk(skin, 0.3), 14, 8.5, 1, 0.5); Q(mouth, 12, 10, 1.5, 0.5); Q(blush, 10.5, 9.5, 1, 0.5); }
    if (!BODY && !covered && !back) { // hair strands: short light lines that follow the fringe, and darker roots
      for (let k = 0; k < 6; k++) { const hx0 = (side ? 6 : 5) + k * 1.4, hy0 = 0.5 + (k % 3) * 0.5; Q(hairL, hx0, hy0, 0.5, 0.5); Q(hairL, hx0 + 0.5, hy0 + 0.5, 0.5, 0.5); Q(hairL, hx0 + 1, hy0 + 1, 0.5, 0.5); }
      Q(dk(hair, 0.3), side ? 6 : 5, 4.5, side ? 7 : 8, 0.5);
      if (front) { Q(hairL, 5.5, 2.5, 0.5, 2); Q(hairD, 12.5, 2, 0.5, 3); }
    }
    if (!BODY && !covered && back) { for (let k = 0; k < 6; k++) { Q(hairL, 5.5 + k * 1.3, 2.5 + (k % 2), 0.5, 1.5); Q(hairD, 6 + k * 1.3, 5 + (k % 2), 0.5, 2); } }
    if (!chest && !L.robe && !BODY) { // cloth folds on the shirt, shoulder light and a stitched hem
      const a0 = tx0, a1 = tx0 + tw;
      Q(outL, a0 + 0.5, 12.5, tw - 1, 0.5);
      for (let k = 0; k < 4; k++) { Q(outD, a0 + 2 + k * 0.5 + (side ? 0 : 0.5), 13.5 + k, 0.5, 1.5); }
      if (!side) { for (let k = 0; k < 4; k++) Q(outD, a1 - 3 - k * 0.5, 13.5 + k * 1.2, 0.5, 1); Q(outL, a0 + 1.5, 14, 0.5, 3); Q(outD, 9, 14, 0.5, 4); }
      Q(dk(out, 0.3), a0, 17.5, tw, 0.5); Q(lt(out, 0.3), a0 + 1, 18, tw - 2, 0.5);
      for (let k = 0; k < tw; k += 1) Q(lt(out, 0.4), a0 + k + 0.5, 18.5, 0.5, 0.5);
    }
    if (!arms && !L.robe && !BODY && !side) { Q(outD, 2.5, 14.5, 0.5, 3); Q(outL, 2, 12.5, 1, 0.5); Q(outD, 15.5, 14.5, 0.5, 3); Q(dk(out, 0.35), 2, 16, 2, 0.5); Q(dk(out, 0.35), 14, 16, 2, 0.5); }
    if (!BODY && !back && !(head && (head.mask || head.helm || head.hood || head.crown || head.santa)) && (L.bandSpot === 0 || head) && !L.robe) { // forehead protector: bright edge, scratch, rivets
      if (front) { Q(lt(metalL, 0.5), 7.5, 4.5, 3, 0.5); Q('#ffffff', 7.5, 4.5, 0.5, 0.5); Q(dk(metalD, 0.3), 8, 6.5, 4, 0.5); Q(dk(metal, 0.35), 8.5, 5.5, 1.5, 0.5); Q(lt(metal, 0.5), 7.5, 6, 0.5, 0.5); Q(lt(metal, 0.5), 11, 6, 0.5, 0.5); }
      else { Q(lt(metalL, 0.5), 11.5, 4.5, 2, 0.5); Q('#ffffff', 11.5, 4.5, 0.5, 0.5); Q(dk(metalD, 0.3), 11.5, 6.5, 2, 0.5); }
    }
    if (head && head.helm && !back) { // helmet: gloss streak, rim light, rivets, dark brim
      Q('#ffffff', (side ? 7 : 6), 0.5, 1.5, 0.5); Q(lt(head.l, 0.5), (side ? 6 : 5), 1.5, 0.5, 2); Q(dk(head.d, 0.3), 4.5, 5.5, 10, 0.5);
      Q(lt(head.l, 0.6), (side ? 9 : 8.5), 3.5, 0.5, 0.5); Q(lt(head.l, 0.6), (side ? 12 : 12), 3.5, 0.5, 0.5); Q(dk(head.c, 0.3), 9, 1, 0.5, 3);
    }
    if (head && head.helm && back) { Q('#ffffff', 6, 0.5, 1.5, 0.5); Q(dk(head.d, 0.3), 4.5, 5.5, 10, 0.5); Q(lt(head.l, 0.5), 5.5, 2, 0.5, 2); }
    if (head && head.mask && !back) { // porcelain mask: soft shading, deep eye sockets, red marks, a chin line
      if (front) { Q('#ffffff', 5.5, 5.5, 2, 0.5); Q('#a8adb8', 12.5, 6, 0.5, 4.5); Q(dk('#c8ccd4', 0.3), 5.5, 10.5, 7, 0.5); Q('#3a3a44', 5.5, 6.5, 3, 0.5); Q('#3a3a44', 9.5, 6.5, 3, 0.5); Q('#e0584a', 6.5, 8, 0.5, 2); Q('#e0584a', 11.5, 8, 0.5, 2); Q('#7a1a14', 8.5, 4.5, 1, 0.5); Q('#a8adb8', 9, 8.5, 0.5, 2); }
      else { Q('#ffffff', 9.5, 5.5, 2, 0.5); Q('#a8adb8', 9.5, 10.5, 5, 0.5); Q('#3a3a44', 10.5, 6.5, 3, 0.5); Q('#e0584a', 12.5, 8, 0.5, 2); }
    }
    if (L.mask === 'oni' && !back) { Q('#ff8a7a', 4.5, 4.5, 4, 0.5); Q('#6a1a14', 4.5, 11.5, 9, 0.5); Q('#ffffff', 7, 10.5, 0.5, 0.5); Q('#ffffff', 10.5, 10.5, 0.5, 0.5); Q('#ffe07a', 6.5, 7.5, 1.5, 0.5); Q('#ffe07a', 10.5, 7.5, 1.5, 0.5); }
    if (L.mask === 'cloth' && !back) { const mc = L.maskCol || '#3a3e48'; Q(lt(mc, 0.3), side ? 9 : 4.5, 9.5, side ? 5 : 8, 0.5); for (let k = 0; k < 4; k++) Q(dk(mc, 0.4), (side ? 10 : 6) + k * 1.5, 10.5, 0.5, 1); }
    if (head && head.hood && !back) { Q(lt(head.l, 0.4), 5.5, 0.5, 3, 0.5); Q(dk(head.d, 0.4), 4.5, 4.5, 9, 0.5); Q(dk(head.c, 0.35), 5, 7, 0.5, 4); Q(dk(head.c, 0.35), 12.5, 7, 0.5, 4); }
    if (L.robe && !BODY) { // robes: long folds, a lit shoulder, a bright hem and a sash
      const rD = dk(L.robe, 0.4), rL = lt(L.robe, 0.3), rLL = lt(L.robe, 0.5);
      Q(rLL, tx0 + 0.5, 12.5, tw - 1, 0.5); Q(rD, tx0, 18.5, tw, 0.5);
      for (let k = 0; k < 5; k++) { Q(rD, 5 + k * 1.8, 20 + (k % 2), 0.5, 4.5 - (k % 2)); Q(rL, 5.5 + k * 1.8, 19.5, 0.5, 3); }
      Q(rLL, 4.5, 19.5, 0.5, 5); Q(rD, 13, 20, 0.5, 5.5); Q(rL, 5, 25.5, 8, 0.5); Q(dk(L.robe, 0.55), 4.5, 25, 9, 0.5);
      if (!side) { Q(rD, 9, 13, 0.5, 5); Q(rD, 8, 14.5, 0.5, 3); Q(rD, 10, 14.5, 0.5, 3); Q(rL, 6, 14, 0.5, 3); }
    }
    if (BODY && !back) { // puppets, golems, shades and wraiths
      if (L.body === 'puppet') { for (const [jx, jy] of [[2, 15], [15.5, 15], [5, 22], [12, 22], [8.5, 12.5]]) { Q('#3a2410', jx, jy, 1, 1); Q('#e0b27a', jx, jy, 0.5, 0.5); } Q('#3a2410', 5.5, 8.5, 0.5, 1.5); Q('#3a2410', 12, 8.5, 0.5, 1.5); Q('#ffffff', 6, 7.5, 0.5, 0.5); Q('#ffffff', 11, 7.5, 0.5, 0.5); Q('#3a2410', 8, 11, 2, 0.5); for (let k = 0; k < 5; k++) Q('#e0b27a', 4 + k * 2.4, 13.5, 0.5, 0.5); }
      if (L.body === 'golem') { for (const [cx2, cy2] of [[5, 13], [11, 14], [7, 21], [12, 23], [4, 6]]) { Q('#4a4438', cx2, cy2, 0.5, 2); Q('#4a4438', cx2 + 0.5, cy2 + 1.5, 1, 0.5); } for (const [mx2, my2] of [[3, 12.5], [14, 13], [6, 24]]) { Q('#6aa04a', mx2, my2, 1.5, 0.5); Q('#8acc6a', mx2, my2 - 0.5, 0.5, 0.5); } Q('#c8c0ae', 5, 12.5, 3, 0.5); Q('#c8c0ae', 4.5, 3.5, 2, 0.5); Q('#ffe07a', 6.5, 7.5, 1.5, 0.5); Q('#ffe07a', 10.5, 7.5, 1.5, 0.5); }
      if (L.body === 'shade') { for (let k = 0; k < 6; k++) { Q('#6a5a90', 4 + k * 2, 12.5 + (k % 3) * 3, 0.5, 2); Q('#14101e', 5 + k * 2, 14 + (k % 2) * 4, 0.5, 2); } Q('#6a5a90', 4.5, 5.5, 9, 0.5); Q('#ffffff', 6, 7, 0.5, 0.5); Q('#ffffff', 10, 7, 0.5, 0.5); }
      if (L.body === 'wraith') { for (let k = 0; k < 7; k++) { Q('#ffffff', 4 + k * 1.8, 13 + (k % 3) * 3, 0.5, 1.5); Q('#9fc4d8', 5 + k * 1.8, 20 + (k % 2) * 3, 0.5, 2.5); } Q('#ffffff', 4.5, 4.5, 3, 0.5); Q('#7cc4ff', 6, 7.5, 2, 0.5); Q('#7cc4ff', 10, 7.5, 2, 0.5); }
    }
    if (L.glow) { // magical aura: bright motes drifting around the body
      for (let k = 0; k < 9; k++) { const gx = 2 + ((k * 7) % 15), gy = 4 + ((k * 5) % 21); Q(L.glow, gx, gy, 0.5, 0.5); if (k % 2) Q(lt(L.glow, 0.6), gx + 0.5, gy - 0.5, 0.5, 0.5); }
      Q(lt(L.glow, 0.4), tx0 - 0.5, 14, 0.5, 4); Q(lt(L.glow, 0.4), tx0 + tw, 14, 0.5, 4);
    }
    if (chest && !L.robe && !BODY && !chest.cape) { // armour: a bright top edge, rivets, a gloss streak and a dark underside
      const cl = chest.l || lt(chest.c, 0.3), cd = chest.d || dk(chest.c, 0.4);
      Q(lt(cl, 0.45), tx0 + 0.5, 12.5, tw - 1, 0.5); Q(cd, tx0 + 0.5, 18.5, tw - 1, 0.5);
      if (chest.plate) { Q('#ffffff', tx0 + 1, 13.5, 0.5, 2); Q(lt(cl, 0.5), tx0 + 1.5, 14, 0.5, 1); for (let k = 0; k < 3; k++) { Q(lt(cl, 0.6), tx0 + 1 + k * 3, 17, 0.5, 0.5); Q(cd, tx0 + 1.5 + k * 3, 17.5, 0.5, 0.5); } }
      if (chest.vest) { Q(cd, tx0 + 2, 14.5, 0.5, 3); Q(cd, tx0 + tw - 3, 14.5, 0.5, 3); Q(lt(cl, 0.4), tx0 + 1, 13, 0.5, 2); for (let k = 0; k < 4; k++) Q(cd, tx0 + 1 + k * 2, 18, 0.5, 0.5); }
      if (chest.strap) { Q(lt(chest.a || chest.c, 0.4), tx0 + 2, 13.5, 0.5, 0.5); Q(dk(chest.c, 0.4), tx0 + 2.5, 14.5, 0.5, 0.5); }
    }
    if (arms && !L.robe && !BODY && !side) { // bracers: lit top, dark bottom, rivet
      for (const bx of [1.5, 14.5]) { Q(lt(arms.l || arms.c, 0.4), bx, 15, 2, 0.5); Q(dk(arms.c, 0.4), bx, 17.5, 2, 0.5); Q('#ffffff', bx + 0.5, 16, 0.5, 0.5); }
    }
    if (legs && !L.robe && !BODY) { // leg armour: knee shine and a dark hem
      for (const lx of (side ? [7.5] : [5, 10])) { Q(lt(legs.l || legs.c, 0.5), lx, 22, 2, 0.5); Q('#ffffff', lx + 0.5, 22, 0.5, 0.5); Q(dk(legs.c, 0.4), lx, 25.5, 3, 0.5); }
    }
    // belt: a lit edge, a buckle with a shine
    Q(lt('#3a2a1e', 0.35), tx0, 19, tw, 0.5); if (front) { Q(lt(metalD, 0.5), 8, 19, 2, 0.5); Q('#ffffff', 8, 19, 0.5, 0.5); }
    if (!legs && !L.robe && !BODY) { // trousers: knee creases, a lit outer edge and an inner shadow
      if (!side) { Q(pantsD, 5, 23.5, 3, 0.5); Q(pantsD, 10, 23.5, 3, 0.5); Q(pantsL, 5, 21, 0.5, 3.5); Q(pantsL, 10, 21, 0.5, 3.5); Q(pantsD, 7.5, 21, 0.5, 4); Q(pantsD, 10, 21, 0.5, 4); }
      else { Q(pantsD, 7, 23.5, 3, 0.5); Q(pantsL, 8, 20, 0.5, 4); }
      Q(sandal, 5, 25.5, 3, 0.5); Q(lt(sandal, 0.3), 5.5, 25, 2, 0.5); Q(lt(sandal, 0.3), 10.5, 25, 2, 0.5); // sandals
    }
  // quarter-pixel detail (only on the ART_N = 4 sprites): eyes with highlights, hair strands, seams, stitching, trouser and band details
    if (nn >= 4) {
    const Q4 = (col, px, py, w = 0.25, h = 0.25) => Q(col, px, py, w, h);
    if (faceOpen && front) {
      Q4(dk(skin, 0.5), 5.5, 6.25, 3, 0.25); Q4(dk(skin, 0.5), 9.5, 6.25, 3, 0.25);            // lid lines
      for (const ex of [6.25, 10.25]) { Q4('#ffffff', ex - 0.25, 7, 1.75, 1); Q4(lt(eye, 0.35), ex, 7, 1.25, 1.25); Q4(eye, ex + 0.25, 7.25, 0.75, 1); Q4('#ffffff', ex + 0.25, 7.25, 0.25, 0.25); Q4(lt(eye, 0.6), ex + 0.75, 8.25, 0.25, 0.25); }
      Q4(dk(skin, 0.22), 8.75, 8.75, 0.5, 0.25); Q4(lt(skin, 0.3), 8.75, 8.25, 0.25, 0.5);
      Q4(dk(mouth, 0.25), 8, 10.25, 2, 0.25); Q4(mouth, 7.75, 10, 0.25, 0.25); Q4(mouth, 10, 10, 0.25, 0.25);
      Q4(blush, 5.25, 9.5, 1.25, 0.5); Q4(blush, 11.5, 9.5, 1.25, 0.5);
      if (!(head && (head.crown || head.santa)) && L.hat !== 'straw' && L.hat !== 'elf') for (let k = 0; k < 7; k++) { Q4(hairL, 5.25 + k * 1.1, 1 + (k % 2) * 0.5, 0.25, 1.75); Q4(hairD, 5.75 + k * 1.1, 3.25, 0.25, 1.25); }
    }
    if (!chest && !L.robe && !BODY && !side) {                                                  // shirt seams, collar and cuff stitching
      Q4(dk(out, 0.35), 7.75, 12.25, 0.25, 1.5); Q4(dk(out, 0.35), 10, 12.25, 0.25, 1.5);
      Q4(lt(out, 0.35), 4.25, 13, 0.25, 4.5); Q4(dk(out, 0.3), 13.5, 13, 0.25, 5);
      for (let k = 0; k < 20; k++) Q4(lt(out, 0.3), tx0 + 0.25 + k * 0.5, 18.25, 0.25, 0.25);
      if (!arms) { Q4(dk(out, 0.4), 2, 15.75, 2, 0.25); Q4(dk(out, 0.4), 14, 15.75, 2, 0.25); }
      if (!arms) { Q4(lt(skin, 0.15), 2.25, 16.5, 1.5, 0.25); Q4(skinD, 14.25, 16.5, 1.5, 0.25); }              // wrists
    }
    if (!legs && !L.robe && !BODY && !side) { Q4(lt(pantsL, 0.3), 5.25, 20.5, 0.25, 3); Q4(lt(pantsL, 0.3), 10.25, 20.5, 0.25, 3); Q4(sandalD, 5, 25.75, 3, 0.25); Q4(sandalD, 10, 25.75, 3, 0.25); }
    if (!BODY && !back && !(head && (head.mask || head.helm || head.hood || head.crown || head.santa)) && L.bandSpot === 0 && !L.robe && front) { // forehead protector bevel and rivets
      Q4(lt(metalL, 0.4), 7, 4.5, 4, 0.25); Q4(dk(metalD, 0.2), 7, 6.25, 4, 0.25); Q4('#ffffff', 7.25, 4.75, 0.5, 0.25); Q4(metalD, 7.25, 5.5, 0.25, 0.25); Q4(metalD, 10.5, 5.5, 0.25, 0.25);
    }
    }
  }
  // mirror for left
  const fin = (cv) => (ART > 1 ? tagLogical(outlineN(cv, nn), W + 2, H + 2, nn) : outline(cv));
  if (dir === 1) {
    const m = document.createElement('canvas'); m.width = body.width; m.height = body.height;
    const mx = m.getContext('2d'); mx.translate(m.width, 0); mx.scale(-1, 1); mx.drawImage(body, 0, 0);
    return fin(m);
  }
  return fin(body);
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}

// The look a character shows the world: their appearance plus the gear they wear.
export function lookOf(appearance, gear) {
  const eq = {};
  for (const [k, v] of Object.entries(gear || {})) if (v) eq[k] = v;
  return Object.keys(eq).length ? { ...(appearance || {}), eq } : { ...(appearance || {}) };
}
// Draw a ninja scaled to fit a small canvas (cards, boards), at a whole-number scale where possible.
export function drawNinjaFit(cv, look, dir = 0) {
  const c = cv.getContext('2d');
  let spr = ninjaSprite(look || {}, dir, 0);
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv.width, cv.height);
  let s = Math.min(cv.width / spr.width, cv.height / spr.height); if (s >= 1) s = Math.floor(s);
  if (s < 2) spr = ninjaSprite(look || {}, dir, 0, true);
  const w = spr.width * s, h = spr.height * s;
  c.drawImage(spr, Math.round((cv.width - w) / 2), Math.round(cv.height - h), w, h);
}

// pad by 1 and draw dark outline around opaque pixels
export function outline(src, color = '#24160e') {
  const w = src.width + 2, h = src.height + 2;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  x.fillStyle = color;
  const op = (i, j) => i >= 0 && j >= 0 && i < src.width && j < src.height && d[(j * src.width + i) * 4 + 3] > 0;
  for (let j = -1; j <= src.height; j++) for (let i = -1; i <= src.width; i++) {
    if (op(i, j)) continue;
    if (op(i - 1, j) || op(i + 1, j) || op(i, j - 1) || op(i, j + 1)) x.fillRect(i + 1, j + 1, 1, 1);
  }
  x.drawImage(src, 1, 1);
  return c;
}

// Outline for the finer ninja sprites: a 2-pixel dark line (thinner than a full logical pixel when n = 4), padded by n pixels so the canvas is exactly (W+2)*n wide.
export function outlineN(src, n, color = '#24160e') {
  const th = 2, pad = n, w = src.width + 2 * pad, h = src.height + 2 * pad;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  x.fillStyle = color;
  const op = (i, j) => i >= 0 && j >= 0 && i < src.width && j < src.height && d[(j * src.width + i) * 4 + 3] > 0;
  for (let j = -th; j < src.height + th; j++) for (let i = -th; i < src.width + th; i++) {
    if (op(i, j)) continue;
    let near = false;
    for (let dy = -th; dy <= th && !near; dy++) for (let dx = -th; dx <= th; dx++) { if (Math.abs(dx) + Math.abs(dy) > th) continue; if (op(i + dx, j + dy)) { near = true; break; } }
    if (near) x.fillRect(i + pad, j + pad, 1, 1);
  }
  x.drawImage(src, pad, pad);
  return c;
}

// 2x version of outline(): a 2-pixel dark outline (the same look as the 1px outline at 1x), canvas padded by 2 on each side
export function outline2(src, color = '#24160e') {
  const w = src.width + 4, h = src.height + 4;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  x.fillStyle = color;
  const op = (i, j) => i >= 0 && j >= 0 && i < src.width && j < src.height && d[(j * src.width + i) * 4 + 3] > 0;
  for (let j = -2; j < src.height + 2; j++) for (let i = -2; i < src.width + 2; i++) {
    if (op(i, j)) continue;
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { if (Math.abs(dx) + Math.abs(dy) > 2) continue; if (op(i + dx, j + dy)) { near = true; break; } }
    if (near) x.fillRect(i + 2, j + 2, 1, 1);
  }
  x.drawImage(src, 2, 2);
  return c;
}

const cache = new Map();
export function ninjaSprite(look, dir, frame, coarse = false) {
  // coarse = the 2x sprite, for places that draw it smaller than its logical size (the fine outline would be skipped there)
  const nn = coarse && ART_N > 2 ? 2 : ART_N;
  const k = JSON.stringify(look) + dir + ':' + frame + (nn !== ART_N ? 'c' : '');
  if (!cache.has(k)) { if (cache.size > (nn > 2 ? 300 : 600)) cache.clear(); cache.set(k, hd(drawNinjaRaw(look, dir, frame, nn))); }
  return cache.get(k);
}

// Beast enemies, drawn facing left. kind: beast_cat | beast_boar | beast_wolf | beast_snake
export function beastSprite(kind, tint = '#7a4a2a', frame = 0, v = '', coarse = false) {
  if (v === 'spider' && kind === 'beast_snake') kind = 'beast_spider'; // the Spider Queen is a 'beast_snake' in the mission data (so her drops stay the same) but has her own picture
  const nn = coarse && ART_N > 2 ? 2 : ART_N;
  const k = kind + tint + frame + v + (nn !== ART_N ? 'c' : '');
  if (cache.has(k)) return cache.get(k);
  if (kind === 'beast_snake' && v === 'giant') { const g = giantDetail(giantSerpent(tint, frame, true), tint, frame, nn); cache.set(k, g); return g; }
  const c = document.createElement('canvas'); c.width = 30; c.height = 24;
  const x = c.getContext('2d');
  const P = (col, px, py, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
  const L = shade(tint, 38), LL = shade(tint, 70), D = shade(tint, -38), DD = shade(tint, -70), cream = mix(tint, '#fff4dc', 0.55);
  const eyeC = v === 'shadow' ? '#ff4a3a' : v === 'eclipse' ? '#d8b0ff' : v === 'frost' ? '#7ce8ff' : '#ffe07a';
  const b = frame ? 1 : 0;
  if (kind === 'beast_wolf') {
    // tail
    P(tint, 25, 9 - b, 2, 4); P(tint, 26, 6 - b, 2, 4); P(L, 27, 4 - b, 2, 3); P(LL, 28, 3 - b, 1, 2); P(D, 25, 12 - b, 2, 1);
    // back legs (far one darker), body, belly
    P(DD, 21, 16, 2, 6); P(D, 23, 16, 2, 6); P(DD, 23, 22, 2, 1);
    P(tint, 11, 9 + b, 15, 8); P(L, 12, 9 + b, 12, 2); P(LL, 13, 9 + b, 6, 1); P(D, 22, 11 + b, 4, 5); P(cream, 12, 15 + b, 10, 2); P(D, 11, 16 + b, 14, 1);
    // chest ruff, front legs
    P(tint, 7, 8, 6, 9); P(cream, 7, 11, 3, 5); P(L, 8, 8, 3, 2);
    P(D, 8, 17, 2, 5); P(tint, 11, 17, 2, 5); P(DD, 8, 22, 2, 1); P(D, 11, 22, 2, 1);
    // head with ears, muzzle, eye, nose, teeth
    P(tint, 3, 4, 8, 7); P(L, 4, 4, 4, 2); P(tint, 0, 7, 4, 4); P(cream, 0, 9, 4, 2); P('#1b1424', 0, 7, 1, 1); P(D, 1, 11, 4, 1);
    P(tint, 4, 1, 2, 3); P(tint, 8, 1, 2, 3); P(D, 5, 2, 1, 2); P(D, 9, 2, 1, 2); P(L, 4, 1, 1, 1);
    P(eyeC, 5, 6, 2, 1); P('#1b1424', 5, 6, 1, 1); P('#fff4dc', 1, 11, 1, 1); P('#fff4dc', 3, 11, 1, 1);
    if (v === 'thunder') { for (const [a, bb] of [[13, 10], [14, 11], [13, 12], [18, 10], [19, 11], [18, 12], [23, 11], [24, 12]]) P('#3a3020', a, bb + b); P('#9fd8ff', 27, 3 - b, 1, 1); P('#9fd8ff', 2, 2, 1, 1); }
    if (v === 'frost') { for (let i2 = 0; i2 < 5; i2++) P(i2 % 2 ? '#ffffff' : '#bfe6ff', 10 + i2 * 3, 7 + b - (i2 % 2), 2, 2); P('#ffffff', 7, 7, 2, 1); }
    if (v === 'eclipse') { P('#d8b0ff', 3, 0, 1, 2); P('#d8b0ff', 9, 0, 1, 2); P('#9a5ad0', 12, 8 + b, 12, 1); P('#d8b0ff', 6, 5, 1, 1); }
    if (v === 'alpha') { P(LL, 6, 5, 7, 4); P(L, 6, 9, 7, 3); P('#ffffff', 7, 5, 4, 1); }
    if (v === 'ash') { P('#ff8a3a', 14, 8 + b, 1, 1); P('#ffd36b', 19, 7 + b, 1, 1); P('#ff8a3a', 23, 9 + b, 1, 1); P('#ff8a3a', 9, 6, 1, 1); }
    if (v === 'shadow') { P(DD, 12, 9 + b, 10, 1); }
  } else if (kind === 'beast_cat') {
    P(tint, 22, 6 - b, 2, 8); P(tint, 23, 3 - b, 2, 4); P(L, 24, 2 - b, 1, 2); P(D, 23, 8 - b, 1, 5);
    P(D, 19, 17, 2, 5); P(D, 12, 17, 2, 5);
    P(tint, 9, 11 + b, 14, 7); P(L, 10, 11 + b, 10, 2); P(cream, 11, 16 + b, 9, 2); P(D, 9, 17 + b, 14, 1);
    for (const xx of [12, 15, 18]) { P(D, xx, 11 + b, 1, 4); }
    P(tint, 10, 17, 2, 5); P(tint, 17, 17, 2, 5); P(cream, 10, 21, 2, 1); P(cream, 17, 21, 2, 1);
    P(tint, 2, 6, 9, 8); P(L, 3, 6, 5, 2); P(cream, 2, 10, 4, 3); P(tint, 2, 3, 3, 3); P(tint, 8, 3, 3, 3); P('#ff9fbf', 3, 4, 1, 2); P('#ff9fbf', 9, 4, 1, 2);
    P('#7ce08a', 4, 8, 1, 2); P('#7ce08a', 7, 8, 1, 2); P('#1b1424', 4, 9, 1, 1); P('#1b1424', 7, 9, 1, 1); P('#ff8fb1', 5, 11, 2, 1); P(D, 4, 7, 1, 1); P(D, 7, 7, 1, 1);
    P('#fff4dc', 0, 10, 2, 1); P('#fff4dc', 0, 12, 2, 1);
  } else if (kind === 'beast_cow') {
    // a sturdy cow: broad body, short horns, pink muzzle, patches that follow the tint, and a little bell
    const patch = shade(tint, -95);
    P(DD, 22, 18, 3, 4); P(DD, 10, 18, 3, 4);
    P(tint, 8, 8 + b, 19, 11); P(L, 9, 9 + b, 14, 2); P(LL, 10, 9 + b, 6, 1); P(D, 22, 10 + b, 5, 8); P(D, 8, 18 + b, 19, 1);
    P(patch, 12, 10 + b, 4, 4); P(patch, 14, 13 + b, 3, 3); P(patch, 21, 9 + b, 4, 3); P(patch, 20, 14 + b, 3, 3);
    P(tint, 12, 18, 3, 4); P(tint, 24, 18, 3, 4); P(DD, 12, 22, 3, 1); P(DD, 24, 22, 3, 1); P(patch, 24, 20, 3, 2);
    P(D, 27, 10 + b, 1, 7); P(patch, 28, 15 + b, 1, 3); P(D, 28, 17 + b, 1, 1);
    P(tint, 2, 7, 8, 9); P(L, 3, 7, 4, 2); P(patch, 3, 8, 3, 3);
    P(mix(tint, '#ff9fbf', 0.55), 0, 12, 4, 4); P('#ff6a8a', 1, 14, 1, 1); P('#ff6a8a', 3, 14, 1, 1);
    P('#fff4dc', 1, 4, 1, 3); P('#fff4dc', 9, 4, 1, 3); P('#c8bfae', 1, 4, 1, 1); P('#c8bfae', 9, 4, 1, 1);
    P(tint, 4, 5, 2, 3); P(D, 5, 6, 1, 1);
    P('#1b1424', 5, 9, 1, 1); P('#ffffff', 6, 9, 1, 1); P('#e8c040', 6, 16, 2, 2); P('#a8841a', 6, 17, 2, 1);
  } else if (kind === 'beast_boar') {
    P(DD, 22, 18, 3, 4); P(DD, 11, 18, 3, 4);
    P(tint, 8, 8 + b, 19, 11); P(L, 9, 9 + b, 14, 2); P(LL, 10, 9 + b, 6, 1); P(D, 22, 10 + b, 5, 8); P(D, 8, 18 + b, 19, 1);
    for (let i2 = 9; i2 < 25; i2 += 2) P(DD, i2, 7 + b - (i2 % 4 ? 0 : 1), 1, 2); // bristly mane
    P(tint, 13, 18, 3, 4); P(tint, 24, 18, 3, 4); P(DD, 13, 22, 3, 1); P(DD, 24, 22, 3, 1);
    P(tint, 1, 10, 9, 8); P(L, 2, 10, 5, 2); P(D, 0, 13, 3, 4); P(mix(tint, '#ff9fbf', 0.4), 0, 13, 2, 3); P('#1b1424', 0, 14, 1, 1);
    P(tint, 5, 8, 2, 3); P(D, 6, 9, 1, 1); P('#c43c32', 4, 12, 2, 1); P('#1b1424', 4, 12, 1, 1);
    P('#fff4dc', 2, 16, 1, 3); P('#fff4dc', 1, 15, 1, 1); P('#fff4dc', 5, 17, 1, 2); P('#c8bfae', 2, 18, 1, 1);
    P(D, 27, 10 + b, 2, 1); P(D, 28, 9 + b, 1, 1);
  } else if (kind === 'beast_spider') {
    // a big spider facing left: round abdomen with a web mark, smaller head, eight bent legs (two joints each), red eyes and fangs
    const line = (x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) P(col, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)); };
    const leg = (sx, sy, kx, ky, ex, ey, far) => { const w = frame ? 1 : 0; line(sx, sy, kx, ky + (far ? 0 : w), far ? DD : D); line(kx, ky + (far ? 0 : w), ex, ey, far ? DD : D); P(far ? D : L, kx, ky + (far ? 0 : w)); };
    leg(17, 10, 20, 3, 26, 6, true); leg(17, 12, 24, 6, 29, 10, true); leg(17, 15, 25, 16, 29, 20, true); leg(16, 17, 20, 21, 23, 23, true);
    leg(12, 10, 9, 3, 4, 5); leg(11, 12, 5, 8, 1, 12); leg(11, 15, 5, 16, 1, 21); leg(12, 17, 10, 21, 8, 23);
    const ov = (cx, cy, rx, ry, col) => { for (let yy = Math.floor(cy - ry); yy <= cy + ry; yy++) for (let xx = Math.floor(cx - rx); xx <= cx + rx; xx++) { const dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) P(col, xx, yy); } };
    ov(21.5, 13, 7.5, 6.5, tint); ov(20.5, 11.5, 5, 4, L); ov(19.5, 10.5, 2, 1.5, LL); P(D, 17, 18, 10, 1); P(DD, 19, 19, 6, 1);
    P(LL, 21, 9, 1, 8); P(LL, 17, 13, 9, 1); P(LL, 18, 11, 7, 1); P(LL, 19, 15, 5, 1); P(cream, 21, 12, 2, 2); // web mark
    ov(10.5, 13.5, 4, 3.5, tint); ov(9.5, 12.5, 2.5, 2, L); P(D, 8, 17, 5, 1);
    P('#ff3a2a', 7, 11, 1, 1); P('#ff3a2a', 9, 10, 1, 1); P('#ff3a2a', 11, 11, 1, 1); P('#ffb09a', 8, 13, 1, 1); P('#1b1424', 7, 12, 1, 1);
    P('#fff4dc', 7, 16, 1, 3); P('#fff4dc', 10, 16, 1, 3);
  } else { // snakes: coiled body and raised head; variants add hoods, thorns, moss, horns
    P(D, 8, 17, 20, 5); P(tint, 9, 15, 19, 5); P(L, 10, 15, 14, 1); P(cream, 10, 19, 16, 1); P(DD, 9, 20, 18, 1);
    P(tint, 13, 11, 14, 5); P(L, 14, 11, 10, 1); P(D, 13, 15, 14, 1); P(cream, 15, 14, 9, 1);
    for (let i2 = 11; i2 < 27; i2 += 4) { P(D, i2, 16, 2, 2); P(D, i2 + 2, 12, 2, 2); }
    P(tint, 10, 5 + b, 4, 9); P(L, 10, 5 + b, 1, 8); P(cream, 13, 7 + b, 1, 6);
    P(tint, 3, 3 + b, 9, 5); P(L, 4, 3 + b, 6, 1); P(D, 3, 7 + b, 9, 1);
    P('#ffe07a', 5, 4 + b, 2, 1); P('#1b1424', 6, 4 + b, 1, 1); P('#1b1424', 3, 5 + b, 1, 1);
    P('#c43c32', 0, 6 + b, 3, 1); P('#c43c32', 0, 5 + b, 1, 1); P('#c43c32', 0, 7 + b, 1, 1);
    if (v === 'viper') { P(tint, 8, 2 + b, 3, 7); P(D, 9, 3 + b, 1, 5); P(L, 8, 2 + b, 1, 5); }
    if (v === 'thorn') { for (let i2 = 12; i2 < 27; i2 += 3) P('#c43c8a', i2, 10, 1, 1); P('#c43c8a', 10, 4 + b, 1, 1); P('#c43c8a', 12, 5 + b, 1, 1); }
    if (v === 'swamp') { P('#6aa04a', 15, 11, 3, 1); P('#6aa04a', 22, 15, 3, 1); P('#6aa04a', 5, 3 + b, 2, 1); }
    if (v === 'wyrm') { P('#fff4dc', 9, 1 + b, 1, 3); P('#fff4dc', 11, 1 + b, 1, 3); for (let i2 = 13; i2 < 27; i2 += 3) P(LL, i2, 11, 2, 1); P('#ff8a3a', 5, 4 + b, 1, 1); }
  }
  if (ART > 1) { const o2 = beastDetail(c, kind, v, { tint, L, LL, D, DD, cream, eyeC, b, nn }); cache.set(k, o2); return o2; }
  const o = outline(c);
  cache.set(k, hd(o)); return cache.get(k);
}
// Option C: smooth the 1x beast, then paint half-pixel fur, eye shine, whiskers and claw highlights, and re-outline at 2x.
function beastDetail(c, kind, v, t) {
  const nn = t.nn || ART_N, body = upN(c, nn >> 1), x2 = body.getContext('2d'); x2.scale(nn, nn);
  const Q = (col, px, py, w = 0.5, h = 0.5) => { x2.fillStyle = col; x2.fillRect(px, py, w, h); };
  const { tint, L, LL, D, DD, cream, eyeC, b } = t;
  const fur = (x0, y0, w, h, col, step = 1) => { for (let i = 0; i < w; i += step) Q(col, x0 + i + ((i * 7) % 3) * 0.5, y0 + ((i * 5) % Math.max(1, h)), 0.5, 1); };
  if (kind === 'beast_wolf') {
    fur(12, 10 + b, 13, 5, D); fur(13, 9.5 + b, 10, 3, LL, 2); fur(7.5, 9, 5, 6, D); fur(8, 11, 3, 4, '#fff4dc', 2);
    Q(LL, 28.5, 3.5 - b, 0.5, 1.5); fur(25, 7 - b, 3, 6, D, 1);
    Q('#ffffff', 5.5, 6, 0.5, 0.5); Q(DD, 4.5, 5.5, 2.5, 0.5); Q('#fff4dc', 0.5, 11.5, 0.5, 0.5); Q('#fff4dc', 3.5, 11.5, 0.5, 0.5); Q('#ffffff', 0.5, 7, 0.5, 0.5);
    Q(D, 5, 2, 0.5, 1.5); Q(LL, 4, 1.5, 0.5, 1); Q(LL, 8.5, 1.5, 0.5, 1); Q(L, 3.5, 7.5, 3, 0.5);
    Q(LL, 8, 22.5, 0.5, 0.5); Q(LL, 11.5, 22.5, 0.5, 0.5); Q(D, 21.5, 17, 0.5, 4); Q(LL, 13, 8.5 + b, 4, 0.5);
  } else if (kind === 'beast_cat') {
    for (const xx of [12, 15, 18]) { Q(DD, xx + 0.5, 11 + b, 0.5, 4.5); Q(D, xx - 0.5, 12 + b, 0.5, 3); }
    fur(10, 12 + b, 12, 4, L, 2); Q(LL, 11, 11.5 + b, 6, 0.5);
    Q('#ffffff', 4.5, 8.5, 0.5, 0.5); Q('#ffffff', 7.5, 8.5, 0.5, 0.5); Q('#3a9a4a', 4, 9.5, 1, 0.5); Q('#3a9a4a', 7, 9.5, 1, 0.5);
    Q('#fff4dc', -0.5, 10.5, 1.5, 0.5); Q('#fff4dc', -0.5, 12.5, 1.5, 0.5); Q('#fff4dc', 0, 11.5, 1.5, 0.5);
    Q(D, 2.5, 7, 0.5, 1.5); Q(D, 9.5, 7, 0.5, 1.5); Q('#ffd0e0', 3.5, 4, 0.5, 1.5); Q('#ffd0e0', 9.5, 4, 0.5, 1.5);
    Q(LL, 23.5, 3, 0.5, 3); Q(D, 22.5, 7 - b, 0.5, 6); Q(cream, 10.5, 21.5, 2, 0.5); Q(cream, 17.5, 21.5, 2, 0.5);
  } else if (kind === 'beast_cow') {
    fur(9, 9 + b, 14, 4, L, 2); fur(9, 14 + b, 13, 3, D, 2); Q('#ffffff', 5.5, 8.5, 0.5, 0.5); Q('#ffd0e0', 0.5, 12.5, 2, 0.5); Q('#fff4dc', 0.5, 4.5, 0.5, 2); Q('#fff4dc', 9.5, 4.5, 0.5, 2); Q(LL, 12.5, 18.5, 2, 0.5); Q(LL, 24.5, 18.5, 2, 0.5);
  } else if (kind === 'beast_boar') {
    fur(9, 9 + b, 14, 4, L, 1); fur(9, 14 + b, 13, 3, D, 2); for (let i = 9; i < 25; i += 2) Q(LL, i + 0.5, 7 + b, 0.5, 1);
    Q('#ffffff', 4.5, 12, 0.5, 0.5); Q('#ff6a5a', 4, 12.5, 1, 0.5); Q('#fff4dc', 2, 15, 0.5, 3); Q('#ffffff', 2.5, 15.5, 0.5, 1.5); Q('#a89c88', 1.5, 18, 1, 0.5);
    Q(LL, 0, 13.5, 1.5, 0.5); Q(DD, 0.5, 14, 0.5, 1); Q(L, 5.5, 8.5, 1, 0.5); Q(D, 6, 10, 0.5, 1);
    Q(LL, 13.5, 18.5, 2, 0.5); Q(LL, 24.5, 18.5, 2, 0.5); Q(DD, 13, 22.5, 3, 0.5); Q(DD, 24, 22.5, 3, 0.5);
  } else if (kind === 'beast_spider') {
    Q('#ffffff', 7.5, 11, 0.5, 0.5); Q('#ffffff', 9.5, 10, 0.5, 0.5); Q(LL, 18, 9, 4, 0.5); Q(D, 27.5, 13, 0.5, 3); Q(LL, 8.5, 11.5, 2, 0.5);
  } else { // snake: scales and a glossy back
    for (let i = 10; i < 27; i += 2) { Q(L, i, 16.5, 0.5, 0.5); Q(D, i + 0.5, 17.5, 0.5, 0.5); Q(L, i + 1, 12.5, 0.5, 0.5); }
    for (let i = 9; i < 27; i += 3) Q(LL, i, 15, 1.5, 0.5);
    for (let i = 11; i < 27; i += 2) Q(D, i, 19.5, 0.5, 0.5);
    Q('#ffffff', 6, 4, 0.5, 0.5); Q('#ffd36b', 5, 4.5, 2, 0.5); Q(LL, 4.5, 3.5, 3, 0.5); Q(DD, 3.5, 7.5, 8, 0.5);
    Q(D, 10.5, 6 + b, 0.5, 7); Q(LL, 10.5, 5 + b, 0.5, 4); Q('#ff6a5a', -0.5, 6 + b, 1, 0.5); Q('#fff4dc', 3.5, 7 + b, 0.5, 1);
    if (v === 'viper') Q(LL, 8.5, 3 + b, 0.5, 4);
  }
  if (nn >= 4) {  // quarter-pixel fur specks (finer-grid beasts)
    const bodyOnly = kind !== 'beast_snake' && kind !== 'beast_spider';
    if (bodyOnly) {
      const bd = body.getContext('2d').getImageData(0, 0, body.width, body.height).data; let seed = kind.length * 7 + 3;
      const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      for (let n = 0; n < 60; n++) {
        const px = Math.floor(rnd() * 30 * nn), py = Math.floor(rnd() * 24 * nn) + (kind === 'beast_snake' ? 0 : b * nn), i = (Math.min(py, body.height - 1) * body.width + px) * 4, sh = rnd() < 0.5;
        if (bd[i + 3] < 255) continue;
        x2.fillStyle = sh ? D : L; x2.fillRect(px / nn, py / nn, 0.25, 0.5);
      }
    }
  }
  return tagLogical(outlineN(body, nn), 30 + 2, 24 + 2, nn);
}
function mixC(a, b, t) { return mix(a, b, t); }
// Venomfang: a giant coiled serpent with a hood, fangs and glowing eyes (drawn big, not scaled)
function giantSerpent(tint, frame, raw) {
  const c = document.createElement('canvas'); c.width = 50; c.height = 44;
  const x = c.getContext('2d');
  const P = (col, px, py, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
  const L = shade(tint, 36), LL = shade(tint, 64), D = shade(tint, -36), DD = shade(tint, -64), belly = mixC(tint, '#f0e0a0', 0.6), b = frame ? 1 : 0;
  // filled ellipse with lit top-left and shaded bottom-right
  const ell = (cx, cy, rx, ry, base = tint) => { for (let yy = Math.floor(cy - ry); yy <= cy + ry; yy++) for (let xx = Math.floor(cx - rx); xx <= cx + rx; xx++) { const dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry, d = dx * dx + dy * dy; if (d > 1) continue; P(d > 0.72 && (dx + dy) > 0.3 ? D : d > 0.6 && (dx + dy) < -0.5 ? L : base, xx, yy); } };
  // coils: back coil, front coil, tail
  ell(31, 31, 15, 5.5); for (let i = 20; i < 44; i += 5) { P(D, i, 28, 3, 1); P(LL, i + 1, 27, 1, 1); }
  ell(24, 37, 21, 5.5); for (let i = 8; i < 44; i += 5) { P(D, i, 34, 3, 1); P(LL, i + 1, 33, 1, 1); } P(belly, 10, 40, 28, 1);
  P(tint, 44, 22, 3, 7); P(tint, 46, 18, 2, 5); P(L, 47, 16, 1, 3); P('#c43c32', 47, 15, 1, 1);
  // neck rising from the coils
  ell(17, 26, 5, 9); for (let yy = 18; yy < 34; yy += 3) P(belly, 15, yy + b, 4, 2);
  // flared hood with red-and-gold eye markings
  ell(17, 13 + b, 12, 10); ell(17, 13 + b, 9, 8, shade(tint, -12));
  for (const mx of [10, 24]) { ell(mx, 15 + b, 2.6, 2.6, '#c43c32'); P('#ffd36b', mx - 1, 14 + b, 2, 2); }
  for (let yy = 8; yy < 22; yy += 3) P(belly, 15, yy + b, 4, 2);
  // head with glowing eyes, fangs dripping venom and a forked tongue
  ell(17, 5 + b, 7, 4.5); P(L, 13, 2 + b, 5, 1); P(LL, 14, 2 + b, 2, 1);
  P('#c6ff5a', 12, 4 + b, 3, 2); P('#1b1424', 13, 4 + b, 1, 2); P('#c6ff5a', 20, 4 + b, 3, 2); P('#1b1424', 21, 4 + b, 1, 2);
  P(DD, 13, 8 + b, 9, 1); P('#fff4dc', 14, 9 + b, 1, 3); P('#fff4dc', 20, 9 + b, 1, 3); P('#c6ff5a', 14, 12 + b, 1, 1); P('#c6ff5a', 20, 12 + b, 1, 1);
  P('#c43c32', 17, 9 + b, 1, 4); P('#c43c32', 16, 13 + b, 1, 1); P('#c43c32', 18, 13 + b, 1, 1);
  if (raw) return c;
  return outline(c);
}

// Village emblems, 12x12
export function emblem(village, size = 48) {
  const c = document.createElement('canvas'); c.width = 12; c.height = 12;
  const x = c.getContext('2d');
  const P = (col, px, py, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
  const v = VILLAGES[village];
  if (village === 'pine') {
    P(v.color, 5, 0, 2, 1); P(v.color, 4, 1, 4, 2); P(v.color, 3, 3, 6, 2); P(v.color, 2, 5, 8, 2); P(v.color, 1, 7, 10, 2);
    P(shade(v.color, 40), 5, 1, 1, 6); P('#7a4a22', 5, 9, 2, 3);
  } else if (village === 'dune') {
    P('#f2c14a', 5, 1, 2, 2); P(v.color, 4, 3, 4, 2); P(v.color, 3, 5, 6, 2); P(shade(v.color, -30), 1, 9, 10, 2);
    P(v.color, 2, 7, 8, 2); P('#f2c14a', 5, 5, 2, 2);
  } else {
    P(v.color, 1, 6, 10, 2); P(v.color, 2, 4, 3, 2); P(v.color, 7, 4, 3, 2); P(shade(v.color, 50), 3, 3, 2, 1); P(shade(v.color, 50), 8, 3, 2, 1);
    P(shade(v.color, -30), 0, 9, 12, 2); P(shade(v.color, 50), 5, 1, 2, 2);
  }
  const o = outline(c);
  const s = document.createElement('canvas'); s.width = size; s.height = size;
  const sx = s.getContext('2d'); sx.imageSmoothingEnabled = false; sx.drawImage(o, 0, 0, size, size);
  return s;
}

// Option C: the giant serpent gets scales, a glossy back, hood shading and glowing eyes at half-pixel detail.
function giantDetail(c, tint, frame, nn = ART_N) {
  if (ART < 2) return hd(outline(c));
  const body = upN(c, nn >> 1), x2 = body.getContext('2d'); x2.scale(nn, nn);
  const Q = (col, px, py, w = 0.5, h = 0.5) => { x2.fillStyle = col; x2.fillRect(px, py, w, h); };
  const L = shade(tint, 36), LL = shade(tint, 70), D = shade(tint, -36), DD = shade(tint, -64), b = frame ? 1 : 0;
  for (let yy = 26; yy < 41; yy += 2) for (let xx = 8 + ((yy / 2) % 2) * 1.5; xx < 44; xx += 3) { Q(L, xx, yy, 0.5, 0.5); Q(D, xx + 0.5, yy + 0.5, 0.5, 0.5); }
  for (let xx = 10; xx < 44; xx += 4) Q(LL, xx, 27.5, 1.5, 0.5);
  Q(LL, 12.5, 3 + b, 4, 0.5); Q('#ffffff', 13, 4 + b, 0.5, 0.5); Q('#ffffff', 21, 4 + b, 0.5, 0.5); Q('#eaffa0', 12, 5.5 + b, 3, 0.5); Q('#eaffa0', 20, 5.5 + b, 3, 0.5);
  Q('#ffffff', 14, 9 + b, 0.5, 2); Q('#ffffff', 20, 9 + b, 0.5, 2); Q(LL, 9, 11 + b, 0.5, 5); Q(DD, 24.5, 12 + b, 0.5, 6);
  if (nn >= 4) {  // quarter-pixel scale glints on the coils and hood
    let seed = 11; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const bd = body.getContext('2d').getImageData(0, 0, body.width, body.height).data;
    for (let n = 0; n < 90; n++) { const px = Math.floor(rnd() * 50 * nn), py = Math.floor(rnd() * 44 * nn), i = (py * body.width + px) * 4, sh = rnd() < 0.5; if (bd[i + 3] < 255) continue; Q(sh ? D : L, px / nn, py / nn, 0.25, 0.5); }
  }
  return tagLogical(outlineN(body, nn), 50 + 2, 44 + 2, nn);
}

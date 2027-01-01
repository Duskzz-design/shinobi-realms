// Art resolution (CEO choice, 20 Dec 2026: "option C, 64-bit Fine").
// The game keeps its logical sizes (sprite grid, tiles, board); only the backing canvases of the art get ART times
// more pixels, so detail can be drawn in half-pixel steps. Add ?art=1 to the address for today's art (instant rollback).
let q = ''; try { q = typeof location !== 'undefined' ? location.search : ''; } catch { q = ''; }
export const ART = /[?&]art=1(&|$)/.test(q) ? 1 : 2;
// Ninja sprites (and every enemy drawn with the ninja body) are painted on a grid twice as fine again (ART_N = 4, Jan 2027).
// ?art=2 keeps the previous 2x sprites, ?art=1 the oldest look. Logical sizes do not change.
export const ART_N = ART < 2 ? 1 : (/[?&]art=2(&|$)/.test(q) ? 2 : 4);

// Sprite upgrade (stage 2 to 4 of option C): smooth the pixel steps with Scale2x (so diagonals and curves get finer),
// then add a half-step rim light on the lit edges and a soft shade on the far edges. The returned canvas has ART times
// the pixels, but reports its LOGICAL width/height, so every place that sizes or centres a sprite keeps working.
// Code that crops a sprite with a source rectangle must multiply the rectangle by ART.
export function hd(src) {
  if (ART < 2 || !src || src.lw) return src;
  const lw = src.width, lh = src.height, w = lw * 2, h = lh * 2;
  const s32 = new Uint32Array(src.getContext('2d').getImageData(0, 0, lw, lh).data.buffer);
  const at = (i, j) => (i < 0 || j < 0 || i >= lw || j >= lh ? 0 : s32[j * lw + i]);
  const out = new Uint32Array(w * h);
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) {
    const p = at(i, j), a = at(i, j - 1), b = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1);
    let e0 = p, e1 = p, e2 = p, e3 = p;
    if (c === a && c !== d && a !== b) e0 = a;
    if (a === b && a !== c && b !== d) e1 = b;
    if (d === c && d !== b && c !== a) e2 = c;
    if (b === d && b !== a && d !== c) e3 = d;
    out[(2 * j) * w + 2 * i] = e0; out[(2 * j) * w + 2 * i + 1] = e1; out[(2 * j + 1) * w + 2 * i] = e2; out[(2 * j + 1) * w + 2 * i + 1] = e3;
  }
  const solid = (i, j) => i >= 0 && j >= 0 && i < w && j < h && (out[j * w + i] >>> 24) >= 200; // soft shadows (see-through) do not count as the body
  const run = (i, j, di, dj) => { for (let n = 1; n <= 3; n++) if (!solid(i + di * n, j + dj * n)) return n; return 9; };
  const px = new Uint8ClampedArray(out.buffer.slice(0)), res = new Uint32Array(px.buffer);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!solid(i, j)) continue;
    const dU = run(i, j, 0, -1), dD = run(i, j, 0, 1), dL = run(i, j, -1, 0), dR = run(i, j, 1, 0);
    if (Math.min(dU, dD, dL, dR) <= 2) continue; // the outline itself stays dark
    let k = 0; if (dU === 3) k += 22; if (dL === 3) k += 12; if (dD === 3) k -= 24; if (dR === 3) k -= 14;
    if (!k) continue;
    const o = (j * w + i) * 4;
    px[o] = Math.max(0, Math.min(255, px[o] + k)); px[o + 1] = Math.max(0, Math.min(255, px[o + 1] + k)); px[o + 2] = Math.max(0, Math.min(255, px[o + 2] + k * 0.9));
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0);
  Object.defineProperty(cv, 'width', { get: () => lw, configurable: true }); Object.defineProperty(cv, 'height', { get: () => lh, configurable: true });
  cv.lw = lw; cv.lh = lh; cv.art = 2;
  return cv;
}

// Plain Scale2x of a painted canvas (backdrops): smoother steps, no rim light. Returns a canvas with ART times the pixels.
// Scale2x applied n times (n = 1 is up2): used for the finer ninja sprites.
export function upN(src, n) { let s = src; for (let i = 0; i < n; i++) s = up2(s); return s; }
export function up2(src) {
  if (ART < 2) return src;
  const lw = src.width, lh = src.height, w = lw * 2, h = lh * 2;
  const s32 = new Uint32Array(src.getContext('2d').getImageData(0, 0, lw, lh).data.buffer);
  const at = (i, j) => (i < 0 || j < 0 || i >= lw || j >= lh ? s32[Math.max(0, Math.min(lh - 1, j)) * lw + Math.max(0, Math.min(lw - 1, i))] : s32[j * lw + i]);
  const out = new Uint32Array(w * h);
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) {
    const p = at(i, j), a = at(i, j - 1), b = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1);
    let e0 = p, e1 = p, e2 = p, e3 = p;
    if (c === a && c !== d && a !== b) e0 = a;
    if (a === b && a !== c && b !== d) e1 = b;
    if (d === c && d !== b && c !== a) e2 = c;
    if (b === d && b !== a && d !== c) e3 = d;
    out[(2 * j) * w + 2 * i] = e0; out[(2 * j) * w + 2 * i + 1] = e1; out[(2 * j + 1) * w + 2 * i] = e2; out[(2 * j + 1) * w + 2 * i + 1] = e3;
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer), w, h), 0, 0);
  return cv;
}

// Make a 2x canvas report its LOGICAL width/height (so all sizing and centring code keeps working).
export function tagLogical(cv, lw, lh, art = 2) {
  Object.defineProperty(cv, 'width', { get: () => lw, configurable: true }); Object.defineProperty(cv, 'height', { get: () => lh, configurable: true });
  cv.lw = lw; cv.lh = lh; cv.art = art; return cv;
}

// Material grain for scenery (trees, roofs, walls): on big flat colour areas of an hd() sprite, scatter a few half-pixel lights
// and darks so roof tiles, leaves, plaster and wood stop looking like flat paint. Edits the canvas in place and returns it.
export function grain(cv) {
  if (ART < 2 || !cv || !cv.lw) return cv;
  const lw = cv.lw, lh = cv.lh, w = lw * 2, h = lh * 2, g = cv.getContext('2d');
  const img = g.getImageData(0, 0, w, h), d = img.data;
  const at = (i, j) => { if (i < 0 || j < 0 || i >= lw || j >= lh) return -1; const o = (j * 2 * w + i * 2) * 4; return d[o + 3] < 200 ? -1 : (d[o] << 16) | (d[o + 1] << 8) | d[o + 2]; };
  const bump = (x, y, k) => { const o = (y * w + x) * 4; d[o] = Math.max(0, Math.min(255, d[o] + k)); d[o + 1] = Math.max(0, Math.min(255, d[o + 1] + k)); d[o + 2] = Math.max(0, Math.min(255, d[o + 2] + k)); };
  for (let j = 1; j < lh - 1; j++) for (let i = 1; i < lw - 1; i++) {
    const p = at(i, j); if (p < 0) continue;
    if (((p >> 16) & 255) + ((p >> 8) & 255) + (p & 255) < 150) continue; // outlines and deep shadow stay clean
    if (at(i - 1, j) !== p || at(i + 1, j) !== p || at(i, j - 1) !== p || at(i, j + 1) !== p) continue; // only flat interiors
    const hh = (((i * 73856093) ^ (j * 19349663)) >>> 0) % 13;
    if (hh === 0) bump(i * 2, j * 2, 20); else if (hh === 1) bump(i * 2 + 1, j * 2 + 1, -22); else if (hh === 2) { bump(i * 2 + 1, j * 2, 12); bump(i * 2, j * 2 + 1, -12); }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

// Stealth board art (31 Dec 2026): little pixel pictures drawn in code, so the sneak board has depth instead of flat colours.
const PAL = { n: '#1b2440', N: '#33447a', r: '#d9533f', R: '#9c2b2b', s: '#f0c9a0', S: '#c99b72', k: '#14101a', w: '#fff', g: '#8a8f9a', y: '#e0b448', Y: '#9a7a2a', b: '#5b3a24', B: '#3a2416', m: '#3f5a2a', M: '#6f9a3c', L: '#9cc85a', p: '#e8d9b0', P: '#c9b684', o: '#e07a2a' };
const NINJA = [
  '....NNNN....', '...NNNNNN...', '...rrrrrr...', '...nssssn...', '...nkssknn..', '...nnnnnn...', '..nnNNNNnn..', '.nnnNrrNnnn.', '.sn.NNNN.ns.', '..n.nNNn.n..', '...nnnnnn...', '...nn..nn...', '...nn..nn...', '..kkk..kkk..',
];
const GUARD = [
  '....yyyy....', '..yyyyyyyy..', '.yyyYYYYyyy.', '...kssssk...', '...kskksk...', '...RRRRRR...', '..RRrRRrRR..', '.sRRRRRRRRs.', '.sRRrRRrRRs.', '..RRRRRRRR..', '..RRb..bRR..', '...bb..bb...', '...bb..bb...', '..kkk..kkk..',
];
const SCROLL = ['............', '.pppppppppp.', '.pPPPPPPPPp.', '.pPkkPkkPPp.', '.pPPPPPPPPp.', '.pPkkkPkkPp.', '.pPPPPPPPPp.', '.pppppppppp.', '.oo......oo.', '............'];
const cache = {};
function draw(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c.toDataURL(); }
function sprite(rows, flip) {
  const key = rows[0] + rows.length + flip; if (cache[key]) return cache[key];
  const w = rows[0].length, h = rows.length;
  return (cache[key] = draw(w, h, (x) => { rows.forEach((r, j) => [...r].forEach((ch, i) => { const col = PAL[ch]; if (!col) return; x.fillStyle = col; x.fillRect(flip ? w - 1 - i : i, j, 1, 1); })); }));
}
export const ninjaURL = (flip) => sprite(NINJA, !!flip);
export const guardURL = (flip) => sprite(GUARD, !!flip);
export const scrollURL = () => sprite(SCROLL, false);
const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function tiles() {
  if (cache.tiles) return cache.tiles;
  const t = {};
  t.floor = draw(16, 16, (x) => { x.fillStyle = '#b8895a'; x.fillRect(0, 0, 16, 16); for (let r = 0; r < 4; r++) { x.fillStyle = r % 2 ? '#a97b4e' : '#c29764'; x.fillRect(0, r * 4, 16, 3); x.fillStyle = '#7d5634'; x.fillRect(0, r * 4 + 3, 16, 1); x.fillStyle = '#7d5634'; x.fillRect((r * 7 + 3) % 16, r * 4, 1, 3); } for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(70,40,20,.25)'; x.fillRect(Math.floor(rnd(i) * 16), Math.floor(rnd(i + 40) * 16), 1, 1); } });
  t.mat = draw(16, 16, (x) => { x.fillStyle = '#7a8f5a'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#9fb578'; for (let i = 0; i < 16; i += 2) x.fillRect(i, 0, 1, 16); x.fillStyle = '#4d5f36'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 15, 16, 1); });
  t.top = draw(16, 16, (x) => { x.fillStyle = '#7a7a8c'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#9a9aae'; x.fillRect(0, 0, 16, 2); x.fillRect(0, 0, 2, 16); x.fillStyle = '#5a5a6c'; x.fillRect(0, 14, 16, 2); x.fillRect(14, 0, 2, 16); for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(30,30,50,.2)'; x.fillRect(2 + Math.floor(rnd(i + 9) * 11), 2 + Math.floor(rnd(i + 70) * 11), 2, 1); } });
  t.front = draw(16, 16, (x) => { x.fillStyle = '#5a5568'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#6a657a'; x.fillRect(0, 0, 16, 2); x.fillStyle = '#2f2b3a'; for (let r = 0; r < 4; r++) { x.fillRect(0, 2 + r * 4 + 3, 16, 1); const off = r % 2 ? 4 : 10; x.fillRect(off, 2 + r * 4, 1, 3); x.fillRect((off + 8) % 16, 2 + r * 4, 1, 3); } x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, 12, 16, 4); });
  t.bush = draw(16, 16, (x) => { for (const [cx, cy, r, c] of [[5, 9, 5, '#3f5a2a'], [11, 9, 5, '#3f5a2a'], [8, 6, 5, '#4f7a30'], [6, 7, 3, '#6f9a3c'], [10, 6, 3, '#9cc85a']]) { x.fillStyle = c; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) x.fillRect(cx + i, cy + j, 1, 1); } x.fillStyle = '#9cc85a'; x.fillRect(7, 4, 1, 1); x.fillRect(11, 8, 1, 1); x.fillRect(5, 9, 1, 1); });
  t.exit = draw(16, 16, (x) => { x.fillStyle = '#3a2416'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#5b3a24'; x.fillRect(2, 1, 12, 15); x.fillStyle = '#7b5232'; x.fillRect(3, 2, 4, 14); x.fillRect(9, 2, 4, 14); x.fillStyle = '#e0b448'; x.fillRect(7, 8, 1, 3); x.fillRect(8, 8, 1, 3); x.fillStyle = '#d9533f'; x.fillRect(0, 0, 16, 1); });
  return (cache.tiles = t);
}

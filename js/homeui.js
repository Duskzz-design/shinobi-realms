// Player homes (v0.23.0, reworked v0.27.0). Matches supabase/p56_seven_homes.sql.
// Seven homes, any rank, each a bigger energy bar (+10) and faster energy refill while asleep (x1.2 per step, up to x2.4).
import * as net from './net.js?v=7c09280';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }

export const HOMES = [
  null,
  { tier: 1, name: 'Hut', icon: '🛖', price: 1500, energy: 110, desc: 'A snug one-room hut at the edge of the village. A straw mat, a lantern and a door that mostly shuts.' },
  { tier: 2, name: 'House', icon: '🏠', price: 8000, energy: 120, desc: 'A proper house with a tiled roof, a tatami room and a little garden.' },
  { tier: 3, name: 'Manor', icon: '🏯', price: 30000, energy: 130, desc: 'A walled manor with a courtyard, a koi pond and a training yard of your own.' },
  { tier: 4, name: 'Villa', icon: '🏡', price: 80000, energy: 140, desc: 'A sprawling villa with two wings, sliding screens and a bathhouse out the back.' },
  { tier: 5, name: 'Estate', icon: '⛩️', price: 200000, energy: 150, desc: 'An estate with a guard tower, a tea garden and servants who tiptoe so you can sleep.' },
  { tier: 6, name: 'Mansion', icon: '🏛️', price: 500000, energy: 160, desc: 'A grand mansion with golden roof tiles and a bed softer than a cloud.' },
  { tier: 7, name: 'Palace', icon: '👑', price: 1200000, energy: 170, desc: 'A palace fit for a Kage. Banners, towers, and the best sleep in all the realms.' },
];
export const homeEnergyCap = (tier) => 100 + 10 * Math.max(0, Math.min(7, tier | 0));
export const homeSleep = (tier) => tier > 0 ? +(1 + 0.2 * Math.min(7, tier | 0)).toFixed(1) : 1;

// a small pixel drawing of each home (64 x 44 pixels, shown at 4x)
const PAL = { sky: '#bfe3f2', grass: '#6aa84f', grassD: '#4f8a3a', wall: '#efe2c4', wallD: '#c9b48a', wood: '#7a4a2a', woodD: '#5a3420',
  straw: '#d8b45a', strawD: '#a8843a', tile: '#c43c32', tileD: '#8a2a22', stone: '#9a9aa2', stoneD: '#6e6e78', win: '#f6d36a', water: '#3a8ac4', koi: '#f08a3a', door: '#4a2a18' };
export function drawHome(cv, tier) {
  const x = cv.getContext('2d'); const R = (c, a, b, w, hh) => { x.fillStyle = PAL[c] || c; x.fillRect(a, b, w, hh); };
  cv.width = 64; cv.height = 44;
  R('sky', 0, 0, 64, 44); R('grass', 0, 34, 64, 10); for (let i = 0; i < 64; i += 4) R('grassD', i + ((i / 4) % 2), 35, 1, 1);
  if (!tier) { // an empty plot with a sign
    R('woodD', 12, 30, 40, 1); R('woodD', 12, 30, 1, 5); R('woodD', 51, 30, 1, 5);
    R('wood', 28, 22, 10, 7); R('woodD', 32, 29, 2, 6); R('wall', 29, 24, 8, 1); R('wall', 29, 26, 6, 1);
    return;
  }
  if (tier === 1) { // hut: straw roof
    R('wall', 20, 24, 24, 11); R('wallD', 20, 34, 24, 1); R('door', 29, 27, 6, 8); R('win', 23, 27, 4, 3); R('win', 38, 27, 3, 3);
    for (let i = 0; i < 9; i++) R(i % 2 ? 'strawD' : 'straw', 16 + i, 23 - i, 32 - 2 * i, 2);
    R('strawD', 16, 24, 32, 1);
    return;
  }
  if (tier === 2) { // house: tiled roof, garden
    R('wall', 14, 22, 36, 13); R('wallD', 14, 34, 36, 1); R('wood', 14, 22, 2, 13); R('wood', 48, 22, 2, 13); R('wood', 31, 22, 2, 13);
    R('door', 35, 26, 8, 9); R('win', 18, 25, 9, 5); R('wood', 22, 25, 1, 5);
    for (let i = 0; i < 7; i++) R(i % 2 ? 'tileD' : 'tile', 10 + i * 2, 21 - i * 2, 44 - i * 4, 2);
    R('tileD', 9, 21, 46, 1);
    R('grassD', 52, 30, 6, 5); R('#e86a9a', 53, 31, 1, 1); R('#e86a9a', 56, 32, 1, 1); R('#f6d36a', 54, 33, 1, 1); R('grassD', 4, 31, 6, 4); R('#e86a9a', 6, 32, 1, 1);
    return;
  }
  // manor (and the bigger homes built on it): wall, two-tier roof, koi pond
  R('stone', 2, 29, 60, 6); R('stoneD', 2, 34, 60, 1); for (let i = 2; i < 62; i += 6) R('stoneD', i, 29, 1, 5);
  R('wall', 16, 18, 32, 12); R('wood', 16, 18, 2, 12); R('wood', 46, 18, 2, 12); R('door', 28, 22, 8, 8); R('win', 20, 21, 5, 4); R('win', 39, 21, 5, 4);
  for (let i = 0; i < 4; i++) R(i % 2 ? 'tileD' : 'tile', 12 + i * 2, 17 - i * 2, 40 - i * 4, 2);
  R('wall', 24, 6, 16, 5); for (let i = 0; i < 4; i++) R(i % 2 ? 'tileD' : 'tile', 20 + i * 2, 6 - i, 24 - i * 4, 1);
  R('tileD', 11, 17, 42, 1); R('tileD', 19, 6, 26, 1);
  R('water', 50, 36, 10, 4); R('koi', 53, 37, 2, 1); R('door', 26, 29, 12, 6); R('woodD', 26, 29, 12, 1);
  if (tier >= 4) { // villa: a side wing on each side
    for (const sx of [3, 49]) { R('wall', sx, 22, 12, 8); R('wood', sx, 22, 1, 8); R('wood', sx + 11, 22, 1, 8); R('win', sx + 4, 25, 4, 3);
      for (let i = 0; i < 3; i++) R(i % 2 ? 'tileD' : 'tile', sx - 1 + i * 2, 21 - i, 14 - i * 4, 1); }
  }
  if (tier >= 5) { // estate: a guard tower in the middle behind the roof
    R('stone', 29, 1, 6, 5); R('stoneD', 29, 5, 6, 1); R('win', 31, 2, 2, 2); R('tileD', 28, 0, 8, 1);
  }
  if (tier >= 6) { // mansion: golden roof tiles
    for (let i = 0; i < 4; i++) R(i % 2 ? '#d8a82a' : '#f2c94c', 12 + i * 2, 17 - i * 2, 40 - i * 4, 2);
    R('#f2c94c', 20, 6, 24, 1);
  }
  if (tier >= 7) { // palace: banners and a flag on top
    R('woodD', 31, -1, 1, 1); R('woodD', 32, 0, 1, 1);
    R('#c43c32', 14, 24, 2, 5); R('#c43c32', 48, 24, 2, 5); R('#f2c94c', 14, 28, 2, 1); R('#f2c94c', 48, 28, 2, 1);
    R('#c43c32', 33, 0, 4, 2);
  }
}

// Menu → Home
export function openHome(root, char, { onChange } = {}) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop home"><h3>🏠 My Home</h3><div class="hm-body"></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.hm-body');
  const render = () => {
    const tier = char.home | 0, cur = HOMES[tier], nxt = HOMES[tier + 1] || null;
    const ryoOk = nxt && (char.ryo || 0) >= nxt.price;
    body.innerHTML = `
      <div class="hm-pic"><canvas aria-label="${cur ? esc(cur.name) : 'An empty plot'}"></canvas></div>
      ${cur ? `<p class="hm-now"><b>${cur.icon} Your ${cur.name}</b><br><small>${esc(cur.desc)}</small></p>
        <p class="hm-perk">⚡ Your energy bar holds <b>${cur.energy}</b> instead of 100.</p>
        <p class="hm-perk">💤 Go to sleep (☰ Menu → 💤 Go to sleep): energy and health refill <b>×${homeSleep(tier)}</b> as fast while you sleep. Wake up to train or do missions.</p>`
      : `<p>Buy a home in your village. A home makes your <b>energy bar bigger</b>, and energy refills <b>faster while you sleep</b> in it. Any rank can buy one.</p>`}
      ${nxt ? `<div class="hm-next">
          <b>${nxt.icon} ${tier ? 'Upgrade to a ' : 'Buy a '}${nxt.name}</b>
          <small>${esc(nxt.desc)}</small>
          <span class="hm-gain">⚡ Energy bar ${homeEnergyCap(tier)} → <b>${nxt.energy}</b> · sleeping refill ×${homeSleep(tier)} → <b>×${homeSleep(nxt.tier)}</b></span>
          <button class="btn primary" data-buy ${ryoOk ? '' : 'disabled'}>Buy for 💰 ${nxt.price.toLocaleString('en-GB')} ryo</button>
          ${!ryoOk ? `<small class="hm-short">You have 💰 ${(char.ryo || 0).toLocaleString('en-GB')} ryo.</small>` : ''}
        </div>`
      : '<p class="sub">This is the finest home in the village. Decorations are coming soon.</p>'}
      <ol class="hm-ladder">${HOMES.slice(1).map((x) => `<li class="${tier >= x.tier ? 'own' : ''}">${x.icon} <b>${x.name}</b> <small>${x.price.toLocaleString('en-GB')} ryo · energy bar ${x.energy} · sleep ×${homeSleep(x.tier)}</small>${tier >= x.tier ? ' ✅' : ''}</li>`).join('')}</ol>`;
    drawHome(body.querySelector('canvas'), tier);
    body.querySelector('[data-buy]')?.addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Moving in…';
      try {
        const r = await net.homeBuy(nxt.tier);
        Object.assign(char, r, { _loadedAt: Date.now() });
        toast(`Welcome home! Your ${nxt.name} is ready.`, 'ok');
        onChange && onChange();
        render();
      } catch (err) { toast(err.message || 'Could not buy that home.'); b.disabled = false; render(); }
    });
  };
  render();
}

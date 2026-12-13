// Player homes, stage 1 (v0.23.0). Matches supabase/p47_player_homes.sql.
// Buy a home in your village and upgrade it. A home is a place to rest: it raises the energy bar's maximum
// (100 → 110 / 120 / 130), so less energy goes to waste between visits. Energy still refills at the same speed.
import * as net from './net.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
const RANKS = ['Academy Student', 'Genin', 'Chunin', 'Jonin'];

export const HOMES = [
  null,
  { tier: 1, name: 'Hut', icon: '🛖', rank: 1, price: 1500, energy: 110, desc: 'A snug one-room hut at the edge of the village. A straw mat, a lantern and a door that mostly shuts.' },
  { tier: 2, name: 'House', icon: '🏠', rank: 2, price: 8000, energy: 120, desc: 'A proper house with a tiled roof, a tatami room and a little garden.' },
  { tier: 3, name: 'Manor', icon: '🏯', rank: 3, price: 30000, energy: 130, desc: 'A walled manor with a courtyard, a koi pond and a training yard of your own.' },
];
export const homeEnergyCap = (tier) => 100 + 10 * Math.max(0, Math.min(3, tier | 0));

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
  // manor: wall, two-tier roof, koi pond
  R('stone', 2, 29, 60, 6); R('stoneD', 2, 34, 60, 1); for (let i = 2; i < 62; i += 6) R('stoneD', i, 29, 1, 5);
  R('wall', 16, 18, 32, 12); R('wood', 16, 18, 2, 12); R('wood', 46, 18, 2, 12); R('door', 28, 22, 8, 8); R('win', 20, 21, 5, 4); R('win', 39, 21, 5, 4);
  for (let i = 0; i < 4; i++) R(i % 2 ? 'tileD' : 'tile', 12 + i * 2, 17 - i * 2, 40 - i * 4, 2);
  R('wall', 24, 6, 16, 5); for (let i = 0; i < 4; i++) R(i % 2 ? 'tileD' : 'tile', 20 + i * 2, 6 - i, 24 - i * 4, 1);
  R('tileD', 11, 17, 42, 1); R('tileD', 19, 6, 26, 1);
  R('water', 50, 36, 10, 4); R('koi', 53, 37, 2, 1); R('door', 26, 29, 12, 6); R('woodD', 26, 29, 12, 1);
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
    const ri = Math.max(0, RANKS.indexOf(char.rank));
    const rankOk = nxt && ri >= nxt.rank, ryoOk = nxt && (char.ryo || 0) >= nxt.price;
    body.innerHTML = `
      <div class="hm-pic"><canvas aria-label="${cur ? esc(cur.name) : 'An empty plot'}"></canvas></div>
      ${cur ? `<p class="hm-now"><b>${cur.icon} Your ${cur.name}</b><br><small>${esc(cur.desc)}</small></p>
        <p class="hm-perk">⚡ Your energy bar holds <b>${cur.energy}</b> instead of 100, and refills <b>${tier * 10}% faster</b>.</p>
        <p class="hm-perk">💤 Go to sleep (☰ Menu → 💤 Go to sleep): energy refills <b>×${1 + tier * 0.5}</b> faster while you sleep. Wake up to train or do missions.</p>`
      : `<p>Buy a home in your village. A home makes your <b>energy bar bigger</b> and your <b>energy refill faster</b>. Sleep in it and the energy comes back even faster.</p>`}
      ${nxt ? `<div class="hm-next">
          <b>${nxt.icon} ${tier ? 'Upgrade to a ' : 'Buy a '}${nxt.name}</b>
          <small>${esc(nxt.desc)}</small>
          <span class="hm-gain">⚡ Energy bar ${homeEnergyCap(tier)} → <b>${nxt.energy}</b> · refill +${tier * 10}% → <b>+${nxt.tier * 10}%</b> · sleeping ×${tier ? 1 + tier * 0.5 : 1} → <b>×${1 + nxt.tier * 0.5}</b> · Needs <b>${RANKS[nxt.rank]}</b> rank</span>
          <button class="btn primary" data-buy ${rankOk && ryoOk ? '' : 'disabled'}>${!rankOk ? `🔒 Reach ${RANKS[nxt.rank]} first` : `Buy for 💰 ${nxt.price.toLocaleString('en-GB')} ryo`}</button>
          ${rankOk && !ryoOk ? `<small class="hm-short">You have 💰 ${(char.ryo || 0).toLocaleString('en-GB')} ryo.</small>` : ''}
        </div>`
      : '<p class="sub">This is the finest home in the village. Decorations are coming soon.</p>'}
      <ol class="hm-ladder">${HOMES.slice(1).map((x) => `<li class="${tier >= x.tier ? 'own' : ''}">${x.icon} <b>${x.name}</b> <small>${RANKS[x.rank]} · ${x.price.toLocaleString('en-GB')} ryo · energy bar ${x.energy}, refill +${x.tier * 10}%, sleep ×${1 + x.tier * 0.5}</small>${tier >= x.tier ? ' ✅' : ''}</li>`).join('')}</ol>`;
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

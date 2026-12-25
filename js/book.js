// The Fighting Book (v0.47.1, CEO 20 Dec 2026): "have this how to fight summary as a book to flip through at the academy, and then
// before each lesson recap the relevant pages". Pages flip with ◀ ▶ (or swipe). Opened from the Academy, from the ? button in a fight,
// and, with only the pages that lesson needs, just before each sparring lesson.
import * as G from './engine.js?v=7c09280';

const chip = (e) => `<span class="elc" style="--c:${G.ELEMENT_INFO[e].color}">${G.ELEMENT_INFO[e].icon} ${G.ELEMENT_INFO[e].label}</span>`;
const sw = (cls, label) => `<span class="bk-sw"><i class="bk-hex ${cls}"></i><small>${label}</small></span>`;

export const PAGES = {
  goal: { title: '🎯 The goal', html: () => `<p>Empty the enemy's <b>red ❤ bar</b> before yours runs out.</p><p>The Academy is safe: if you lose you only try again. Nothing is taken from you.</p><p>You and your foe take turns. On your turn you can move and attack as much as your <b>AP</b> allows, then press <b>End turn ▶</b>.</p>` },
  ap: { title: '⬦ AP: your actions', html: () => `<p>The <b>yellow diamonds</b> under your name are your <b>AP</b> (action points) for this turn.</p><ul><li>Walking one hex costs <b>1 AP</b></li><li>Most attacks cost <b>2 AP</b> or more</li><li>🛡️ Guard costs 1, 🧘 Focus costs 2</li></ul><p>Out of AP? Press <b>End turn</b>. You get them all back next turn.</p>` },
  move: { title: '👣 Moving', html: () => `<p>The board is made of hexagons. Tap a <b>glowing yellow hex</b> to walk there.</p><div class="bk-sws">${sw('walk', 'Yellow glow: you can walk here (1 AP)')}${sw('water', 'Blue water: costs 2 AP. Walk around it!')}${sw('rock', 'Rock: blocks you and thrown attacks')}</div><p><b>Tip:</b> blue water is slow, not a path. Walk on the yellow hexes.</p>` },
  attack: { title: '⚔️ Attacking', html: () => `<p>Tap an attack card at the bottom, then tap the enemy. When you are close enough a big <b>⚔️ Strike</b> button appears: tap it.</p><p>Every attack shows its <b>Range</b>: <b>1</b> means right next to the enemy, <b>1-3</b> means up to 3 hexes away. Too far? Walk closer first.</p><p>Hexes you can hit from where you stand glow <b>orange</b>.</p>` },
  chakra: { title: '💧 Chakra and stamina', html: () => `<p>Attacks spend <b>💪 stamina</b> (orange bar) and jutsu spend <b>💧 chakra</b> (blue bar).</p><p><b>🧘 Focus</b> gets some back. <b>🛡️ Guard</b> cuts the damage you take until your next turn.</p><p>Low on both? Use Palm Strike or Kunai, or Focus before the next attack.</p>` },
  elem: { title: '🔥 Elements', html: () => `<p>Every ninja has an element. Each one beats the next, round the wheel:</p><div class="bk-wheel">${G.ELEMENTS.map((e) => `${chip(e)}<span class="arr">▶</span>`).join('')}${chip(G.ELEMENTS[0])}</div><p>Hit a weaker element and you see <b>Super effective</b> (+25% damage). Hit a stronger one and it is weaker (-20%). Tap the enemy to see their element.</p>` },
  cover: { title: '🪨 Cover and range', html: () => `<p><b>Rocks</b> block thrown and cast attacks, both yours and your enemy's. Stand behind a rock to be safe from ranged attacks, then walk around it and strike.</p><p>Close-range attacks like Palm Strike are not blocked: you are right next to them.</p>` },
  status: { title: '✨ Status icons', html: () => `<p>Small icons next to the health bars are <b>effects</b>, like <b>Confused</b> or <b>Guarded</b>. The little number is how many turns are left.</p><p>Good effects shine gold. Bad ones are purple. Tap a status to read what it does.</p>` },
};
export const ORDER = ['goal', 'ap', 'move', 'attack', 'chakra', 'elem', 'cover', 'status'];
// which pages to recap before each sparring lesson
export const LESSON_PAGES = { l1: ['goal', 'ap', 'move', 'attack'], l2: ['elem', 'attack'], l3: ['cover', 'move', 'attack'], l4: ['status', 'chakra'], l5: ['goal', 'move', 'elem', 'cover'] };

// opts: { ids?: page ids (default all), title?, cta?: label of the last button, onDone?(), onSkip?() }
export function openBook(root, opts = {}) {
  const ids = opts.ids || ORDER; let i = 0;
  const el = document.createElement('div'); el.className = 'ov book-ov';
  root.appendChild(el);
  const close = (cb) => { el.remove(); cb && cb(); };
  function render() {
    const pg = PAGES[ids[i]], last = i === ids.length - 1;
    el.innerHTML = `<div class="book"><div class="bk-head"><b>📖 ${opts.title || 'Fighting Book'}</b><span>${i + 1} / ${ids.length}</span></div>
      <div class="bk-page"><h3>${pg.title}</h3>${pg.html()}</div>
      <div class="bk-nav"><button class="btn ghost" data-prev ${i ? '' : 'disabled'}>◀ Back</button>
        ${last ? `<button class="btn primary" data-done>${opts.cta || 'Close book'}</button>` : `<button class="btn primary" data-next>Next ▶</button>`}</div>
      <div class="bk-dots">${ids.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      ${opts.onSkip ? '<button class="bk-skip" data-skip>Skip</button>' : '<button class="bk-skip" data-x>✕ Close</button>'}</div>`;
    el.querySelector('[data-prev]').onclick = () => { if (i) { i--; render(); } };
    const nx = el.querySelector('[data-next]'); if (nx) nx.onclick = () => { i++; render(); };
    const dn = el.querySelector('[data-done]'); if (dn) dn.onclick = () => close(opts.onDone);
    const sk = el.querySelector('[data-skip]'); if (sk) sk.onclick = () => close(opts.onSkip);
    const x = el.querySelector('[data-x]'); if (x) x.onclick = () => close();
  }
  let x0 = null; // swipe to flip
  el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) < 60) return; if (d < 0 && i < ids.length - 1) { i++; render(); } else if (d > 0 && i) { i--; render(); } }, { passive: true });
  render();
  return el;
}

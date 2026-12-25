// Pre-fight loadout: 60 seconds to pick which jutsu and items to bring. "Ready" skips the wait.
import * as net from './net.js?v=7c09280';
import { itemIconHTML } from './itemicons.js?v=7c09280';
import * as G from './engine.js?v=7c09280';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
const STYLE_ICON = { taijutsu: '👊', bukijutsu: '🗡️', ninjutsu: '🌀', genjutsu: '👁️', bloodline: '🩸', summon: '🐾' };

// opts: { title, sub, deadline (ms timestamp), status() -> extra html (e.g. "opponent is ready"), onReady() }
export function openLoadout(root, char, opts) {
  const { known, pick } = G.loadoutMoves(char), slots = char.jutsu_slots || 6;
  let jutsu = [...pick];
  let items = Object.keys(G.loadoutItems(char));
  const owned = char.items || {};
  if (!items.length) items = Object.keys(G.ITEMS).filter((id) => owned[id] > 0).slice(0, G.ITEM_SLOTS);
  // v0.23.0 (new-player review): nothing to choose (every jutsu fits and no items owned) -> no prep screen.
  // Only for solo fights; duels and raids keep it so both sides see the same countdown.
  if (!opts.edit && !opts.deadline && !opts.status && known.length <= slots && !Object.values(owned).some((n) => n > 0)) {
    let gone = false; setTimeout(() => { if (!gone) opts.onReady && opts.onReady(); }, 0);
    return { close: () => { gone = true; }, finish: () => {} };
  }
  const el = h(`<div class="ov board-wrap loadout-wrap"><div class="scroll board loadout"><h3>🎒 ${esc(opts.title || 'Prepare for battle')}</h3><div class="lo-body"></div></div></div>`);
  root.appendChild(el);
  const body = el.querySelector('.lo-body');
  let done = false, saving = false;
  const edit = !!opts.edit, deadline = edit ? Infinity : (opts.deadline || Date.now() + 60000);

  async function finish() {
    if (done) return; done = true; clearInterval(tick);
    const btn = body.querySelector('[data-go]'); if (btn) { btn.disabled = true; btn.textContent = 'Ready ✓'; }
    try { const me = await net.setLoadout(jutsu, items); if (me) Object.assign(char, me, { _loadedAt: Date.now() }); } catch (e) { toast(e.message); }
    el.remove(); if (edit) toast('Loadout saved. It will be used in your next fights.', 'ok'); opts.onReady && opts.onReady();
  }
  // v0.27.2: three saved loadouts belong to the account (characters.loadout.presets), so every device sees them.
  // Presets saved on this device by v0.26.0/v0.27.1 are moved to the account the first time.
  const PKEY = 'sr-loadouts-' + (char.id || char.name || 'x');
  const clean = (o) => { const r = {}; for (const n of [1, 2, 3]) { const v = o && o[n]; if (v && Array.isArray(v.j) && Array.isArray(v.i)) r[n] = { j: v.j.slice(0, 8), i: v.i.slice(0, 3) }; } return r; };
  let pres = clean((char.loadout && char.loadout.presets) || {});
  if (!Object.keys(pres).length) { try { const old = clean(JSON.parse(localStorage.getItem(PKEY))); if (Object.keys(old).length) { pres = old; net.setLoadoutPresets(pres).then((me) => { if (me) Object.assign(char, me); localStorage.removeItem(PKEY); }).catch(() => {}); } } catch (e) {} }
  const presets = () => pres;
  async function savePresets(next) {
    const before = pres; pres = next; render();
    try { const me = await net.setLoadoutPresets(next); if (me) Object.assign(char, me); } catch (e) { pres = before; render(); toast(e.message); }
  }
  function render() {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const jl = char.jutsu || {};
    body.innerHTML = `${opts.sub ? `<p class="sub">${opts.sub}</p>` : ''}
      ${edit ? '' : `<div class="lo-timer"><i style="width:${(left / 60) * 100}%"></i><span>⏱ ${left}s</span></div>`}
      <h4>Jutsu <b>${jutsu.length}/${slots}</b> <small>· Always with you: Focus, Guard${(char.gear || {}).weapon ? ', Sword Slash' : ''}${G.COUNTERS.filter((id) => (char.scrolls || []).includes(id)).map((id) => ', ' + G.MOVES[id].name).join('')}</small></h4>
      <div class="lo-grid">${known.map((id) => { const m = G.MOVES[id], on = jutsu.includes(id), col = m.element ? G.ELEMENT_INFO[m.element].color : '#7a4a2a';
        return `<button class="lo-j ${on ? 'on' : ''}" data-j="${id}" style="--c:${col}"><b>${STYLE_ICON[m.style] || ''} ${esc(m.name)}</b><small>${m.ap} AP · ${m.target === 'self' ? 'Self' : m.range[1] === 0 ? 'Around you' : 'Range ' + m.range[1]}${m.aoe ? ' · Area' : ''}${G.cooldownOf(id) ? ' · ⏳' + G.cooldownOf(id) : ''} · Lv ${(jl[id] && jl[id].level) || 1}</small></button>`; }).join('') || '<p class="sub">You know no jutsu yet.</p>'}
        ${slots < 8 ? '<div class="lo-lock">🔒 <b>+2 jutsu slots</b><small>Premium upgrade, coming soon</small></div>' : ''}</div>
      <div class="lo-presets"><small>Saved loadouts:</small>${[1, 2, 3].map((n) => { const sv = presets()[n]; return `<span class="lo-slot"><button class="btn small ghost" data-load="${n}" ${sv ? '' : 'disabled'}>${sv ? `📂 ${n} <small>(${sv.j.length} jutsu)</small>` : `${n} empty`}</button><button class="btn small ghost" data-save="${n}" title="Save this loadout in slot ${n}">💾</button></span>`; }).join('')}</div>
      <h4>Items <b>${items.length}/${G.ITEM_SLOTS}</b> <small>· buy more at the Tool Shop</small></h4>
      ${Object.keys(G.ITEMS).some((id) => owned[id] > 0) ? `<div class="lo-grid">${Object.entries(G.ITEMS).filter(([id]) => owned[id] > 0).map(([id, it]) => { const n = owned[id] || 0, on = items.includes(id);
        return `<button class="lo-j it ${on ? 'on' : ''}" data-it="${id}"><b>${itemIconHTML(id, 20, it.icon)} ${esc(it.name)} <em>×${Math.min(n, G.ITEM_STACK)}</em>${n > G.ITEM_STACK ? `<small> (${n} stored, a fight takes ${G.ITEM_STACK})</small>` : ''}</b><small>${it.ap} AP · ${esc(it.desc)}</small></button>`; }).join('')}</div>`
        : '<p class="sub lo-none">No items yet. Pills, kunai and smoke bombs are sold at the Tool Shop.</p>'}
      ${opts.status ? `<p class="lo-status">${opts.status()}</p>` : ''}
      <button class="btn primary lo-go" data-go ${saving ? 'disabled' : ''}>${edit ? '💾 Save loadout' : '⚔️ Ready, fight now!'}</button>${edit ? '<button class="btn ghost lo-cancel" data-cancel>Close without saving</button>' : ''}`;
    const cx = body.querySelector('[data-cancel]'); if (cx) cx.onclick = () => { done = true; clearInterval(tick); el.remove(); };
    body.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.j;
      if (jutsu.includes(id)) jutsu = jutsu.filter((x) => x !== id);
      else if (jutsu.length >= slots) return toast(`You can bring ${slots} jutsu. Remove one first.`);
      else jutsu.push(id);
      render();
    }));
    body.querySelectorAll('[data-save]').forEach((b) => (b.onclick = () => { savePresets({ ...presets(), [b.dataset.save]: { j: [...jutsu], i: [...items] } }); toast(`Saved as loadout ${b.dataset.save}.`, 'ok'); }));
    body.querySelectorAll('[data-load]').forEach((b) => (b.onclick = () => { const sv = presets()[b.dataset.load]; if (!sv) return; jutsu = sv.j.filter((id) => known.includes(id)).slice(0, slots); items = sv.i.filter((id) => owned[id] > 0).slice(0, G.ITEM_SLOTS); render(); }));
    body.querySelectorAll('[data-it]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.it;
      if (items.includes(id)) items = items.filter((x) => x !== id);
      else if (items.length >= G.ITEM_SLOTS) return toast(`You can pack ${G.ITEM_SLOTS} kinds of item.`);
      else items.push(id);
      render();
    }));
    body.querySelector('[data-go]').onclick = finish;
  }
  const tick = setInterval(() => {
    if (!el.isConnected) { clearInterval(tick); return; }
    if (Date.now() >= deadline) return finish();
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)), t = body.querySelector('.lo-timer');
    if (t) { t.querySelector('i').style.width = (left / 60) * 100 + '%'; t.querySelector('span').textContent = `⏱ ${left}s`; }
    const s = body.querySelector('.lo-status'); if (s && opts.status) s.innerHTML = opts.status();
  }, 500);
  render();
  return { close: () => { done = true; clearInterval(tick); el.remove(); }, finish };
}

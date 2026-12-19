// v0.25.0: the Santa Claws Christmas quest (server: supabase/p52_santa_claws.sql).
// Kage Tower priority mission. Three parts, open until 6 January 2027:
//   1. hunt three helper elves, 2. gather cookies and milk and leave them out, 3. fight Santa Claws for the 2026 Edition Santa Hat.
// Candy canes drop along the way: red = energy refills faster, green = bonus XP.
import * as net from './net.js?v=317a104';
import { setHTML } from './morph.js?v=317a104';
import { gearIconHTML } from './itemicons.js?v=317a104';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const left = (ms) => { const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60); return d ? `${d}d ${hh}h` : hh ? `${hh}h ${m % 60}m` : `${Math.max(1, m)}m`; };
export const CANES = {
  red: { name: 'Red Candy Cane', icon: 'cane_red', blurb: 'Energy refills 30% faster for 30 minutes.' },
  green: { name: 'Green Candy Cane', icon: 'cane_green', blurb: 'Earn 25% more XP for 30 minutes.' },
};
// what each helper elf lets slip
const CLUES = ['"Psst… the big man? He\'s been seen north of here, past the frosted pines."', '"Santa Claws only comes out for two things: cookies and milk. Fresh ones!"', '"Follow the bells to Frostfir Hollow. But don\'t say I told you!"'];
export const tierName = (char) => ({ 'Academy Student': 'Academy', Genin: 'Genin', Chunin: 'Chunin', Jonin: 'Jonin' }[char.rank] || 'Academy');

// the result block shown on the fight result screen
export function xmasResultHTML(x) {
  if (!x) return '';
  const canes = Object.entries(x.canes || {}).filter(([, n]) => n > 0).map(([k, n]) => `${gearIconHTML(CANES[k].icon, 22)} ${n} ${CANES[k].name}${n > 1 ? 's' : ''}`).join(', ');
  if (x.what === 'elf') return `<p class="lvl">🧝 Helper elf ${x.elves} of 3 caught!</p><p class="xm-clue">${esc(CLUES[Math.min(2, (x.elves || 1) - 1)])}</p>
    ${x.elves >= 3 ? '<p class="lvl">🗺️ You know where Santa Claws is hiding. Next: gather cookies and milk to lure him out. (Kage Tower → Priority mission)</p>' : ''}${canes ? `<p class="drops">🍬 Found: ${canes}</p>` : ''}`;
  if (x.hat) return `<div class="xm-hat">${gearIconHTML('santa_hat_2026', 64)}</div><p class="lvl">🎅 <b>You defeated Santa Claws!</b><br>You won the <b>2026 Edition Santa Hat</b> (limited edition!) and the title <b>${esc(x.title)}</b>.<br>Wear it from ☰ Menu → Equipment.</p>${canes ? `<p class="drops">🍬 Found: ${canes}</p>` : ''}`;
  return '';
}

export function openXmas(root, char, { onChange, onFight } = {}) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop xmas"><h3>🎄 Santa Claws</h3><div class="xm-body"><p class="sub">Loading…</p></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  let info = null, timer = null, busy = false, skew = 0;
  const close = () => { clearInterval(timer); el.remove(); };
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.xm-body');
  const now = () => Date.now() + skew;
  const secs = (iso) => Math.max(0, Math.ceil((new Date(iso).getTime() - now()) / 1000));
  const set = (i) => { info = i; if (i && i.now) skew = new Date(i.now).getTime() - Date.now(); render(); };
  const run = async (fn, ok) => {
    if (busy) return; busy = true; render();
    try { const r = await fn(); if (r && r.xmas_info) { Object.assign(char, r, { _loadedAt: Date.now() }); delete char.xmas_info; set(r.xmas_info); onChange && onChange(); } else set(r); if (ok) ok(r); }
    catch (e) { toast(e.message || 'Something went wrong.'); }
    busy = false; render();
  };
  const steps = (p) => `<ol class="xm-steps">${['Find the helper elves', 'Cookies and milk', 'Santa Claws'].map((t, i) => `<li class="${p > i + 1 ? 'done' : p === i + 1 ? 'now' : ''}"><i>${p > i + 1 ? '✔' : i + 1}</i>${t}</li>`).join('')}</ol>`;
  const caneRow = () => {
    const c = info.canes || {}, tot = (c.red || 0) + (c.green || 0);
    return `<h4 class="rm-h">🍬 Candy canes</h4><p class="sub">They drop from the quest fights, and now and then from missions and quests. Eat one to play longer and level faster.</p>
      ${info.xp_secs > 0 ? `<p class="rm-timer">🟢 Bonus XP active: <b data-tk="xp">${mmss(info.xp_secs)}</b> left</p>` : ''}${info.regen_secs > 0 ? `<p class="rm-timer">🔴 Faster energy active (+${Math.round((info.regen_boost || 0) * 100)}%): <b data-tk="rg">${mmss(info.regen_secs)}</b> left</p>` : ''}
      <div class="rm-list">${['red', 'green'].map((k) => `<div class="rm-bowl"><div class="rm-ic">${gearIconHTML(CANES[k].icon, 34)}</div>
        <div class="rm-txt"><b>${CANES[k].name} × ${c[k] || 0}</b><small>${CANES[k].blurb}</small></div>
        <button class="btn small primary" data-cane="${k}" ${busy || !(c[k] > 0) ? 'disabled' : ''}>Eat</button></div>`).join('')}</div>${tot ? '' : '<p class="sub">You have no candy canes yet.</p>'}`;
  };
  function render() {
    if (!info) return;
    const p = info.part, f = info.foe || {};
    const ends = info.ends_at ? `Open for another <b data-tk="end">${left(new Date(info.ends_at).getTime() - now())}</b>` : '';
    let main = '';
    if (!info.active && !info.done) main = `<p>The Santa Claws quest is closed for now. See you next Christmas, ninja!</p>`;
    else if (p === 1) main = `<div class="xm-story"><b>Part 1: The Helper Elves</b><p>${esc(char.name)}, the Kage chose you for this. Santa Claws, a ninja in red who fights with frost-claws, has been seen near the village. His helper elves scurry about with sacks of gifts. Hunt them down and make them talk.</p></div>
      <p class="xm-prog">🧝 Elves caught: <b>${info.elves} / 3</b></p>
      <button class="btn primary" data-fight="elf" ${busy ? 'disabled' : ''}>🧝 Hunt a helper elf</button>
      <p class="sub">The elves are your level (level ${info.level}). Each one gives XP, ryo and a candy cane.</p>`;
    else if (p === 2) {
      const trip = info.trip, tl = trip ? secs(trip.ends_at) : 0, ready = trip && tl <= 0, both = info.cookies >= info.need && info.milk >= info.need;
      main = `<div class="xm-story"><b>Part 2: Milk and Cookies</b><p>The elves talked: Santa Claws hides in <b>Frostfir Hollow</b> and only comes out for freshly baked cookies and cold milk. Gather ${info.need} of each, then leave them out by the fire.</p></div>
        <div class="xm-gather">
          <div><span class="xm-big">${gearIconHTML('cookie', 30)}</span><b>Cookies</b><span>${info.cookies} / ${info.need}</span><button class="btn small" data-trip="cookies" ${busy || trip ? 'disabled' : ''}>Bake (90 s)</button></div>
          <div><span class="xm-big">${gearIconHTML('milk', 30)}</span><b>Milk</b><span>${info.milk} / ${info.need}</span><button class="btn small" data-trip="milk" ${busy || trip ? 'disabled' : ''}>Fetch (90 s)</button></div>
        </div>
        <p class="rm-timer xm-trip">${trip ? `${trip.kind === 'cookies' ? '🍪 Baking' : '🥛 Fetching milk'}… ${ready ? '<b>done!</b>' : `<b data-tk="trip">${mmss(tl)}</b>`}` : '&nbsp;'}</p>
        ${ready ? '<button class="btn primary" data-collect>Bring it home</button>' : ''}
        <button class="btn primary" data-offer ${busy || !both ? 'disabled' : ''}>🔥 Leave the treats by the fire</button>
        ${both ? '' : '<p class="sub">Each trip brings back 3 or 4. You can only do one trip at a time.</p>'}`;
    } else if (p === 3) main = `<div class="xm-story"><b>Part 3: Santa Claws</b><p>The cookies are out, the milk is poured… and the chimney rattles. <b>Santa Claws</b> drops into the room, claws gleaming. He fights alone, with Frostbite Claws, Gift Bombs and a mug of hot cocoa to heal. Beat him for the <b>2026 Edition Santa Hat</b>!</p></div>
      <div class="xm-boss">${gearIconHTML('santa_hat_2026', 40)}<div><b>Santa Claws</b><small>Level ${f.level || '?'} · ${(f.hp || 0).toLocaleString('en-GB')} health</small></div></div>
      <button class="btn primary" data-fight="santa" ${busy ? 'disabled' : ''}>⚔️ Face Santa Claws</button>
      <p class="sub">He is tougher than a normal mission enemy, and he scales to your level. Eat a candy cane, bring your best jutsu and stock up on ramen first. You can try again as often as you like.</p>`;
    else main = `<div class="xm-story"><b>🎅 Quest complete!</b><p>You beat Santa Claws and won the <b>2026 Edition Santa Hat</b>, a limited edition that is only handed out this Christmas. Wear it from ☰ Menu → Equipment.</p></div>
      <div class="xm-boss">${gearIconHTML('santa_hat_2026', 48)}<div><b>2026 Edition Santa Hat</b><small>Limited edition: Christmas 2026</small></div></div>
      <p class="sub">Candy canes keep dropping from missions and quests until the festival ends.</p>`;
    setHTML(body, `${info.active || info.done ? steps(p) : ''}${main}${caneRow()}<p class="sub xm-end">${info.active ? ends : ''}</p>`);
    body.querySelectorAll('[data-fight]').forEach((b) => (b.onclick = async () => {
      b.disabled = true; try { close(); await onFight(b.dataset.fight); } catch (e) { toast(e.message || 'Could not start.'); }
    }));
    body.querySelectorAll('[data-trip]').forEach((b) => (b.onclick = () => run(() => net.xmasGather(b.dataset.trip))));
    const col = body.querySelector('[data-collect]'); if (col) col.onclick = () => run(() => net.xmasGather(''), (r) => r.brought && toast(`You brought back ${r.brought.n} ${r.brought.kind}.`, 'ok'));
    const off = body.querySelector('[data-offer]'); if (off) off.onclick = () => run(() => net.xmasOffer(), () => toast('The treats are out. Something is stirring in the chimney…', 'ok'));
    body.querySelectorAll('[data-cane]').forEach((b) => (b.onclick = () => run(() => net.xmasUseCane(b.dataset.cane), () => toast(`${CANES[b.dataset.cane].name}: ${CANES[b.dataset.cane].blurb}`, 'ok'))));
  }
  (async () => {
    try { set(await net.xmasInfo()); } catch (e) { body.innerHTML = `<p>${esc(e.message)}</p>`; }
    // a finished trip can be collected straight away; tick the clocks
    // tick the clocks in place (no rebuild, so nothing jumps or loses a click); rebuild only when a clock runs out
    timer = setInterval(() => {
      if (!el.isConnected) return clearInterval(timer);
      if (busy || !info) return;
      let redo = false;
      if (info.xp_secs > 0 && !--info.xp_secs) redo = true;
      if (info.regen_secs > 0 && !--info.regen_secs) redo = true;
      if (info.part === 2 && info.trip && secs(info.trip.ends_at) <= 0 && body.querySelector('[data-tk="trip"]')) redo = true;
      if (redo) return render();
      const t = (k, v) => { const n = body.querySelector(`[data-tk="${k}"]`); if (n && n.textContent !== v) n.textContent = v; };
      t('xp', mmss(info.xp_secs)); t('rg', mmss(info.regen_secs));
      if (info.trip) t('trip', mmss(secs(info.trip.ends_at)));
      if (info.ends_at) t('end', left(new Date(info.ends_at).getTime() - now()));
    }, 1000);
  })();
  return { close };
}

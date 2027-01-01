// Crafting screens (v0.18.0): the three gathering spots, the Forge, and a small HUD chip for trips and the anvil.
// Finished trips and finished gear are collected automatically while you play (craftWatcher).
import * as net from './net.js?v=b568216';
import * as G from './engine.js?v=b568216';
import * as CR from './crafting.js?v=b568216';
import { gearIconHTML } from './itemicons.js?v=b568216';
import { gearLine } from './shop.js?v=b568216';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
// v0.63.2: crafting messages (trip back, gear ready, level up) wait while a fight or duel is on screen, then show once it ends
const FIGHT_SEL = '.ov.battle, .ov.wfield, .loadout-wrap, .sn-wrap';
let lastFight = 0;
const seeFight = () => { if (document.querySelector(FIGHT_SEL)) lastFight = Date.now(); };
new MutationObserver(seeFight).observe(document.documentElement, { childList: true, subtree: true });
// also true for 4 s after a fight screen goes (between exam rounds the screen is briefly gone)
const inFight = () => { seeFight(); return Date.now() - lastFight < 4000; };
const heldToasts = []; let holdTimer = null;
function crafted(msg, kind = 'ok') {
  if (!inFight()) { toast(msg, kind); return; }
  heldToasts.push([msg, kind]);
  if (!holdTimer) holdTimer = setInterval(() => {
    if (inFight()) return;
    clearInterval(holdTimer); holdTimer = null;
    heldToasts.splice(0).forEach(([m, k], i) => setTimeout(() => crafted(m, k), i * 700));
  }, 800);
}
const n = (x) => Number(x || 0).toLocaleString('en-GB');
const RANKS = G.RANKS;
const ri = (char) => Math.max(0, RANKS.indexOf(char.rank));
const secsTo = (iso) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 1000));
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const matName = (id) => CR.MATERIALS[id]?.name || id;
const icon = (id, px = 28) => gearIconHTML(id, px, '📦');
const outName = (r) => (r.kind === 'gear' ? G.GEAR[r.out]?.name : G.ITEMS[r.out]?.name) || r.out;
const craftInfo = (char) => char.craft || CR.craftLevel(char.craft_xp || 0);
export function listMats(mats) { return Object.entries(mats || {}).filter(([, q]) => q > 0).map(([id, q]) => `${q} ${matName(id)}`).join(', '); }

function craftBar(char) {
  const c = craftInfo(char), pct = c.need ? Math.round((c.into / c.need) * 100) : 100;
  return `<div class="cr-lvl"><span>🔨 Crafting level <b>${c.level}</b>${c.level >= CR.CRAFT_MAX ? ' (max)' : ''}</span><i><b style="width:${pct}%"></b></i><small>${c.need ? `${c.into} / ${c.need} XP` : 'Master crafter'}</small></div>`;
}
function matsHTML(char, mats, times = 1) {
  const bag = char.materials || {};
  return Object.entries(mats).map(([id, q]) => { const have = bag[id] || 0, ok = have >= q * times;
    return `<span class="cr-m ${ok ? 'ok' : 'short'}" title="${esc(matName(id))}">${icon(id, 20)}<b>${have}/${q * times}</b></span>`; }).join('');
}
const hasMats = (char, mats, times = 1) => Object.entries(mats).every(([id, q]) => ((char.materials || {})[id] || 0) >= q * times);

// shared overlay with live refresh (timers count down while it is open)
function overlay(root, cls, title) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board craft ${cls}"><h3>${title}</h3><div class="cr-body"></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => { clearInterval(tick); el.remove(); };
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  let tick = null;
  return { el, body: el.querySelector('.cr-body'), close, every: (fn) => { tick = setInterval(() => { if (!el.isConnected) return clearInterval(tick); fn(); }, 1000); } };
}

// ---------- gathering spots ----------
export function openGather(root, char, spot, { onChange } = {}) {
  const S = CR.SPOTS[spot];
  const o = overlay(root, 'gather', `${S.icon} ${S.name}`);
  let busy = false;
  async function run(fn) {
    if (busy) return; busy = true; render();
    try { const r = await fn(); Object.assign(char, r, { _loadedAt: Date.now() }); report(r); onChange && onChange(); } catch (e) { toast(e.message); }
    busy = false; render();
  }
  function render() {
    const trip = char.gather, here = trip && CR.AREAS[trip.area]?.spot === spot, left = trip ? secsTo(trip.ends_at) : 0;
    const today = char.gather_today || 0, limit = char.gather_limit || CR.TRIPS_PER_DAY, reduced = today >= limit;
    let status = '';
    if (trip) {
      const a = CR.AREAS[trip.area], pct = Math.round(100 - (left / CR.TRIP_SECS) * 100);
      status = left > 0
        ? `<div class="cr-trip"><b>${CR.SPOTS[a.spot].icon} Out at the ${esc(a.name)}</b><i><b style="width:${pct}%"></b></i><small>Back in ${clock(left)}. You can keep playing; your haul is collected automatically.</small></div>`
        : `<div class="cr-trip done"><b>✅ Back from the ${esc(a.name)}</b><button class="btn small primary" data-collect>Collect</button></div>`;
    }
    const areas = Object.entries(CR.AREAS).filter(([, a]) => a.spot === spot);
    // v0.23.0 gathering tool for this spot
    const T = CR.TOOLS[spot], tl = Math.min(3, (char.tools || {})[spot] || 0), nk = CR.toolCost(spot, tl + 1);
    const toolHTML = T ? `<div class="cr-tool"><span class="ic">${T.icon}</span><span class="nm"><b>${esc(T.name)}${tl ? ` · level ${tl}` : ' · none yet'}</b>
      <small>${tl ? `+${CR.TOOL_BONUS[tl]} ${CR.TOOL_BONUS[tl] === 1 ? 'material' : 'materials'} a trip · ` : ''}💎 rare finds ${Math.round(CR.rareChance(tl) * 100)}% of trips (double haul + a better material)</small>
      ${nk ? `<small>Next: level ${tl + 1} (${tl + 1 === 3 ? '+2' : '+1'} a trip, rare finds ${Math.round(CR.rareChance(tl + 1) * 100)}%) for ${nk.ryo.toLocaleString('en-GB')} ryo + ${nk.qty} ${esc(matName(nk.mat))}${ri(char) < nk.rank ? ` · 🔒 ${RANKS[nk.rank]} and above` : ''}</small>` : '<small>Best tool there is.</small>'}</span>
      ${nk ? `<span class="buy"><button class="btn small primary" data-tool ${busy || ri(char) < nk.rank || (char.ryo || 0) < nk.ryo || ((char.materials || {})[nk.mat] || 0) < nk.qty ? 'disabled' : ''}>${tl ? 'Upgrade' : 'Buy'}</button></span>` : ''}</div>` : '';
    o.body.innerHTML = `${craftBar(char)}
      <p class="sub">A trip takes <b>2 minutes</b>. Full hauls for your first <b>${limit} trips each day</b> (${Math.min(today, limit)}/${limit} used)${reduced ? ', then 20%' : ''}.</p>
      ${status}
      ${toolHTML}
      <div class="sh-list">${areas.map(([id, a]) => {
        const lock = ri(char) < a.rank;
        const act = lock ? `<small>🔒 ${RANKS[a.rank]} and above</small>`
          : `<button class="btn small primary" data-go="${id}" ${busy || (trip && left > 0) ? 'disabled' : ''}>${S.verb} · 2 min</button>`;
        return `<div class="sh-it ${lock ? 'lock' : ''} ${here && trip.area === id ? 'worn' : ''}"><span class="ic">${icon(a.mat, 36)}</span>
          <span class="nm"><b>${esc(a.name)}</b><small>${a.lo}–${a.hi} ${esc(matName(a.mat))}${a.extra ? ` · sometimes ${esc(matName(a.extra))}` : ''} · +${a.xp} crafting XP</small></span><span class="buy">${act}</span></div>`;
      }).join('')}</div>
      <p class="sub">Better areas open at Chunin and Jonin. Fights drop materials too.</p>`;
    o.body.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => run(() => net.gatherStart(b.dataset.go))));
    const cb = o.body.querySelector('[data-collect]'); if (cb) cb.onclick = () => run(() => net.gatherCollect());
    const tb = o.body.querySelector('[data-tool]'); if (tb) tb.onclick = () => run(() => net.toolUpgrade(spot));
  }
  render(); o.every(() => { if (char.gather) render(); });
  return o;
}

// ---------- the Forge ----------
export function openForge(root, char, { onChange, startTab = 'items' } = {}) {
  const o = overlay(root, 'forge', '🔨 Forge');
  let busy = false, tab = startTab;
  async function run(fn) {
    if (busy) return; busy = true; render();
    try { const r = await fn(); Object.assign(char, r, { _loadedAt: Date.now() }); report(r); onChange && onChange(); } catch (e) { toast(e.message); }
    busy = false; render();
  }
  const lv = () => craftInfo(char).level;
  function lockText(r) { if (ri(char) < r.rank) return `🔒 ${RANKS[r.rank]} and above`; if (lv() < r.lv) return `🔒 Crafting level ${r.lv}`; return ''; }
  function anvil() {
    const f = char.forge; if (!f) return '<div class="cr-anvil"><span>🔨 The anvil is free.</span></div>';
    const r = CR.RECIPE[f.recipe], left = secsTo(f.ready_at), total = (r?.mins || 1) * 60, pct = Math.round(100 - (left / total) * 100);
    return left > 0
      ? `<div class="cr-anvil busy">${icon(f.out, 32)}<span><b>Forging ${esc(G.GEAR[f.out]?.name || f.out)}</b><i><b style="width:${pct}%"></b></i><small>Ready in ${clock(left)}. Collected automatically.</small></span></div>`
      : `<div class="cr-anvil done">${icon(f.out, 32)}<span><b>${esc(G.GEAR[f.out]?.name || f.out)} is ready!</b></span><button class="btn small primary" data-fcollect>Collect</button></div>`;
  }
  // three wordings for the Smith's Order, rotating by day
  const ORDER_FLAVOUR = ['"A merchant wants one by sundown, and the Forge smith is too busy to make it."', '"The old smith leans on the counter: I hear you have good hands. Care to help?"', '"A traveller left a note on the anvil: please, one of these, and I will pay well."'];
  function orderCard() {
    const o = CR.todaysOrder(ri(char), craftInfo(char).level); if (!o) return '';
    const it = G.ITEMS[o.recipe.out], done = char.order_day === CR.orderDay(), have = (char.items || {})[o.recipe.out] || 0;
    return `<div class="cr-anvil ${done ? 'done' : ''}">${icon(o.recipe.out, 32)}<span><b>📜 Smith's Order: 1 ${esc(it.name)}</b><small>${done ? 'Filled today. A new order comes tomorrow.' : `${esc(ORDER_FLAVOUR[CR.orderDay() % 3])} Hand one in for 💰 ${n(o.ryo)} ryo and ${o.xp} crafting XP, once a day. You have ${have}.`}</small></span>${done ? '' : `<button class="btn small primary" data-order ${busy || have < 1 ? 'disabled' : ''}>Hand in</button>`}</div>`;
  }
  function itemsTab() {
    return `${orderCard()}<p class="sub">Made on the spot. You can keep up to ${G.ITEM_STORE} of each item at home. A fight takes up to ${G.ITEM_STACK} of each kind.</p><div class="sh-list">${CR.RECIPES.filter((r) => r.kind === 'item').map((r) => {
      const it = G.ITEMS[r.out], have = (char.items || {})[r.out] || 0, lock = lockText(r), room = Math.floor((G.ITEM_STORE - have) / r.qty);
      const act = lock ? `<small>${lock}</small>` : (room < 1 ? `<small>Store full for this: you keep ${have} (the most is ${G.ITEM_STORE}).</small>` : '') + `<button class="btn small primary" data-make="${r.id}" data-t="1" ${busy || room < 1 || !hasMats(char, r.mats) ? 'disabled' : ''}>Make ×${r.qty}</button>`
        + (room >= 2 ? `<button class="btn small ghost" data-make="${r.id}" data-t="${Math.min(room, 5)}" ${busy || !hasMats(char, r.mats, Math.min(room, 5)) ? 'disabled' : ''}>×${r.qty * Math.min(room, 5)}</button>` : '');
      return `<div class="sh-it ${lock ? 'lock' : ''}"><span class="ic">${icon(r.out, 36)}</span><span class="nm"><b>${esc(it.name)} ×${r.qty}${it.crafted ? ' <em class="tag crafted">Forge only</em>' : ''}</b>
        <small>${esc(it.desc)} · you have ${have}</small><span class="cr-ms">${matsHTML(char, r.mats)}</span></span><span class="buy">${act}</span></div>`;
    }).join('')}</div>`;
  }
  function gearTab() {
    const owned = char.owned_gear || [];
    const group = (set, title, note) => `<h4>${title} <small>· ${note}</small></h4><div class="sh-list">${CR.RECIPES.filter((r) => r.kind === 'gear' && r.id.startsWith(`r_${set}_`)).map((r) => {
      const g = G.GEAR[r.out], lock = lockText(r), count = owned.filter((x) => x === r.out).length;
      const act = lock ? `<small>${lock}</small>` : `<button class="btn small primary" data-forge="${r.id}" ${busy || char.forge || !hasMats(char, r.mats) || char.ryo < r.fee ? 'disabled' : ''}>Forge · ${r.mins} min</button>`;
      return `<div class="sh-it ${lock ? 'lock' : ''}"><span class="ic">${icon(r.out, 36)}</span><span class="nm"><b>${esc(g.name)}${count ? ` <em class="tag own">Owned${count > 1 ? ` ×${count}` : ''}</em>` : ''}</b>
        <small>${esc(gearLine(g))}</small><span class="cr-ms">${matsHTML(char, r.mats)}<span class="cr-m fee ${char.ryo >= r.fee ? 'ok' : 'short'}">💰<b>${n(r.fee)}</b></span></span></span><span class="buy">${act}</span></div>`;
    }).join('')}</div>`;
    return `<p class="sub">Weapons and armour take time on the anvil, one piece at a time. Each set is stronger than the shop's gear for that rank, and a full set adds health.</p>
      ${group('leather', 'Studded Leather', 'Genin · full set +6% health')}${group('steel', 'Black Steel', 'Chunin · full set +9% health')}${group('chakra', 'Chakra-Forged', 'Jonin · full set +10% health, +3% dodge')}${group('storm', '🌩️ Storm-Forged (legendary)', 'Jonin · needs Storm Scales · full set +12% health, +4% dodge')}`;
  }
  function matsTab() {
    const bag = char.materials || {};
    const where = (id) => { const m = CR.MATERIALS[id]; if (!m.spot) return 'Fights against ninja; sometimes the Deep Mine'; const a = Object.values(CR.AREAS).find((x) => x.mat === id); if (!a) { const e = Object.values(CR.AREAS).find((x) => x.extra === id); return `Sometimes found at the ${e.name} (${Math.round(e.chance * 100)}%)`; } return `${CR.SPOTS[m.spot].name}: ${a.name}`; };
    return `<p class="sub">Gather at the ⛏️ Mine, 🏹 Hunting Grounds and 🌿 Herb Garden, win fights, or buy from other ninja at the Auction House.</p>
      <div class="cr-bag">${Object.entries(CR.MATERIALS).map(([id, m]) => `<div class="cr-b ${bag[id] ? '' : 'none'}">${icon(id, 32)}<b>${bag[id] || 0}</b><span>${esc(m.name)}<small>${esc(where(id))}</small></span></div>`).join('')}</div>`;
  }
  function render() {
    o.body.innerHTML = `${craftBar(char)}${anvil()}
      <div class="ttabs">${[['items', '🧪 Items'], ['gear', '⚔️ Gear'], ['mats', '🎒 Materials']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
      ${tab === 'items' ? itemsTab() : tab === 'gear' ? gearTab() : matsTab()}`;
    o.body.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; render(); }));
    o.body.querySelectorAll('[data-make]').forEach((b) => (b.onclick = () => run(() => net.craftItem(b.dataset.make, +b.dataset.t))));
    o.body.querySelectorAll('[data-forge]').forEach((b) => (b.onclick = () => run(() => net.forgeStart(b.dataset.forge))));
    const od = o.body.querySelector('[data-order]'); if (od) od.onclick = () => run(() => net.smithOrderClaim());
    const fc = o.body.querySelector('[data-fcollect]'); if (fc) fc.onclick = () => run(() => net.forgeCollect());
  }
  render(); o.every(() => { if (char.forge) { const a = o.body.querySelector('.cr-anvil'); if (a) a.outerHTML = anvil(); const fc = o.body.querySelector('[data-fcollect]'); if (fc) fc.onclick = () => run(() => net.forgeCollect()); } });
  return o;
}

// what a server reply means, as a toast
export function report(r) {
  if (!r) return;
  if (r.gathered) crafted(`${r.rare ? '💎 Rare find! ' : r.reduced ? '' : '🎒 '}Back from the ${r.area}: ${listMats(r.gathered)}${r.reduced ? ' (daily trips used up: 20%)' : ''}.`, 'ok');
  if (r.tool_up) crafted(`${CR.TOOLS[r.tool_up.spot]?.icon || '🛠️'} Your ${CR.TOOLS[r.tool_up.spot]?.name || 'tool'} is now level ${r.tool_up.level}.`, 'ok');
  if (r.order_done) crafted(`📜 Order filled: +${n(r.order_done.ryo)} ryo.`, 'ok');
  if (r.made) crafted(`Made ${r.made.qty} ${G.ITEMS[r.made.id]?.name || r.made.id}.`, 'ok');
  if (r.forged) crafted(`🔨 Your ${G.GEAR[r.forged]?.name || r.forged} is ready. Wear it from Equipment.`, 'ok');
  if (r.craft_up) setTimeout(() => crafted(`⬆ Crafting level ${craftInfo(r).level}! New recipes may be open at the Forge.`, 'ok'), 600);
}

// HUD chip + automatic collection of finished trips and gear
export function craftWatcher(char, { onChange, chip } = {}) {
  let busy = false;
  async function collect(fn) { if (busy) return; busy = true; try { const r = await fn(); Object.assign(char, r, { _loadedAt: Date.now() }); report(r); onChange && onChange(); } catch { /* try again next tick */ } busy = false; }
  function tick() {
    const parts = [];
    if (char.gather) { const s = secsTo(char.gather.ends_at), a = CR.AREAS[char.gather.area]; if (s <= 0) collect(() => net.gatherCollect()); else parts.push(`${CR.SPOTS[a.spot].icon} ${clock(s)}`); }
    if (char.forge) { const s = secsTo(char.forge.ready_at); if (s <= 0) collect(() => net.forgeCollect()); else parts.push(`🔨 ${clock(s)}`); }
    if (chip) { chip.hidden = !parts.length; chip.textContent = parts.join('  '); }
  }
  tick(); const t = setInterval(tick, 1000);
  return { stop: () => clearInterval(t), tick };
}

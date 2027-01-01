// Stealth missions screen (stage 1, 23 Dec 2026): a sneak board made of real buttons, so taps are safe on iPhone.
import * as net from './net.js?v=b568216';
import { MATERIALS } from './crafting.js?v=b568216';
import { tiles, ninjaURL, guardURL, scrollURL } from './stealth_art.js?v=b568216';
import { MAPS, newGame, act, moves, decoyTargets, nowSight, previewSight, nextOf, stars } from './stealth_core.js?v=b568216';
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ARROW = { '1,0': '▶', '-1,0': '◀', '0,1': '▼', '0,-1': '▲' };
export function openStealth(root, char, { mapId = 'archive', onClose = null } = {}) {
  const map = MAPS[mapId];
  const el = h(`<div class="ov board-wrap sn-wrap"><div class="scroll board sn"></div></div>`);
  root.appendChild(el);
  const box = el.querySelector('.sn');
  const close = () => { if (paying) return; el.remove(); onClose && onClose(); };
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  let s = null, pick = null, aim = false, acts = [], paid = null, paying = false, doneToday = false, run = 0;
  const start = () => { run++; s = newGame(map); pick = null; aim = false; acts = []; paid = null; paying = false; };
  const doAct = (a) => { const t0 = s.turn; act(s, a); if (s.turn !== t0) acts.push(a); };
  const brief = () => {
    box.innerHTML = `<h3>🥷 Stealth: ${map.name}</h3><p class="sub">${map.brief}</p>
      <div class="sn-how"><p>🟥 <b>Red squares</b> are what a guard sees now. <span class="sn-pink">Pink</span> is what they will see after their next step.</p>
      <p>🌿 In a bush a guard only spots you from right beside you.</p>
      <p>❓ The first time you are seen it is only a warning. Be seen a second time and it turns into a fight.</p>
      <p>⭐ Finish · ⭐ never spotted · ⭐ in ${map.turnLimit} turns or fewer.</p>
      <p class="sn-pay"><i>Loading...</i></p></div>
      <button class="btn primary big" data-go>Begin</button> <button class="btn ghost" data-x>Close</button>`;
    box.querySelector('[data-go]').onclick = () => { start(); draw(); };
    net.stealthStatus().then((r) => { doneToday = !!r.done; const el2 = box.querySelector('.sn-pay'); if (el2) el2.innerHTML = r.offline ? '<i>Practice run: no rewards in offline mode.</i>' : doneToday ? '<i>You already got today\'s reward. You can still practise.</i>' : '<b>Reward once a day</b> for a clean escape: XP, ryo and a find. It counts as one of your 10 missions today. Being caught costs nothing, just try again.'; }).catch(() => { const el2 = box.querySelector('.sn-pay'); if (el2) el2.textContent = ''; });
    box.querySelector('[data-x]').onclick = close;
  };
  const payHTML = () => !paid ? (paying ? 'Collecting your reward...' : '') : paid.offline ? 'Offline mode: no reward.' : paid.err ? `Reward not paid: ${paid.err}` : paid.claimed ? 'Today\'s reward was already taken. Good practice!' : `<b>Reward:</b> ${paid.xp.toLocaleString('en-GB')} XP, ${paid.ryo.toLocaleString('en-GB')} ryo${Object.entries(paid.drops || {}).filter(([, q]) => q > 0).map(([k, q]) => `, ${q}× ${MATERIALS[k]?.name || k}`).join('')}${paid.leveled ? ` · Level up! Lv ${paid.level}` : ''}${paid.reduced ? ' (less: you did your 10 missions already)' : ''}`;
  function claim() {
    if (paying || paid || s.status !== 'won') return;
    paying = true; const my = run, sent = acts.slice();
    net.stealthClaim(sent).then(async (r) => { if (my === run) paid = r; try { Object.assign(char, await net.loadCharacter(), { _loadedAt: Date.now() }); } catch (e) {} }).catch((e) => { if (my === run) paid = { err: String(e.message || e) }; }).finally(() => { if (my === run) { paying = false; if (s && s.status === 'won') draw(); } });
  }
  function draw() {
    const T = tiles();
    const g = s.g, now = nowSight(s), pre = previewSight(s), mv = moves(s), dt = aim ? decoyTargets(s) : [];
    const isMv = (x, y) => mv.some((m) => m[0] === x && m[1] === y), isDt = (x, y) => dt.some((m) => m[0] === x && m[1] === y);
    let cells = '';
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const k = x + ',' + y, cls = ['sn-c'], inner = [];
      if (g.wall.has(k)) cls.push('wall', y + 1 < g.h && !g.wall.has(x + ',' + (y + 1)) ? 'front' : 'top'); else cls.push('floor');
      if (!g.wall.has(k) && y > 0 && g.wall.has(x + ',' + (y - 1))) cls.push('shade');
      if (g.bush.has(k)) cls.push('bush');
      if (g.exit && g.exit[0] === x && g.exit[1] === y) cls.push('exit');
      if (g.start && g.start[0] === x && g.start[1] === y) cls.push('startc');
      if (g.scroll && g.scroll[0] === x && g.scroll[1] === y && !s.scroll) inner.push(`<img class="sn-bg sn-scroll" alt="" src="${scrollURL()}">`);
      if (s.decoy && s.decoy.x === x && s.decoy.y === y) inner.push('<span class="sn-bg sn-decoy">🎭</span>');
      if (now.has(k)) cls.push('seen'); else if (pre.has(k)) cls.push('soon');
      const gd = s.guards.find((q) => q.x === x && q.y === y);
      if (gd) { const nx = nextOf(s, gd); const dir = nx.hold ? '' : ARROW[(nx.x - gd.x || nx.dx) + ',' + ((nx.x - gd.x) ? 0 : (nx.y - gd.y) || nx.dy)] || ''; inner.push(`<span class="sn-g"><em class="sn-sh"></em><img alt="guard" src="${guardURL((nx.x - gd.x || nx.dx || gd.dx) < 0)}"><i>${dir}</i></span>${s.warn ? '<b class="sn-q">❓</b>' : ''}`); }
      if (s.px === x && s.py === y) inner.push(`<span class="sn-p"><em class="sn-sh"></em><img alt="you" src="${ninjaURL(s.px < (s.g.exit ? s.g.exit[0] : 0))}"></span>`);
      const can = s.status === 'play' && (aim ? isDt(x, y) : isMv(x, y));
      if (can) cls.push('can'); if (pick && pick[0] === x && pick[1] === y) cls.push('pick');
      cells += `<button class="${cls.join(' ')}" data-x="${x}" data-y="${y}" ${can ? '' : 'tabindex="-1"'} aria-label="${can ? (aim ? 'throw decoy here' : 'move here') : 'square'}">${inner.join('')}</button>`;
    }
    const st = stars(s); if (s.status === 'won') claim();
    const end = s.status === 'won' ? `<div class="sn-end win"><b>Escaped with the scroll!</b><div class="sn-stars">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div><small>${st > 1 ? '' : 'You were spotted once, so no "unseen" star. '}${s.turn} turns (limit for the star: ${map.turnLimit}).<br>${payHTML()}</small><div>${paid && paid.err ? '<button class="btn primary" data-retry>Try the reward again</button> ' : ''}<button class="btn ${paid && paid.err ? '' : 'primary'}" data-again ${paying ? 'disabled' : ''}>Play again</button> <button class="btn ghost" data-x ${paying ? 'disabled' : ''}>Close</button></div></div>`
      : s.status === 'caught' ? `<div class="sn-end lose"><b>Caught!</b><small>A guard saw you a second time. Nothing is lost: try again.</small><div><button class="btn primary" data-again>Try again</button> <button class="btn ghost" data-x>Close</button></div></div>` : '';
    box.innerHTML = `<h3>🥷 ${map.name}</h3>
      <div class="sn-bar"><span>Turn <b>${s.turn}</b></span><span>${s.scroll ? '📜 Scroll taken: get to the 🚪!' : '📜 Find the scroll'}</span><span>${s.warn ? '❓ Warning' : '👁 Unseen'}</span></div>
      <div class="sn-grid" style="--cols:${g.w};--t-floor:url(${T.floor});--t-mat:url(${T.mat});--t-top:url(${T.top});--t-front:url(${T.front});--t-bush:url(${T.bush});--t-exit:url(${T.exit})">${cells}</div>
      <p class="sn-msg">${aim ? 'Tap a square within 3 steps to throw the decoy.' : pick ? 'Tap the same square again to move there.' : (s.msg || 'Tap a glowing square to move.')}</p>
      ${s.status === 'play' ? `<div class="sn-btns"><button class="btn small" data-wait>⏳ Wait</button><button class="btn small ${aim ? 'primary' : ''}" data-decoy ${s.decoyLeft ? '' : 'disabled'}>🎭 Decoy (${s.decoyLeft})</button><button class="btn ghost small" data-x>Give up</button></div>` : ''}${end}`;
    if (s.status !== 'play') { const e = box.querySelector('.sn-end'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'end' }); }
    box.querySelectorAll('[data-x]').forEach((b) => (b.onclick = close));
    const again = box.querySelector('[data-again]'); if (again) again.onclick = () => { start(); draw(); };
    const rt = box.querySelector('[data-retry]'); if (rt) rt.onclick = () => { paid = null; claim(); draw(); };
    const w = box.querySelector('[data-wait]'); if (w) w.onclick = () => { doAct({ t: 'wait' }); pick = null; aim = false; draw(); };
    const d = box.querySelector('[data-decoy]'); if (d) d.onclick = () => { aim = !aim; pick = null; draw(); };
    box.querySelectorAll('.sn-c.can').forEach((b) => (b.onclick = () => {
      const x = +b.dataset.x, y = +b.dataset.y;
      if (!pick || pick[0] !== x || pick[1] !== y) { pick = [x, y]; draw(); return; }
      doAct(aim ? { t: 'decoy', x, y } : { t: 'move', x, y }); pick = null; aim = false; draw();
    }));
  }
  if (char && char.asleep_since) { box.innerHTML = '<h3>💤 You are asleep</h3><p>Wake up (☀️ in the menu) before a stealth run.</p><button class="btn ghost" data-x>Close</button>'; box.querySelector('[data-x]').onclick = close; } else brief();
  if (window.__game) window.__game.sneak = () => s;
  return el;
}

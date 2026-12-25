// World map (through the Village Gate): travel to quest locations and boss lairs.
import * as net from './net.js?v=7c09280';
import { gearIconHTML } from './itemicons.js?v=7c09280';
import * as G from './engine.js?v=7c09280';
import { VILLAGES } from './sprites.js?v=7c09280';
import { ART, up2 } from './art.js?v=7c09280';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const RANKS = ['Academy Student', 'Genin', 'Chunin', 'Jonin'];
const W = 320, H = 200;
export const LOCATIONS = {
  pine: { name: 'Hidden Pine', x: 72, y: 108, icon: '🌲', kind: 'village', desc: 'A village of tall pines and quiet strength.' },
  tide: { name: 'Hidden Tide', x: 44, y: 168, icon: '🌊', kind: 'village', desc: 'A harbour village wrapped in sea fog.' },
  dune: { name: 'Hidden Ember', x: 268, y: 136, icon: '🔥', kind: 'village', desc: 'A canyon fortress in the red sands.' },
  bandit_road: { name: 'Bandit Road', x: 168, y: 118, icon: '🛤️', kind: 'quest', desc: 'The main trade road. Caravans have been going missing.' },
  watchtower: { name: 'Old Watchtower', x: 206, y: 92, icon: '🗼', kind: 'quest', desc: 'An abandoned tower overlooking the road.' },
  stronghold: { name: 'Bandit Stronghold', x: 252, y: 58, icon: '🏯', kind: 'lair', line: 'iron', desc: 'A walled fort of stolen timber, home of Warlord Gorou.' },
  misty_marsh: { name: 'Misty Marsh', x: 142, y: 164, icon: '🌫️', kind: 'quest', desc: 'Fog, reeds and things that bite.' },
  whispering_woods: { name: 'Whispering Woods', x: 112, y: 70, icon: '🍃', kind: 'quest', desc: 'Old trees that seem to murmur at night.' },
  serpent_cave: { name: 'Serpent Cave', x: 198, y: 172, icon: '🐍', kind: 'lair', line: 'serpent', desc: 'A dripping cave where Venomfang coils in the dark.' },
  ruined_shrine: { name: 'Ruined Shrine', x: 58, y: 40, icon: '⛩️', kind: 'quest', desc: 'A shrine abandoned long ago. Ghost lights flicker here.' },
  ashen_peak: { name: 'Ashen Peak', x: 160, y: 30, icon: '🌋', kind: 'quest', desc: 'A grey mountain where ash falls like snow.' },
  shadow_fortress: { name: 'Shadow Fortress', x: 222, y: 20, icon: '🏰', kind: 'lair', line: 'shrine', desc: 'A black castle in the clouds. The Hollow Shogun waits.' },
  // Jonin regions
  drowned_pier: { name: 'Drowned Pier', x: 96, y: 182, icon: '⚓', kind: 'quest', desc: 'Rotting jetties where fishing boats come back empty.' },
  ice_cove: { name: 'Icebound Cove', x: 30, y: 130, icon: '🧊', kind: 'quest', desc: 'A frozen inlet where strange black boats are moored.' },
  mist_isle: { name: 'Mist Isle', x: 16, y: 92, icon: '🏝️', kind: 'lair', line: 'mist', desc: 'An island lost in endless fog. The Mist Reaper rules here.' },
  glass_dunes: { name: 'Glass Dunes', x: 254, y: 178, icon: '🏜️', kind: 'quest', desc: 'Dunes of sun-melted glass where caravans vanish.' },
  red_canyon: { name: 'Red Canyon', x: 296, y: 100, icon: '🪨', kind: 'quest', desc: 'Towering red cliffs, littered with broken puppets.' },
  scorpion_tomb: { name: 'Scorpion Tomb', x: 302, y: 164, icon: '🦂', kind: 'lair', line: 'sands', desc: 'A buried pyramid. The Scorpion King stirs beneath the sand.' },
  frost_pass: { name: 'Frost Pass', x: 104, y: 18, icon: '❄️', kind: 'quest', desc: 'A knife-thin path across the frozen peaks.' },
  eclipse_gate: { name: 'Eclipse Gate', x: 272, y: 36, icon: '🌘', kind: 'quest', desc: 'A black stone arch that swallows the light.' },
  moon_temple: { name: 'Moon Temple', x: 302, y: 14, icon: '🌕', kind: 'lair', line: 'eclipse', desc: 'A temple on the highest peak. The Eclipse Sage waits for the dark.' },
  // v0.19.0: Genin quest lands near home, and the Summoning Trials in the eastern valley
  rice_fields: { name: 'Rice Fields', x: 98, y: 134, icon: '🌾', kind: 'quest', desc: 'Flooded paddies south-east of the village. The rice caravans leave from here.' },
  old_mill: { name: 'Old Mill', x: 132, y: 98, icon: '🏚️', kind: 'quest', desc: 'A creaking watermill nobody has used in years. Lately its lamps are lit at night.' },
  bandit_hideout: { name: 'Bandit Hideout', x: 150, y: 80, icon: '⛺', kind: 'lair', line: 'caravan', desc: 'A camp of stolen tents behind the mill, ruled by the Bandit Queen.' },
  pine_ridge: { name: 'Pine Ridge', x: 46, y: 84, icon: '🌲', kind: 'quest', desc: 'A windy ridge of old pines above the village. Wolves howl here at dusk.' },
  moon_hollow: { name: 'Moon Hollow', x: 34, y: 60, icon: '🌙', kind: 'quest', desc: 'A hollow where the moonlight pools. The shadow pack gathers here.' },
  greyfang_den: { name: 'Greyfang Den', x: 20, y: 38, icon: '🐺', kind: 'lair', line: 'wolves', desc: 'A cave in the mountainside, littered with bones. The alpha waits inside.' },
  storm_coast: { name: 'Storm Coast', x: 40, y: 22, icon: '🌊', kind: 'quest', desc: 'Black cliffs where lightning strikes the sea day and night.' },
  thunder_peaks: { name: 'Thunder Peaks', x: 62, y: 8, icon: '⛰️', kind: 'quest', desc: 'Jagged peaks inside the storm. The air hums with chakra.' },
  storm_spire: { name: 'Storm Spire', x: 18, y: 6, icon: '🌩️', kind: 'lair', line: 'storm', desc: 'A needle of rock at the eye of the storm. The Storm Dragon sleeps coiled around it.' },
  beast_valley: { name: 'Beast Valley', x: 190, y: 142, icon: '🦌', kind: 'quest', desc: 'A green valley where wild beasts gather to test travellers.' },
  coiled_falls: { name: 'Coiled Falls', x: 222, y: 122, icon: '💧', kind: 'quest', desc: 'A waterfall that twists like a snake. Something watches from the mist.' },
  beast_shrine: { name: 'Beast Shrine', x: 228, y: 150, icon: '🐾', kind: 'lair', line: 'summon', desc: 'An ancient shrine of carved animals. The Elder of Beasts guards the summoning scrolls.' },
};
const ROADS = [['pine', 'bandit_road'], ['bandit_road', 'dune'], ['bandit_road', 'watchtower'], ['watchtower', 'stronghold'], ['pine', 'tide'], ['pine', 'whispering_woods'],
  ['whispering_woods', 'ruined_shrine'], ['whispering_woods', 'ashen_peak'], ['ashen_peak', 'shadow_fortress'], ['bandit_road', 'misty_marsh'], ['misty_marsh', 'serpent_cave'],
  ['tide', 'drowned_pier'], ['drowned_pier', 'misty_marsh'], ['tide', 'ice_cove'], ['ice_cove', 'mist_isle'], ['dune', 'glass_dunes'], ['dune', 'red_canyon'], ['glass_dunes', 'scorpion_tomb'],
  ['ruined_shrine', 'frost_pass'], ['frost_pass', 'ashen_peak'], ['shadow_fortress', 'eclipse_gate'], ['eclipse_gate', 'moon_temple'],
  ['pine', 'rice_fields'], ['rice_fields', 'old_mill'], ['old_mill', 'bandit_hideout'], ['pine', 'pine_ridge'], ['pine_ridge', 'moon_hollow'], ['moon_hollow', 'greyfang_den'],
  ['bandit_road', 'beast_valley'], ['beast_valley', 'coiled_falls'], ['coiled_falls', 'beast_shrine'],
  ['frost_pass', 'storm_coast'], ['storm_coast', 'thunder_peaks'], ['thunder_peaks', 'storm_spire']];

// v0.42.0 (item 12, stage 1): your ninja walks the roads to the place you pick. Roads are the links in ROADS.
const NEIGH = {};
for (const [a, b] of ROADS) { (NEIGH[a] = NEIGH[a] || []).push(b); (NEIGH[b] = NEIGH[b] || []).push(a); }
function roadPath(from, to) {
  if (from === to || !LOCATIONS[from] || !LOCATIONS[to]) return [to];
  const prev = { [from]: null }, q = [from];
  while (q.length) { const x = q.shift(); if (x === to) break; for (const y of NEIGH[x] || []) if (!(y in prev)) { prev[y] = x; q.push(y); } }
  if (!(to in prev)) return [to];
  const out = []; for (let x = to; x; x = prev[x]) out.unshift(x); return out.slice(1);
}
// Road geometry shared by the painted road and the walking ninja, so he stays on the road.
const roadKey = (a, b) => (ROADS.find(([x, y]) => (x === a && y === b) || (x === b && y === a)) || [a, b]);
function roadPoints(a, b) { // points along the road from place a to place b
  const [ca, cb] = roadKey(a, b), A = LOCATIONS[ca], B = LOCATIONS[cb], n = Math.max(2, Math.round(Math.hypot(B.x - A.x, B.y - A.y) / 2));
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push({ x: A.x + (B.x - A.x) * t + Math.sin(t * Math.PI * 2) * 3, y: A.y + (B.y - A.y) * t }); }
  return ca === a ? pts : pts.reverse();
}
const plen = (pts) => pts.reduce((m, p, i) => (i ? m + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
function routePoints(fromNode, to) { // full list of points from a place to another along the roads
  const ids = [fromNode, ...roadPath(fromNode, to)], out = [{ x: LOCATIONS[fromNode].x, y: LOCATIONS[fromNode].y, node: fromNode }];
  for (let i = 1; i < ids.length; i++) { const seg = roadPoints(ids[i - 1], ids[i]).slice(1); seg.forEach((p, j) => { if (j === seg.length - 1) p.node = ids[i]; out.push(p); }); }
  return out;
}
let walkerAt = null; // where the ninja stands (kept while the page stays open)

// painted once
let mapCanvas = null;
function paint() {
  if (mapCanvas) return mapCanvas;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const n = Math.sin(x / 9 + y / 13) + Math.sin(x / 17 - y / 7);
    const sea = x < 16 + 8 * Math.sin(y / 15) || y > 190 - 5 * Math.sin(x / 21) || (x < 70 && y > 182 - (70 - x) * 0.25);
    const mountain = y < 46 + 7 * Math.sin(x / 19) + 4 * Math.sin(x / 7);
    const desert = x > 228 + 10 * Math.sin(y / 17);
    const marsh = ((x - 150) / 48) ** 2 + ((y - 162) / 20) ** 2 < 1;
    const forest = ((x - 105) / 58) ** 2 + ((y - 78) / 28) ** 2 < 1 || ((x - 70) / 30) ** 2 + ((y - 112) / 18) ** 2 < 1;
    let col;
    if (sea) col = n > 0.8 ? '#5aa8d8' : '#4a98cc';
    else if (mountain) col = y < 22 + 6 * Math.sin(x / 11) ? '#e8e4dc' : n > 0 ? '#8a8276' : '#7a7266';
    else if (desert) col = n > 0.5 ? '#e8b878' : '#dca868';
    else if (marsh) col = n > 1 ? '#5a8a8a' : '#4a7a5a';
    else if (forest) col = n > 0.3 ? '#2f7a3e' : '#3a8a46';
    else col = n > 0.6 ? '#7cc45a' : '#6cb44e';
    c.fillStyle = col; c.fillRect(x, y, 2, 2);
  }
  // beach line and details
  for (let i = 0; i < 500; i++) {
    const x = (r() * W) | 0, y = (r() * H) | 0, px = c.getImageData(x, y, 1, 1).data, hex = (px[0] << 16) | (px[1] << 8) | px[2];
    if (hex === 0x2f7a3e || hex === 0x3a8a46) { c.fillStyle = '#1f5a2e'; c.fillRect(x, y - 2, 3, 3); c.fillStyle = '#4a2e1a'; c.fillRect(x + 1, y + 1, 1, 2); }
    else if (hex === 0x7a7266 || hex === 0x8a8276) { c.fillStyle = '#5a5248'; c.fillRect(x, y, 4, 1); c.fillRect(x + 1, y - 1, 2, 1); }
    else if (hex === 0x4a7a5a) { c.fillStyle = '#6aa8a8'; c.fillRect(x, y, 3, 1); }
    else if (hex === 0xdca868 || hex === 0xe8b878) { c.fillStyle = '#c88a50'; c.fillRect(x, y, 2, 1); }
  }
  // roads
  c.fillStyle = '#c9a46a';
  for (const [a, b] of ROADS) {
    const pts = roadPoints(a, b);
    pts.forEach((p, i) => { if (i % 3 === 2) return; c.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2); });
  }
  // frame
  c.strokeStyle = '#4a2e1a'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2);
  mapCanvas = cv; return cv;
}

// status of each quest line for this character
function lineState(char, line, steps) {
  const p = (char.quests || {})[line.id] || {}, st = steps.filter((s) => s.line === line.id).sort((a, b) => a.step - b.step);
  const cur = st.find((s) => s.step === (p.step || 1));
  // v0.53.0: a step can have its own level / rank gate (summoning contract tiers)
  const wait = cur && !p.done && (char.level < (cur.min_level || 0) || RANKS.indexOf(char.rank) < (cur.min_rank || 0))
    ? `Step ${cur.step} opens at level ${cur.min_level || 0}${(cur.min_rank || 0) >= 3 ? ' for Jonin' : ''} (you are level ${char.level}).` : '';
  return { done: !!p.done, step: p.step || 1, count: p.count || 0, cur, steps: st, wait, locked: RANKS.indexOf(char.rank) < line.min_rank || char.level < (line.min_level || 0) };
}

export async function openWorldMap(root, char, { onQuest, onLair, onHome, onWar, focus }) {
  const el = h(`<div class="ov wmap"><div class="wm-top"><b>🗺️ The Land of Five Winds</b><button class="btn small ghost" data-log>📜 Quests</button><button class="btn small primary" data-home>🏠 Home</button></div>
    <div class="wm-stage"><canvas width="${W * ART}" height="${H * ART}"></canvas><div class="wm-pins"></div><div class="wm-me" aria-hidden="true">🥷</div></div><div class="wm-panel"></div></div>`);
  root.appendChild(el);
  { const mc = el.querySelector('canvas').getContext('2d'); mc.imageSmoothingEnabled = false; mc.drawImage(up2(paint()), 0, 0, W * ART, H * ART); }
  const panel = el.querySelector('.wm-panel'), pins = el.querySelector('.wm-pins');
  const close = () => { closed = true; el.remove(); };
  let closed = false;
  const me = el.querySelector('.wm-me');
  if (!LOCATIONS[walkerAt]) walkerAt = LOCATIONS[char.village] ? char.village : 'pine';
  let pos = { x: LOCATIONS[walkerAt].x, y: LOCATIONS[walkerAt].y }, walkId = 0;
  const place = () => { me.style.left = (Math.round(pos.x) / W) * 100 + '%'; me.style.top = (Math.round(pos.y) / H) * 100 + '%'; };
  place();
  let mid = null; // while between two places: { pts: remaining points of the current road, a, b }
  function walkTo(id) {
    const my = ++walkId, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let route, startTrail = [];
    if (mid && mid.pts.length) { // stopped on a road: finish to the nearer end, or turn back, whichever is shorter overall
      const fwd = [...mid.pts, ...routePoints(mid.b, id).slice(1)];
      const back = [...mid.back, ...routePoints(mid.a, id).slice(1)];
      route = plen([{ x: pos.x, y: pos.y }, ...fwd]) <= plen([{ x: pos.x, y: pos.y }, ...back]) ? fwd : back;
      startTrail = mid.back.slice(0, -1).reverse();
    } else route = routePoints(walkerAt, id).slice(1);
    mid = null;
    if (reduce || !route.length) { pos = { x: LOCATIONS[id].x, y: LOCATIONS[id].y }; walkerAt = id; place(); return; }
    me.classList.add('walking'); let i = 0, last = performance.now();
    const trail = startTrail; // points walked since the last place, used to turn back
    const step = (now) => {
      if (closed || !el.isConnected || my !== walkId) { if (!closed && my !== walkId) { /* a newer walk takes over */ } else if (!closed) me.classList.remove('walking'); return; }
      let d = Math.min(0.1, (now - last) / 1000) * 70; last = now;
      while (d > 0 && i < route.length) {
        const t = route[i], dx = t.x - pos.x, dy = t.y - pos.y, dist = Math.hypot(dx, dy);
        if (dx) me.classList.toggle('left', dx < 0);
        if (dist <= d) { pos = { x: t.x, y: t.y }; d -= dist; if (t.node) { walkerAt = t.node; trail.length = 0; } else trail.push({ x: t.x, y: t.y }); i++; } else { pos = { x: pos.x + (dx / dist) * d, y: pos.y + (dy / dist) * d }; d = 0; }
      }
      // remember which road we are on so a new click can continue from here
      const nn = route.slice(i).find((q) => q.node);
      if (i < route.length && nn) mid = { pts: route.slice(i, route.indexOf(nn) + 1), b: nn.node, a: walkerAt, back: [...trail].reverse().concat([{ x: LOCATIONS[walkerAt].x, y: LOCATIONS[walkerAt].y }]) };
      else mid = null;
      place();
      if (i >= route.length) { me.classList.remove('walking'); mid = null; return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // arrow keys / WASD hop to the neighbouring place in that direction; E or Space opens the place you stand at
  const onKey = (e) => {
    if (closed || !el.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const dirs = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] }, dv = dirs[e.key];
    if (dv && walkerAt && (!pos || (Math.round(pos.x) === LOCATIONS[walkerAt].x && Math.round(pos.y) === LOCATIONS[walkerAt].y))) {
      const from = LOCATIONS[walkerAt]; let best = null, bs = 0.35;
      for (const k of NEIGH[walkerAt] || []) { const L = LOCATIONS[k], vx = L.x - from.x, vy = L.y - from.y, n = Math.hypot(vx, vy) || 1, sc = (vx * dv[0] + vy * dv[1]) / n; if (sc > bs) { bs = sc; best = k; } }
      if (best) { e.preventDefault(); walkTo(best); showLoc(best); }
    } else if ((e.key === 'e' || e.key === ' ') && walkerAt && !e.ctrlKey && !e.metaKey) { e.preventDefault(); showLoc(walkerAt); }
  };
  document.addEventListener('keydown', onKey);
  el.querySelector('[data-home]').onclick = () => { close(); onHome && onHome(); };
  let data, vinfo = null;
  try { [data, vinfo] = await Promise.all([net.getQuestData(), net.villageInfo().catch(() => null)]); } catch (e) { panel.innerHTML = `<p>${esc(e.message)}</p>`; return { close }; }
  const terr = Object.fromEntries(((vinfo && vinfo.territories) || []).map((t) => [t.id, t]));
  const states = Object.fromEntries(data.lines.map((l) => [l.id, lineState(char, l, data.steps)]));
  const activeAt = (loc) => data.lines.filter((l) => { const s = states[l.id]; return !s.locked && !s.done && s.cur && s.cur.location === loc; });

  for (const [id, L] of Object.entries(LOCATIONS)) {
    const home = id === char.village, act = activeAt(id).length > 0, lairOpen = L.kind === 'lair' && states[L.line] && states[L.line].done;
    const t = terr[id], hv = t && t.holder ? VILLAGES[t.holder] : null;
    const b = h(`<button class="wm-pin k-${L.kind} ${home ? 'home' : ''} ${act ? 'active' : ''} ${lairOpen ? 'open' : ''} ${t && t.war ? 'war' : ''}" style="left:${(L.x / W) * 100}%;top:${(L.y / H) * 100}%" data-loc="${id}">
      <span class="ic">${L.icon}${t ? `<i class="flag" style="background:${hv ? hv.color : '#cfc3ad'}" title="${hv ? esc(hv.short) : 'Unclaimed'}"></i>` : ''}</span><span class="lb">${t && t.war ? '⚔️ ' : ''}${esc(L.name)}</span></button>`);
    b.onclick = () => { walkTo(id); showLoc(id); };
    pins.appendChild(b);
  }
  el.querySelector('[data-log]').onclick = showLog;

  function stepLine(l) {
    const s = states[l.id];
    if (s.locked) return `<div class="wm-q locked"><b>🔒 ${esc(l.name)}</b><small>${lockMsg(l)}</small></div>`;
    if (s.done) return `<div class="wm-q done"><b>✅ ${esc(l.name)}</b><small>Complete. ${esc(LOCATIONS[l.lair].name)} is open to you.${l.id.startsWith('sum_') ? ' All three contracts of this animal are yours to sign at the 📚 Library.' : ''}</small></div>`;
    const c = s.cur, at = LOCATIONS[c.location];
    return `<div class="wm-q"><b>${esc(l.name)}</b><small>Step ${s.step}/${s.steps.length}: <b>${esc(c.title)}</b>${c.need > 1 ? ` (${s.count}/${c.need})` : ''} at ${esc(at.name)}${s.wait ? `<br>⏳ ${esc(s.wait)}` : ''}</small>
      <button class="btn small ghost" data-go="${c.location}">Go there</button></div>`;
  }
  function lockMsg(l) { return RANKS.indexOf(char.rank) < l.min_rank ? `For ${RANKS[l.min_rank]}s and above.` : `Unlocks at level ${l.min_level} (you are ${char.level}).`; }
  function showLog() {
    panel.innerHTML = `<h3>📜 Quest lines</h3>${data.lines.map(stepLine).join('')}`;
    panel.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => showLoc(b.dataset.go)));
  }
  function showLoc(id) {
    const L = LOCATIONS[id];
    pins.querySelectorAll('.wm-pin').forEach((p) => p.classList.toggle('sel', p.dataset.loc === id));
    let body = '';
    if (L.kind === 'village') {
      body = id === char.village ? `<button class="btn primary" data-home2>🏠 Return to ${esc(L.name)}</button>`
        : `<p class="sub">${esc(VILLAGES[id]?.name || L.name)} is an allied village. Visiting other villages comes later.</p>`;
    } else if (L.kind === 'lair') {
      const line = data.lines.find((l) => l.id === L.line), s = states[L.line];
      const drops = (G.BOSS_DROPS[line.id] || []).filter((id) => G.GEAR[id]).map((id) => ({ ...G.GEAR[id], id }));
      const reward = line.id === 'summon' ? '💰 Huge XP and ryo.' : { riches: '💰 Huge XP and ryo', scroll: '📜 Chance of a rare boss-only jutsu scroll', title: '🏆 Titles and trophies', gear: '💰 Big XP and ryo, plus a title for your first kill' }[line.reward];
      body = `<div class="wm-boss"><b>Boss: ${esc(line.boss_name)}</b><small>Reward: ${reward}</small>${drops.length ? `<small class="wm-drops">Rare drops: ${drops.map((g) => `<span title="${esc(g.note || '')}">${gearIconHTML(g.id, 18, g.icon)} ${esc(g.name)}</span>`).join(' ')}</small>` : ''}</div>` +
        (s.locked ? `<p class="sub">🔒 ${lockMsg(line)}</p>`
          : !s.done ? `<p class="sub">🔒 Finish the quest line <b>${esc(line.name)}</b> to find the way in.</p>`
          : `<button class="btn primary" data-lair="${id}">⚔️ Enter the lair (team up to 3)</button>`);
    } else {
      const here = activeAt(id);
      body = here.length ? here.map((l) => { const s = states[l.id], c = s.cur;
        return `<div class="wm-step"><small>${esc(l.name)} · Step ${s.step}/${s.steps.length}</small><b>${c.kind === 'hunt' ? '🎯' : '⚔️'} ${esc(c.title)}</b><p>${esc(c.story)}</p>
          ${c.need > 1 ? `<div class="mini"><i style="width:${(100 * s.count) / c.need}%"></i></div><small>${s.count} / ${c.need} done</small>` : ''}
          ${s.wait ? `<p class="sub">⏳ ${esc(s.wait)}</p>` : `<button class="btn primary" data-q="${l.id}">${c.kind === 'hunt' ? 'Hunt' : 'Fight'}</button>`}</div>`; }).join('')
        : terr[id] ? '' : `<p class="sub">Nothing to do here right now.${char.rank === 'Academy Student' ? ' Quests out here are for Genin and above.' : ' Check your quest log.'}</p>`;
    }
    const t = terr[id];
    if (t) {
      const hv = t.holder ? VILLAGES[t.holder] : null, w = t.war, mineSide = w && (w.attacker === char.village || w.defender === char.village);
      const hrs = (iso) => { const x = Math.max(0, (new Date(iso) - Date.now()) / 36e5); return x >= 24 ? `${Math.floor(x / 24)}d ${Math.floor(x % 24)}h` : `${Math.floor(x)}h ${Math.floor((x % 1) * 60)}m`; };
      const truce = t.cooldown_until && new Date(t.cooldown_until) > new Date();
      body = `<div class="wm-terr" style="--vc:${hv ? hv.color : '#b5a88f'}"><b>🚩 Territory: ${hv ? `held by ${esc(hv.name)}` : 'unclaimed'}</b>
        <small>Pays its village 50 treasury a day.${truce && !w ? ` Truce for ${hrs(t.cooldown_until)}.` : ''}</small>
        ${w ? `<span class="wm-war">⚔️ <b>${esc(VILLAGES[w.attacker].short)}</b> is attacking: <b>${w.att_score}</b> – <b>${w.def_score}</b> · ${hrs(w.ends_at)} left</span>
          ${mineSide && char.rank !== 'Academy Student' ? `<button class="btn primary" data-war>${w.attacker === char.village ? '⚔️ Join the attack' : '🛡️ Defend it'}</button>` : mineSide ? '<small>Academy students stay safe at home during wars.</small>' : '<small>Your village is not in this war.</small>'}` : ''}</div>` + body;
    }
    panel.innerHTML = `<h3>${L.icon} ${esc(L.name)}</h3><p class="sub">${esc(L.desc)}</p>${body}`;
    const wb = panel.querySelector('[data-war]'); if (wb) wb.onclick = () => { close(); onWar && onWar(terr[id].war, L.name); };
    const hb = panel.querySelector('[data-home2]'); if (hb) hb.onclick = () => { close(); onHome && onHome(); };
    panel.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { close(); onQuest(b.dataset.q); }));
    panel.querySelectorAll('[data-lair]').forEach((b) => (b.onclick = () => { close(); onLair && onLair(data.lines.find((l) => l.id === L.line)); }));
  }
  const firstActive = data.lines.map((l) => states[l.id]).find((s) => !s.locked && !s.done);
  if (focus && LOCATIONS[focus]) showLoc(focus); else firstActive ? showLoc(firstActive.cur.location) : showLog();
  return { close };
}

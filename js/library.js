// Library: counter scrolls (Substitution, Chakra Release, Dispel; Genin and above, always ready, no loadout slot)
// and summoning contracts (v0.19.0; Chunin who finished the Summoning Trials; they take a loadout slot).
import * as net from './net.js';
import * as G from './engine.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3000); }
const n = (x) => Number(x || 0).toLocaleString('en-GB');
const ICON = { substitution: '🪵', release: '✨', dispel: '🚫' };
// summoning contracts (v0.19.0; v0.53.0: three tiers per animal, each unlocked by its own quest on the world map; they take a loadout slot)
const ANIMALS = [['hound', '🐺', 'Hound', 3000], ['boar', '🐗', 'Boar', 4000], ['serpent', '🐍', 'Serpent', 4000], ['cow', '🐄', 'Cow', 4000], ['cat', '🐈‍⬛', 'Cat', 5000]], TIER_MULT = { 1: 1, 2: 3, 3: 8 }, TIER_LV = { 1: 15, 2: 30, 3: 50 };
export const CONTRACTS = Object.fromEntries(ANIMALS.flatMap(([a, icon, nm, price]) => [1, 2, 3].map((t) => [`summon_${a}${t > 1 ? t : ''}`, { icon, price: price * TIER_MULT[t], animal: a, tier: t, line: 'sum_' + a }])));

export function openLibrary(root, char, onChange) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop"><h3>📚 Library</h3><div class="sh-body"></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.sh-body');
  let busy = false;
  const owns = (id) => (char.scrolls || []).includes(id);
  const genin = () => G.RANKS.indexOf(char.rank) >= 1;
  const chunin = () => G.RANKS.indexOf(char.rank) >= 2, jonin = () => G.RANKS.indexOf(char.rank) >= 3;
  // a tier is open once its quest step is done (the quest line moved past it), or the old Summoning Trials were finished (tier 1 only)
  const tierOpen = (k) => { const q = (char.quests || {})[k.line] || {}; return !!(q.done || (q.step || 1) > k.tier || (k.tier === 1 && ((char.quests || {}).summon || {}).done)); };
  const lockWhy = (k) => !chunin() ? 'For Chunin and above.' : k.tier === 3 && !jonin() ? 'Tier 3 is for Jonin.' : `Finish the tier ${k.tier} quest (level ${TIER_LV[k.tier]}) on the world map.`;
  function contracts() {
    return `<h4>🐾 Summoning contracts</h4><p class="lib-note">Each animal has a <b>3-part quest line</b> on the world map: tier 1 at level 15, tier 2 at level 30, and tier 3 for level 50+ Jonin. Finish a tier's quest and the Library will sign that tier's contract. Higher tiers bring a bigger beast that stays longer. Each contract takes a <b>loadout slot</b>.</p>
      <div class="sh-list">${Object.entries(CONTRACTS).map(([id, k]) => { const m = G.MOVES[id], have = owns(id), ok = chunin() && (k.tier < 3 || jonin()) && tierOpen(k);
        return `<div class="sh-it ${have ? 'worn' : !ok ? 'lock' : ''}"><span class="ic">${k.icon}</span><span class="nm"><b>${esc(m.name.replace('Summon: ', ''))}</b> <small>Tier ${k.tier}</small><small>${esc(m.desc)}</small>
          <small>${m.ap} AP · 💧${m.chakra} chakra · ⏳ ${G.cooldownOf(id)}-turn cooldown${ok || have ? '' : ` · 🔒 ${esc(lockWhy(k))}`}</small></span>
          <span class="buy">${have ? `<b>✅ Signed</b><span class="nm-row"><input class="sum-name" data-n="${id}" maxlength="14" placeholder="Name your ${esc(m.name.replace('Summon: ', ''))}" value="${esc(((char.loadout || {}).names || {})[id] || '')}"><button class="btn small" data-sn="${id}" ${busy ? 'disabled' : ''}>Name</button></span>` : `<button class="btn small primary" data-b="${id}" ${busy || !ok || char.ryo < k.price ? 'disabled' : ''}>Sign · ${n(k.price)} ryo</button>`}</span></div>`; }).join('')}</div>`;
  }
  function render() {
    body.innerHTML = `<div class="sh-ryo">💰 ${n(char.ryo)} ryo</div>
      <p class="lib-note">📜 <b>Counter scrolls</b> are always ready in every fight. They <b>don't use a loadout slot</b>, but each has a cooldown. ${genin() ? '' : '<br>🔒 The librarian only sells to Genin and above.'}</p>
      ${contracts()}
      <h4>Counter scrolls</h4>
      <div class="sh-list">${G.COUNTERS.map((id) => { const m = G.MOVES[id], have = owns(id);
        return `<div class="sh-it ${have ? 'worn' : !genin() ? 'lock' : ''}"><span class="ic">${ICON[id]}</span><span class="nm"><b>${esc(m.name)}</b><small>${esc(m.desc)}</small>
          <small>${m.ap} AP · 💧${m.chakra} chakra · ${m.target === 'self' ? 'Self' : `Range ${m.range[0]}-${m.range[1]}`} · ⏳ ${G.cooldownOf(id)}-turn cooldown</small></span>
          <span class="buy">${have ? '<b>✅ Learned</b>' : `<button class="btn small primary" data-b="${id}" ${busy || !genin() || char.ryo < m.price ? 'disabled' : ''}>Buy · ${n(m.price)} ryo</button>`}</span></div>`; }).join('')}</div>`;
    body.querySelectorAll('[data-sn]').forEach((b) => (b.onclick = async () => {
      const id = b.dataset.sn, v = body.querySelector(`[data-n="${id}"]`).value;
      busy = true; render();
      try { const me = await net.setSummonName(id, v); Object.assign(char, me, { _loadedAt: Date.now() }); toast(v.trim() ? `Your beast is now called ${v.trim()}.` : 'Name cleared.', 'ok'); onChange && onChange(); } catch (e) { toast(e.message); }
      busy = false; render();
    }));
    body.querySelectorAll('[data-b]').forEach((b) => (b.onclick = async () => {
      busy = true; render();
      try { const me = await net.buyScroll(b.dataset.b); Object.assign(char, me, { _loadedAt: Date.now() }); toast(CONTRACTS[b.dataset.b] ? `Contract signed! Add ${G.MOVES[b.dataset.b].name.replace('Summon: ', 'the ')} to your loadout.` : `You learned ${G.MOVES[b.dataset.b].name}!`, 'ok'); onChange && onChange(); } catch (e) { toast(e.message); }
      busy = false; render();
    }));
  }
  render();
  return { close };
}

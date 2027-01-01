// Hospital: ninja who lose a fight are injured for 15 minutes. Rest for free, or pay to be healed now.
import * as net from './net.js?v=b568216';
import { setHTML } from './morph.js?v=b568216';
import { hpFrac, hpBarHTML } from './ramen.js?v=b568216';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3000); }
const n = (x) => Number(x || 0).toLocaleString('en-GB');

// seconds of injury left, measured from when the character was last loaded (so device clocks don't matter)
export function injuredLeft(char) {
  if (!char || !char.injured_secs) return 0;
  return Math.max(0, Math.ceil(char.injured_secs - (Date.now() - (char._loadedAt || Date.now())) / 1000));
}
export const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// the heal price falls as the injury wears off (same formula as the server)
// ...or, for plain lost health (no injury), the price of the missing health. The higher of the two is charged.
export function healCost(char) {
  const left = injuredLeft(char), f = hpFrac(char), base = 20 + char.level * 8;
  const injury = left ? Math.max(5, Math.ceil(base * left / 900)) : 0;
  const health = f >= 0.99 ? 0 : Math.max(5, Math.ceil(base * (1 - f)));
  return Math.max(injury, health);
}

export function openHospital(root, char, onChange) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop hospital"><h3>🏥 Hospital</h3><div class="sh-body"></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  let timer = null, busy = false;
  const close = () => { clearInterval(timer); el.remove(); };
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.sh-body');
  let friends = [], patients = [];
  const loadFriends = async () => {
    try { friends = await net.healableFriends(); } catch { friends = []; }
    try { patients = await net.healableVillagers(); } catch { patients = []; }
    render();
  };
  const friendsHTML = () => friends.length ? `<div class="hp-friends"><h4>Heal a friend</h4><p class="sub">Clanmates, your sensei and your students. You pay half the usual price and they are healed straight away.</p>${friends.map((f) => `<div class="row"><span>${esc(f.name)} · Lv ${f.level} · ${f.tie === 'clan' ? 'clanmate' : f.tie}${f.injured ? ' · injured' : ''} · ${Math.round(f.hp * 100)}% health</span> <button class="btn" data-friend="${esc(f.name)}" ${busy || char.ryo < f.cost || injuredLeft(char) ? 'disabled' : ''}>Heal · ${n(f.cost)} ryo</button></div>`).join('')}</div>` : '';
  const rankOk = () => char.rank && char.rank !== 'Academy Student';
  const skillHTML = () => {
    if (!rankOk()) return '';
    const lvl = char.heal_level || 1, per = (1 + 0.1 * (lvl - 1)).toFixed(1), need = char.heal_need || 0, xp = char.heal_xp || 0;
    const canUse = !injuredLeft(char) && !busy;
    return `<div class="hp-friends hp-skill"><h4>🩹 Healing skill · level ${lvl}${lvl >= 20 ? ' (top)' : ''}</h4>
      <div title="Healing XP" style="height:8px;border-radius:4px;background:#0006;overflow:hidden;margin:6px 0"><i style="display:block;height:100%;background:#5fd38d;width:${need ? Math.min(100, Math.round(xp / need * 100)) : 100}%"></i></div>
      <p class="sub">${need ? `${n(xp)} / ${n(need)} XP to the next level. ` : ''}Spend your own chakra to heal hurt ninjas of your village (not yourself). Each chakra point heals ${per} health. One go spends up to a quarter of your chakra. ${lvl >= 20 ? '' : `You can still earn ${n(char.heal_left_today ?? 300)} healing XP today.`}</p>
      ${patients.length ? patients.map((f) => `<div class="row"><span>${esc(f.name)} · Lv ${f.level}${f.injured ? ' · injured' : ''} · ${Math.round(f.hp * 100)}% health</span> <button class="btn" data-patient="${esc(f.name)}" ${canUse ? '' : 'disabled'}>Heal with chakra</button></div>`).join('') : '<p class="sub">Nobody in your village needs healing right now.</p>'}
      <p class="sub">${injuredLeft(char) ? 'You are too injured to focus: rest or pay for a heal.' : ''}</p></div>`;
  };
  function render() {
    const left = injuredLeft(char), cost = healCost(char), hurt = hpFrac(char) < 0.99;
    setHTML(body, (left || hurt
      ? `<div class="hp-card hurt"><div class="hp-ic">🤕</div><b>${left ? 'You are injured' : 'You are hurt'}</b>${hpBarHTML(char, 'big')}
          ${left ? `<p>You're resting in the Hospital. You can't train, take missions, quests, exams, boss fights or duels until you heal. Chat and the shops still work.</p>
          <div class="hp-timer">Healed naturally in <b>${mmss(left)}</b></div>` : `<p>Your health is low after a fight. It refills by itself, or the Hospital can heal you to full right now.</p>`}</div>
          <div class="sh-ryo">💰 ${n(char.ryo)} ryo</div>
          <button class="btn primary hp-heal" data-heal ${busy || char.ryo < cost ? 'disabled' : ''}>Heal to full · ${n(cost)} ryo</button>
          <p class="sub">${char.ryo < cost ? 'Not enough ryo: rest instead, your health keeps refilling.' : 'The price drops as you recover.'}</p>`
      : `<div class="hp-card"><div class="hp-ic">💚</div><b>You are in good health</b><p>Losing a mission, quest, duel, war fight or boss fight leaves you injured for 15 minutes. Rest it off for free, or come here to be healed straight away for a fee. For everyday knocks between fights, visit the 🍜 Ramen Shop.</p></div>`) + skillHTML() + friendsHTML());
    body.querySelectorAll('[data-friend]').forEach((fb) => { fb.onclick = async () => {
      busy = true; render();
      try { const me = await net.healFriend(fb.dataset.friend); Object.assign(char, me, { _loadedAt: Date.now() }); toast(`Healed ${me.healed_name} for ${n(me.healed)} ryo.`, 'ok'); onChange && onChange(); await loadFriends(); }
      catch (e) { toast(e.message); }
      busy = false; render();
    }; });
    body.querySelectorAll('[data-patient]').forEach((pb) => { pb.onclick = async () => {
      busy = true; render();
      try { const me = await net.healOther(pb.dataset.patient); Object.assign(char, me, { _loadedAt: Date.now() }); toast(`Healed ${me.healed_name} for ${n(me.healed_hp)} health, spending ${n(me.spent_chakra)} chakra.${me.heal_gain ? ` +${n(me.heal_gain)} healing XP` : ''}${me.heal_levelled ? ` · Healing level ${me.heal_level}!` : ''}`, 'ok'); onChange && onChange(); await loadFriends(); }
      catch (e) { toast(e.message); }
      busy = false; render();
    }; });
    const b = body.querySelector('[data-heal]');
    if (b) b.onclick = async () => {
      busy = true; render();
      try { const me = await net.hospitalHeal(); Object.assign(char, me, { _loadedAt: Date.now() }); toast(`Healed for ${n(me.healed)} ryo. Back to action!`, 'ok'); onChange && onChange(); }
      catch (e) { toast(e.message); }
      busy = false; render();
    };
  }
  render(); loadFriends();
  let tick = 0; timer = setInterval(() => { if (!busy) { if (++tick % 20 === 0) loadFriends(); else render(); } }, 1000);
  return { close };
}

// v0.24.0: events that bring new ninjas back (server: supabase/p49_winter_events.sql).
//  * Double XP weekends for Academy students and Genin: a chip under the village name with a countdown.
//  * Winter festival: a gift for every login day (24 Dec to 1 Jan), and the "Winter Wanderer" title for 5 gifts.
//  * "Where did you hear about us?": one optional question after the Genin exam.
import * as net from './net.js?v=7c09280';
import { MATERIALS } from './crafting.js?v=7c09280';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const LOW_RANKS = ['Academy Student', 'Genin'];

// "2d 4h", "3h 12m", "8m"
export function left(ms) {
  const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60), mm = m % 60;
  return d ? `${d}d ${hh}h` : hh ? `${hh}h ${mm}m` : `${Math.max(1, mm)}m`;
}

export function setupEvents(root, char, ev, { showModal }) {
  const chip = root.querySelector('#evChip');
  if (!chip) return { update() {} };
  let e = ev, skew = 0;
  if (e && e.now) skew = new Date(e.now).getTime() - Date.now(); // trust the server's clock for the countdown
  const now = () => Date.now() + skew;
  function render() {
    if (!e) { chip.hidden = true; return; }
    const low = LOW_RANKS.includes(char.rank || 'Academy Student');
    const winter = e.reason === 'winter';
    if (e.double_xp && e.all_ranks) {
      chip.innerHTML = `<b>⚡ Double XP + ryo</b> <span>❄️ festival${e.ends ? ` · ${left(new Date(e.ends).getTime() - now())} left` : ''}</span>`;
      chip.className = 'ev-chip on winter'; chip.hidden = false;
    } else if (low && e.double_xp) {
      chip.innerHTML = `<b>⚡ Double XP</b> <span>${winter ? '❄️ festival' : 'weekend'}${e.ends ? ` · ${left(new Date(e.ends).getTime() - now())} left` : ''}</span>`;
      chip.className = 'ev-chip on'; chip.hidden = false;
    } else if (low && !e.double_xp && e.next) {
      chip.innerHTML = `<b>⚡ Double XP weekend</b> <span>in ${left(new Date(e.next).getTime() - now())}</span>`;
      chip.className = 'ev-chip'; chip.hidden = false;
    } else if (e.gifts) {
      chip.innerHTML = '<b>❄️ Winter festival</b> <span>a gift every day</span>'; chip.className = 'ev-chip on winter'; chip.hidden = false;
    } else chip.hidden = true;
    // the edge passed: ask the server what's on now
    const edge = e.double_xp ? e.ends : e.next;
    if (edge && new Date(edge).getTime() - now() < 0 && !render.busy) { render.busy = true; net.eventsNow().then((x) => { if (x) { e = x; skew = new Date(x.now).getTime() - Date.now(); } }).catch(() => {}).finally(() => { render.busy = false; }); }
  }
  chip.onclick = () => {
    const low = LOW_RANKS.includes(char.rank || 'Academy Student');
    if (e && e.all_ranks) {
      showModal(`<div class="dp-ico">❄️</div><h3>Winter festival: double XP and ryo</h3>
        <p>Until <b>1 January</b>, <b>every ninja of every rank</b> earns <b>double XP and double ryo</b> from missions, lessons, quests, boss fights and training, and double crafting XP from mining, forging and crafting.</p>
        <p>Plus a <b>gift each day you log in</b>. Collect 5 gifts for the title <b>Winter Wanderer</b>.</p>
        ${e.ends ? `<p><b>On now:</b> ends in ${left(new Date(e.ends).getTime() - now())}.</p>` : ''}`);
      return;
    }
    showModal(`<div class="dp-ico">⚡</div><h3>Double XP</h3>
      <p>Every <b>Saturday and Sunday</b> (UK time), <b>Academy students and Genin</b> earn <b>double XP</b> from training, missions, lessons and quests.</p>
      ${e && e.gifts ? '<p>❄️ During the <b>winter festival</b> (24 December to 1 January) it\'s double XP and double ryo for every rank, every day, and you get a <b>gift each day you log in</b>. Collect 5 gifts for the title <b>Winter Wanderer</b>.</p>' : ''}
      <p class="sub">${low ? 'It helps you reach Chunin faster, where team boss fights open up.' : 'You\'re a Chunin or higher, so double XP no longer applies to you. Bring a friend who\'s just starting!'}</p>
      ${e && e.double_xp && e.ends ? `<p><b>On now:</b> ends in ${left(new Date(e.ends).getTime() - now())}.</p>` : e && e.next ? `<p><b>Next double XP:</b> starts in ${left(new Date(e.next).getTime() - now())}.</p>` : ''}`);
  };
  render();
  const timer = setInterval(() => { if (!chip.isConnected) return clearInterval(timer); render(); }, 30000);
  return { update: render };
}

const matText = (m) => Object.entries(m || {}).map(([k, n]) => `${n}× ${MATERIALS[k]?.name || k}`);

// at login, after the daily reward: the festival gift (if the festival is on and today's gift isn't taken)
export async function festivePopup(char, queueModal) {
  const f = await net.festiveClaim();
  if (!f || !f.active || !f.claimed) return false;
  char.ryo = (char.ryo || 0) + (f.reward.ryo || 0);
  if (f.new_title) char.titles = [...(char.titles || []), 'Winter Wanderer'];
  const need = Math.max(0, 5 - f.count);
  const dots = Array.from({ length: f.total || 9 }, (_, i) => `<i class="${i < f.count ? 'got' : ''} ${i === 4 ? 'star' : ''}">${i < f.count ? '🎁' : i === 4 ? '★' : ''}</i>`).join('');
  queueModal(`<div class="dp-ico">🎁</div><h3>Winter festival gift!</h3>
    <p>You got <b>💰 ${f.reward.ryo.toLocaleString('en-GB')} ryo</b> and <b>${matText(f.reward.materials).join(', ')}</b>.</p>
    <div class="fest-dots" aria-label="${f.count} of ${f.total} gifts collected">${dots}</div>
    ${f.new_title ? '<p class="lvl">🏆 You earned the title <b>Winter Wanderer</b>! Show it off from your profile.</p>'
      : f.title ? '<p class="sub">You have the <b>Winter Wanderer</b> title. Keep collecting for the ryo!</p>'
      : `<p class="sub">Log in on ${need} more festival day${need === 1 ? '' : 's'} for the title <b>Winter Wanderer</b>. A new gift waits every day until 1 January.</p>`}`);
  return true;
}

// one optional question after the Genin exam, never asked twice in this browser
const HEARD = [['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['facebook', 'Facebook'], ['reddit', 'Reddit'], ['discord', 'Discord'],
  ['friend', 'A friend'], ['search', 'Google or another search'], ['itch', 'itch.io'], ['other', 'Somewhere else']];
export function askHeard(root, char) {
  const key = 'sr_heard_' + (char.user_id || char.name);
  try { if (localStorage.getItem(key)) return; } catch { return; }
  if (root.querySelector('.heard-ov')) return;
  const el = h(`<div class="ov board-wrap heard-ov"><div class="scroll board shop heard"><h3>👋 Quick question</h3>
    <p>Where did you hear about Shinobi Realms?</p>
    <div class="heard-opts">${HEARD.map(([k, t]) => `<button class="btn ghost" data-a="${k}">${esc(t)}</button>`).join('')}</div>
    <button class="btn ghost small" data-a="skip">Skip</button>
    <p class="sub">Optional. It helps us find more ninja like you.</p></div></div>`);
  const show = () => {
    // wait until the result screen and any popups are closed
    if (root.querySelector('.ov:not(.heard-ov)') || !root.querySelector('#modal')?.hidden) { setTimeout(show, 2000); return; }
    root.appendChild(el);
  };
  el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => {
    try { localStorage.setItem(key, b.dataset.a); } catch {}
    net.recordHeard(b.dataset.a).catch(() => {});
    el.remove();
  }));
  show();
}

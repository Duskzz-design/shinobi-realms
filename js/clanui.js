// Ninja clans (v0.21.0). CEO choices: Chunin+ to found one, 10,000 ryo, up to 20 members, any village,
// leader invites and promotes officers. Plus a clan bank, the War Banner perk, weekly clan goals and clan chat.
import * as net from './net.js?v=317a104';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
const n = (x) => Number(x || 0).toLocaleString('en-GB');
export const EMBLEMS = { scroll: '📜', dragon: '🐉', fox: '🦊', wolf: '🐺', eagle: '🦅', moon: '🌙', fire: '🔥', wave: '🌊', bolt: '⚡', leaf: '🍃', blade: '🗡️', blossom: '🌸' };
export const emblemOf = (k) => EMBLEMS[k] || '📜';
export const CLAN_PRICE = 10000, BANNER_PRICE = 15000, TEA_PRICE = 12000, SHRINE_PRICE = 20000;
const ROLE = { leader: '👑 Leader', officer: '⭐ Officer', member: 'Member' };
const ago = (iso) => { const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000); return s < 90 ? 'just now' : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} days ago`; };

export function openClan(root, char, { onChange, openProfile } = {}) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop clan"><h3>🏯 Clan</h3><div class="cl-body"><p class="sub">Loading…</p></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.cl-body');
  let data = null, perks = null, tab = 'home', busy = false, lb = null;
  const changed = (d) => { data = d; if (d && d.perks) perks = d.perks; if (typeof d.ryo === 'number') char.ryo = d.ryo; char.clan = d.clan ? { id: d.clan.id, tag: d.clan.tag, name: d.clan.name, emblem: d.clan.emblem, role: d.me } : null; onChange && onChange(); render(); };
  async function run(fn, ok) {
    if (busy) return; busy = true;
    try { changed(await fn()); if (ok) toast(ok, 'ok'); if (data && data.clan && !perks) { try { perks = await net.clanPerks(); render(); } catch {} } } catch (e) { toast(e.message); } finally { busy = false; }
  }
  async function load() {
    try { changed(await net.clanMy()); if (data && data.clan) { try { perks = await net.clanPerks(); } catch { perks = null; } render(); } }
    catch (e) { body.innerHTML = `<p class="sub">Clans aren't open on this server yet. (${esc(e.message)})</p>`; }
  }

  // v0.23.0 clan perks: Tea House (energy) and Bloodline Shrine (better odds of one bloodline)
  function perksHTML(k, staff) {
    const tea = perks.teahouse_until && Date.parse(perks.teahouse_until) > Date.now(), when = (iso) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return `<div class="cl-perk ${tea ? 'on' : ''}"><b>🍵 Tea House</b><small>${tea ? `Open! Every member's energy refills 15% faster until ${when(perks.teahouse_until)}.` : 'Every member\'s energy refills 15% faster for 7 days.'}</small>
        ${staff ? `<button class="btn small primary" data-tea ${k.bank < TEA_PRICE ? 'disabled' : ''}>${tea ? 'Add 7 days' : 'Open'} · ${n(TEA_PRICE)} ryo from the bank</button>` : ''}</div>
      <div class="cl-perk ${perks.shrine ? 'on' : ''}"><b>🧬 Bloodline Shrine</b><small>${perks.shrine ? `Dedicated to <b>${esc(perks.shrine_label || perks.shrine)}</b>. Members are more likely to awaken it at the Genin and Chunin exams.` : 'Dedicate your clan to one bloodline: members become more likely to awaken it at the Genin and Chunin exams.'}</small>
        ${staff ? `<form class="cl-shrine"><select aria-label="Bloodline">${(perks.choices || []).map((b) => `<option value="${esc(b.id)}" ${b.id === perks.shrine ? 'selected' : ''}>${esc(b.tier)} · ${esc(b.label)}</option>`).join('')}</select>
          <button class="btn small primary" ${k.bank < SHRINE_PRICE ? 'disabled' : ''}>${perks.shrine ? 'Rededicate' : 'Dedicate'} · ${n(SHRINE_PRICE)} ryo</button></form>` : ''}</div>`;
  }
  // v0.34.0 clan leaderboard: fights won by each clan's members this week; the top 3 of last week are paid into their banks
  const rows = (list, mine) => (list || []).map((c, i) => `<div class="cl-m ${c.clan === mine ? 'on' : ''}"><b>${['🥇', '🥈', '🥉'][i] || i + 1 + '.'}</b> <span class="cl-emb sm">${emblemOf(c.emblem)}</span>
      <span>${esc(c.name)} <span class="cl-tag">[${esc(c.tag)}]</span></span><small>${c.size} members · <b>${n(c.score)}</b> wins</small></div>`).join('') || '<p class="sub">No wins counted yet.</p>';
  function rankHTML() {
    if (!lb) return '<p class="sub">Loading the ranking…</p>';
    const p = lb.prizes || [6000, 4000, 2000];
    return `<h4>This week <small>ends ${new Date(lb.week_ends).toLocaleDateString('en-GB', { weekday: 'long' })}</small></h4>${rows(lb.this_week, lb.mine)}
      <h4>Last week</h4>${rows(lb.last_week, lb.mine)}
      <p class="sub">A clan's score is the fights its members win in the week (missions, quests, lessons). The top 3 of each week win ${n(p[0])}, ${n(p[1])} and ${n(p[2])} ryo for the clan bank (at least 5 wins to qualify).</p>`;
  }
  async function loadRank() {
    try { lb = await net.clanLeaderboard(); changed(await net.clanMy()); } catch (e) { toast(e.message); lb = { this_week: [], last_week: [], mine: null }; }
    if (tab === 'rank') render();
  }
  function render() {
    if (!data) return;
    if (!data.clan) return renderNone();
    const k = data.clan, me = data.me, lead = me === 'leader', staff = me !== 'member';
    const banner = k.banner_until && Date.parse(k.banner_until) > Date.now();
    body.innerHTML = `
      <div class="cl-head"><span class="cl-emb">${emblemOf(k.emblem)}</span><div><b class="cl-name">${esc(k.name)} <span class="cl-tag">[${esc(k.tag)}]</span></b>
        <small>${k.motto ? `"${esc(k.motto)}" · ` : ''}${k.size}/${k.max} members · you are ${ROLE[me]}</small></div></div>
      <div class="cl-tabs">${[['home', '🏠 Clan'], ['members', '👥 Members'], ['rank', '🏆 Ranking'], ['log', '📜 Log']].map(([id, l]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="cl-pane">${tab === 'home' ? `
        <div class="cl-bank"><div>🏦 Clan bank: <b>${n(k.bank)} ryo</b></div>
          <form class="cl-don"><input type="number" min="1" step="1" placeholder="Ryo" aria-label="Ryo to donate" required><button class="btn small">Donate</button></form>
          <small>You have ${n(char.ryo)} ryo. Donations can't be taken back out; the bank pays for clan perks.</small></div>
        <div class="cl-perk ${banner ? 'on' : ''}"><b>🚩 War Banner</b><small>${banner ? `Flying! Every member gets +10% mission XP and ryo until ${new Date(k.banner_until).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.` : 'Every member gets +10% mission XP and ryo for 7 days.'}</small>
          ${staff ? `<button class="btn small primary" data-banner ${k.bank < BANNER_PRICE ? 'disabled' : ''}>${banner ? 'Add 7 days' : 'Raise'} · ${n(BANNER_PRICE)} ryo from the bank</button>` : ''}</div>
        ${perks ? perksHTML(k, staff) : ''}
        <h4>Weekly goals <small>new goals ${new Date(data.week_ends).toLocaleDateString('en-GB', { weekday: 'long' })}</small></h4>
        ${(data.goals || []).map((g) => { const pct = Math.min(100, Math.round(100 * g.progress / g.target)); return `<div class="cl-goal ${g.done ? 'done' : ''}">
          <div><b>${g.done ? '✅ ' : ''}${esc(g.label)}</b><small>${n(Math.min(g.progress, g.target))} / ${n(g.target)} · reward ${n(g.reward)} ryo to the bank</small></div>
          <div class="cl-bar"><i style="width:${pct}%"></i></div></div>`; }).join('')}
        <p class="sub">Every member's wins count. Chat with your clan in the <b>Clan</b> tab of the chat box.</p>` : tab === 'members' ? `
        ${staff ? `<form class="cl-inv"><input maxlength="20" placeholder="Ninja name" aria-label="Ninja to invite" required><button class="btn small primary" ${k.size >= k.max ? 'disabled' : ''}>Invite</button></form>
          ${(data.invited || []).length ? `<small class="sub">Invited: ${data.invited.map(esc).join(', ')}</small>` : ''}` : ''}
        <div class="cl-mem">${(data.members || []).map((m) => `<div class="cl-m">
          <span class="dot ${m.online ? 'on' : ''}" title="${m.online ? 'Online' : 'Offline'}"></span>
          <button class="lnk" data-prof="${esc(m.user_id)}">${esc(m.name)}</button><small>Lv ${m.level} ${esc(m.rank)} · ${ROLE[m.role]}</small>
          ${m.user_id === char.user_id ? '' : `<span class="cl-act">
            ${lead && m.role === 'member' ? `<button class="btn tiny" data-do="promote" data-u="${esc(m.user_id)}">Make officer</button>` : ''}
            ${lead && m.role === 'officer' ? `<button class="btn tiny" data-do="demote" data-u="${esc(m.user_id)}">Make member</button>` : ''}
            ${lead ? `<button class="btn tiny" data-do="leader" data-u="${esc(m.user_id)}" data-n="${esc(m.name)}">Make leader</button>` : ''}
            ${lead || (me === 'officer' && m.role === 'member') ? `<button class="btn tiny danger" data-do="kick" data-u="${esc(m.user_id)}" data-n="${esc(m.name)}">Remove</button>` : ''}</span>`}
        </div>`).join('')}</div>
        <button class="btn small danger" data-leave>${lead && k.size === 1 ? 'Close the clan' : 'Leave the clan'}</button>` : tab === 'rank' ? rankHTML() : `
        <div class="cl-log">${(data.log || []).map((l) => `<p><small>${ago(l.at)}</small> ${esc(l.text)}</p>`).join('') || '<p class="sub">Nothing yet.</p>'}</div>`}
      </div>`;
    body.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; render(); if (tab === 'rank') loadRank(); }));
    const don = body.querySelector('.cl-don');
    if (don) don.onsubmit = (e) => { e.preventDefault(); const v = Math.floor(+don.querySelector('input').value); if (v > 0) run(() => net.clanDonate(v), `Donated ${n(v)} ryo.`); };
    const bn = body.querySelector('[data-banner]'); if (bn) bn.onclick = () => run(() => net.clanBanner(), 'The War Banner is flying!');
    const th = body.querySelector('[data-tea]'); if (th) th.onclick = () => run(() => net.clanTeahouse(), 'The Tea House is open!');
    const sf = body.querySelector('.cl-shrine'); if (sf) sf.onsubmit = (e) => { e.preventDefault(); const v = sf.querySelector('select').value; if (v) run(() => net.clanShrine(v), 'The shrine is dedicated.'); };
    const inv = body.querySelector('.cl-inv');
    if (inv) inv.onsubmit = (e) => { e.preventDefault(); const v = inv.querySelector('input').value.trim(); if (v) run(() => net.clanInvite(v), `Invitation sent to ${v}.`); };
    body.querySelectorAll('[data-prof]').forEach((b) => (b.onclick = () => openProfile && openProfile(b.dataset.prof)));
    let armed = null;
    body.querySelectorAll('[data-do]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.do;
      if ((a === 'kick' || a === 'leader') && armed !== b) { armed = b; b.textContent = a === 'kick' ? `Remove ${b.dataset.n}?` : `Hand over to ${b.dataset.n}?`; return; }
      run(() => net.clanManage(b.dataset.u, a));
    }));
    const lv = body.querySelector('[data-leave]');
    if (lv) lv.onclick = () => { if (armed !== lv) { armed = lv; lv.textContent = 'Tap again to confirm'; return; } run(() => net.clanLeave(), 'You left the clan.'); };
  }

  function renderNone() {
    const canFound = ['Chunin', 'Jonin'].includes(char.rank);
    body.innerHTML = `
      <p class="sub">A clan is a group of up to <b>20 ninja</b> from any village. Clans share a chat, a <b>bank</b>, weekly <b>goals</b> and the <b>War Banner</b>, which gives every member +10% mission XP and ryo.</p>
      <h4>Invitations</h4>
      ${(data.invites || []).length ? data.invites.map((i) => `<div class="cl-invite"><span class="cl-emb sm">${emblemOf(i.emblem)}</span>
        <div><b>${esc(i.name)} <span class="cl-tag">[${esc(i.tag)}]</span></b><small>${i.motto ? `"${esc(i.motto)}" · ` : ''}${i.members}/20 members · invited by ${esc(i.by || '?')}</small></div>
        <button class="btn small primary" data-yes="${esc(i.clan)}">Join</button><button class="btn small ghost" data-no="${esc(i.clan)}">No thanks</button></div>`).join('')
        : '<p class="sub">No invitations yet. Ask a clan leader or officer to invite you by name.</p>'}
      <h4>Found a clan</h4>
      ${canFound ? `<form class="cl-new">
        <label>Name <input name="name" maxlength="20" minlength="3" required placeholder="e.g. Crimson Leaf"></label>
        <label>Tag <input name="tag" maxlength="4" minlength="2" required placeholder="CRL" style="text-transform:uppercase"></label>
        <label>Motto (optional) <input name="motto" maxlength="80" placeholder="Strength in shadows"></label>
        <div class="cl-embs">${Object.entries(EMBLEMS).map(([k, e], i) => `<label><input type="radio" name="emb" value="${k}" ${i === 0 ? 'checked' : ''}><span>${e}</span></label>`).join('')}</div>
        <button class="btn primary" ${char.ryo < CLAN_PRICE ? 'disabled' : ''}>Found the clan · ${n(CLAN_PRICE)} ryo</button>
        ${char.ryo < CLAN_PRICE ? `<small class="sub">You have ${n(char.ryo)} ryo.</small>` : ''}</form>`
        : '<p class="sub">Only a <b>Chunin</b> or <b>Jonin</b> can found a clan. Genin can join one when invited.</p>'}`;
    body.querySelectorAll('[data-yes]').forEach((b) => (b.onclick = () => run(() => net.clanAnswer(b.dataset.yes, true), 'Welcome to the clan!')));
    body.querySelectorAll('[data-no]').forEach((b) => (b.onclick = () => run(() => net.clanAnswer(b.dataset.no, false))));
    const f = body.querySelector('.cl-new');
    if (f) f.onsubmit = (e) => { e.preventDefault(); const d = new FormData(f); run(() => net.clanCreate(String(d.get('name')), String(d.get('tag')).toUpperCase(), String(d.get('emb')), String(d.get('motto') || '')), 'Your clan is founded!'); };
  }
  load();
}

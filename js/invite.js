// Invite a friend (v0.23.0). Matches supabase/p36_invites.sql.
// Link: shinobirealms.com/?invite=<ninja name>. A brand-new ninja who arrives through it is linked to the inviter.
// When the new ninja passes the Genin exam (on a saved account), they get 500 ryo and the inviter 1,000 (up to 10 friends).
import * as net from './net.js?v=6270485';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
export const INVITE_FRIEND_RYO = 500, INVITE_HOST_RYO = 1000, INVITE_CAP = 10;
const KEY = 'sr_invite';

// remember ?invite=<name> from the address (landing page or /play/), for when the ninja is made
export function captureInvite() {
  try {
    const v = new URLSearchParams(location.search).get('invite');
    if (v && /^[A-Za-z0-9_ ]{3,16}$/.test(v)) localStorage.setItem(KEY, JSON.stringify({ name: v, at: Date.now() }));
  } catch {}
}
function pending() {
  try { const p = JSON.parse(localStorage.getItem(KEY) || 'null'); return p && Date.now() - p.at < 14 * 864e5 ? p.name : null; } catch { return null; }
}

export function inviteLink(name) {
  const base = location.hostname.endsWith('shinobirealms.com') ? location.origin + '/' : location.origin + location.pathname.replace(/play\/?$/, '');
  return `${base}?invite=${encodeURIComponent(name)}`;
}

// at game start: link a new ninja to their inviter, then pay the reward if they have reached Genin
export async function runInvites(char, { queueModal, onRyo }) {
  const p = pending();
  if (p) {
    try {
      const r = await net.inviteJoin(p);
      if (r && r.ok) {
        queueModal(`<div class="dp-ico">🤝</div><h3>Welcome, friend of ${esc(r.inviter)}!</h3>
          <p>You joined Shinobi Realms through <b>${esc(r.inviter)}</b>'s invite.</p>
          <p>Pass the <b>Genin exam</b> and you get <b>💰 ${INVITE_FRIEND_RYO} ryo</b>, and ${esc(r.inviter)} gets a reward too.</p>
          ${char.trial ? '<p class="sub">Save your ninja (free) before the exam so the reward can be paid.</p>' : ''}`);
      }
      if (r && (r.ok || r.why !== 'no_ninja')) localStorage.removeItem(KEY);
    } catch {}
  }
  try {
    const c = await net.inviteCheck();
    if (c && c.paid) {
      if (typeof c.total === 'number') onRyo(c.total);
      queueModal(`<div class="dp-ico">🤝</div><h3>Invite reward!</h3>
        <p>You became a Genin, so your invite from <b>${esc(c.inviter || 'a friend')}</b> paid off.</p>
        <p>You got <b>💰 ${c.ryo} ryo</b>${c.inviter && c.inviter_paid ? `, and ${esc(c.inviter)} got ${INVITE_HOST_RYO.toLocaleString('en-GB')} ryo` : ''}.</p>`);
    }
  } catch {}
}

// Menu → Invite friends
export function openInvite(root, char, { onSave } = {}) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop invite"><h3>🤝 Invite friends</h3><div class="iv-body"><p class="sub">Loading…</p></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.iv-body');
  const how = `<ol class="iv-how">
      <li>Send your friend your invite link.</li>
      <li>They make a new ninja through it and play.</li>
      <li>When they pass the <b>Genin exam</b>, they get <b>💰 ${INVITE_FRIEND_RYO} ryo</b> and you get <b>💰 ${INVITE_HOST_RYO.toLocaleString('en-GB')} ryo</b>.</li>
    </ol>`;
  (async () => {
    let s;
    try { s = await net.inviteStatus(); } catch (e) { body.innerHTML = `<p class="sub">Invites aren't open on this server yet.</p>`; return; }
    if (!s) { body.innerHTML = '<p class="sub">Could not load your invites.</p>'; return; }
    if (s.trial || char.trial) {
      body.innerHTML = `<p>Bring your friends to the hidden villages and you both earn ryo.</p>${how}
        <p class="iv-note">You're on a free trial. <b>Save your ninja</b> (free) to get your own invite link.</p>
        ${onSave ? '<button class="btn primary" data-save>Save my ninja</button>' : ''}`;
      body.querySelector('[data-save]')?.addEventListener('click', () => { close(); onSave(); });
      return;
    }
    const link = inviteLink(s.name), friends = s.friends || [];
    body.innerHTML = `<p>Bring your friends to the hidden villages and you both earn ryo.</p>${how}
      <label class="iv-lab">Your invite link</label>
      <div class="iv-link"><input readonly value="${esc(link)}" aria-label="Your invite link"><button class="btn primary" data-copy>Copy</button></div>
      ${navigator.share ? '<button class="btn" data-share>📤 Share…</button>' : ''}
      <p class="sub">Rewards for up to ${s.cap} friends. Your friend must be new to the game and save their ninja.</p>
      <h4>Your friends (${friends.length})${s.paid ? ` · ${s.paid} rewarded` : ''}</h4>
      ${friends.length ? `<div class="iv-list">${friends.map((f) => `<div class="iv-f"><b>${esc(f.name)}</b><small>Lv ${f.level} · ${esc(f.rank)}</small><i>${f.paid ? '✅ Rewarded' : '⏳ Not Genin yet'}</i></div>`).join('')}</div>`
        : '<p class="sub">No friends yet. Share your link to start.</p>'}
      ${s.invited_by ? `<p class="sub">You were invited by <b>${esc(s.invited_by)}</b>.</p>` : ''}`;
    const inp = body.querySelector('input');
    inp.onclick = () => inp.select();
    body.querySelector('[data-copy]').onclick = async () => {
      try { await navigator.clipboard.writeText(link); toast('Link copied. Send it to a friend!', 'ok'); }
      catch { inp.select(); toast('Select the link and copy it.', 'ok'); }
    };
    body.querySelector('[data-share]')?.addEventListener('click', () => {
      navigator.share({ title: 'Shinobi Realms', text: `Join me in Shinobi Realms, a free ninja MMORPG in your browser. We both get ryo when you reach Genin!`, url: link }).catch(() => {});
    });
  })();
}

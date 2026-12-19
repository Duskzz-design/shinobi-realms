// Free trial (v0.16.0, CEO 6 Dec 2026): play without an account up to level 3.
// A trial is a guest sign-in. Saving the ninja links Google, Discord or an email to the SAME account,
// so the ninja, its level, ryo and items all carry over.
import * as net from './net.js?v=317a104';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 4000); }
export const TRIAL_LEVEL = 3;

// time left before an unsaved trial is deleted, e.g. "1 day 5 h" or "3 h 20 min"
export function timeLeft(iso) {
  if (!iso) return '';
  const s = Math.max(0, Math.floor((Date.parse(iso) - Date.now()) / 1000));
  const d = Math.floor(s / 86400), hh = Math.floor((s % 86400) / 3600), mm = Math.floor((s % 3600) / 60);
  return d ? `${d} day${d > 1 ? 's' : ''} ${hh} h` : hh ? `${hh} h ${mm} min` : `${mm} min`;
}
const capped = (char) => char.trial && char.level >= TRIAL_LEVEL;

function friendly(err) {
  const m = String(err && err.message || err || '');
  if (/already linked|already exists|already registered|identity.*exists/i.test(m)) return 'That account already has a ninja. Use a different Google, Discord or email to save this one.';
  if (/manual linking/i.test(m)) return 'Saving isn\'t switched on yet. Please try again later.';
  if (/rate|too many/i.test(m)) return 'Too many emails sent. Please wait a few minutes and try again.';
  if (/invalid.*email|email.*invalid/i.test(m)) return 'That email address doesn\'t look right.';
  return m || 'Something went wrong. Please try again.';
}

// the small banner shown in the village during a trial
export function trialBannerHTML(char) {
  if (!char.trial) return '';
  return `<button class="trial-banner ${capped(char) ? 'urgent' : ''}" id="trialSave" title="Save your ninja">
    <span>🎟️ Free trial${capped(char) ? ` · deleted in ${esc(timeLeft(char.trial_deletes_at))}` : ` <i class="tb-more">· up to level ${TRIAL_LEVEL}</i>`}</span><b>Save your ninja</b></button>`;
}

// "Save your ninja": link Google, Discord or an email to this trial account
export function openSaveNinja(root, char, reason = '') {
  const el = h(`<div class="ov board-wrap"><div class="scroll board trial-save">
    <h3>💾 Save your ninja</h3>
    ${reason === 'cap' ? `<p class="trial-cap">🎉 <b>${esc(char.name)}</b> reached <b>level ${TRIAL_LEVEL}</b>, the end of the free trial! XP is paused until you save your ninja.</p>` : ''}
    <p>Create a free account and <b>keep ${esc(char.name)}</b>: your level, ryo, items and progress all come with you. Then keep levelling all the way to Jonin.</p>
    ${char.trial_deletes_at ? `<p class="trial-warn">⏳ Unsaved trial ninjas are deleted. ${esc(char.name)} will be deleted in <b>${esc(timeLeft(char.trial_deletes_at))}</b>${capped(char) ? '' : ' if you stop playing'}.</p>` : ''}
    <div class="trial-opts">
      <button class="btn google-link" data-g>Save with Google</button>
      <button class="btn discord" data-d>Save with Discord</button>
      <button type="button" class="linkbtn" data-e>or save with email</button>
      <form class="em-form" hidden novalidate>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <button class="btn primary" type="submit">Send confirmation email</button>
        <small>We'll email you a link. Open it on this device to confirm, then choose a password.</small>
      </form>
      <p class="trial-sent" hidden></p>
    </div>
    <p class="sub">Free to play. You sign in on Google's or Discord's own page; we never see your password.</p>
    <button class="btn ghost" data-x>Not now</button>
  </div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const busy = (b, on, label) => { b.disabled = on; if (label) b.textContent = label; };
  el.querySelector('[data-g]').onclick = async (e) => { const b = e.currentTarget; busy(b, true, 'Opening Google…'); try { await net.linkGoogle(); } catch (err) { toast(friendly(err)); busy(b, false, 'Save with Google'); } };
  el.querySelector('[data-d]').onclick = async (e) => { const b = e.currentTarget; busy(b, true, 'Opening Discord…'); try { await net.linkDiscord(); } catch (err) { toast(friendly(err)); busy(b, false, 'Save with Discord'); } };
  const form = el.querySelector('form'), sent = el.querySelector('.trial-sent');
  el.querySelector('[data-e]').onclick = () => { form.hidden = !form.hidden; if (!form.hidden) form.email.focus(); };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = form.email.value.trim(); if (!email) return;
    const b = form.querySelector('button'); busy(b, true, 'Sending…');
    try {
      await net.linkEmail(email);
      try { localStorage.setItem('sr_trial_email', email); } catch {}
      form.hidden = true; sent.hidden = false;
      sent.innerHTML = `📧 Check <b>${esc(email)}</b> for a confirmation link (and your spam folder). Open it on this device, then choose a password.`;
    } catch (err) { toast(friendly(err)); busy(b, false, 'Send confirmation email'); }
  };
  return { close };
}

// shown once per session when a trial ninja has reached the level limit
export function maybeCapNotice(root, char) {
  if (!capped(char)) return;
  try { if (sessionStorage.getItem('sr_trial_cap_seen')) return; sessionStorage.setItem('sr_trial_cap_seen', '1'); } catch {}
  setTimeout(() => openSaveNinja(root, char, 'cap'), 1500);
}

// signing out of a trial loses the ninja (a guest can't sign back in), so ask first
export function confirmTrialSignOut(root, char, onConfirm) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board trial-save">
    <h3>⚠️ Leave the free trial?</h3>
    <p>If you sign out now, <b>${esc(char.name)}</b> can't be recovered: trial ninjas only live on this device.</p>
    <div class="trial-opts"><button class="btn primary" data-s>💾 Save my ninja first</button><button class="btn ghost" data-o>Sign out and lose ${esc(char.name)}</button></div>
  </div></div>`);
  root.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
  el.querySelector('[data-s]').onclick = () => { el.remove(); openSaveNinja(root, char); };
  el.querySelector('[data-o]').onclick = () => { el.remove(); onConfirm(); };
}

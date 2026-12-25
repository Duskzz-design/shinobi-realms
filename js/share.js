// v0.24.0: "Share and invite" at the proudest moments (a bloodline awakening, a duel win).
// Makes a square picture of the ninja and the moment, with the player's invite link, and opens the phone's share
// sheet (or offers to save the picture and copy the link on a PC). Marketing plan v2, game change 4.
import { ninjaSprite, lookOf, VILLAGES } from './sprites.js?v=7c09280';
import { inviteLink, INVITE_FRIEND_RYO } from './invite.js?v=7c09280';
import { TITLE_FAMILY, BODY_FAMILY } from './fonts.js?v=7c09280';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'ok') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }

// the link printed on the picture and shared: the player's invite link, tagged so we can count shares
export function shareLink(char) {
  const site = location.hostname.endsWith('shinobirealms.com') ? location.origin + '/' : location.origin + location.pathname.replace(/play\/?$/, '');
  return char.trial ? `${site}?src=share` : `${inviteLink(char.name)}&src=share`;
}
const shortLink = (link) => link.replace(/^https?:\/\//, '').replace(/&src=share$|\?src=share$/, '');

let logo = null;
function loadLogo() {
  if (logo) return logo;
  logo = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL('../assets/brand/logo-horizontal.svg', import.meta.url).href; });
  return logo;
}

// moment: { kind: 'bloodline'|'duel', head, line, color, icon }
export async function drawShareCard(char, moment) {
  const S = 1080, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  try { await document.fonts.ready; } catch {}
  const accent = moment.color || '#e8b030', v = VILLAGES[char.village] || {};
  // night sky with pixel stars, and a glow behind the ninja
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#151229'); g.addColorStop(1, '#3a2457'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  let seed = 7; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 90; i++) { x.fillStyle = R() < 0.2 ? '#ffe9a8' : 'rgba(255,255,255,.7)'; const s = R() < 0.15 ? 8 : 4; x.fillRect((R() * S) | 0, (R() * S * 0.7) | 0, s, s); }
  const glow = x.createRadialGradient(S / 2, 560, 40, S / 2, 560, 330); glow.addColorStop(0, accent + 'aa'); glow.addColorStop(1, accent + '00');
  x.fillStyle = glow; x.fillRect(0, 200, S, 720);
  // ground strip in the village colour
  x.fillStyle = '#2a1a10'; x.fillRect(0, 800, S, 280); x.fillStyle = v.dark || '#3a8a4a'; x.fillRect(0, 800, S, 16);
  // the ninja, big and crisp
  const spr = ninjaSprite(lookOf(char.appearance, char.gear), 0, 0), sc = Math.floor(440 / spr.height);
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(S / 2 - spr.width * sc * 0.4, 800 - 12, spr.width * sc * 0.8, 20);
  x.drawImage(spr, Math.round(S / 2 - (spr.width * sc) / 2), 800 - spr.height * sc + sc, spr.width * sc, spr.height * sc);
  // headline + line
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  let fs = 110; do { x.font = `${fs}px ${TITLE_FAMILY}`; fs -= 4; } while (x.measureText(moment.head).width > 960 && fs > 40);
  x.fillStyle = '#24160e'; x.fillText(moment.head, S / 2 + 5, 165 + 5); x.fillStyle = accent; x.fillText(moment.head, S / 2, 165);
  x.font = `42px ${BODY_FAMILY}`; x.fillStyle = '#fff4dc';
  const words = moment.line.split(' '); let row = '', y = 240; const rows = [];
  for (const w of words) { const t = row ? row + ' ' + w : w; if (x.measureText(t).width > 920) { rows.push(row); row = w; } else row = t; }
  rows.push(row); rows.slice(0, 3).forEach((r) => { x.fillText(r, S / 2, y); y += 50; });
  if (moment.icon) { x.font = `88px sans-serif`; x.fillText(moment.icon, S / 2 + 320, 600); x.fillText(moment.icon, S / 2 - 320, 600); }
  // footer: logo, the pitch and the link
  const lg = await loadLogo();
  let ty = 920;
  if (lg) { const lw = 400, lh = lw * (lg.naturalHeight || 1) / (lg.naturalWidth || 1); x.drawImage(lg, S / 2 - lw / 2, 828, lw, lh); ty = Math.min(1004, 828 + lh + 46); }
  x.font = `36px ${BODY_FAMILY}`; x.fillStyle = '#fff4dc'; x.fillText('Free ninja MMORPG · plays in your browser', S / 2, ty);
  x.font = `40px ${TITLE_FAMILY}`; x.fillStyle = '#ffe07a'; x.fillText(char.trial ? 'shinobirealms.com' : `Join me: ${shortLink(shareLink(char))}`, S / 2, Math.min(1060, ty + 52));
  return cv;
}

const blobOf = (cv) => new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));

// the "Share and invite" screen: preview, then share (phones) or save + copy (PCs)
export async function openShare(root, char, moment) {
  const link = shareLink(char), text = moment.share + ` Free ninja MMORPG in your browser.${char.trial ? '' : ` Join me and we both get ryo when you reach Genin:`}`;
  const el = h(`<div class="ov board-wrap share-ov"><div class="scroll board shop share"><h3>📤 Share and invite</h3>
    <div class="sh-prev"><p class="sub">Making your picture…</p></div>
    ${char.trial ? '<p class="sub">Save your ninja (free) to put your own invite link on the picture and earn invite rewards.</p>' : `<p class="sub">Friends who join through your link and pass the Genin exam get <b>${INVITE_FRIEND_RYO} ryo</b>, and you get <b>1,000</b>.</p>`}
    <div class="row sh-btns"></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  let cv;
  try { cv = await drawShareCard(char, moment); } catch { el.querySelector('.sh-prev').innerHTML = '<p class="sub">Could not make the picture.</p>'; }
  const blob = cv ? await blobOf(cv) : null, url = blob ? URL.createObjectURL(blob) : null;
  if (url) el.querySelector('.sh-prev').innerHTML = `<img src="${url}" alt="${esc(moment.head)}: your share picture">`;
  const file = blob ? new File([blob], 'shinobi-realms.png', { type: 'image/png' }) : null;
  const canFiles = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  const btns = el.querySelector('.sh-btns');
  btns.innerHTML = `${navigator.share ? '<button class="btn primary" data-share>📤 Share</button>' : ''}${url ? `<a class="btn ${navigator.share ? 'ghost' : 'primary'}" data-save download="shinobi-realms.png" href="${url}">⬇ Save picture</a>` : ''}<button class="btn ghost" data-copy>🔗 Copy link</button>`;
  btns.querySelector('[data-share]')?.addEventListener('click', async () => {
    try { await navigator.share(canFiles ? { files: [file], title: 'Shinobi Realms', text: `${text} ${link}` } : { title: 'Shinobi Realms', text, url: link }); } catch {}
  });
  btns.querySelector('[data-copy]').onclick = async () => {
    try { await navigator.clipboard.writeText(`${text} ${link}`); toast('Copied. Paste it with your picture!'); } catch { toast(link); }
  };
}

// a share button for a result screen
export const shareBtnHTML = (label = '📤 Share and invite') => `<button class="btn share-btn" data-share-moment>${label}</button>`;

// v0.23.1: which marketing link brought a player here (?src=tiktok, ig, fb, yt, reddit-..., discord ...).
// The first one seen is kept in this browser (it survives the Google sign-in round trip), then saved once on the
// account when the ninja is in the game (server: supabase/p48_player_sources.sql). Nothing else is collected.
const KEY = 'sr_src';
const clean = (v) => { v = String(v || '').trim().toLowerCase(); return /^[a-z0-9_-]{1,32}$/.test(v) ? v : null; };

export function captureSource() {
  try {
    const q = new URLSearchParams(location.search);
    const src = clean(q.get('src') || q.get('utm_source'));
    if (localStorage.getItem(KEY)) return;
    let ref = null;
    try { const h = document.referrer ? new URL(document.referrer).hostname : ''; if (h && !h.endsWith('shinobirealms.com')) ref = h.slice(0, 100); } catch {}
    if (src || ref) localStorage.setItem(KEY, JSON.stringify({ src: src || 'referral', ref, at: Date.now(), sent: false }));
  } catch {}
}

// remove ?src= from the address bar so a shared link doesn't pass it on
export function tidyAddress() {
  try {
    const u = new URL(location.href); let changed = false;
    for (const k of ['src', 'utm_source', 'utm_medium', 'utm_campaign']) if (u.searchParams.has(k)) { u.searchParams.delete(k); changed = true; }
    if (changed) history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
  } catch {}
}

export async function recordSource(rpc) {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!p || p.sent) return;
    const r = await rpc(p.src, p.ref, new Date(p.at || Date.now()).toISOString());
    if (r && r.ok) { p.sent = true; localStorage.setItem(KEY, JSON.stringify(p)); }
  } catch {} // server not ready yet (or offline): keep it in the browser and try next time
}

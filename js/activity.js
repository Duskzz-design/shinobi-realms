// v0.24.0: "Happening in the villages" on the front page: recent proud moments, such as "Kaito reached Chunin 2h ago".
// Shows the world is alive without a player count. Hidden when there are fewer than 3 moments in the last 14 days.
// Server: public.recent_activity() in supabase/p49_winter_events.sql (names and villages only, saved ninjas only).
import { SUPABASE_URL, SUPABASE_KEY } from './net.js?v=317a104';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEMO = new URLSearchParams(location.search).has('activitydemo'); // read before the page tidies its address
const VILLAGE = { pine: 'Hidden Pine', dune: 'Hidden Ember', tide: 'Hidden Tide' };
const WHAT = {
  rank_genin: ['🎓', 'passed the Genin exam'], rank_chunin: ['🦺', 'became a Chunin'], rank_jonin: ['🥷', 'became a Jonin'],
  level_20: ['🌟', 'reached level 20'], level_40: ['💫', 'reached level 40'], duel_1: ['⚔️', 'won their first duel'], duel_25: ['🥋', 'won 25 duels'],
  boss_1: ['🐲', 'defeated a lair boss'], quest_1: ['📜', 'finished a quest line'], beast_tamer: ['🐾', 'signed a summoning contract'],
  smith_5: ['🔨', 'became an Apprentice Smith'], smith_15: ['⚒️', 'became a Master Smith'], recruiter: ['🤝', 'brought a friend to the villages'], sensei_1: ['🎓', 'saw a student graduate'], sensei_3: ['🏫', 'became a Master Teacher'], devoted: ['📅', 'logged in 7 days in a row'],
};
export function ago(at, now = Date.now()) {
  const m = Math.max(1, Math.round((now - new Date(at).getTime()) / 60000));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
}
export function activityHTML(rows) {
  return rows.filter((r) => WHAT[r.what]).slice(0, 6).map((r) => {
    const [ic, txt] = WHAT[r.what];
    return `<li><span class="ai" aria-hidden="true">${ic}</span><span><b>${esc(r.name)}</b> ${txt}<small>${esc(VILLAGE[r.village] || '')} · ${ago(r.at)}</small></span></li>`;
  }).join('');
}
export async function startActivity(box) {
  if (!box) return;
  let rows = null;
  try {
    if (DEMO) { const n = Date.now(); rows = [['Kaito', 'dune', 'rank_chunin', 2], ['Mika', 'tide', 'duel_1', 5], ['Ren', 'pine', 'rank_genin', 26], ['Aiko', 'pine', 'boss_1', 50], ['Sora', 'tide', 'beast_tamer', 140]].map(([name, village, what, mins]) => ({ name, village, what, at: new Date(n - mins * 60000).toISOString() })); }
    else {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/recent_activity`, { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{}' });
      if (r.ok) rows = await r.json();
    }
  } catch {}
  if (!Array.isArray(rows)) return;
  const html = activityHTML(rows);
  if ((html.match(/<li>/g) || []).length < 3) return;
  box.querySelector('ul').innerHTML = html;
  box.hidden = false;
}

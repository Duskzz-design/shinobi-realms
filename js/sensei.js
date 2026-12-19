// Sensei and students (v0.39.0). Matches supabase/p80_sensei.sql.
// A Genin asks a Jonin to be their sensei; the Jonin (up to 3 students) accepts. Each day the student takes a lesson (XP) and the
// sensei earns ryo; when the student becomes a Chunin they graduate and both are paid.
import * as net from './net.js?v=317a104';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function toast(msg, kind = 'err') { const t = h(`<div class="toast ${kind}">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), 3500); }
export const LESSON_RYO = 300, GRAD_STUDENT_RYO = 1000, GRAD_SENSEI_RYO = 4000, STUDENT_CAP = 3, GRAD_CAP = 5;

// at game start: pay out a graduation if the student has just become a Chunin
export async function runSensei(char, { queueModal, onRyo }) {
  try {
    const c = await net.senseiCheck();
    if (c && c.graduated) {
      if (typeof c.total === 'number') onRyo(c.total);
      queueModal(`<div class="dp-ico">🎓</div><h3>You graduated!</h3>
        <p>You became a Chunin, so your time as a student of <b>${esc(c.sensei || 'your sensei')}</b> is complete.</p>
        <p>You got <b>💰 ${c.ryo.toLocaleString('en-GB')} ryo</b>${c.sensei_paid ? `, and ${esc(c.sensei)} got ${GRAD_SENSEI_RYO.toLocaleString('en-GB')} ryo` : ''}.</p>`);
    }
  } catch {}
}

// Menu → Sensei
export function openSensei(root, char, { onChange } = {}) {
  const el = h(`<div class="ov board-wrap"><div class="scroll board shop invite sensei"><h3>🎓 Sensei and students</h3><div class="iv-body"><p class="sub">Loading…</p></div><button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const body = el.querySelector('.iv-body');
  const run = async (fn, ...args) => { try { const r = await fn(...args); return r; } catch (e) { toast(e.message || 'That did not work.'); return null; } };
  const draw = (s) => {
    if (!s) { body.innerHTML = '<p class="sub">Could not load this screen.</p>'; return; }
    const how = `<ol class="iv-how"><li>A <b>Genin</b> asks a <b>Jonin</b> by name to be their sensei. The Jonin can have ${STUDENT_CAP} students.</li>
      <li>While they are a student, <b>mission wins give +10% XP</b>, and the sensei earns <b>💰 25 ryo</b> for each one (within the student's 10 full-reward missions a day).</li>
      <li>Every day the student takes a <b>lesson</b> for bonus XP, and the sensei earns <b>💰 ${LESSON_RYO} ryo</b>.</li>
      <li>When the student becomes a <b>Chunin</b> they graduate: the student gets <b>💰 ${GRAD_STUDENT_RYO.toLocaleString('en-GB')}</b> and the sensei <b>💰 ${GRAD_SENSEI_RYO.toLocaleString('en-GB')}</b> (for up to ${GRAD_CAP} graduates).</li></ol>`;
    if (s.rank === 'Jonin') {
      const st = s.students || [], rq = s.requests || [];
      body.innerHTML = `<p>As a Jonin you can teach up to ${STUDENT_CAP} Genin.</p>${how}
        <h4>Requests (${rq.length})</h4>
        ${rq.length ? `<div class="iv-list">${rq.map((r) => `<div class="iv-f"><b>${esc(r.name)}</b><small>Lv ${r.level}</small><span style="margin-left:auto"><button class="btn primary small" data-yes="${esc(r.name)}">Accept</button> <button class="btn ghost small" data-no="${esc(r.name)}">Decline</button></span></div>`).join('')}</div>` : '<p class="sub">No Genin have asked you yet. Tell a friend your ninja name.</p>'}
        <h4>Your students (${st.length}/${STUDENT_CAP})${s.grads ? ` · ${s.grads} graduated` : ''}</h4>
        ${st.length ? `<div class="iv-list">${st.map((r) => `<div class="iv-f"><b>${esc(r.name)}</b><small>Lv ${r.level} · ${esc(r.rank)}</small><i>${r.lesson_done ? '✅ Lesson today' : '⏳ No lesson yet'}</i><button class="btn ghost small" data-no="${esc(r.name)}" aria-label="Dismiss ${esc(r.name)}">Dismiss</button></div>`).join('')}</div>` : '<p class="sub">No students yet.</p>'}`;
    } else if (s.rank === 'Genin') {
      if (s.trial) { body.innerHTML = `<p>Save your ninja (free) to find a sensei.</p>${how}`; }
      else if (s.sensei) {
        body.innerHTML = `<p>Your sensei is <b>${esc(s.sensei.name)}</b> (Level ${s.sensei.level}).</p>${how}
          <button class="btn primary" data-lesson ${s.lesson_done ? 'disabled' : ''}>${s.lesson_done ? '✅ Lesson done today' : `📖 Take today's lesson (+${s.lesson_xp} XP)`}</button>
          <p class="sub">Reach <b>Chunin</b> to graduate and collect your reward.</p>
          <button class="btn ghost small" data-leave>Leave my sensei</button>`;
      } else if (s.asked) {
        body.innerHTML = `<p>You asked <b>${esc(s.asked)}</b> to be your sensei. Waiting for an answer.</p>${how}<button class="btn ghost small" data-leave>Cancel the request</button>`;
      } else {
        body.innerHTML = `<p>Ask a Jonin to teach you.</p>${how}
          <label class="iv-lab" for="snName">Jonin's ninja name</label>
          <div class="iv-link"><input id="snName" maxlength="16" placeholder="Name of a Jonin"><button class="btn primary" data-ask>Ask</button></div>`;
      }
    } else {
      body.innerHTML = `<p>${s.rank === 'Chunin' ? 'You are past your student days. Become a <b>Jonin</b> to teach Genin of your own.' : 'Once you are a <b>Genin</b> you can ask a Jonin to be your sensei.'}</p>${how}`;
    }
    body.querySelectorAll('[data-yes]').forEach((b) => b.onclick = async () => draw(await run(net.senseiAnswer, b.dataset.yes, true) || s));
    body.querySelectorAll('[data-no]').forEach((b) => b.onclick = async () => draw(await run(net.senseiAnswer, b.dataset.no, false) || s));
    body.querySelector('[data-leave]')?.addEventListener('click', async () => draw(await run(net.senseiLeave) || s));
    body.querySelector('[data-ask]')?.addEventListener('click', async () => {
      const n = body.querySelector('#snName').value.trim(); if (!n) return;
      const r = await run(net.senseiRequest, n); if (r) { toast('Request sent.', 'ok'); draw(r); }
    });
    body.querySelector('[data-lesson]')?.addEventListener('click', async () => {
      const r = await run(net.senseiLesson); if (!r) return;
      toast(`Lesson done: +${r.lesson.xp} XP${r.lesson.leveled ? ' and a new level!' : ''}`, 'ok');
      if (r.xp != null) { char.xp = r.xp; char.level = r.level ?? char.level; }
      onChange?.(); draw(await run(net.senseiStatus) || s);
    });
  };
  (async () => { try { draw(await net.senseiStatus()); } catch (e) { body.innerHTML = `<p class="sub">Sensei lessons aren't open on this server yet.</p>`; } })();
}

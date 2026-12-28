// THE CHECK GATE: an automatic play-through of the TEST site at PC and phone size.
//
// It signs in as test ninjas, opens every village building, plays a mission-style fight, plays a war duel between two
// ninjas, and prints a plain list of what PASSED, what FAILED and what was NOT CHECKED. Test site only: it refuses to
// run against shinobirealms.com.
//
//   cd /opt/node-tools && node /path/to/repo/tools/gate/gate.mjs            (both sizes, everything)
//   node tools/gate/gate.mjs --sizes phone --only village,buildings          (a quick run)
//   node tools/gate/gate.mjs --out /mnt/project-files/claude/reports/2026-12-26-gate
//
// Needs: Playwright (it is found in /opt/node-tools), the private tester word (env SR_TESTER_LINK, or the one-line file
// /mnt/project-files/claude/test-gate/tester-link.txt; the word is never kept in this public repo), and the proxy
// (HTTPS_PROXY is read automatically). See docs/CHECK-GATE.md.
// Exit code: 0 = nothing failed, 1 = something failed, 2 = could not start.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const require = createRequire(import.meta.url);
let chromium;
for (const base of [process.cwd(), '/opt/node-tools', path.dirname(fileURLToPath(import.meta.url))]) {
  try { ({ chromium } = require(require.resolve('playwright', { paths: [base] }))); break; } catch {}
}
if (!chromium) { console.error('Playwright not found. Run from /opt/node-tools or install it.'); process.exit(2); }

// ---------- options ----------
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const SITE = (arg('site', 'https://test.shinobirealms.com')).replace(/\/$/, '');
if (!/test\.shinobirealms\.com|localhost|127\.0\.0\.1/.test(SITE)) { console.error('The gate only runs against the TEST site.'); process.exit(2); }
const SIZES = (arg('sizes', 'pc,phone')).split(',');
const ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const OUT = arg('out', `/tmp/gate-${new Date().toISOString().slice(0, 10)}`);
const STATE_DIR = arg('state', '/mnt/project-files/claude/test-gate/state');
const REUSE = process.argv.includes('--reuse'); // default: a brand-new test ninja every run (same start every time)
fs.mkdirSync(OUT, { recursive: true });
let LINK = process.env.SR_TESTER_LINK || '';
if (!LINK) { try { LINK = fs.readFileSync('/mnt/project-files/claude/test-gate/tester-link.txt', 'utf8').trim(); } catch {} }
if (!LINK) { console.error('No tester word. Set SR_TESTER_LINK or write it to /mnt/project-files/claude/test-gate/tester-link.txt'); process.exit(2); }
LINK = LINK.replace(/^.*\?/, '').replace(/&.*$/, ''); // accept the full link or just the word
const URL_ = `${SITE}/play/?${LINK}&netdebug`;
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;

const SIZE = { pc: { width: 1280, height: 800 }, phone: { width: 390, height: 780 } };
const results = []; // { size, stage, status: pass|fail|skip, note }
const rec = (size, stage, status, note = '') => { results.push({ size, stage, status, note }); console.log(`${status.toUpperCase().padEnd(5)} [${size}] ${stage}${note ? ' - ' + note : ''}`); };
const want = (s) => !ONLY || ONLY.includes(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const IGNORE_ERR = /play\.google\.com|turnstile|challenges\.cloudflare|googletagmanager|favicon|net::ERR_|Failed to load resource|accounts\.google|gsi|Access to (font|script) at .https:\/\/cdn\.jsdelivr/i; // the font one is the test container proxy dropping the CORS header sometimes; the real server sends it

// ---------- browser helpers ----------
async function newNinjaPage(browser, size, key) {
  const f = path.join(STATE_DIR, `${key}.json`);
  let saved = null; if (REUSE) try { saved = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  const opts = { viewport: SIZE[size], ignoreHTTPSErrors: true, storageState: saved && saved.storage ? saved.storage : undefined };
  if (size === 'phone') Object.assign(opts, { isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  const ctx = await browser.newContext(opts);
  // The container's proxy sometimes drops jsdelivr (game library + fonts) without the CORS header, which is not a game bug.
  // Serve those files from a small cache filled with curl so the check measures the game, not the proxy.
  await ctx.route('https://cdn.jsdelivr.net/**', (route) => {
    try {
      const u = route.request().url(), f = path.join('/tmp/gate-cdn-cache', Buffer.from(u).toString('hex').slice(-60));
      fs.mkdirSync('/tmp/gate-cdn-cache', { recursive: true });
      if (!fs.existsSync(f)) execFileSync('curl', ['-sfL', '--retry', '4', '-o', f, u], { timeout: 60000 });
      route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*', 'content-type': u.endsWith('.js') ? 'application/javascript' : u.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream' } });
    } catch { route.continue(); }
  });
  if (saved && saved.session) await ctx.addInitScript((s) => { try { if (!sessionStorage.getItem('sr-tester')) sessionStorage.setItem('sr-tester', s); } catch {} }, saved.session);
  const page = await ctx.newPage();
  page.errs = [];
  page.on('pageerror', (e) => page.errs.push('page error: ' + e.message.slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORE_ERR.test(m.text())) page.errs.push('console: ' + m.text().slice(0, 160)); });
  page.on('response', async (r) => {
    const st = r.status(); if (st < 400) return;
    const u = r.url(); if (IGNORE_ERR.test(u) || /google|cloudflare|gstatic|favicon/.test(u)) return;
    let body = ''; try { body = (await r.text()).replace(/\s+/g, ' ').slice(0, 110); } catch {}
    let sent = ''; try { sent = (r.request().postData() || '').replace(/\s+/g, ' ').slice(0, 90); } catch {}
    page.errs.push(`server said ${st} (sent ${sent}) to ${u.replace(/^https:\/\/[^/]+/, '').replace(/\?.*/, '')} ${body}`);
  });
  return { ctx, page, key, file: f };
}
async function saveState(n) {
  if (!REUSE) return;
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    const session = await n.page.evaluate(() => sessionStorage.getItem('sr-tester')).catch(() => null);
    fs.writeFileSync(n.file, JSON.stringify({ storage: await n.ctx.storageState(), session }));
  } catch {}
}
const shot = async (p, name) => { try { await p.screenshot({ path: path.join(OUT, name + '.png') }); } catch {} };
const visible = (p, sel) => p.locator(sel).first().isVisible().catch(() => false);
const takeErrs = (p) => { const e = p.errs.splice(0); return e; };

// sign in as a guest ninja (new, or the saved one) and enter the village
async function enterVillage(n, village = 'Hidden Pine') {
  // the container's proxy sometimes drops a script or font download, so the game never starts: try the sign-in up to 3 times
  let last; for (let a = 0; a < 3; a++) { try { return await enterVillageOnce(n, village); } catch (e) { last = e; await sleep(2000); } } throw last;
}
async function enterVillageOnce(n, village = 'Hidden Pine') {
  const p = n.page;
  await p.goto(URL_, { waitUntil: 'domcontentloaded' });
  const t0 = Date.now(); let tries = 0, reloads = 0;
  while (Date.now() - t0 < 45000) {
    if (await p.evaluate(() => !!window.__game).catch(() => false)) break;
    if (await visible(p, '#enter')) { await p.click('#enter').catch(() => {}); await sleep(1500); continue; }
    if (await visible(p, '#name')) {
      await p.fill('#name', 'Gate' + Math.floor(Math.random() * 9000 + 1000));
      await p.locator(`button:has-text("${village}")`).first().click();
      await p.click('#go'); await sleep(2500); continue;
    }
    if (await visible(p, '#guest') && tries++ < 3) { await p.click('#guest').catch(() => {}); await sleep(2000); continue; }
    // the test host's proxy sometimes drops the Supabase script: if no sign-in control showed up after 12 s, load the page again
    if (reloads < 4 && Date.now() - t0 > 6000 * (reloads + 1) && await p.evaluate(() => typeof window.supabase === 'undefined').catch(() => false)) { reloads++; await p.goto(URL_, { waitUntil: 'domcontentloaded' }).catch(() => {}); continue; }
    await sleep(700);
  }
  await p.waitForFunction(() => !!window.__game, null, { timeout: 8000 });
  await sleep(1500);
  await dismissPopups(p);
  await saveState(n);
}
async function dismissPopups(p) {
  for (let i = 0; i < 6; i++) {
    const ok = p.locator('.modal [data-close]:visible, .modal button:visible:text-is("OK")').first();
    if (await ok.count() === 0) break;
    await ok.click({ timeout: 2000 }).catch(() => {}); await sleep(500);
  }
}
// close whatever window is open
async function closeAll(p) {
  for (let i = 0; i < 6; i++) {
    await dismissPopups(p);
    const has = await p.evaluate(() => !!document.querySelector('#app .ov, .ov'));
    if (!has) return true;
    const b = p.locator('.ov [data-x]:visible, .ov [data-close]:visible, .ov button:visible:text-matches("^(✕|×|X|Close|Leave|Back|Back to village|Done|OK)$", "i")').first();
    if (await b.count()) await b.click({ timeout: 2500, force: true }).catch(() => {}); else await p.keyboard.press('Escape');
    await sleep(500);
  }
  return !(await p.evaluate(() => !!document.querySelector('.ov')));
}
// phone layout: anything of the open window sticking out past the screen edge, or sideways page scroll
async function layoutProblems(p, size) {
  return p.evaluate(({ size }) => {
    const W = innerWidth, out = [];
    const root = document.querySelector('.ov:last-of-type') || document.querySelector('.ov');
    if (document.documentElement.scrollWidth > W + 2) out.push(`page scrolls sideways (${document.documentElement.scrollWidth}px on a ${W}px screen)`);
    if (root) {
      for (const e of root.querySelectorAll('button,input,select,h3,.btn')) {
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
        const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        let clipped = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if ((o === 'auto' || o === 'scroll' || o === 'hidden') && a.scrollWidth > a.clientWidth + 2 && a.getBoundingClientRect().right <= W + 2) { clipped = true; break; } }
        if (!clipped && (r.right > W + 3 || r.left < -3)) out.push(`"${(e.innerText || e.id || e.tagName).trim().slice(0, 24)}" sticks out of the screen (${Math.round(r.left)}..${Math.round(r.right)} of ${W})`);
        if (out.length > 4) break;
      }
    }
    return out;
  }, { size });
}

// ---------- fight driver ----------
// plays the open fight with the game's own AI until the result window shows; returns 'won' | 'lost' | 'timeout'
async function playFight(p, label, maxMs = 150000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const res = await p.evaluate(() => {
      const r = document.querySelector('.b-result'); if (r) return { done: true, won: !!r.querySelector('h3.win') };
      const h = window.__hx; if (!h || h.busy) return {};
      try { const e = h.eng; if (e.status !== 'active' || e.side !== h.MY) return {}; const a = h.G.aiChoose(e, h.MY); (window.__gateActs = window.__gateActs || []).push(JSON.stringify(a)); h.send(a || { t: 'end' }); } catch (err) { return { err: String(err).slice(0, 100) }; }
      return {};
    }).catch(() => ({}));
    if (res.done) { return res.won ? 'won' : 'lost'; }
    if (process.env.GATE_DEBUG) console.log(label, JSON.stringify(await p.evaluate(() => { const h = window.__hx; if (!h) return null; const e = h.eng; return { side: e.side, MY: h.MY, turn: e.turn, st: e.status, busy: h.busy, ap: e.units[h.MY] && e.units[h.MY].ap, acts: (window.__gateActs || []).slice(-3) }; }).catch(() => 'x')));
    await sleep(700);
  }
  return 'timeout';
}

// ---------- stages ----------
async function stageFront(browser, size) {
  const n = await newNinjaPage(browser, size, 'front');
  const p = n.page;
  try {
    await p.goto(URL_, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#guest', { timeout: 20000 });
    await sleep(1200);
    const pr = await layoutProblems(p, size);
    await shot(p, `${size}-01-front`);
    const errs = takeErrs(p);
    rec(size, 'Front page loads and fits the screen', pr.length || errs.length ? 'fail' : 'pass', [...pr, ...errs].join('; '));
  } catch (e) { rec(size, 'Front page loads and fits the screen', 'fail', e.message.split('\n')[0]); }
  await n.ctx.close();
}

const BUILDINGS = [
  ['Academy (exam hall)', 'hall'], ['Mission Hall', 'board'], ['Tool Shop', 'shop'], ['Arena', 'arena'], ['Forge', 'forge'], ['Library', 'library'],
  ['Hospital', 'hospital'], ['Ramen shop', 'ramen'], ['Auction House', 'market'], ['Kage Tower', 'tower'], ['World Map', 'map'],
];
const GATHER = [['Mine', 'mine'], ['Hunting Grounds', 'hunt'], ['Herb Garden', 'garden']];

async function stageVillage(n, size) {
  const p = n.page;
  const errs = takeErrs(p);
  const info = await p.evaluate(() => { const c = document.querySelector('canvas'); return { canvas: !!c, w: c && c.width, menu: !!document.querySelector('#menuBtn'), train: !!document.querySelector('#trainBtn') }; });
  await shot(p, `${size}-02-village`);
  const pr = await layoutProblems(p, size);
  const ok = info.canvas && info.menu && info.train;
  rec(size, 'Sign in and enter the village', ok && !errs.length ? 'pass' : 'fail', ok ? errs.join('; ') : 'village screen is missing the picture or buttons');
  rec(size, 'Village screen fits the phone/PC screen', pr.length ? 'fail' : 'pass', pr.join('; '));
}

async function stageBuildings(n, size) {
  const p = n.page;
  const open = async (name, fn) => {
    const stage = `Building: ${name}`;
    try {
      await closeAll(p); takeErrs(p);
      await p.evaluate(fn);
      await sleep(1800);
      const info = await p.evaluate(() => { const o = document.querySelector('.ov, .modal:not([hidden])'); return o ? (o.innerText || '').trim().length : -1; });
      if (info < 8) { await shot(p, `${size}-bld-${name.replace(/\W+/g, '')}-FAIL`); rec(size, stage, 'fail', 'window did not open or was empty'); return; }
      const pr = await layoutProblems(p, size), errs = takeErrs(p);
      await shot(p, `${size}-bld-${name.replace(/\W+/g, '')}`);
      const closed = await closeAll(p);
      const bad = [...pr, ...errs, ...(closed ? [] : ['could not close the window'])];
      rec(size, stage, bad.length ? 'fail' : 'pass', bad.join('; '));
    } catch (e) { rec(size, stage, 'fail', e.message.split('\n')[0]); }
  };
  for (const [name, hook] of BUILDINGS) await open(name, `window.__game.${hook}()`);
  for (const [name, spot] of GATHER) await open(name, `window.__game.gather('${spot}')`);
}

// the walking-up-to-a-door path (what players really do): click the Mission Hall door, press the prompt
async function stageWalk(n, size) {
  const p = n.page;
  try {
    await closeAll(p);
    const ok = await p.evaluate(() => { const g = window.__game; const sp = g.me; return !!g.click && !!sp; });
    if (!ok) { rec(size, 'Walk to a door and open it', 'skip', 'test hooks missing'); return; }
    await p.evaluate(() => window.__game.click(37 * 16 * 4 / 4, 14 * 16)); // somewhere on the road; just proves walking does not crash
    await sleep(2500);
    const errs = takeErrs(p);
    await shot(p, `${size}-03-walked`);
    rec(size, 'Walk across the village', errs.length ? 'fail' : 'pass', errs.join('; '));
  } catch (e) { rec(size, 'Walk across the village', 'fail', e.message.split('\n')[0]); }
}

async function stageTrainMine(n, size) {
  const p = n.page;
  try {
    await closeAll(p); takeErrs(p);
    const t = p.locator('#trainBtn'); await t.click({ timeout: 4000 }); await sleep(1500);
    const txt = await p.evaluate(() => (document.querySelector('.ov, .modal:not([hidden])')?.innerText || '').slice(0, 200));
    await shot(p, `${size}-04-train`);
    const errs = takeErrs(p); await closeAll(p);
    rec(size, 'Train window opens', txt.length > 5 && !errs.length ? 'pass' : 'fail', errs.join('; ') || (txt.length > 5 ? '' : 'empty'));
  } catch (e) { rec(size, 'Train window opens', 'fail', e.message.split('\n')[0]); }
}

// a fight: a lesson fight from the Academy is always available to a new ninja; a mission if the ninja is Genin or higher
async function stageFight(n, size, only = null) {
  const p = n.page;
  for (const [stage, fn] of [['Mission fight', null], ['Academy lesson fight', "window.__game.lesson('l1')"]].filter(([st]) => !only || st.startsWith(only))) {
    try {
      await closeAll(p); takeErrs(p);
      let how = '';
      if (!fn) {
        // open the board and press the first mission that is not locked
        await p.evaluate(() => window.__game.board()); await sleep(1500);
        const card = p.locator('.ov .mlist .mcard:not(.locked):not(.bdone)').first();
        if (!(await card.count())) { rec(size, stage, 'skip', 'no open mission card found (ninja may be too low a rank; see docs/CHECK-GATE.md "Test ninjas")'); await closeAll(p); continue; }
        await card.click({ timeout: 4000 }); await sleep(1500);
        
      } else { await p.evaluate(fn); await sleep(2000); }
      // loadout screen: press the ready button if it shows
      for (let i = 0; i < 3; i++) {
        if (await p.evaluate(() => !!window.__hx)) break;
        const sk = p.locator('button:visible:text-is("Skip"), [role=button]:visible:text-is("Skip"), span:visible:text-is("Skip"), a:visible:text-is("Skip")').first();
        if (await sk.count()) { await sk.click({ timeout: 2000 }).catch(() => {}); await sleep(800); }
        const rd = p.locator('[data-go]:visible, button:visible:has-text("Ready, fight now")').first();
        if (await rd.count()) { await rd.click({ timeout: 3000, force: true }).catch(() => {}); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Ready, fight now/.test(x.textContent)); if (b) b.click(); }).catch(() => {}); await sleep(2500); } else await sleep(1500);
      }
      if (!(await p.evaluate(() => !!window.__hx))) { await shot(p, `${size}-fight-${stage.split(' ')[0]}-FAIL`); rec(size, stage, 'fail', 'the fight board did not open'); await closeAll(p); continue; }
      await sleep(1200);
      await shot(p, `${size}-05-fight-start-${stage.split(' ')[0]}`);
      const pr = await layoutProblems(p, size);
      const r = await playFight(p, stage);
      await shot(p, `${size}-06-fight-end-${stage.split(' ')[0]}`);
      const errs = takeErrs(p);
      const notes = [...pr.map((x) => 'layout: ' + x), ...errs];
      if (r === 'timeout') notes.push('fight did not finish in time');
      rec(size, `${stage} (play to the end, ${r})`, notes.length ? 'fail' : 'pass', notes.join('; '));
      const back = p.locator('.b-result button:visible').first(); if (await back.count()) await back.click({ timeout: 3000 }).catch(() => {});
      await sleep(1500); await closeAll(p);
      await p.evaluate(() => { try { delete window.__hx; } catch { window.__hx = null; } });
    } catch (e) { rec(size, stage, 'fail', e.message.split('\n')[0]); await closeAll(p).catch(() => {}); }
  }
}

// test-only helper (see docs/CHECK-GATE.md): raises a "Gate…" test ninja to Genin level 10 so it may duel; then reloads the village
async function boost(n, village, rank = 'Genin', level = 10) {
  const r = await n.page.evaluate(async ([rank, level]) => {
    const tag = (document.querySelector('script[type=module]').src.match(/\?v=([^&]+)/) || [])[1];
    const m = await import('/js/net.js?v=' + tag);
    const { error } = await m.client().rpc('gate_boost', { p_rank: rank, p_level: level });
    return error ? error.message : 'ok';
  }, [rank, level]).catch((e) => e.message);
  if (r !== 'ok') throw new Error('could not raise the test ninja to Genin: ' + r);
  await enterVillage(n, village);
}

// war duel: two ninjas from the two sides of a test war meet on the war field and one ambushes the other
async function stageWar(browser, size) {
  const A = await newNinjaPage(browser, size, 'warA'), B = await newNinjaPage(browser, size, 'warB');
  const stage = 'War duel (two ninjas, ambush, fight to the end)';
  try {
    await enterVillage(A, 'Hidden Pine'); await enterVillage(B, 'Hidden Ember');
    await boost(A, 'Hidden Pine'); await boost(B, 'Hidden Ember');
    const war = await A.page.evaluate(async () => { const g = window.__game; const m = await import(document.querySelector('script[type=module]').src.replace(/main\.js.*/, 'net.js') + '?v=' + (document.querySelector('script[type=module]').src.match(/\?v=([^&]+)/) || [])[1]).catch(() => null); if (!m) return null; try { const v = await m.villageInfo(); const t = v.territories.find((x) => x.war); return t ? { id: t.id, war: t.war.id, att: t.war.attacker, def: t.war.defender } : null; } catch (e) { return { err: e.message }; } });
    if (!war || war.err || !war.id) { rec(size, stage, 'skip', 'no active war on the test site (add one with the SQL in docs/CHECK-GATE.md)'); return; }
    const myV = await A.page.evaluate(() => window.__game.char.village), bV = await B.page.evaluate(() => window.__game.char.village);
    if (myV === bV) { rec(size, stage, 'skip', 'both ninjas are in the same village'); return; }
    // the attacker's ninja must be of the attacking village and the other of the defending one
    const [att, def] = myV === war.att ? [A, B] : [B, A];
    for (const x of [att, def]) { await x.page.evaluate((id) => window.__game.war(id), war.id); }
    await sleep(6000);
    await shot(att.page, `${size}-07-war-field-attacker`); await shot(def.page, `${size}-07-war-field-defender`);
    const defId = await def.page.evaluate(() => window.__game.char.user_id), defName = await def.page.evaluate(() => window.__game.char.name);
    await att.page.evaluate(([id, name, w]) => window.__game.duels.challenge({ id, name }, 'war', w), [defId, defName, war.war]);
    await sleep(2500);
    const toast = await att.page.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.innerText).join(' / ')).catch(() => '');
    // both get the "choose your jutsu" window; press ready on both
    for (const x of [att, def]) {
      for (let i = 0; i < 8; i++) {
        const clicked = await x.page.evaluate(() => { const b = [...document.querySelectorAll('[data-go]')].find((e) => e.offsetParent && !e.disabled); if (b) { b.click(); return true; } return false; }).catch(() => false);
        if (clicked) break; await sleep(1000);
      }
    }
    let up = false; for (let i = 0; i < 90 && !up; i++) { up = (await att.page.evaluate(() => !!window.__hx).catch(() => false)) && (await def.page.evaluate(() => !!window.__hx).catch(() => false)); if (!up) await sleep(1000); }
    if (!up) { await shot(att.page, `${size}-07-war-FAIL-a`); await shot(def.page, `${size}-07-war-FAIL-b`); rec(size, stage, 'fail', 'the duel screen did not open for both ninjas' + (toast ? ` (game said: ${toast})` : '')); return; }
    await shot(att.page, `${size}-08-war-duel-start`);
    const [ra, rb] = await Promise.all([playFight(att.page, 'a', 420000), playFight(def.page, 'b', 420000)]);
    await shot(att.page, `${size}-09-war-duel-end`);
    const errs = [...takeErrs(att.page), ...takeErrs(def.page)].filter((e) => !/duel moved on|Wait for your turn|is recharging|[Nn]ot enough|This (fight|duel) is over/.test(e)); // those two are the test driver racing the other ninja, not game bugs
    const ok = ra !== 'timeout' && rb !== 'timeout' && ra !== rb && !errs.length;
    rec(size, stage, ok ? 'pass' : 'fail', `attacker ${ra}, defender ${rb}${errs.length ? '; ' + errs.join('; ') : ''}`);
  } catch (e) { rec(size, stage, 'fail', e.message.split('\n')[0]); }
  await A.ctx.close().catch(() => {}); await B.ctx.close().catch(() => {});
}

// healing skill (v0.63.2): a hurt ninja of the village (loses health in a mission fight) is healed with chakra by a second Genin of the same village at the Hospital
async function stageHeal(browser, size) {
  const stage = 'Healing skill (heal another ninja of the village with chakra)';
  const v = await newNinjaPage(browser, size, 'patient');
  const n = await newNinjaPage(browser, size, 'healer');
  try {
    await enterVillage(v); await boost(v, 'Hidden Pine');
    await enterVillage(n); await boost(n, 'Hidden Pine');
    const vp = v.page;
    const before = results.length;
    await stageFight(v, size, 'Mission'); results.splice(before);
    await closeAll(vp); takeErrs(vp);
    const p = n.page;
    await p.evaluate(() => window.__game.hospital()); await sleep(2500);
    const btn = p.locator('[data-patient]').first();
    await shot(p, `${size}-10-heal-before`);
    if (!(await btn.count())) { rec(size, stage, 'skip', 'nobody hurt in the village to heal (the patient may have been unhurt)'); await closeAll(p); await v.ctx.close().catch(() => {}); await n.ctx.close().catch(() => {}); return; }
    if (await p.locator('[data-selfheal]').count()) throw new Error('a "heal myself" button is still there');
    let toast = '';
    const cnt = await p.locator('[data-patient]').count();
    for (let i = 0; i < Math.min(cnt, 4); i++) { // another test ninja may be in a fight right now: try the next one
      const b2 = p.locator('[data-patient]').nth(i); if (await b2.isDisabled()) continue;
      await b2.click(); await sleep(2000);
      toast = await p.evaluate(() => (document.querySelector('.toast') || {}).textContent || '');
      if (/^Healed /.test(toast)) break; takeErrs(p); await sleep(3200);
    }
    await shot(p, `${size}-11-heal-after`);
    const errs = takeErrs(p);
    const ok = /Healed .* for \d+ health/.test(toast) && !errs.length;
    rec(size, stage, ok ? 'pass' : 'fail', ok ? toast : `toast "${toast}" ${errs.join('; ')}`);
    await closeAll(p);
  } catch (e) { rec(size, stage, 'fail', e.message.split('\n')[0]); }
  await v.ctx.close().catch(() => {}); await n.ctx.close().catch(() => {});
}

// Focused Training (v0.64.0): a Chunin's first 20 trainings a day give 4x XP; the Train window says how many are left
async function stageFocus(browser, size) {
  const stage = 'Focused training (Chunin, 4x XP)';
  const n = await newNinjaPage(browser, size, 'focus');
  try {
    await enterVillage(n); await boost(n, 'Hidden Pine', 'Chunin', 16);
    const p = n.page; await sleep(3500);
    for (let i = 0; i < 3; i++) { const ok = p.getByRole('button', { name: 'OK', exact: true }).locator('visible=true').first(); if (await ok.count()) { await ok.click().catch(() => {}); await sleep(800); } }
    await closeAll(p); takeErrs(p);
    await p.locator('#trainBtn').click({ timeout: 4000 }); await sleep(2000);
    const before = await p.evaluate(() => (document.querySelector('.txp.focus')?.innerText || ''));
    await shot(p, `${size}-12-focus-before`);
    await p.locator('[data-s="strength"][data-n="99"]').click({ timeout: 4000 }); await sleep(2500);
    const toast = await p.evaluate(() => [...document.querySelectorAll('.toast, #toast, .toasts *')].map((e) => e.innerText).join(' '));
    const after = await p.evaluate(() => (document.querySelector('.txp.focus')?.innerText || ''));
    await shot(p, `${size}-13-focus-after`);
    const errs = takeErrs(p);
    const b = +(before.match(/(\d+) session/) || [])[1], a = +(after.match(/(\d+) session/) || [])[1];
    const ok = b === 20 && a < b && /focused/i.test(toast) && !errs.length;
    rec(size, stage, ok ? 'pass' : 'fail', ok ? `${b} sessions left before, ${a} after; ${toast.slice(0, 80)}` : `before "${before}" after "${after}" toast "${toast}" ${errs.join('; ')}`);
    await closeAll(p);
  } catch (e) { await shot(n.page, `${size}-14-focus-fail`).catch(() => {}); rec(size, stage, 'fail', e.message.split('\n')[0]); }
  await n.ctx.close().catch(() => {});
}

// ---------- main ----------
const browser = await chromium.launch({ proxy });
for (const size of SIZES) {
  console.log(`\n=== ${size.toUpperCase()} (${SIZE[size].width}x${SIZE[size].height}) on ${SITE} ===`);
  if (want('front')) await stageFront(browser, size);
  let n = null;
  try { n = await newNinjaPage(browser, size, 'main'); await enterVillage(n); } catch (e) { rec(size, 'Sign in and enter the village', 'fail', e.message.split('\n')[0]); }
  if (n) {
    if (want('village')) await stageVillage(n, size);
    if (want('buildings')) await stageBuildings(n, size);
    if (want('walk')) await stageWalk(n, size);
    if (want('train')) await stageTrainMine(n, size);
    if (want('fight')) await stageFight(n, size);
    await saveState(n); await n.ctx.close();
  }
  if (want('heal')) await stageHeal(browser, size);
  if (want('focus')) await stageFocus(browser, size);
  if (want('war')) await stageWar(browser, size);
}
await browser.close();

// ---------- report ----------
const count = (s) => results.filter((r) => r.status === s).length;
const lines = [`# Check gate report`, ``, `Site: ${SITE}  |  Sizes: ${SIZES.join(', ')}  |  Run: ${new Date().toISOString()}`, ``,
  `**PASSED ${count('pass')}  ·  FAILED ${count('fail')}  ·  NOT CHECKED ${count('skip')}**`, ``,
  `Always NOT checked by this gate: a real iPhone/Safari (this is Chrome with a phone-sized screen), sound, and the live site.`, ``,
  `| Size | Check | Result | Note |`, `|---|---|---|---|`,
  ...results.map((r) => `| ${r.size} | ${r.stage} | ${{ pass: 'PASS', fail: '**FAIL**', skip: 'not checked' }[r.status]} | ${r.note.replace(/\|/g, '/')} |`)];
fs.writeFileSync(path.join(OUT, 'report.md'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(results, null, 1));
console.log(`\nPASSED ${count('pass')}  FAILED ${count('fail')}  NOT CHECKED ${count('skip')}  -> ${OUT}/report.md`);
process.exit(count('fail') ? 1 : 0);

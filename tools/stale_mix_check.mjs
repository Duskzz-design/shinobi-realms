// Stale-mix check: proves a player whose browser holds a mix of old and new game files still works.
//
// Why it exists (21 Dec 2026): the website tags every file reference with ?v=<commit>, but GitHub Pages ignores
// the tag and serves the NEWEST file for any tag. A player whose browser kept an old main.js (open tab, cache)
// then loaded other files whose code points at a NEWER ?v. The browser treated net.js?v=OLD and net.js?v=NEW as
// two separate copies; only one was started, so the other had no server connection and every Train / Mine
// click failed with "null is not an object (evaluating 'sb.rpc')". No normal test opens the site that way.
//
// Usage (needs Playwright, e.g. from /opt/node-tools; no login needed):
//   node tools/stale_mix_check.mjs https://test.shinobirealms.com
//   node tools/stale_mix_check.mjs https://shinobirealms.com        (look-only: it never signs in or writes)
// Exit code 0 = pass, 1 = fail.
import { chromium } from 'playwright';
const base = (process.argv[2] || 'https://test.shinobirealms.com').replace(/\/$/, '');
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
const b = await chromium.launch({ proxy });
const p = await (await b.newContext({ ignoreHTTPSErrors: true })).newPage();
await p.goto(`${base}/play/`);
await p.waitForTimeout(3000);
const res = await p.evaluate(async () => {
  const cur = document.querySelector('script[type=module]').src.match(/\?v=([^&]+)/);
  const tag = cur ? cur[1] : 'x';
  const a = await import(`/js/net.js?v=${tag}`);
  const stale = await import(`/js/net.js?v=stale-${Date.now()}`); // what a player with an old cached page loads
  let err = null;
  try { await stale.heartbeat(); } catch (e) { err = e.message; }
  return { current: !!a.client(), staleCopy: !!stale.client(), err };
});
// bundled play page (since v0.70.3): the game file and every file it names must be there
const html = await (await fetch(`${base}/play/`)).text();
const appRef = (html.match(/src="\.\.\/js\/(app\.js[^"]*)"/) || [])[1];
let bundleErr = null;
if (!appRef) bundleErr = 'play page does not load js/app.js';
else {
  const appSrc = await (await fetch(`${base}/js/${appRef}`)).text();
  for (const m of new Set([...appSrc.matchAll(/"\.\/(c-[A-Za-z0-9_-]+\.js\?v=[^"]+)"/g)].map((x) => x[1]))) {
    const r = await fetch(`${base}/js/${m}`);
    if (!r.ok) bundleErr = `missing file ${m} (${r.status})`;
  }
}
res.bundle = bundleErr || 'ok';
await b.close();
const ok = res.current && res.staleCopy && res.bundle === 'ok';
console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(res));
if (!ok) console.log('A copy of net.js loaded under an older ?v= tag has no server connection: players with a stale browser cache get "null is not an object (evaluating \'sb.rpc\')".');
process.exit(ok ? 0 : 1);

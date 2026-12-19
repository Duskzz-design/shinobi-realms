// Landing page: the animated title scene, winter snow, pixel icons, "Continue" for returning players,
// and the marketing-link source (?src=...) kept for when the ninja is made in /play/.
  import { startTitleScene } from './scene.js?v=317a104';
  import { startPixify } from './pixemoji.js?v=317a104';
  import { captureSource, tidyAddress } from './source.js?v=317a104';
  import { startActivity } from './activity.js?v=317a104';
  captureSource(); // before the invite code tidies the address, so ?invite=...&src=share links keep their source
  // v0.23.0: remember an invite link (?invite=<ninja name>) for when the new ninja is made in /play/
  try { const v = new URLSearchParams(location.search).get('invite'); if (v && /^[A-Za-z0-9_ ]{3,16}$/.test(v)) { localStorage.setItem('sr_invite', JSON.stringify({ name: v, at: Date.now() })); history.replaceState(null, '', location.pathname); } } catch {}
  tidyAddress();
  startPixify();
  startActivity(document.getElementById('activity'));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('scene');
  if (!still) startTitleScene(cv);
  // winter launch: light pixel snow over the hero, until 7 January
  const snow = document.getElementById('snow');
  if (snow && !still && new Date() < new Date('2027-01-07')) {
    const g = snow.getContext('2d'); const S = 3; let flakes = [], w = 0, h = 0;
    const size = () => { w = Math.ceil(snow.clientWidth / S); h = Math.ceil(snow.clientHeight / S); snow.width = w; snow.height = h;
      flakes = Array.from({ length: Math.round(w * h / 900) }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 0.15 + Math.random() * 0.35, d: Math.random() * 6 })); };
    size(); addEventListener('resize', size);
    const tick = (t) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)';
      for (const f of flakes) { f.y += f.v; if (f.y > h) { f.y = -1; f.x = Math.random() * w; } g.fillRect(Math.round(f.x + Math.sin(t / 900 + f.d) * 1.5), Math.round(f.y), 1, 1); }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  // returning players: say "Continue" instead of "Play free"
  try {
    if (Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')))
      document.querySelectorAll('.cta').forEach((a) => { a.textContent = a.classList.contains('small') ? 'Continue' : '▶ Continue your ninja'; });
  } catch {}

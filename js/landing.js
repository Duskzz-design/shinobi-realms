// Landing page: the animated title scene, pixel icons, and "Continue" for returning players.
  import { startTitleScene } from './scene.js?v=6270485';
  import { startPixify } from './pixemoji.js?v=6270485';
  import { sharpenText } from './crisp.js?v=6270485';
  // v0.23.0: remember an invite link (?invite=<ninja name>) for when the new ninja is made in /play/
  try { const v = new URLSearchParams(location.search).get('invite'); if (v && /^[A-Za-z0-9_ ]{3,16}$/.test(v)) { localStorage.setItem('sr_invite', JSON.stringify({ name: v, at: Date.now() })); history.replaceState(null, '', location.pathname); } } catch {}
  startPixify();
  sharpenText();
  const cv = document.getElementById('scene');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) startTitleScene(cv);
  // returning players: say "Continue" instead of "Play free"
  try {
    if (Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')))
      document.querySelectorAll('.cta').forEach((a) => { a.textContent = a.classList.contains('small') ? 'Continue' : '▶ Continue your ninja'; });
  } catch {}

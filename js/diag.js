// Hidden "screen check" panel (v0.42.7). Open the game with ?diag=1 on the address (e.g. shinobirealms.com/play/?diag=1).
// It shows the numbers a tester needs to send with a screenshot: screen size, zoom, whether anything is wider than the
// screen, scroll position, text-box sizes. Nobody sees it unless they open the game this way. ?diag=0 switches it off again.
import { VERSION } from './version.js?v=7c09280';

const KEY = 'sr_diag';
function wanted() {
  try {
    const q = new URLSearchParams(location.search).get('diag');
    if (q === '1') localStorage.setItem(KEY, '1');
    if (q === '0') localStorage.removeItem(KEY);
    return localStorage.getItem(KEY) === '1';
  } catch { return /[?&]diag=1/.test(location.search); }
}

if (wanted()) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:rgba(0,0,0,.82);color:#9ff;font:11px/1.25 monospace;padding:4px 6px;max-height:42vh;overflow:auto;white-space:pre-wrap;-webkit-user-select:text;user-select:text;touch-action:manipulation';
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:6px;margin-bottom:3px';
  const mk = (t) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:12px monospace;padding:4px 8px;min-height:30px'; return b; };
  const bHide = mk('Hide'), bCopy = mk('Copy'), bOff = mk('Turn off');
  bar.append(bHide, bCopy, bOff);
  const out = document.createElement('div');
  box.append(bar, out);
  let hidden = false, last = '', wide = null;

  // a hidden probe that reports the phone's notch / home-bar insets
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';

  function widest() {
    const W = document.documentElement.clientWidth; let worst = null, over = 0;
    for (const el of document.body.querySelectorAll('*')) {
      if (box.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.right - W > over + 0.5) { over = r.right - W; worst = el; }
    }
    if (wide && wide !== worst) wide.style.outline = wide.dataset.dgOut || '';
    if (worst && worst !== wide) { worst.dataset.dgOut = worst.style.outline || ''; worst.style.outline = '3px solid red'; }
    wide = worst;
    return worst ? `${worst.tagName.toLowerCase()}${worst.id ? '#' + worst.id : ''}${worst.className && typeof worst.className === 'string' ? '.' + worst.className.trim().split(/\s+/).join('.') : ''} sticks out ${Math.round(over)}px` : 'nothing';
  }

  function report() {
    const vv = window.visualViewport, de = document.documentElement, se = document.scrollingElement || de;
    const cs = getComputedStyle(probe), ae = document.activeElement;
    let focus = 'none';
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) {
      const f = parseFloat(getComputedStyle(ae).fontSize), z = parseFloat(getComputedStyle(ae).zoom) || 1;
      let zz = 1; for (let p = ae.parentElement; p; p = p.parentElement) zz *= parseFloat(getComputedStyle(p).zoom) || 1;
      focus = `${ae.tagName.toLowerCase()}#${ae.id || '-'} font ${f.toFixed(1)}px, zoom on it ${z}, zoom above it ${zz.toFixed(2)}, drawn ${(f * z * zz).toFixed(1)}px`;
    }
    const lines = [
      `Shinobi Realms v${VERSION} · ${location.host}${location.pathname}`,
      `window ${innerWidth}x${innerHeight} · doc ${de.clientWidth}x${de.clientHeight} · screen ${screen.width}x${screen.height}`,
      vv ? `visualViewport ${vv.width.toFixed(0)}x${vv.height.toFixed(0)} · PAGE ZOOM ${vv.scale.toFixed(2)} (1.00 = normal) · offset ${vv.offsetLeft.toFixed(0)},${vv.offsetTop.toFixed(0)}` : 'visualViewport: not available',
      `pixel ratio ${devicePixelRatio} · standalone app: ${navigator.standalone ? 'yes' : 'no'} · orientation ${innerWidth > innerHeight ? 'landscape' : 'portrait'}`,
      `page width ${se.scrollWidth} vs screen ${de.clientWidth} → ${se.scrollWidth > de.clientWidth + 1 ? 'TOO WIDE by ' + (se.scrollWidth - de.clientWidth) : 'fits'}`,
      `page height ${se.scrollHeight} vs screen ${de.clientHeight} · scrolled ${Math.round(se.scrollTop)} (window.scrollY ${Math.round(scrollY)})`,
      `--ui ${de.style.getPropertyValue('--ui') || '?'} · body class "${document.body.className}" · bodyScroll ${Math.round(document.body.scrollTop)} appScroll ${Math.round((document.getElementById('app') || {}).scrollTop || 0)}`,
      `notch insets top ${cs.paddingTop} bottom ${cs.paddingBottom} left ${cs.paddingLeft} right ${cs.paddingRight}`,
      `selected text box: ${focus}`,
      `widest thing: ${widest()}`,
      `browser: ${navigator.userAgent}`,
    ];
    return lines.join('\n');
  }

  function tick() {
    last = report();
    if (!hidden) { out.textContent = last; }
  }
  bHide.onclick = () => { hidden = !hidden; out.style.display = hidden ? 'none' : ''; bHide.textContent = hidden ? 'Show' : 'Hide'; };
  bCopy.onclick = () => { try { navigator.clipboard.writeText(last); bCopy.textContent = 'Copied'; } catch { bCopy.textContent = 'Select text'; } setTimeout(() => (bCopy.textContent = 'Copy'), 1500); };
  bOff.onclick = () => { try { localStorage.removeItem(KEY); } catch {} clearInterval(timer); if (wide) wide.style.outline = wide.dataset.dgOut || ''; box.remove(); probe.remove(); };

  const start = () => { document.body.append(probe, box); tick(); };
  const timer = setInterval(tick, 400);
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
  if (window.visualViewport) { visualViewport.addEventListener('resize', tick); visualViewport.addEventListener('scroll', tick); }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
}

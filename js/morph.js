// v0.37.0: update a panel in place instead of rebuilding it. Rebuilding every second made buttons
// lose clicks, scrollbars flicker and windows jump. Only the bits that changed are touched.
export function setHTML(host, html) {
  const t = document.createElement('template'); t.innerHTML = html.trim();
  sync(host, t.content);
}
function same(a, b) { return a.nodeType === b.nodeType && a.nodeName === b.nodeName; }
function sync(a, b) {
  const an = Array.from(a.childNodes), bn = Array.from(b.childNodes);
  for (let i = 0; i < bn.length; i++) {
    const x = an[i], y = bn[i];
    if (!x) { a.appendChild(y.cloneNode(true)); continue; }
    if (!same(x, y)) { a.replaceChild(y.cloneNode(true), x); continue; }
    if (x.nodeType === 3 || x.nodeType === 8) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; continue; }
    attrs(x, y); sync(x, y);
  }
  for (let i = an.length - 1; i >= bn.length; i--) a.removeChild(an[i]);
}
function attrs(x, y) {
  for (const at of Array.from(x.attributes)) if (!y.hasAttribute(at.name)) x.removeAttribute(at.name);
  for (const at of Array.from(y.attributes)) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value);
}

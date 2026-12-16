// Accessibility helpers (v0.36.0, backlog item 20): screen-reader names for things the screens draw as pictures or
// pop-ups. Runs once and watches the page, so every screen gets it without each one being edited.
function label(root) {
  root.querySelectorAll?.('canvas#view').forEach((c) => { c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The village map. Tap or use the arrow keys to move your ninja.'); });
  root.querySelectorAll?.('canvas:not(#view):not(#bg)').forEach((c) => { c.setAttribute('role', 'img'); if (!c.getAttribute('aria-label')) c.setAttribute('aria-label', 'Picture'); });
  root.querySelectorAll?.('button:not([aria-label])').forEach((b) => { if (!b.textContent.trim() && b.title) b.setAttribute('aria-label', b.title); });
  root.querySelectorAll?.('.toast').forEach((t) => { t.setAttribute('role', t.classList.contains('err') ? 'alert' : 'status'); });
  root.querySelectorAll?.('.modal-wrap:not([role])').forEach((m) => { m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); });
}
let queued = false;
function schedule() { if (queued) return; queued = true; setTimeout(() => { queued = false; label(document); }, 50); }
new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
schedule();

// Screen-size scaling (v0.29.0, CEO 15 Dec 2026): phones and tablets keep the normal size; PCs with bigger screens
// scale every box, button and text up in steps of a quarter, so the menus keep the same proportion to the picture
// as on a 1280x800 window. The picture itself (village, fight board) already scales with the screen.
export function uiZoom(w = innerWidth, h = innerHeight, fine = true) {
  // v0.42.3: phones (either way up) get slightly smaller boxes so the village isn't hidden behind them
  if (Math.min(w, h) < 500 && !fine) return 0.85;
  if (!fine || w < 1100) return 1;
  const z = Math.round(Math.min(w / 1280, h / 820) * 4) / 4;
  return Math.max(1, Math.min(2, z));
}
function apply() {
  const fine = !(matchMedia && matchMedia('(pointer: coarse)').matches);
  document.documentElement.style.setProperty('--ui', String(uiZoom(innerWidth, innerHeight, fine)));
}
apply(); addEventListener('resize', apply);

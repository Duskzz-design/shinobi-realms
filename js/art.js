// Art resolution (CEO choice, 20 Dec 2026: "option C, 64-bit Fine").
// The game keeps its logical sizes (sprite grid, tiles, board); only the backing canvases of the art get ART times
// more pixels, so detail can be drawn in half-pixel steps. Add ?art=1 to the address for today's art (instant rollback).
let q = ''; try { q = typeof location !== 'undefined' ? location.search : ''; } catch { q = ''; }
export const ART = /[?&]art=1(&|$)/.test(q) ? 1 : 2;

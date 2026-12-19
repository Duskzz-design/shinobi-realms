# Screens, zoom and taps: how it works and the rules

Written 19 Dec 2026 after the iPhone fight-board work (v0.44.1 to v0.44.11). Read this before touching any screen layout, any
`zoom`, or any code that turns a tap into a position.

## What went wrong (and the real cause)
- On phones `js/uizoom.js` sets `--ui` to 0.85 and `css/style.css` zooms every overlay child (`.ov > *`, `.modal-wrap > *`, the village panels) by it.
- iPhone Safari reports a finger's position (`clientX/Y`) and an element's position (`getBoundingClientRect`) on **different scales inside a CSS-zoomed box**.
  Chrome follows the newer standard and treats them the same, so every Chrome test passed while real iPhones tapped the wrong tile
  (a tap on the grass was read as a tile one row up and one column left, out of walking range, so nothing happened).
- Earlier guesses (hover swallowing the tap, bigger enemy tap area) were wrong or only partly true. Proof came from Andy's `?diag=1` screenshots.

## The rules
1. **Never turn a tap into a position with screen arithmetic inside a zoomed box.** Catch taps on real page elements instead and let the browser hit-test.
   The fight board does this: `.hx-hit` (js/hexbattle.js) is an invisible layer of one hexagon `<i class="hxh">` per hex, placed in percentages of the board,
   plus a taller `<i class="hxf">` over each enemy that only counts while a jutsu is aimed (`.hx-hit.aim`).
2. **The picture (canvas) is for looking at.** The board canvas has a fixed shape (`--ar` = W/H from `setGeometry()`), sized by width in every layout, so the picture and
   the tap layer always match. `alignHit()` copies the canvas box onto the tap layer every frame, using `offsetLeft/Top/Width/Height` (same coordinate space for both).
3. **No CSS `zoom` on a box that holds a canvas you measure.** The war field stage is exempt (`.ov > .wf-stage { zoom: 1 }`).
4. **Hover is for a mouse only.** Touch never drives hover (iPhone Safari swallows a tap when the finger's "hover" changes the page).
5. **A picked jutsu or item means a tap on an empty hex never moves the ninja** (misclick protection). Tap the jutsu again to put it away.
6. Size canvases from their box with a `ResizeObserver`, not only from the window `resize` event (war field, fight board).
7. The war field is a game board, not a document: `js/warfield.js` blocks double-tap and pinch zoom while it is open (`gesturestart`, quick second `touchend`).
   Other screens still allow normal pinch zoom. A future "Lock zoom" setting was proposed, not built.
8. Past iPhone lessons still hold: never put `overflow: hidden/clip` on `html`, `body` or `.screen`; never set `overscroll-behavior: none`; keep text boxes at 16px or more.

## Where things are
- Fight board: `js/hexbattle.js` (`setGeometry`, `hx`, `alignHit`, `syncHit`, `tapHex`, `updateStrike`), `css/style.css` (`.hx-arena`, `.hx-hit`, `.hx-strike`, layouts for stacked, landscape grid, phone portrait).
- Strike button: appears over the board when the picked jutsu can reach an enemy; tapping the enemy's name card also attacks.
- Village: `js/game.js` converts clicks to world coordinates with `camX`/`scale`; it is not zoomed, so it is safe, but it assumes the canvas sits at the screen's top-left.
- War field: `js/warfield.js` (taps still use `getBoundingClientRect`; safe only because the stage is not zoomed). World map: pins are DOM buttons in percentages.
- `?diag=1` on the address shows a screen-check box, and on the fight board a log of every touch and the hex it resolved to. `?diag=0` turns it off.

## Checking a change
- Chrome emulation with touch is not enough for zoom bugs. Ask for a real-iPhone screenshot with `?diag=1`.
- The sizes that exposed bugs: 768x768, 900x1000 (squarish), phones turned sideways mid-fight, 640x700, 568x320, 1920x1080 and 2560x1440 (PC zoom 1.25 to 1.75).

## Known gaps (not fixed)
- End turn can sit below the screen on some squarish/upright tablet windows and a few small sideways phones (it scrolls).
- Small text on phones (about 8.5px price buttons), village-name label overlapping the test badge, "Next step" card covering a sideways phone.
- No real WebKit in the cloud container, so Safari-only behaviour needs Andy's phone.

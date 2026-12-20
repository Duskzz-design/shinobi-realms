// Combat coach (v0.47.0, CEO 20 Dec 2026: "how can we explain the combat mechanics to new players easier").
// 1) A small tip card above the info box in a new player's first fights. It reads the fight and says the one next thing to do.
// 2) A "?" button in the fight's top bar that opens a short, picture-based "How fighting works" sheet any time.
// Nothing here changes a fight; it only reads the battle state. Tips switch off for good with "Got it" (kept on this device).
import * as G from './engine.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY_OFF = 'sr_coach_off', KEY_N = 'sr_coach_fights';
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

export const setCoachOff = () => set(KEY_OFF, '1');

// should this fight show tips? Only fights against the computer, only for new players, only until they tap "Got it".
export function coachWanted(char, cfg) {
  if (cfg.duel || cfg.raid || get(KEY_OFF) === '1') return false;
  const n = (+get(KEY_N) || 0) + 1; set(KEY_N, String(n));
  return n <= 8 || (char.lessons_done || []).length < 5;
}

const chip = (e) => `<span class="elc" style="--c:${G.ELEMENT_INFO[e].color}">${G.ELEMENT_INFO[e].icon} ${G.ELEMENT_INFO[e].label}</span>`;

// the one next-step tip for a player's turn: { html, extra }
export function coachTip({ eng, me, foe, acted }) {
  const p = me(), f = foe();
  if (!f || p.hp <= 0 || eng.side !== p.id) return null;
  const attacks = p.moves.map((id) => ({ id, m: G.MOVES[id] })).filter((x) => x.m && x.m.target === 'enemy' && x.m.range && x.m.range[1] > 0);
  const usable = attacks.filter((x) => !G.canUse(eng, p, x.id));
  const inReach = usable.filter((x) => G.canHitFrom(eng, x.m, [p.c, p.r], [f.c, f.r]));
  let html;
  if (!acted && p.ap >= G.apMax(p)) html = `🎯 <b>Goal:</b> empty the enemy's <b>red ❤ bar</b> before yours runs out. Each turn you get <b>AP</b> (the yellow diamonds). Walking and attacking both spend AP.`;
  else if (inReach.length) html = `⚔️ <b>In range!</b> Tap an attack below, then tap the enemy, or press the big <b>Strike</b> button.`;
  else if (usable.length && p.ap >= 1) html = `👣 <b>Too far to hit.</b> Tap a <b>blue hex</b> to walk closer (1 AP each). Ranged attacks reach further.`;
  else if (p.ap < 1 || !usable.length && p.ap < 2) html = `⏭️ <b>Out of AP.</b> Press <b>End turn ▶</b>. Your AP refills next turn.`;
  else if (p.ch < p.chmax * 0.25 || p.st < p.stmax * 0.25) html = `🧘 <b>Running low.</b> Jutsu cost 💧 chakra and 💪 stamina. <b>Focus</b> refills them.`;
  else html = `👣 Tap a <b>blue hex</b> to move, or pick an attack below.`;
  let extra = '';
  const mine = p.elements[0], theirs = f.elements[0];
  if (mine && theirs) {
    const x = G.elementMult(mine, theirs);
    if (x > 1) extra = `${chip(mine)} beats ${chip(theirs)}: your ${G.ELEMENT_INFO[mine].label} jutsu hit extra hard.`;
    else if (x < 1) extra = `${chip(theirs)} beats ${chip(mine)}: use <b>Palm Strike</b> or <b>Kunai</b> instead of ${G.ELEMENT_INFO[mine].label} jutsu.`;
  } else if (theirs) extra = `The enemy is ${chip(theirs)}. Tap them to check; some elements beat others.`;
  if (p.hp < p.hpmax * 0.3) extra = `❤ Health is low! <b>Guard 🛡️</b> blocks damage, and items heal you.`;
  return { html, extra };
}

// the "How fighting works" sheet
export function helpSheetHTML() {
  const wheel = G.ELEMENTS.map((e, i) => `${chip(e)}<span class="arr">▶</span>`).join('') + chip(G.ELEMENTS[0]);
  return `<div class="coach-sheet"><h3>How fighting works</h3>
  <ol>
   <li><b>🎯 Goal.</b> Empty the enemy's red ❤ bar. If yours empties first you lose (no penalty in the Academy).</li>
   <li><b>⬦ AP (action points).</b> The yellow diamonds are what you can do this turn. Walking costs 1 each, attacks cost 2 or more. When you are out, press <b>End turn</b>.</li>
   <li><b>👣 Moving.</b> The board is made of hexagons. Tap a <b>blue hex</b> to walk there. Water hexes cost 2 AP. Rocks block thrown and cast attacks, so use them as cover.</li>
   <li><b>⚔️ Attacking.</b> Tap an attack card, then tap the enemy (or press the big <b>Strike</b> button when one shows). Each attack has a <b>Range</b>: 1 means right next to them, 1-3 means up to 3 hexes away.</li>
   <li><b>💧 Chakra and 💪 stamina.</b> Jutsu spend them (the blue and orange bars). <b>Focus 🧘</b> gets them back. <b>Guard 🛡️</b> cuts the damage you take.</li>
   <li><b>🔥 Elements.</b> Each element beats the next one, round the wheel. Hitting a weak spot says <b>Super effective</b>.<div class="wheel">${wheel}</div></li>
   <li><b>✨ Status icons.</b> Small icons by the health bars are effects like Confused or Guarded. The number is how many turns are left.</li>
  </ol>
  <button class="btn primary" data-x>Got it</button></div>`;
}

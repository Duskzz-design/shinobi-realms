// Sound (v0.30.0, CEO 14 Dec 2026): every sound and the music are made live in the browser (Web Audio), so nothing is
// downloaded and there is no copyright to worry about. Settings (sound effects on/off, music on/off, volume) are kept on the device.
const KEY = 'sr-sound2'; // new key (v0.30.2): music is off until real tracks replace the in-browser tune, so earlier saved settings are ignored
const st = (() => { try { return { sfx: true, music: false, vol: 0.6, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { sfx: true, music: false, vol: 0.6 }; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
let ac = null, master = null, musicGain = null;

function ctx() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ac = new AC(); master = ac.createGain(); master.gain.value = st.vol; master.connect(ac.destination);
  musicGain = ac.createGain(); musicGain.gain.value = st.music ? 0.35 : 0; musicGain.connect(master);
  return ac;
}
const resume = () => { const a = ctx(); if (a && a.state === 'suspended') a.resume(); return a; };

function tone(freq, t0, dur, { type = 'square', vol = 0.15, to = null, dest = null } = {}) {
  const a = ac; const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, { vol = 0.2, hp = 800, dest = null } = {}) {
  const a = ac, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = a.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(dest || master); s.start(t0);
}

const SFX = {
  click: (t) => tone(660, t, 0.06, { vol: 0.08 }),
  hit: (t) => { noise(t, 0.12, { vol: 0.25, hp: 500 }); tone(160, t, 0.12, { type: 'square', vol: 0.18, to: 70 }); },
  crit: (t) => { noise(t, 0.2, { vol: 0.3, hp: 400 }); tone(220, t, 0.2, { vol: 0.2, to: 60 }); tone(880, t + 0.05, 0.15, { type: 'triangle', vol: 0.15, to: 1320 }); },
  miss: (t) => noise(t, 0.15, { vol: 0.08, hp: 3000 }),
  heal: (t) => [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.18, { type: 'triangle', vol: 0.14 })),
  nin: (t) => { tone(300, t, 0.3, { type: 'sawtooth', vol: 0.1, to: 900 }); noise(t, 0.3, { vol: 0.08, hp: 1500 }); },
  gen: (t) => { tone(520, t, 0.4, { type: 'sine', vol: 0.14, to: 330 }); tone(525, t, 0.4, { type: 'sine', vol: 0.12, to: 335 }); },
  tai: (t) => { noise(t, 0.08, { vol: 0.2, hp: 300 }); tone(120, t, 0.1, { vol: 0.2, to: 60 }); },
  buki: (t) => { noise(t, 0.12, { vol: 0.14, hp: 4000 }); tone(1500, t, 0.1, { type: 'triangle', vol: 0.08, to: 600 }); },
  ko: (t) => [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.14, 0.25, { type: 'triangle', vol: 0.18 })),
  win: (t) => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.3, { type: 'square', vol: 0.12 })),
  lose: (t) => [330, 311, 294, 262].forEach((f, i) => tone(f, t + i * 0.22, 0.4, { type: 'triangle', vol: 0.16 })),
  turn: (t) => tone(880, t, 0.08, { type: 'triangle', vol: 0.07 }),
};
export function sfx(name) {
  if (!st.sfx || !SFX[name]) return;
  try { const a = resume(); if (!a) return; SFX[name](a.currentTime + 0.01); } catch {}
}
export const sfxStyle = (style) => sfx(style === 'genjutsu' ? 'gen' : style === 'taijutsu' ? 'tai' : style === 'bukijutsu' ? 'buki' : 'nin');

// ---- music: slow and tranquil, in a Japanese pentatonic scale (D E G A B). Plucked koto notes that wander through the
// scale, a breathy bamboo flute holding long notes, and a soft low drone. Fights keep the same instruments with a quiet taiko drum.
const D = [146.8, 164.8, 196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3]; // low D up to high D: E G A B D E G A B D
let mode = null, beat = 0, nextT = 0, timer = null, pos = 5;
function koto(f, t, dur, vol = 0.55) {
  tone(f, t, dur, { type: 'triangle', vol, dest: musicGain }); tone(f * 2.004, t, dur * 0.4, { type: 'sine', vol: vol * 0.25, dest: musicGain });
  noise(t, 0.03, { vol: 0.08, hp: 2500, dest: musicGain }); // the pluck
}
function flute(f, t, dur) {
  const a = ac, o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
  o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = 5; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + 0.5); g.gain.setValueAtTime(0.28, t + dur - 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(musicGain); o.start(t); lfo.start(t); o.stop(t + dur + 0.1); lfo.stop(t + dur + 0.1);
  noise(t, Math.min(dur, 1.2), { vol: 0.05, hp: 3500, dest: musicGain }); // breath
}
function pad(f, t, dur) {
  const a = ac, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + dur + 0.1);
}
function schedule() {
  if (!ac || !mode) return;
  const bpm = mode === 'battle' ? 84 : 52, step = 60 / bpm;
  while (nextT < ac.currentTime + 0.6) {
    const walk = () => { pos = Math.max(0, Math.min(D.length - 1, pos + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)])); return D[pos]; };
    if (beat % 8 === 0) { pad(D[0], nextT, step * 8.5); pad(D[3] / 2 * 1.5, nextT, step * 8.5); } // D and A drone
    if (mode === 'village') {
      if (Math.random() < 0.7) koto(walk(), nextT + (Math.random() < 0.3 ? step / 2 : 0), step * 3.2);
      if (beat % 4 === 2) flute(D[[5, 6, 4, 3][Math.floor(Math.random() * 4)]], nextT, step * 3.6);
    } else {
      koto(walk(), nextT, step * 1.6, 0.5); if (Math.random() < 0.5) koto(walk(), nextT + step / 2, step * 1.2, 0.4);
      if (beat % 2 === 0) { tone(90, nextT, 0.35, { type: 'sine', vol: 0.5, to: 45, dest: musicGain }); noise(nextT, 0.1, { vol: 0.12, hp: 150, dest: musicGain }); }
      if (beat % 8 === 4) flute(D[[6, 5, 7][Math.floor(Math.random() * 3)]], nextT, step * 3.5);
    }
    nextT += step; beat++;
  }
}
function setMode(m) { if (m === mode) return; mode = m; beat = 0; if (ac) nextT = ac.currentTime + 0.1; }
function watch() { if (!ac) return; setMode(document.querySelector('.hexb') ? 'battle' : 'village'); }
function startMusic() { if (timer) return; const a = resume(); if (!a) return; nextT = a.currentTime + 0.2; setMode(document.querySelector('.hexb') ? 'battle' : 'village'); timer = setInterval(() => { watch(); schedule(); }, 250); }

export const sound = {
  get: () => ({ ...st }),
  set(patch) { Object.assign(st, patch); save(); if (master) master.gain.value = st.vol; if (musicGain) musicGain.gain.value = st.music ? 0.35 : 0; if (st.music) startMusic(); },
};
// sound can only start after the first click or key press (browser rule)
const first = () => { removeEventListener('pointerdown', first); removeEventListener('keydown', first); resume(); startMusic(); };
addEventListener('pointerdown', first); addEventListener('keydown', first);
// a small blip on every button
addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button, .btn, a.btn')) sfx('click'); }, true);

export function openSoundSettings(root) {
  const el = document.createElement('div'); el.className = 'modal-wrap';
  el.innerHTML = `<div class="scroll modal"><h3>🔊 Sound</h3>
    <button class="btn" id="snSfx"></button>
    <button class="btn" id="snMus"></button>
    <p class="sub">Volume</p>
    <input type="range" id="snVol" min="0" max="100" style="width:100%">
    <button class="btn ghost" data-c>Close</button></div>`;
  root.appendChild(el);
  const q = (x) => el.querySelector(x);
  const paint = () => { const g = sound.get(); q('#snSfx').textContent = `Sound effects: ${g.sfx ? 'On' : 'Off'}`; q('#snSfx').className = 'btn ' + (g.sfx ? 'primary' : 'ghost'); q('#snMus').textContent = `Music: ${g.music ? 'On' : 'Off'}`; q('#snMus').className = 'btn ' + (g.music ? 'primary' : 'ghost'); };
  q('#snVol').value = Math.round(sound.get().vol * 100); paint();
  q('#snSfx').onclick = () => { sound.set({ sfx: !sound.get().sfx }); paint(); sfx('hit'); };
  q('#snMus').onclick = () => { sound.set({ music: !sound.get().music }); paint(); };
  q('#snVol').oninput = (e) => sound.set({ vol: Number(e.target.value) / 100 });
  q('#snVol').onchange = () => sfx('heal');
  const close = () => el.remove(); q('[data-c]').onclick = close; el.addEventListener('click', (e) => { if (e.target === el) close(); });
}

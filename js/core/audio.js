/* Efek suara yang disintesis langsung di browser (tanpa file audio). */
import { store } from './store.js';

let ctx = null;

export function initAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.resume) ctx.resume();
  } catch (e) { ctx = null; }
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.06, at = 0) {
  if (!store.state.sound || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.03);
}

export const sfx = {
  click: () => tone(660, 0.08, 'triangle'),
  good: () => { tone(660, 0.12); tone(880, 0.2, 'sine', 0.06, 0.1); },
  bad: () => tone(200, 0.25, 'sawtooth', 0.035),
  ring: () => { [0, 0.45].forEach(a => { tone(880, 0.16, 'square', 0.025, a); tone(1040, 0.16, 'square', 0.025, a + 0.18); }); },
  start: () => { tone(523, 0.1, 'triangle'); tone(784, 0.12, 'triangle', 0.06, 0.09); tone(1046, 0.25, 'triangle', 0.06, 0.2); }
};

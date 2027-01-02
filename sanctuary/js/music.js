/* Music made by the browser, so there is nothing to download. All the tunes are our own.
   music('rain') starts one and stops any other. from: how many seconds in to begin. hushMusic() stops it.
   lead: one number for each half beat (0 is a rest). chords: one for each bar. To add a tune, add it to TUNES. */
import { sound, audio } from './sound.js';

const D = [50, 54, 57], Bm = [47, 50, 54], G = [43, 47, 50], A = [45, 49, 52], C = [48, 52, 55], F = [41, 45, 48], Dm = [50, 53, 57], Bb = [46, 50, 53], Gm = [43, 46, 50];
const n = s => s.split(/[\s|]+/).filter(Boolean).map(Number);
export const TUNES = {
  /* for dancing: 2 beats a second, so every move lasts 8 beats */
  rain: { bpm: 120, bar: 8, feel: 'dance', loud: 1, chords: [D, Bm, G, D, D, Bm, A, D], lead: n('74 0 76 78 0 76 74 0 | 71 0 74 76 0 74 71 0 | 71 0 74 79 0 78 76 74 | 78 76 74 69 74 0 0 0 | 81 0 78 0 76 78 76 74 | 71 74 78 0 76 0 74 0 | 73 0 76 0 81 0 79 76 | 74 0 74 76 74 0 0 0') },
  /* for the wiggle dance: the same speed as the rain dance, but cheekier */
  shake: { bpm: 120, bar: 8, feel: 'dance', loud: 1, chords: [C, C, F, C, G, F, C, G], lead: n('72 72 0 76 0 72 79 0 | 76 0 74 72 0 67 0 0 | 77 77 0 81 0 77 84 0 | 79 0 77 76 0 72 0 0 | 79 79 0 83 0 79 86 0 | 84 0 81 77 0 81 0 0 | 79 76 72 76 79 76 72 76 | 74 0 79 0 79 79 0 0') },
  /* for the rides */
  fair: { bpm: 138, bar: 6, feel: 'waltz', loud: .75, chords: [C, C, G, G, C, F, G, C], lead: n('72 0 76 0 79 0 | 76 0 79 0 84 0 | 83 0 79 0 74 0 | 79 0 74 0 71 0 | 72 0 76 0 79 76 | 81 0 77 0 72 0 | 79 0 77 76 74 71 | 72 0 0 0 0 0') },
  /* for watering and looking after animals */
  garden: { bpm: 92, bar: 8, feel: 'soft', loud: .6, chords: [F, Dm, Bb, C, F, Dm, Gm, F], lead: n('72 0 69 0 65 0 69 0 | 74 0 69 0 65 0 0 0 | 70 0 74 0 77 0 74 0 | 72 0 67 0 0 0 0 0 | 69 0 72 0 77 0 76 0 | 74 0 0 0 69 0 0 0 | 70 0 67 0 74 0 70 0 | 69 0 0 0 65 0 0 0') }
};
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
let now = null, hiss = null;

export function hushMusic() { if (!now) return; clearInterval(now.timer); const g = now.out, a = now.a; now = null; try { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, .08); setTimeout(() => g.disconnect(), 600); } catch (e) { /* already quiet */ } }
export function music(name, { from = 0 } = {}) {
  hushMusic(); const a = audio(), T = TUNES[name]; if (!a || !T) return;
  const half = 30 / T.bpm, out = a.createGain(), begin = a.currentTime + .05 - from; out.gain.value = 0; out.connect(a.destination);
  if (!hiss) { hiss = a.createBuffer(1, a.sampleRate * .2, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const tone = (m, t, len, loud, type = 'triangle') => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = hz(m); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(loud, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
  const tap = (t, len, loud, high) => { const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); s.buffer = hiss; f.type = high ? 'highpass' : 'bandpass'; f.frequency.value = high || 1500; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len); };
  const thump = (t, loud) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .12); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(out); o.start(t); o.stop(t + .2); };
  let i = Math.max(0, Math.ceil(from / half - .01)); const me = now = { a, out, timer: 0 };
  const fill = () => {
    if (now !== me) return; out.gain.setTargetAtTime(sound.muted || document.hidden ? 0 : sound.volume * T.loud, a.currentTime, .05); if (document.hidden) { return; }
    if (begin + i * half < a.currentTime - .3) i = Math.ceil((a.currentTime - begin) / half);          // came back after a pause: join in again on the beat
    for (; begin + i * half < a.currentTime + .5; i++) {
      const t = Math.max(a.currentTime, begin + i * half), k = i % T.lead.length, step = k % T.bar, ch = T.chords[Math.floor(k / T.bar) % T.chords.length], m = T.lead[k];
      if (m) { tone(m, t, T.feel === 'soft' ? .7 : .3, .11); if (T.feel !== 'soft') tone(m + 12, t, .12, .025, 'sine'); }
      if (T.feel === 'dance') { if (step % 2 === 0) tone(ch[step % 4 ? 2 : 0], t, .28, .13); else tone(ch[1] + 12, t, .1, .035); if (step % 4 === 0) thump(t, .3); if (step % 4 === 2) tap(t, .11, .11); tap(t, .04, step % 2 ? .05 : .025, 6000); }
      if (T.feel === 'waltz') { if (step === 0) { tone(ch[0], t, .3, .13); thump(t, .14); } else if (step % 2 === 0) { tone(ch[1] + 12, t, .13, .05); tone(ch[2] + 12, t, .13, .05); tap(t, .04, .03, 6000); } }
      if (T.feel === 'soft') { if (step === 0) tone(ch[0], t, 1.4, .1); tone([ch[0], ch[1], ch[2], ch[1]][step % 4] + 12, t, .5, .03, 'sine'); }
    }
  };
  fill(); me.timer = setInterval(fill, 120);
}

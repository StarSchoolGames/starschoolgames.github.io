/* Little tunes made by the browser, so there are no sound files to download. */
export const sound = { volume: .7, muted: false };
let ac;
function note(f, at, len = .22, loud = .13, type = 'triangle') {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(loud * sound.volume, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
}
const TUNES = {
  tap: [[520, 0, .08]], tick: [[660, 0, .14]], go: [[880, 0, .4], [1320, .06, .4]],
  scan: [[700, 0, .1], [900, .1, .1], [1200, .2, .26]], right: [[660, 0], [880, .1, .3]], nearly: [[420, 0, .18], [370, .14, .24]],
  rep: [[590, 0, .1]], dig: [[150, 0, .1], [95, .07, .16]], drop: [[1150, 0, .05], [760, .04, .09]], plip: [[640, 0, .1, .045, 'sine']], toot: [[392, 0, .34, .07, 'square'], [494, 0, .34, .05, 'square'], [392, .4, .5, .07, 'square'], [494, .4, .5, .05, 'square']], quack: [[300, 0, .1, .07, 'sawtooth'], [240, .08, .12, .07, 'sawtooth']], bell: [[1047, 0, .9], [2093, 0, .6, .05], [1047, .45, .9], [2093, .45, .6, .05]], click: [[260, 0, .05, .09, 'square'], [180, .06, .05, .07, 'square']], chug: [[90, 0, .12, .16], [90, .16, .12, .16], [110, .32, .12, .16], [110, .46, .12, .16], [130, .58, .3, .16]], munch: [[200, 0, .06, .1], [150, .12, .06, .1], [200, .24, .06, .1]], scrub: [[480, 0, .05, .035, 'sine'], [560, .05, .05, .035, 'sine']], blast: [[70, 0, 1.1, .2, 'sawtooth'], [95, .2, 1.3, .14, 'sawtooth'], [140, .5, 1.2, .08, 'sawtooth']], splash: [[900, 0, .06], [640, .05, .1], [1000, .11, .07], [520, .15, .16]], boing: [[210, 0, .1], [340, .07, .12], [250, .15, .16]], pop: [[480, 0, .05], [960, .04, .1]], tip: [[300, 0, .08], [360, .05, .08], [430, .1, .08], [520, .15, .2]], win: [[523, 0], [659, .12], [784, .24], [1047, .36, .55], [784, .36, .55]],
  level: [[392, 0], [523, .11], [659, .22], [784, .33], [1047, .46, .7], [1319, .46, .7]], home: [[784, 0], [659, .1], [523, .2, .35]]
};
/* the one sound maker, shared with music.js. Nothing if this device has none */
export function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
export function play(name) {
  if (sound.muted || !sound.volume || !audio()) return;
  try { TUNES[name].forEach(n => note(...n)); } catch (e) { /* carry on without it */ }
}
/* one note, for the chime bars */
export function chime(f) { if (sound.muted || !sound.volume || !audio()) return; try { note(f, 0, .8, .16); note(f * 2, 0, .4, .04, 'sine'); } catch (e) { /* carry on without it */ } }

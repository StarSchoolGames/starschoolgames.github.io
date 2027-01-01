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
  rep: [[590, 0, .1]], dig: [[150, 0, .1], [95, .07, .16]], drop: [[1150, 0, .05], [760, .04, .09]], splash: [[900, 0, .06], [640, .05, .1], [1000, .11, .07], [520, .15, .16]], boing: [[210, 0, .1], [340, .07, .12], [250, .15, .16]], pop: [[480, 0, .05], [960, .04, .1]], tip: [[300, 0, .08], [360, .05, .08], [430, .1, .08], [520, .15, .2]], win: [[523, 0], [659, .12], [784, .24], [1047, .36, .55], [784, .36, .55]],
  level: [[392, 0], [523, .11], [659, .22], [784, .33], [1047, .46, .7], [1319, .46, .7]], home: [[784, 0], [659, .1], [523, .2, .35]]
};
export function play(name) {
  if (sound.muted || !sound.volume) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); TUNES[name].forEach(n => note(...n)); } catch (e) { /* no sound on this device: carry on */ }
}

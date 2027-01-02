/* What to look for, shared by the submarine and some of the rides: a rule, things that fit it and things that don't.
   task(kid, subject) gives { subject, text: for the card, say: out loud, good(), bad(), no(item): why not }.
   An item is { tag: words or a number } or { v: a vegetable } or { p: a picture from THINGS }. drawItem() draws any of them about 40 wide. */
import { ink, dot, blob, INK } from './art.js';
import { P } from './pets.js';
import { pick, rnd, shuffle } from './ui.js';
import { level } from './farmgame.js';
import { order } from './harvest.js';
import { drawVeg, single } from './crops.js';
import { POND, drawPond } from './pondswim.js';

/* litter, and two fish. What lives in the pond comes from pondswim.js */
const LITTER = {
  can: { name: 'tin can', draw(g) { g.fill('#c9d2e3', c => c.roundRect(-11, -16, 22, 32, 4)); g.fill('#ff6f7d', c => c.rect(-11, -8, 22, 15)); } },
  bag: { name: 'plastic bag', draw(g) { g.fill('#eaf6ff', P('M-15 -6 L-11 -18 L-6 -8 L6 -8 L11 -18 L15 -6 L13 17 L-13 17Z')); g.top(c => blob(c, '#4fb4f0', 0, 4, 6)); } },
  cup: { name: 'paper cup', draw(g) { g.fill('#fff6e6', P('M-13 -12 L13 -12 L9 17 L-9 17Z')); g.fill('#a5683d', c => c.roundRect(-15, -17, 30, 7, 3)); } },
  tyre: { name: 'old tyre', draw(g) { g.fill('#3a3148', dot(0, 0, 17)); g.fill('#7fb8d8', dot(0, 0, 8)); } }
};
const fish = col => g => { g.fill(col, P('M-10 0 L-21 -10 L-21 10Z')); g.fill(col, dot(3, 0, 16, 11)); g.top(c => { blob(c, '#fff', 10, -3, 3.4); blob(c, INK, 11, -3, 1.9); }); };
const FISH = { stickleback: { name: 'fish', draw: fish('#ffa23f') }, minnow: { name: 'fish', draw: fish('#8fd0f0') } };
const ALIVE = ['frog', 'newt', 'nymph', 'snail', 'tadpole', 'mussel'], BONES = ['frog', 'newt', 'tadpole', 'stickleback', 'minnow'], NONE = ['nymph', 'snail', 'mussel'];
const nameOf = p => (LITTER[p] || FISH[p] || POND[p]).name.toLowerCase(), cap = s => s[0].toUpperCase() + s.slice(1), from = (a, b) => a + rnd(b - a + 1);
export const calledIt = i => i.tag || (i.p ? nameOf(i.p) : single(i.v));

const numbers = (text, say, top, ok, why) => { const all = Array.from({ length: top }, (_, i) => i + 1), yes = all.filter(ok), no = all.filter(n => !ok(n)); return { subject: 'maths', text, say, good: () => ({ tag: String(pick(yes)) }), bad: () => ({ tag: String(pick(no)) }), no: i => why(+i.tag) }; };
const MAKE = {
  maths(kid, at) {
    if (at <= 4) { const n = from(1, 5); return numbers(`Number ${n}`, `Find the number ${n}.`, 5, x => x === n, x => `That is ${x}. We need ${n}.`); }
    if (at === 5) { if (rnd(2)) { const n = from(4, 9); return numbers(`Number ${n}`, `Find the number ${n}.`, 10, x => x === n, x => `That is ${x}. We need ${n}.`); } const n = from(4, 6); return numbers(`Bigger than ${n}`, `Find numbers bigger than ${n}.`, 10, x => x > n, x => x === n ? `${x} is the same as ${n}, not bigger.` : `${x} is smaller than ${n}.`); }
    if (at === 6) { const n = from(8, 13); return rnd(2) ? numbers(`Smaller than ${n}`, `Find numbers smaller than ${n}.`, 20, x => x < n, x => x === n ? `${x} is the same as ${n}, not smaller.` : `${x} is bigger than ${n}.`) : numbers('Even numbers', 'Find the even numbers. They end in 2, 4, 6, 8 or 0.', 20, x => x % 2 === 0, x => `${x} is odd.`); }
    const o = order(kid, 'carrot', false); return { ...o, say: o.say.replace('Collect', 'Find') };
  },
  literacy(kid, at) {
    if (at <= 4) { const l = pick([...'satpinmd']); return { subject: 'literacy', text: `Letter ${l}`, say: `Find the letter ${l}.`, good: () => ({ tag: l }), bad: () => ({ tag: pick([...'satpinmdgockeur'].filter(x => x !== l)) }), no: i => `That is ${i.tag}. We need ${l}.` }; }
    const o = order(kid, 'carrot', true); return { ...o, say: (o.see || o.say).replace('Collect', 'Find') };
  },
  science(kid, at) {
    const set = (text, say, yes, no, why) => ({ subject: 'science', text, say, good: () => ({ p: pick(yes) }), bad: () => ({ p: pick(no) }), no: i => why(nameOf(i.p)) }), L = Object.keys(LITTER), live = [...ALIVE, 'stickleback', 'minnow'];
    if (at <= 6) return rnd(2) ? set('Pick up the litter', 'Pick up the litter and leave the animals.', L, live, n => `The ${n} lives here! We only want litter.`) : set('Find the animals', 'Find the animals and say hello. Leave the litter.', live, L, n => `The ${n} is not alive.`);
    return rnd(2) ? set('Has a backbone', 'Find animals with a backbone, like fish and frogs.', BONES, NONE, n => `${cap(n)}: no backbone. It is an invertebrate.`) : set('No backbone', 'Find animals with no backbone. They are called invertebrates, like snails.', NONE, BONES, n => `${cap(n)}: that one has a backbone.`);
  }
};
export function task(kid, subject = pick(['maths', 'literacy'])) { const t = MAKE[subject](kid, level(kid, subject)), tell = t.no; return { ...t, bad() { let x, n = 0; const good = t.good().tag; do x = t.bad(); while (x.tag && x.tag === good && ++n < 9); return x; }, no: tell }; }
export function drawItem(c, i, { on } = {}) {
  if (!i.tag) { ink(c, g => g.fill(on ? '#ffe98a' : '#f2fcff', dot(0, 0, 22)), 1.6); c.save(); c.scale(.82, .82); i.p ? POND[i.p] ? drawPond(c, i.p) : ink(c, g => (LITTER[i.p] || FISH[i.p]).draw(g), 2) : drawVeg(c, i.v); c.restore(); return; }
  const s = i.tag.length < 3 ? 22 : i.tag.length < 6 ? 17 : 14; c.font = `400 ${s}px "Titan One", sans-serif`; const w = Math.max(38, c.measureText(i.tag).width + 18); ink(c, g => g.fill(on ? '#ffe98a' : '#fff6e6', c => c.roundRect(-w / 2, -18, w, 36, 18)), 1.8); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i.tag, 0, 1);
}
/* how to say a sum or a number out loud */
export const aloud = a => String(a).replace(/−/g, 'minus ').replace('×', 'times').replace('÷', 'divided by').replace('¼', 'a quarter').replace('½', 'a half').replace('¾', 'three quarters').replace('⅓', 'a third').replace('⅔', 'two thirds').replace('⅕', 'a fifth').replace('3²', '3 squared');
/* ---- a number line to stop on, for the slide and the windmill. at: how hard. near: how close is close enough, from 0 to 1 */
export function numberLine(at) {
  const line = (lo, hi, labels, goal, near, show = String) => ({ lo, hi, goal, near, show, labels: labels.map(n => [(n - lo) / (hi - lo), show(n)]), at: (goal - lo) / (hi - lo), read: f => lo + f * (hi - lo) }), run = (a, b, s = 1) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
  if (at <= 4) return line(0, 5, run(0, 5), from(1, 4), .12); if (at === 5) return line(0, 10, run(0, 10), from(2, 9), .075); if (at === 6) return line(0, 20, run(0, 20, 5), from(3, 18), .07);
  if (at <= 8) return line(0, 100, at === 7 ? run(0, 100, 20) : [0, 50, 100], from(1, 9) * 10, .065);
  if (at === 9) { const F = { .25: '¼', .5: '½', .75: '¾', .333: '⅓', .667: '⅔', .2: '⅕' }; return line(0, 1, [0, 1], +pick(Object.keys(F)), .06, n => F[n] || String(n)); }
  return rnd(2) ? line(-10, 10, [-10, 0, 10], pick([-8, -6, -4, -3, 3, 5, 7]), .06, n => String(n).replace('-', '−')) : line(0, 1, [0, .5, 1], pick([.1, .2, .3, .35, .65, .7, .8, .9]), .05);
}
/* ---- words to spell. Ages up to 5 can see the word while they spell it. Older children look first, then it is covered up */
const WORDS = { 4: 'cat dog sun pig hat bus fox bed', 5: 'hop jam web log hen mud zip van', 6: 'frog star jump moon fish ship milk nest', 7: 'plant cloud train sheep green snack', 8: 'farmer garden winter people school friend', 9: 'because island animal quickly thought', 10: 'favourite separate library surprise', 11: 'vegetable necessary different', 12: 'necessary rhythm definitely' };
export const wordFor = at => pick(WORDS[at].split(' '));
export const lettersFor = (word, i) => shuffle([word[i], ...shuffle([...'aeioustrnlmpcdgh'].filter(l => l !== word[i])).slice(0, 2)]);

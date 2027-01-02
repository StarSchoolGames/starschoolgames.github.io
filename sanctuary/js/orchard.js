/* The orchard: plant a fruit tree, do a wiggle dance to shake the fruit down, then pick it up.
   Three trees fit on each farm, kept in farm.t as the names of their fruit. A tree is fully grown as soon as it is planted,
   and there is always fruit to shake down, so nobody ever waits. */
import { el, put, sym, round, stage as canvas, panel, calm, pick, rnd, shuffle } from './ui.js';
import { ink, dot, shadow } from './art.js';
import { P } from './pets.js';
import { FRUIT, HANG, drawFruit, fruitTree } from './fruit.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt } from './farmgame.js';
import { farmOf, barnOf } from './farmland.js';
import { crateWon } from './harvest.js';
import { doExercise } from './exercise.js';
import { guide } from './guide.js';
import { store, save } from './store.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';

const treesOf = (kid, place) => { const F = farmOf(kid, place); return F.t = F.t || [null, null, null]; };

/* ---- plant one ---- */
function plantTree(place, i, done) {
  const kid = store.kid, T = treesOf(kid, place), p = panel('seeds', () => p.close()), talk = guide(p), was = p.onclosed; let chosen = false; p.setAttribute('aria-label', 'Choose a fruit tree'); p.onclosed = () => { was && was(); if (!chosen) { hush(); done(false); } };
  const dig = f => { chosen = true; p.close(); let grown = false; doExercise({ quick: 1, id: 'tree', move: 'squats', place, name: 'Plant a tree', problem: 'A tree needs a good deep hole. Let’s dig it!', how: 'Every squat digs a bit deeper.', won: `You planted ${/^[aeiou]/.test(f) ? 'an' : 'a'} ${f} tree!`, pic(c, d, t) { ink(c, g => { g.fill('#8a5636', dot(-52, 0, 8 + d * 20, 6 + d * 16)); g.fill('#7a4a2c', dot(0, 2, 30 + d * 12, 7 + d * 3)); }); const k = Math.max(.12, d * .95); c.scale(k, k); fruitTree(c, f, { left: d > .9 ? 8 : 0, lean: calm() ? 0 : Math.sin(t * 2) * .05 }); }, make() { T[i] = f; grown = true; jobDone(kid, place, 'tree'); save(); } }, () => { done(true); if (grown) say(`Your ${f} tree is already full of fruit! Walk up to it and do a wiggle dance to shake some down.`); }); };
  put(p, put(el('header', 'top'), round('back', 'Back to the farm', () => p.close()), el('h1', '', 'Which tree shall we plant?')), put(el('div', 'inner'), talk, put(el('div', 'grid plots'), ...Object.keys(FRUIT).map(f => put(el('button', 'tile toy', null, () => { play('home'); dig(f); }), canvas('food', (c, w, h) => { c.translate(w / 2, h * .96); c.scale(w / 136, w / 136); fruitTree(c, f); }, true), el('b', '', `${f} tree`)))))); say('Which tree shall we plant? Tap the fruit you like best.'); p.querySelector('.tile').focus({ preventScroll: true });
}

/* what to do with the fruit on the ground. tags: a number on each. join: two that belong together */
export function sortOrder(at, f) {
  const F = FRUIT[f]; if (at <= 5) { const n = at <= 4 ? 3 + rnd(3) : 5 + rnd(5); return { n, tags: Array(at <= 4 ? 8 : 12).fill(''), text: `Put ${n} in the basket`, say: `Put ${n} ${F.many} in the basket. Tap the ${F.many} on the grass.` }; }
  const pairs = (list, sign, goal, make, tell) => ({ join: 1, goal, sign, tags: shuffle(list.flat()), text: `Find pairs that make ${goal}`, say: `The fruit has numbers on. Find two that ${make} ${goal}.`, tell });
  const add = (goal, lo, step = 1) => { const L = []; for (let i = 0; i < 4; i++) { const a = (lo + rnd(goal / step - lo * 2 + 1)) * step; L.push([a, goal - a]); } return pairs(L, '+', goal, 'add up to', (a, b) => `${a} add ${b} is ${a + b}. We need ${goal}.`); };
  if (at === 6) return add(10, 1); if (at === 7) return add(20, 3); if (at === 8) return add(100, 1, pick([10, 5]));
  if (at <= 10) { const goal = pick([24, 36, 48, 60]), L = []; for (let a = 2; a * a <= goal; a++) if (goal % a === 0) L.push([a, goal / a]); return pairs(shuffle(L).slice(0, 4), '×', goal, 'multiply to make', (a, b) => `${a} times ${b} is ${a * b}. We need ${goal}.`); }
  const L = []; for (let i = 0; i < 4; i++) { const a = 1 + rnd(9); L.push([a, `−${a}`]); } const num = x => +String(x).replace('−', '-'); return { ...pairs(L, '+', 0, 'add up to', (a, b) => `${a} and ${b} make ${String(num(a) + num(b)).replace('-', '−')}. We need 0.`), num };
}

/* ---- shake it ---- */
function shakeTree(place, i, pet, done) {
  const kid = store.kid, f = treesOf(kid, place)[i], F = FRUIT[f], O = sortOrder(level(kid), f), still = calm(), num = O.num || Number; let phase = 'tree', over = false, slips = 0, inside = 0, first = null, bump = 0;
  const pals = helpers(kid, place, 2, pet), back = scenery((c, w, h) => sky(c, w, h, place, .46));
  const G = game('Shake the tree', place, (c, w, h, t, dt) => {
    back(c, w, h); bump = Math.max(0, bump - dt); const s = Math.min(w / 190, h / 150); if (phase === 'tree') { c.save(); c.translate(w / 2, h * .92); c.scale(s, s); fruitTree(c, f, { lean: still ? 0 : Math.sin(t * 1.6) * .06 }); c.restore(); pals.forEach((id, k) => petAt(c, id, w * (k ? .84 : .16), h * .92, s * .8, t + k, { flip: !!k })); return; }
    const q = Math.min(w / 420, h / 330); c.save(); c.translate(w * .15, h * .5); c.scale(q * 1.1, q * 1.1); fruitTree(c, f, { left: 2 }); c.restore(); pals.forEach((id, k) => petAt(c, id, w * (.4 + k * .17), h * .5 - (still ? 0 : Math.abs(Math.sin(t * 3 + k)) * 6), q * .85, t + k));
    c.save(); c.translate(w * .85, h * .5); const b = q * (1.25 + (still ? 0 : bump * .5)); c.scale(b, b); shadow(c, 0, 0, 42); for (let k = 0; k < Math.min(9, inside); k++) { c.save(); c.translate(-20 + k % 4 * 13 + (k > 3 ? 6 : 0), -36 - Math.floor(k / 4) * 9); c.scale(.55, .55); drawFruit(c, f); c.restore(); } ink(c, g => { g.fill('#c98a4b', P('M-40 -34 L40 -34 L31 2 L-31 2Z')); g.top(c => { c.strokeStyle = '#8a5a33'; c.lineWidth = 3; c.beginPath(); P('M-38 -24 L38 -24 M-35 -12 L35 -12 M-18 -34 L-14 2 M0 -34 L0 2 M18 -34 L14 2')(c); c.stroke(); }); }); ink(c, g => g.fill('#ffc93c', dot(0, -14, 17))); c.fillStyle = '#2b1c05'; c.font = '400 23px "Titan One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(inside, 0, -12.5); c.restore();
  }, () => done(over));
  const dance = () => doExercise({ quick: 1, make() {}, id: 'shake', move: 'wiggle', place, name: 'Wiggle dance', problem: 'The fruit is stuck up there. Let’s do a wiggle dance to shake it down!', how: 'The more you wiggle, the more it shakes.', won: 'Bump, bump, bump! Down it all came.', pic(c, d, t, cycle) {
    const on = cycle && !still, left = Math.round(8 - d * 8); fruitTree(c, f, { left, lean: on ? Math.sin(t * 12.57) * .16 : 0 }); for (let k = left; k < 8; k++) { const [x] = HANG[k]; c.save(); c.translate(x * 1.25, 2 + k % 3 * 4); c.scale(.62, .62); drawFruit(c, f); c.restore(); } if (on) for (let k = 0; k < 2; k++) { const q = (t * 1.1 + k * .5) % 1; c.save(); c.translate(k ? 28 : -30, -84 + q * q * 84); c.rotate(q * 5); c.scale(.62, .62); drawFruit(c, f); c.restore(); } pals.slice(0, 1).forEach(id => petAt(c, id, -152, -Math.abs(on ? Math.sin(t * 6.28) : 0) * 12, .78, t)); } }, sorting);
  G.foot_(sym('go', 'note', 'Do the wiggle dance', dance)); const hello = `What a lot of ${F.many}! They are too high to reach. Let’s do a wiggle dance to shake them down.`; say(hello); G.nudge(() => say(hello));

  const grass = el('div', 'fallen');
  function sorting() {
    phase = 'sort'; G.tune('garden'); G.box.append(grass); grass.replaceChildren(...O.tags.map((tag, k) => { const b = put(el('button', '', null, () => O.join ? match(b, tag) : inn(b)), canvas('food', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 46, w / 46); drawFruit(c, f); }, true), tag !== '' && el('b', '', String(tag))); b.setAttribute('aria-label', tag === '' ? F.one : `${F.one} ${tag}`); b.style.setProperty('--d', k * 50 + 'ms'); return b; }));
    G.foot_(el('h2', 'askline', O.text), !O.join && put(el('div', 'pair three'), !O.join && level(kid) > 4 && sym('go', 'tick', 'That’s enough', enough), !O.join && sym('go also', 'turn', 'Take one out', out))); say(O.say); G.nudge(() => say(O.say));
  }
  const put_ = b => { b.classList.add('in'); b.disabled = true; inside++; bump = .3; play('plip'); };
  function inn(b) { if (phase !== 'sort') return; put_(b); if (level(kid) <= 4 && inside === O.n) good(); }
  function out() { const b = [...grass.querySelectorAll('.in')].pop(); if (!b) return say('The basket is empty.'); b.classList.remove('in'); b.disabled = false; inside--; play('tip'); }
  function enough() { if (phase !== 'sort') return; if (inside === O.n) return good(); slips++; play('nearly'); say(inside < O.n ? `There are ${inside} in the basket. We need ${O.n}, so put some more in.` : `There are ${inside} in the basket. We only need ${O.n}. Take some out.`); }
  function match(b, tag) {
    if (phase !== 'sort') return; if (first && first.b === b) { b.classList.remove('held'); first = null; return play('tap'); } if (!first) { first = { b, tag }; b.classList.add('held'); play('tap'); return say(String(tag).replace('−', 'minus '), { caption: `${tag} ${O.sign} ? = ${O.goal}` }); }
    const a = first; first = null; a.b.classList.remove('held'); const x = num(a.tag), y = num(tag), ok = (O.sign === '×' ? x * y : x + y) === O.goal; if (!ok) { slips++; play('nearly'); for (const e of [a.b, b]) { e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); } return say(O.tell(a.tag, tag)); }
    put_(a.b); put_(b); play('right'); if (!grass.querySelector('button:not(.in)')) return good(); say(fresh('right'), { caption: `${a.tag} ${O.sign} ${tag} = ${O.goal}` });
  }
  function good() {
    phase = 'done'; over = true; G.nudge(null); G.foot_(); play('right'); const extra = learned(G, 'maths', slips < 2), B = barnOf(kid); B.crates++; B.treats = Math.min(30, B.treats + 2); jobDone(kid, place, 'shake'); save();
    say(O.join ? 'Every pair is in the basket!' : `${O.n} ${F.many}, exactly right!`); G.soon(() => { grass.remove(); G.end('What a basket of fruit!', { extra: [...extra, crateWon(1)], speak: 'You filled a crate for the farm shop, and there are treats for the pets.' }); }, 1700);
  }
}
export const orchard = (place, i, pet, done) => treesOf(store.kid, place)[i] ? shakeTree(place, i, pet, done) : plantTree(place, i, done);

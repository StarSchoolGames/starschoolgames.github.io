/* Feeding time: each pet asks for its dinner, and the child makes it up by putting the right food in the bowl. */
import { el, put, sym, calm, pick, rnd, shuffle } from './ui.js';
import { ink, dot, blob, shadow } from './art.js';
import { P } from './pets.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt, picture } from './farmgame.js';
import { barnOf } from './farmland.js';
import { crateWon } from './harvest.js';
import { thirst } from './watering.js';
import { VEG, drawVeg, many, single } from './crops.js';
import { byId, CREATURES } from './creatures.js';
import { doExercise } from './exercise.js';
import { store, save } from './store.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

const from = (a, b) => a + rnd(b - a + 1), few = (n, f) => `${n} ${n === 1 ? single(f) : many(f)}`;
/* one dinner: [{ f: food, n: how many, ask: what the bubble says }] and what is on the shelf */
export function dinner(at, own) {
  const others = shuffle(Object.keys(VEG).filter(v => VEG[v].grow && v !== own)), foods = [own, ...others], sum = (max = 9) => { let s; do s = thirst(at); while (s[1] > max); return [String(s[0]), s[1]]; };
  if (at <= 4) { const n = from(1, 4); return { order: [{ f: own, n, ask: '' }], shelf: shuffle(foods.slice(0, 2)) }; }
  if (at === 5) { const a = from(2, 5), b = from(1, 3); return { order: [{ f: own, n: a, ask: String(a) }, { f: foods[1], n: b, ask: String(b) }], shelf: shuffle(foods.slice(0, 3)) }; }
  const [p, a] = sum(), [q, b] = sum(); return { order: [{ f: own, n: a, ask: p }, { f: foods[1], n: b, ask: q }], shelf: shuffle(foods.slice(0, 3)) };
}
export function feedingTime(place, pet, done) {
  const kid = store.kid, B = barnOf(kid), at = level(kid), still = calm(), all = helpers(kid, place, 3, pet), guests = all.length ? all : CREATURES.filter(k => k.place === place).slice(0, 3).map(k => k.id);
  let who = -1, D = null, bowl = [], slips = 0, over = false, phase = 'start', eat = 0, drop = 0; const fed = new Set(), back = scenery((c, w, h) => sky(c, w, h, place, .5));
  const G = game('Feeding time', place, (c, w, h, t, dt) => {
    back(c, w, h); const s = Math.min(w / 230, h / 190), y = h * .7; drop = Math.max(0, drop - dt * 3); eat = Math.max(0, eat - dt);
    guests.forEach((id, i) => { if (i === who) return; const x = w * (i < who || who < 0 && i === 0 ? .1 + i * .05 : .9 - (guests.length - 1 - i) * .12); petAt(c, id, x, h * .62 - (fed.has(i) && !still ? Math.abs(Math.sin(t * 4 + i)) * 8 : 0), s * .72, t + i, { flip: x > w / 2 }); });
    if (who < 0) return sacks(c, w * .5, h * .9, s);
    petAt(c, guests[who], w * .5 - 52 * s, y - (eat && !still ? Math.abs(Math.sin(t * 11)) * 5 * s : 0), s * 1.35, t); if (phase === 'order') bubble(c, w * .5 + 34 * s, y - 92 * s, s);
    c.save(); c.translate(w * .5 + 40 * s, h * .93); c.scale(s * 1.15, s * 1.15); shadow(c, 0, 0, 54); ink(c, g => g.fill('#8a3f5f', dot(0, -32, 52, 13)));
    const show = eat ? bowl.slice(0, Math.ceil(bowl.length * eat / 2)) : bowl; show.forEach((f, i) => { const k = i % 6, r = Math.floor(i / 6); c.save(); c.translate(-36 + k * 14.5 + r % 2 * 6, -37 - r * 11 - (i === show.length - 1 ? drop * 46 : 0)); c.scale(.66, .66); drawVeg(c, f); c.restore(); });
    ink(c, g => { g.fill('#ff6f91', P('M-54 -32 C-50 -14 50 -14 54 -32 L42 -2 Q0 6 -42 -2Z')); g.top(c => { for (const x of [-26, 0, 26]) blob(c, '#ffd1dc', x, -11 + Math.abs(x) * -.05, 5); }); }); c.restore();
  }, () => done(over));
  const sacks = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s * 1.2, s * 1.2); for (const [a, b, k] of [[-34, 0, 1], [34, 0, 1], [0, 4, 1.15]]) { c.save(); c.translate(a, b); c.scale(k, k); sack(c); c.restore(); } c.restore(); };
  const sack = c => { shadow(c, 0, 0, 26); ink(c, g => { g.fill('#d9b37a', P('M-22 0 C-28 -20 -22 -42 -12 -46 L12 -46 C22 -42 28 -20 22 0Z')); g.fill('#d9b37a', P('M-12 -46 L-17 -58 L0 -53 L17 -58 L12 -46Z')); g.line([[-12, -46], [12, -46]], 4, '#a5683d'); }); c.save(); c.translate(0, -22); c.scale(.8, .8); drawVeg(c, 'carrot'); c.restore(); };
  function bubble(c, x, y, s) {
    const rows = D.order, tall = rows.length * 34 + 12, small = at <= 4, wide = small ? Math.max(52, rows[0].n * 25 + 18) : 60 + Math.max(...rows.map(o => o.ask.length)) * 11; c.save(); c.translate(x, y); c.scale(s, s); ink(c, g => { g.fill('#fff', c => c.roundRect(-wide / 2, -tall / 2, wide, tall, 16)); g.fill('#fff', P(`M${-wide / 2 + 14} ${tall / 2 - 5} L${-wide / 2 - 6} ${tall / 2 + 16} L${-wide / 2 + 32} ${tall / 2 - 5}Z`)); });
    rows.forEach((o, i) => { const Y = -tall / 2 + 23 + i * 34, have = bowl.filter(f => f === o.f).length; if (small) for (let k = 0; k < o.n; k++) { c.save(); c.globalAlpha = k < have ? .28 : 1; c.translate((k - (o.n - 1) / 2) * 25, Y); c.scale(.66, .66); drawVeg(c, o.f); c.restore(); } else { c.fillStyle = '#33204d'; c.font = '400 20px "Titan One", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(o.ask, wide / 2 - 44, Y + 1); c.save(); c.translate(wide / 2 - 24, Y); c.scale(.72, .72); drawVeg(c, o.f); c.restore(); } }); c.restore();
  }
  const speak = a => a.replace('−', 'minus').replace('×', 'times').replace('÷', 'divided by').replace('¼', 'a quarter').replace('⅓', 'a third').replace('⅕', 'a fifth');
  const words = () => { const n = byId[guests[who]].name; return at <= 5 ? `${n} would like ${D.order.map(o => few(o.n, o.f)).join(' and ')}.` : `${n} would like some ${D.order.map(o => many(o.f)).join(' and ')}. ${D.order.map(o => `For the ${many(o.f)}, work out ${speak(o.ask)}.`).join(' ')}`; };
  const counts = new Map();
  function next() {
    who++; if (who >= guests.length) return finish(); phase = 'order'; bowl = []; counts.clear(); G.tune('garden'); D = dinner(at, VEG[byId[guests[who]].food] ? byId[guests[who]].food : pick(Object.keys(VEG).filter(v => VEG[v].grow)));
    G.foot_(put(el('div', 'stones shelf'), ...D.shelf.map(f => { const b = picture(c => drawVeg(c, f), '', () => { if (phase !== 'order') return; if (bowl.length >= 24) return say('The bowl is full!'); bowl.push(f); drop = 1; play('plip'); tell(f); }), n = el('i', 'count', '0'); n.hidden = true; b.append(n); b.setAttribute('aria-label', `Add ${single(f)}`); counts.set(f, n); return b; })), put(el('div', 'pair three'), sym('go', 'bowl', 'Dinner’s ready', serve), sym('go also', 'turn', 'Take one out', () => { const f = bowl.pop(); if (!f) return say('The bowl is empty.'); play('tip'); tell(f); }))); say(words()); G.nudge(() => say(words()));
  }
  const tell = f => { const k = bowl.filter(x => x === f).length, n = counts.get(f); n.textContent = k; n.hidden = !k; };
  function serve() {
    if (phase !== 'order') return; if (!bowl.length) return say('The bowl is empty! ' + words()); const bad = bowl.find(f => !D.order.some(o => o.f === f)), no = m => { slips++; play('nearly'); say(m); }; if (bad) return no(`${cap(many(bad))} are not on the list. Take them out.`);
    for (const o of D.order) { const k = bowl.filter(f => f === o.f).length; if (k !== o.n) return no(at <= 5 ? (k < o.n ? `That is ${few(k, o.f)}. We need ${o.n}, so add ${o.n - k} more.` : `That is ${few(k, o.f)}. We only need ${o.n}, so take ${k - o.n} out.`) : `There are ${k < o.n ? 'not enough' : 'too many'} ${many(o.f)}. Work out ${speak(o.ask)} again.`); }
    phase = 'eat'; eat = 2; G.foot_(); G.nudge(null); play('munch'); G.soon(() => play('munch'), 700); G.soon(() => play('munch'), 1400); say(`Munch, munch, munch! ${byId[guests[who]].name} loved that.`); fed.add(who); G.soon(next, 2300);
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function finish() { phase = 'done'; over = true; who = guests.length; const extra = learned(G, 'maths', slips < 2); B.crates++; B.treats = Math.min(30, B.treats + 2); jobDone(kid, place, 'feast'); save(); who = -1; G.end('Every tummy is full!', { extra: [...extra, crateWon(1)], speak: 'You made all those dinners yourself. Here is a crate for the farm shop.' }); }
  const lift = () => doExercise({ quick: 1, make() {}, id: 'sacks', move: 'squats', place, name: 'Feeding time', problem: 'The food is in big heavy sacks. Let’s lift them!', how: 'Bend your knees to lift, just like a real farmer.', won: 'All the food is ready!', pic(c, d, t, cycle) { const u = cycle ? (1 - Math.cos(cycle * 6.283)) / 2 : 1, n = Math.floor(d * 3.2); ink(c, g => { g.fill('#c98a4b', c => c.roundRect(6, -12, 84, 12, 3)); }); for (let i = 0; i < Math.min(3, n); i++) { c.save(); c.translate([26, 68, 47][i], i > 1 ? -48 : -12); c.scale(.8, .8); sack(c); c.restore(); } if (n < 3) { c.save(); c.translate(-26, -30 * (1 - u)); c.scale(.8, .8); sack(c); c.restore(); } } }, next);
  const hello = 'The animals are hungry! First, let’s lift the sacks of food.'; G.foot_(sym('go', 'bolt', 'Lift the sacks', lift)); say(hello); G.nudge(() => say(hello));
}

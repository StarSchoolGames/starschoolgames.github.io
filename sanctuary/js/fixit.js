/* The fix-it shed: a machine has broken down. Find the parts that fit, tighten the bolts, then get it going again with an exercise. */
import { el, put, sym, calm, pick, rnd, shuffle } from './ui.js';
import { ink, dot, blob, shadow, INK } from './art.js';
import { P } from './pets.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt, picture, nearby } from './farmgame.js';
import { farmOf, barnOf } from './farmland.js';
import { crateWon } from './harvest.js';
import { thirst } from './watering.js';
import { drawTractor, drawDigger } from './vehicles.js';
import { doExercise } from './exercise.js';
import { store, save } from './store.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

const ring = (n, r, a = -1.571) => c => { for (let i = 0; i < n; i++) { const q = a + i * 6.2832 / n; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); };
/* the parts the youngest match by shape. about 36 wide, middle at 0,0 */
const SHAPE = {
  circle: { col: '#4fb4f0', path: dot(0, 0, 17), clue: 'It is round, with no corners.' }, square: { col: '#ff6f7d', path: c => c.rect(-15, -15, 30, 30), clue: 'It has four sides, all the same.' }, triangle: { col: '#ffd84d', path: c => { c.moveTo(0, -18); c.lineTo(18, 14); c.lineTo(-18, 14); c.closePath(); }, clue: 'It has three sides.' },
  star: { col: '#ffa23f', path: c => { for (let i = 0; i < 10; i++) { const q = -1.571 + i * .6283, r = i % 2 ? 8.5 : 19; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); }, clue: 'It has five points.' }, hexagon: { col: '#9a78e8', path: ring(6, 18), clue: 'It has six sides.' }, heart: { col: '#ff8fb8', path: P('M0 17 C-24 2 -18 -17 -8 -15 C-3 -14 0 -9 0 -7 C0 -9 3 -14 8 -15 C18 -17 24 2 0 17Z'), clue: 'It has two bumps at the top and a point at the bottom.' }
};
const gear = (c, text, col = '#b9c3d6') => { ink(c, g => { for (let i = 0; i < 8; i++) { const q = i * .7854; g.line([[Math.cos(q) * 12, Math.sin(q) * 12], [Math.cos(q) * 19, Math.sin(q) * 19]], 7, col); } g.fill(col, dot(0, 0, 16)); g.top(c => blob(c, '#fff6e0', 0, 0, 12.5)); }); c.fillStyle = INK; c.font = `400 ${String(text).length > 2 ? 11 : 16}px "Titan One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 1); };
const DOTS = { 1: [[0, 0]], 2: [[-6, 0], [6, 0]], 3: [[-7, 5], [7, 5], [0, -7]], 4: [[-6, -6], [6, -6], [-6, 6], [6, 6]], 5: [[-7, -7], [7, -7], [-7, 7], [7, 7], [0, 0]], 6: [[-6, -9], [6, -9], [-6, 0], [6, 0], [-6, 9], [6, 9]], 7: [[-8, -9], [8, -9], [-8, 0], [8, 0], [-8, 9], [8, 9], [0, 0]], 8: [[-9, -9], [0, -9], [9, -9], [-6, 0], [6, 0], [-9, 9], [0, 9], [9, 9]], 9: [[-9, -9], [0, -9], [9, -9], [-9, 0], [0, 0], [9, 0], [-9, 9], [0, 9], [9, 9]] };
/* three holes to fill: what each asks for, what fits, and what else is on the bench */
export function parts(at) {
  if (at <= 4) { const s = shuffle(Object.keys(SHAPE)); return s.slice(0, 3).map(k => ({ shape: k, right: k, all: shuffle([k, ...shuffle(s.filter(x => x !== k)).slice(0, 2)]), say: `Which part fits this hole? It is a ${k}.`, hint: SHAPE[k].clue })); }
  if (at === 5) return shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 3).map(n => ({ dots: n, right: n, all: shuffle([n, ...nearby(n, 2)]), say: 'Count the dots in the hole. Which cog has the same number?', hint: 'Touch each dot as you count it.' }));
  const seen = new Set(), out = []; while (out.length < 3) { const [ask, n] = thirst(at); if (!seen.has(n)) { seen.add(n); out.push({ ask: String(ask), right: n, all: shuffle([n, ...nearby(n, 3)]), say: `This hole says ${speak(ask)}. Which cog fits?`, hint: `Work out ${speak(ask)}.` }); } } return out;
}
const speak = a => String(a).replace('−', 'minus').replace('×', 'times').replace('÷', 'divided by').replace('¼', 'a quarter').replace('⅓', 'a third').replace('⅕', 'a fifth');

export function fixIt(place, pet, done) {
  const kid = store.kid, B = barnOf(kid), at = level(kid), N = B.did.fix || 0, isDigger = N % 2, still = calm(), todo = parts(at), SPOT = [-62, 0, 62]; let phase = 'parts', i = 0, slips = 0, over = false, bolts = [0, 0, 0], turn = [0, 0, 0], drive = 0, smoke = 1, pop = 0;
  const pals = helpers(kid, place, 1, pet), back = scenery((c, w, h) => { sky(c, w, h, place, .5); });
  const machine = (c, o = {}) => isDigger ? drawDigger(c, G.L, { arm: .3, ...o }) : drawTractor(c, G.L, o), named = isDigger ? 'digger' : 'tractor';
  const G = game('Fix-it shed', place, (c, w, h, t, dt) => {
    back(c, w, h); pop = Math.max(0, pop - dt); const going = phase === 'go'; if (going) drive += dt; const s = Math.min(w / 260, h / 210), mx = w * (going ? -.25 + .67 * Math.min(1, 1 - Math.pow(1 - Math.min(1, drive / 2.4), 2)) : .3), my = h * (going ? .8 : .43), k = s * (going ? 1.5 : 1);
    c.save(); c.translate(mx, my + (going && !still ? Math.sin(t * 30) * 1.2 : 0)); c.scale(k, k); if (!going) c.rotate(-.05); shadow(c, 0, 0, 54); machine(c, { kid: going ? kid : null, roll: going ? Math.min(drive, 2.4) * 6 : 0 }); if (!going) for (let q = 0; q < 4; q++) { const f = still ? q / 4 : (t * .5 + q / 4) % 1; blob(c, `rgba(90,80,110,${.5 * (1 - f) * smoke})`, 26 + Math.sin(q * 3 + t) * 5, -54 - f * 40, 6 + f * 11); } c.restore();
    pals.forEach(id => petAt(c, id, w * .8, h * (going ? .8 : .43), s * .95, t, { flip: true })); if (going) return;
    /* the engine, opened up */
    c.save(); c.translate(w / 2, h * .73); c.scale(s, s); ink(c, g => { g.fill(G.L.body, c => c.roundRect(-108, -44, 216, 84, 14)); g.fill('#fff0cf', c => c.roundRect(-100, -36, 200, 68, 10)); });
    todo.forEach((o, n) => { const x = SPOT[n], open = n >= i && phase === 'parts', now = n === i && phase === 'parts'; c.save(); c.translate(x, -2); if (now) { const r = 31 + (still ? 0 : Math.sin(t * 5) * 1.6); blob(c, '#ffc93c', 0, 0, r, r); }
      if (o.shape) { c.save(); c.scale(1.25, 1.25); ink(c, g => g.fill(open ? '#4a3b57' : SHAPE[o.shape].col, SHAPE[o.shape].path)); c.restore(); }
      else if (open) { ink(c, g => g.fill('#4a3b57', dot(0, 0, 25))); if (o.dots) for (const [a, b] of DOTS[o.dots]) blob(c, '#ffd84d', a * 1.35, b * 1.35, 3.8); else { c.fillStyle = '#fff'; c.font = `400 ${o.ask.length > 5 ? 11 : o.ask.length > 3 ? 14 : 20}px "Titan One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.ask, 0, 1); } }
      else { c.save(); c.scale(1.3, 1.3); gear(c, o.right, ['#ff9fb5', '#9fd8f5', '#c3b0f2'][n]); c.restore(); }
      if (!open) { turn[n] += (bolts[n] * 1.571 - turn[n]) * Math.min(1, dt * 10); const z = phase === 'bolts' && bolts.findIndex(b => b < 2) === n; c.save(); c.translate(0, 27); if (z) blob(c, '#ffc93c', 0, 0, 13); c.rotate(turn[n]); ink(c, g => { g.fill(bolts[n] > 1 ? '#6ccb5f' : '#8d86a8', ring(6, 8)); g.top(c => { c.fillStyle = INK; c.fillRect(-5, -1.3, 10, 2.6); }); if (z) g.line([[6, 0], [46, 0]], 7, '#c9d2e3'); }); c.restore(); }
      c.restore(); }); c.restore();
  }, () => done(over));
  function ask() {
    const o = todo[i]; phase = 'parts'; G.foot_(el('h2', 'askline', o.shape ? 'Which part fits?' : o.dots ? 'How many dots?' : `Which cog fits ${o.ask}?`), put(el('div', 'stones'), ...o.all.map(x => { const b = picture(c => o.shape ? ink(c, g => g.fill(SHAPE[x].col, SHAPE[x].path)) : gear(c, x), '', () => {
      if (x !== o.right) { slips++; b.disabled = true; b.classList.add('gone'); play('nearly'); return say(o.shape ? `That one is a ${x}. ${o.hint}` : `${fresh('retry')} ${o.hint}`, { caption: o.hint }); } play('click'); i++; pop = .3; if (i < 3) { say(fresh('right')); G.foot_(); return G.soon(ask, 1100); } say('Every part is in! Now let’s tighten the bolts.'); G.foot_(); G.soon(tighten, 1500); }); b.setAttribute('aria-label', o.shape ? x : `Cog ${x}`); return b; }))); say(o.say); G.nudge(() => say(o.say));
  }
  function tighten() {
    phase = 'bolts'; i = 3; const words = 'Turn the spanner. Each bolt needs two turns.'; G.foot_(sym('go', 'spanner', 'Turn the spanner', () => { const n = bolts.findIndex(b => b < 2); if (n < 0) return; bolts[n]++; play('click'); if (bolts.every(b => b > 1)) { G.foot_(); G.nudge(null); play('right'); say('Nice and tight!'); G.soon(power, 1100); } })); say(words); G.nudge(() => say(words)); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  function power() {
    const lift = N % 2, go = () => doExercise({ quick: 1, make() {}, id: 'fix', move: lift ? 'chair' : 'pressUps', place, name: 'Fix-it shed', problem: lift ? `Be the jack! Hold the ${named} up while the wheel goes on.` : 'The tyre has gone flat! Let’s pump it up.', how: lift ? 'Strong legs keep it steady.' : 'Every press-up pumps in more air.', won: lift ? 'The wheel is on!' : 'The tyre is nice and round again!', pic(c, d, t, cycle) {
      if (lift) { const y = cycle || d > .9 ? -16 * Math.min(1, d * 6) : 0; ink(c, g => { g.fill('#e2453f', P(`M-16 0 L16 0 L7 ${-8 + y * .5} L-7 ${-8 + y * .5}Z`)); }); c.translate(6, y); c.scale(.86, .86); machine(c); return; }
      const r = 20 + d * 22, flat = (1 - d) * .45; c.translate(30, 0); c.scale(.82, .82); c.save(); c.translate(14, 0); c.scale(1 + flat * .4, 1 - flat); ink(c, g => { g.fill('#3a3148', dot(0, -r, r)); g.fill(G.L.hub, dot(0, -r, r * .5)); g.top(c => { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.arc(0, -r, r * .8, 3.6, 5); c.stroke(); }); }); c.restore(); ink(c, g => { const u = cycle ? (1 - Math.cos(cycle * 6.283)) / 2 : 0; g.line([[-50, -4], [-20, -8], [-8, -14]], 4, '#55486b'); g.fill('#4f78b8', c => c.roundRect(-64, -40, 18, 40, 4)); g.line([[-55, -40], [-55, -58 + u * 14]], 5, '#8d86a8'); g.line([[-68, -58 + u * 14], [-42, -58 + u * 14]], 6, '#8d86a8'); }); } }, finish);
    const words = lift ? 'Last job. The wheel needs to go back on.' : 'Last job. One tyre is flat.'; G.foot_(sym('go', 'bolt', lift ? 'Hold it up' : 'Pump the tyre', go)); say(words); G.nudge(() => say(words)); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  function finish() {
    phase = 'go'; over = true; smoke = 0; G.nudge(null); const extra = learned(G, 'maths', slips < 2); B.crates++; jobDone(kid, place, 'fix'); save(); G.foot_(); play('chug'); say(`Chug, chug, vroom! The ${named} works again!`); G.soon(() => G.end(`You mended the ${named}!`, { extra: [...extra, crateWon(1)], speak: 'The farmer next door gave you a crate to say thank you.' }), 2800);
  }
  i = 0; ask(); say(`Oh dear, the ${named} has broken down! Some parts have fallen out. ${todo[0].say}`, { caption: todo[0].say });
}

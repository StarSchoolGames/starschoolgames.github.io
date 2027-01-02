/* Tractor Harvest: steer up and down the rows and collect only what is on the order card.
   field: which field is ripe, or null for a drive round picking up vegetables that fell off a lorry. */
import { el, put, round, sym, stage as canvas, calm, pick, rnd, shuffle } from './ui.js';
import { ink, dot, blob, shadow } from './art.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt } from './farmgame.js';
import { farmOf, barnOf } from './farmland.js';
import { VEG, squares, sprite, drawVeg, many, single } from './crops.js';
import { drawTractor, drawTrailer } from './vehicles.js';
import { doExercise } from './exercise.js';
import { store, save } from './store.js';
import { FOODS, MOST } from './food.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

const V = Object.keys(VEG), from = (a, b) => a + rnd(b - a + 1);
/* spelling pairs: right, wrong */
const SPELL = {
  7: 'because becuase,friend freind,school shcool,said sed,people peple,water warter,could cud,every evry,pretty prity,child chiled,garden gardin,happy happey,after arfter,money muney',
  8: 'thought thort,early erly,island iland,answer anser,enough enuf,library libary,different diffrent,surprise suprise,weight wieght,favourite favrit,breakfast brekfast,circle cercle,century centuary,popular populer',
  10: 'necessary neccessary,rhythm rythm,definite definate,separate seperate,vegetable vegtable,neighbour nieghbour,interrupt interupt,muscle muscel,yacht yaught,queue queu,restaurant restaraunt,temperature temprature,occasion ocassion,environment enviroment'
};
const BLENDS = { sh: ['ship', 'fish', 'shop', 'shed', 'wish', 'shell'], ch: ['chip', 'much', 'chin', 'rich', 'chop', 'lunch'], other: ['hat', 'dog', 'sun', 'leg', 'pin', 'mud', 'frog', 'slip', 'nest', 'tent'] };
const prime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
/* an order: n to collect, good() and bad() make something for the rows: { v: vegetable, tag: words on a little sign } */
export function order(kid, crop, words) {
  const at = level(kid, words ? 'literacy' : 'maths');
  if (words) {
    if (at <= 5) { const l = pick(at <= 4 ? ['s', 'p'] : ['s', 'p', 'c', 'b']), yes = V.filter(v => v[0] === l), no = V.filter(v => v[0] !== l); return { subject: 'literacy', n: at <= 4 ? 5 : 6, letter: l, text: `Starts with ${l}`, say: `Collect things that start with the same sound as ${single(yes[0])}.`, see: `Collect things that start with ${l}, like ${single(yes[0])}.`, good: () => ({ v: pick(yes) }), bad: () => ({ v: pick(no) }), name: 1, no: i => `${single(i.v)[0].toUpperCase() + single(i.v).slice(1)} does not start like ${single(yes[0])}.` }; }
    if (at === 6) { const k = pick(['sh', 'ch']), no = [...BLENDS[k === 'sh' ? 'ch' : 'sh'], ...BLENDS.other]; return { subject: 'literacy', n: 6, text: `Words with ${k}`, say: `Collect the words with ${k} in them.`, good: () => ({ v: crop, tag: pick(BLENDS[k]) }), bad: () => ({ v: crop, tag: pick(no) }), name: 1, no: i => `${i.tag} has no ${k} in it. Look for ${k}.` }; }
    const list = SPELL[at === 7 ? 7 : at <= 9 ? 8 : 10].split(',').map(x => x.split(' ')); return { subject: 'literacy', n: at > 8 ? 9 : 7, text: 'Spelt correctly', say: 'Collect the words that are spelt correctly. Leave the muddled ones behind.', good: () => ({ v: crop, tag: pick(list)[0] }), bad: () => { const p = pick(list); return { v: crop, tag: p[1], right: p[0] }; }, no: i => `That one was muddled. It should be ${i.right}.` };
  }
  const colours = { red: 1, orange: 1, yellow: 1, green: 1 }, tagged = (text, speak, n, ok, top, why) => { const all = Array.from({ length: top }, (_, i) => i + 1), yes = all.filter(ok), no = all.filter(x => !ok(x)); return { subject: 'maths', n, text, say: speak, good: () => ({ v: crop, tag: String(pick(yes)) }), bad: () => ({ v: crop, tag: String(pick(no)) }), no: i => why(+i.tag) }; };
  if (at <= 5) { const n = at <= 4 ? from(4, 6) : from(6, 8); if (rnd(2)) { const k = pick(Object.keys(colours)), yes = V.filter(v => VEG[v].colour === k), no = V.filter(v => VEG[v].colour !== k); return { subject: 'maths', n, colour: k, text: `${n} ${k} ones`, say: `Collect ${n} ${k} ones.`, good: () => ({ v: pick(yes) }), bad: () => ({ v: pick(no) }), no: i => `That one is ${VEG[i.v].colour}. We need ${k} ones.` }; } const no = V.filter(v => v !== crop && (!VEG[crop] || VEG[v].colour !== VEG[crop].colour)); return { subject: 'maths', n, pic: crop, text: `${n} ${many(crop)}`, say: `Collect ${n} ${many(crop)}.`, good: () => ({ v: crop }), bad: () => ({ v: pick(no) }), no: i => `That is a ${single(i.v)}. We need ${many(crop)}.` }; }
  if (at === 6) { const n = from(11, 14), no = V.filter(v => v !== crop && (!VEG[crop] || VEG[v].colour !== VEG[crop].colour)); return { subject: 'maths', n, pic: crop, often: .72, text: `${n} ${many(crop)}`, say: `Collect ${n} ${many(crop)}. That is 1 ten and ${n - 10} more. The trailer holds 10.`, good: () => ({ v: crop }), bad: () => ({ v: pick(no) }), no: i => `That is a ${single(i.v)}. We need ${many(crop)}.` }; }
  if (at === 7) return pick([() => tagged('Even numbers', 'Collect the even numbers. They end in 2, 4, 6, 8 or 0.', 7, x => x % 2 === 0, 20, x => `${x} is odd. Even numbers end in 2, 4, 6, 8 or 0.`), () => tagged('In the 5 times table', 'Collect the numbers in the 5 times table.', 7, x => x % 5 === 0, 50, x => `${x} is not in the 5 times table. Look for numbers ending in 5 or 0.`)])();
  if (at <= 9) { const m = at === 8 ? pick([3, 4]) : pick([6, 7, 8]); return tagged(`Multiples of ${m}`, `Collect the multiples of ${m}. They are the numbers in the ${m} times table.`, 8, x => x % m === 0, m * 10, x => `${x} is not in the ${m} times table. ${Math.floor(x / m) * m || m} is.`); }
  if (at === 10) { const m = pick([24, 36, 40]); return tagged(`Factors of ${m}`, `Collect the factors of ${m}. They divide into ${m} with nothing left over.`, 7, x => m % x === 0, m, x => `${m} does not divide by ${x} exactly.`); }
  return at === 11 || rnd(2) ? tagged('Prime numbers', 'Collect the prime numbers. Only 1 and the number itself divide into them.', 8, prime, 30, x => x === 1 ? '1 is not prime. Primes have exactly two factors.' : `${x} is not prime. It divides by ${[2, 3, 5].find(d => x % d === 0)}.`) : tagged('Square numbers', 'Collect the square numbers, like 4, which is 2 times 2.', 7, x => Number.isInteger(Math.sqrt(x)), 100, x => `${x} is not a square number. ${Math.floor(Math.sqrt(x)) ** 2} is.`);
}

export function tractorHarvest(place, field, pet, done) {
  const kid = store.kid, F = farmOf(kid, place), B = barnOf(kid), q = field != null ? F.p[field] : null, crop = q ? q.f : pick(['carrot', 'tomato', 'sweetcorn']), age = level(kid), still = calm(), turn = (B.did.drive || 0) + (kid.age > 3 ? 1 : 0), O = order(kid, crop, turn % 2 === 0);
  B.did.drive = (B.did.drive || 0) + 1;
  let lane = 1, y = null, far = 0, roll = 0, got = 0, slips = 0, phase = 'go', items = [], nextAt = 0, dry = 0, load = [], tens = 0, bounced = false, riders = [], over = false, geo = {}, speed = 0, lastNo = -9, clock = 0, extra = [], hop = 0, waiting = helpers(kid, place, 3, pet), puffs = [];
  const half = Math.max(2, Math.ceil(O.n / 2)), pace = Math.min(.34, .15 + Math.max(0, age - 4) * .026), back = scenery((c, w, h) => { sky(c, w, h, place, .24); });
  const G = game('Tractor Harvest', place, (c, w, h, t, dt) => {
    clock = t; const top = h * .25, LH = (h - top - 6) / 3, s = Math.min(LH / 88, w / 420), nose = Math.min(w * .56, 232 * s); geo = { top, LH, s, w };
    if (y == null) y = lane; y += (lane - y) * Math.min(1, dt * 7); speed += ((phase === 'go' ? 1 : 0) - speed) * Math.min(1, dt * 3.5); const v = pace * w * speed * dt; far += v; roll += v / (20 * s); hop = Math.max(0, hop - dt);
    back(c, w, h); pets(c, w, top, t);
    for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#94603c' : '#8a5636'; c.fillRect(0, top + i * LH, w, LH + 8); c.fillStyle = 'rgba(60,30,15,.28)'; const gap = 74 * s; for (let x = -(far % gap); x < w; x += gap) { c.beginPath(); c.ellipse(x + 20, top + (i + .8) * LH, 26 * s, 5 * s, 0, 0, 7); c.fill(); } c.fillStyle = '#6fb457'; c.fillRect(0, top + i * LH - 3, w, 6); }
    if (phase === 'go') spawn(w, s);
    const ty = top + (y + .86) * LH, bump = still ? 0 : Math.abs(Math.sin(far / (34 * s))) * 2.4 * speed + (hop ? Math.sin(hop * 16) * 6 : 0), list = [];
    for (const i of items) { i.x -= v; if (i.fly != null) { i.fly += dt * 1.9; const f = Math.min(1, i.fly), X = i.from + (nose - 178 * s - i.from) * f, Y = top + (i.lane + .6) * LH + (ty - 52 * s - top - (i.lane + .6) * LH) * f - Math.sin(f * 3.14) * 70 * s; list.push([99, () => item(c, i, X, Y, s * (1 - f * .35), true)]); if (f >= 1) { i.gone = 1; land(i); } continue; }
      if (i.out != null) { i.out += dt; list.push([99, () => { c.save(); c.globalAlpha = Math.max(0, 1 - i.out); item(c, i, i.x + i.out * 120 * s, top + (i.lane + .6) * LH - Math.sin(Math.min(1, i.out) * 3.14) * 90 * s, s, true); c.restore(); }]); if (i.out > 1) i.gone = 1; continue; }
      list.push([i.lane + .5, () => item(c, i, i.x, top + (i.lane + .62) * LH, s, false, t)]); if (phase === 'go' && i.x < nose + 14 * s && i.x > nose - 90 * s && Math.abs(i.lane - y) < .5) hit(i); }
    items = items.filter(i => !i.gone && i.x > -90 * s);
    list.push([y + .6, () => { for (const p of puffs) { p.t += dt; c.globalAlpha = Math.max(0, .5 - p.t * .5); blob(c, '#fff', p.x - p.t * 30, p.y - p.t * 60 * s, (5 + p.t * 12) * s); } c.globalAlpha = 1; puffs = puffs.filter(p => p.t < 1);
      c.save(); c.translate(nose - 166 * s, ty - bump * .7); c.scale(s, s); shadow(c, 0, 0, 44); drawTrailer(c, G.L, () => cargo(c, t), roll); c.restore(); c.save(); c.translate(nose - 54 * s, ty - bump); c.scale(s, s); shadow(c, 0, 2, 52); drawTractor(c, G.L, { kid, roll }); c.restore(); }]);
    if (!still && speed > .5 && rnd(9) === 0) puffs.push({ x: nose - 20 * s, y: ty - 92 * s, t: 0 }); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  }, () => done(over));
  /* pets wait by the hedge. Every now and then one jumps on for a ride */
  function pets(c, w, top, t) { waiting.forEach((id, i) => petAt(c, id, w * (.56 + i * .17), top - 1 - (still ? 0 : Math.abs(Math.sin(t * 3 + i * 2)) * 6), .62 * Math.min(1.1, top / 95), t + i, { flip: true })); }
  function cargo(c, t) { riders.forEach((r, i) => { const f = Math.min(1, (clock - r.t) * 1.6), x = [-22, 20, 0][i], yy = -34 - Math.sin(f * 3.14) * 50 - (still ? 0 : Math.abs(Math.sin(t * 5 + i)) * 3 * speed); petAt(c, r.id, x + (1 - f) * 120, yy, .62, t + i); }); load.forEach((v, i) => { c.save(); c.translate(-32 + (i % 5) * 16, -42 - Math.floor(i / 5) * 12); c.scale(.62, .62); pic(c, v); c.restore(); }); }
  const pic = (c, v) => { c.translate(0, 20); sprite(c, 'veg:' + v, 64, 70, 2, q => { q.translate(0, -18); drawVeg(q, v); }); };
  function item(c, i, x, y, s, loose, t = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); if (!loose) { blob(c, '#5b3420', 0, 20, 26, 7); if (!still) c.translate(0, Math.sin(t * 3 + i.x0) * 1.5); } c.save(); c.translate(0, i.tag ? -16 : 0); c.scale(i.tag ? .95 : 1.3, i.tag ? .95 : 1.3); pic(c, i.v); c.restore();
    if (i.tag && !loose) { c.font = '400 20px "Titan One", sans-serif'; const w = Math.max(40, c.measureText(i.tag).width + 16); ink(c, g => g.fill('#fff6dc', c => c.roundRect(-w / 2, 0, w, 27, 8))); c.fillStyle = '#33204d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i.tag, 0, 14); } c.restore();
  }
  function spawn(w, s) {
    if (far < nextAt) return; nextAt = far + Math.max(w * .3, (O.letter || !items.length || !items[0].tag ? 150 : 190) * s); const last = items.at(-1), lanes = shuffle([0, 1, 2].filter(l => age > 4 || !last || Math.abs(last.lane - l) < 2)), two = Math.random() < (age <= 4 ? .25 : .5), make = (ok, l) => { let x, n = 0; do x = ok ? O.good() : O.bad(); while (x.tag && items.some(i => i.tag === x.tag) && ++n < 9); const i = { ...x, ok, lane: l, x: w + 60 * s, x0: rnd(9) }; items.push(i); };
    const ok = dry > 0 || Math.random() < (O.often || .58); dry = ok ? 0 : dry + 1; make(ok, lanes[0]); if (two) { const l = [0, 1, 2].filter(l => l !== lanes[0]); make(Math.random() < .25, pick(l)); }
  }
  function hit(i) {
    const P = geo; if (i.ok) { if (got >= O.n) return; i.fly = 0; i.from = i.x; got++; play('pop'); const left = O.n - got; say(O.name ? `${i.tag || single(i.v)}. ${got}` : String(got), { caption: left ? `${O.name ? (i.tag || single(i.v)) + '! ' : ''}${got} so far. ${left} more.` : `${got}! That is all of them.` }); tally(); return; }
    i.out = 0; slips++; play('boing'); hop = .5; if (clock - lastNo > 2.5) { lastNo = clock; say(`Boing! ${O.no(i)}`, { caption: `Boing! ${O.no(i)}` }); }
  }
  function land(i) {
    load.push(i.v); if (load.length === 10) { play('tip'); G.soon(() => { load = []; tens++; tally(); say('That makes ten! Ten fills the crate.', { caption: 'Ten! The crate is full.' }); }, 500); }
    if (got >= O.n) { if (phase === 'go') { phase = 'stop'; G.soon(finish, 1500); } return; }
    if (!bounced && got >= half) { bounced = true; phase = 'stop'; return G.soon(bumpy, 700); }
    if (got % 2 === 0 || got === 1) ride();
  }
  function ride() { const id = waiting.shift(); if (!id) return; riders.push({ id, t: clock }); play('boing'); }
  function bumpy() {
    const words = 'Bumpy track ahead! The tractor needs your power to get over the bumps.', go = () => doExercise({ quick: 1, make() {}, id: 'bump', move: 'turn', place, name: 'Bumpy track', problem: 'Bumpy track! Power the tractor over the bumps.', how: 'Every bounce gets you over a bump.', won: 'Right over the top!', pic: (c, d, t, cycle) => { const u = Math.abs(Math.sin(cycle * Math.PI)); ink(c, g => { for (let i = 0; i < 4; i++) g.fill('#8a5636', dot(-66 + ((i * 44 - cycle * 44) % 176 + 176) % 176 - 22, 3, 17, 8)); }); c.save(); c.translate(0, -u * 15); c.rotate((u - .5) * -.1); drawTractor(c, G.L, { kid, roll: cycle * 3 }); c.restore(); } }, () => { phase = 'go'; ride(); steer(); say(`Off we go again! ${O.n - got} more to find.`); });
    G.foot_(sym('go', 'bolt', 'Bounce over the bumps', go)); say(words); G.nudge(() => say(words)); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  function finish() {
    const words = () => { over = true; extra = learned(G, O.subject, slips < 3 + Math.floor(O.n / 4)); let speak = '', line = 'All aboard! What a harvest.'; if (q) { const n = squares(q.m).length, crates = 1 + Math.floor(n / 5); B.crates += crates; B.treats = Math.min(30, B.treats + 5); if (FOODS[q.f]) kid.food[q.f] = Math.min(MOST, (kid.food[q.f] || 0) + 5); q.f = null; q.s = 0; q.b = 0; kid.did.crops = (kid.did.crops || 0) + 1; speak = `You filled ${crates} ${crates === 1 ? 'crate' : 'crates'} for the farm shop, and there are treats for the pets.`; extra.push(put(el('div', 'xp crate'), canvas('food', (c, w, h) => { c.translate(w / 2, h * .9); c.scale(w / 60, w / 60); drawCrate(c, crop); }, true), el('b', '', `+${crates} ${crates === 1 ? 'crate' : 'crates'}`))); } else { B.treats = Math.min(30, B.treats + 3); speak = 'There are new treats for the pets.'; } jobDone(kid, place, 'pick'); save(); G.end(line, { extra, speak }); };
    steerOff(); if (O.subject === 'maths' && O.n > 10) return G.ask(`1 full crate of ten and ${O.n - 10} more. How many altogether?`, O.n, [O.n + 10, Number(`${O.n - 10}1`) === O.n ? O.n - 1 : Number(`${O.n - 10}1`)], `Start at 10 and count on ${O.n - 10}.`, first => { if (!first) slips += 3; words(); }); words();
  }

  /* steering: slide a finger, use the arrows, or the arrow keys */
  const to = l => { l = Math.max(0, Math.min(2, l)); if (l !== lane) { lane = l; play('tick'); } }, aim = e => { const r = G.box.getBoundingClientRect(); to(Math.floor((e.clientY - r.top - geo.top) / geo.LH)); };
  G.box.onpointerdown = e => { if (phase !== 'go') return; try { G.box.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } aim(e); e.preventDefault(); }; G.box.onpointermove = e => { if (phase === 'go' && (e.buttons || e.pressure)) aim(e); }; G.box.style.touchAction = 'none';
  G.p.addEventListener('keydown', e => { const d = { ArrowUp: -1, ArrowDown: 1, w: -1, s: 1 }[e.key]; if (d && phase === 'go') { to(lane + d); e.preventDefault(); } });
  const card = put(el('div', 'order'), O.pic || O.letter || O.colour ? canvas('shape', (c, w, h) => { c.translate(w / 2, h / 2); const k = w / 48; if (O.pic) { c.scale(k, k); drawVeg(c, O.pic); } else if (O.colour) { const L = V.filter(v => VEG[v].colour === O.colour).slice(0, 2); L.forEach((v, i) => { c.save(); c.translate(w * (L.length > 1 ? i ? .2 : -.2 : 0), 0); c.scale(k * .62, k * .62); drawVeg(c, v); c.restore(); }); } else { c.fillStyle = '#33204d'; c.font = `400 ${w * .9}px "Titan One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(O.letter, 0, 0); } }, true) : null, el('b', '', O.text)), slots = el('div', 'tens'); G.box.append(put(card, slots));
  function tally() { const shown = Math.min(10, O.n - tens * 10), now = got - tens * 10; slots.replaceChildren(...(tens ? [el('em', '', `${tens} ten`)] : []), ...Array.from({ length: shown }, (_, i) => el('i', i < now ? 'on' : ''))); slots.setAttribute('aria-label', `${got} of ${O.n}`); }
  function steer() { const again = round('sound', 'Hear the order again', () => say(O.say, { caption: O.see || O.say })); G.foot_(put(el('div', 'steer'), round('up', 'Steer up', () => to(lane - 1), 'big-round'), round('up', 'Steer down', () => to(lane + 1), 'big-round down'), el('p', 'say', (O.see || O.say).split('. ')[0].replace(/\.?$/, '.')), again)); G.nudge(null); }
  const steerOff = () => { G.box.onpointerdown = G.box.onpointermove = null; };
  if (window.sanctuary) window.sanctuary.round = () => ({ items, lane, got, n: O.n, O });              // handy when testing
  tally(); steer(); say(`${O.say} Slide your finger up and down to steer.`, { caption: `${O.see || O.say} Slide up and down to steer.` });
}
/* a crate just won, for the end of a job */
export const crateWon = (n, crop = 'carrot') => put(el('div', 'xp crate'), canvas('food', (c, w, h) => { c.translate(w / 2, h * .9); c.scale(w / 60, w / 60); drawCrate(c, crop); }, true), el('b', '', `+${n} ${n === 1 ? 'crate' : 'crates'}`));
export function drawCrate(c, v) { c.save(); for (const [x, y] of [[-14, -26], [2, -29], [16, -25]]) { c.save(); c.translate(x, y); c.scale(.72, .72); drawVeg(c, v); c.restore(); } c.restore(); ink(c, g => { g.fill('#e0a05c', c => c.roundRect(-27, -23, 54, 23, 3)); g.top(c => { c.strokeStyle = '#a5683d'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-26, -12); c.lineTo(26, -12); for (const x of [-18, 18]) { c.moveTo(x, -22); c.lineTo(x, -1); } c.stroke(); }); }); }

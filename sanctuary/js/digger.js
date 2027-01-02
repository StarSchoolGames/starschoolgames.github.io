/* Big Digger: dig a new patch to match a picture or a number, then power the arm with squats to dig deep.
   field: which field to dig, or null when they are only digging for treasure. */
import { el, put, sym, stage as canvas, calm, pick, rnd } from './ui.js';
import { ink, dot, blob, shadow } from './art.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt } from './farmgame.js';
import { farmOf, barnOf } from './farmland.js';
import { bit, squares } from './crops.js';
import { drawDigger } from './vehicles.js';
import { doExercise } from './exercise.js';
import { landOf } from './lands.js';
import { MUD, drawMud, dugUp } from './mud.js';
import { save, store } from './store.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

/* rows of a shape, drawn with x. The first ones are for the youngest */
const SHAPES = [
  [['xx', 'xx'], ['xxx'], ['x', 'x', 'x'], ['xx', '.x'], ['xxx', '.x.'], ['xxxx']],
  [['xxx', 'x..'], ['.x.', 'xxx', '.x.'], ['xx.', '.xx'], ['xxx', 'xxx'], ['x.x', 'xxx'], ['xxxx', 'x...'], ['xxx', '.x.', '.x.'], ['xx', 'xx', 'xx']]
];
const pack = (rows, X, Y) => rows.reduce((m, r, y) => m | [...r].reduce((n, k, x) => n | (k === 'x' ? bit(x + X, y + Y) : 0), 0), 0);
/* what to dig. mask: an exact shape. rows, cols: any place will do. area: any rectangle that size */
export function order(at) {
  if (at <= 5) { const s = pick(SHAPES[at <= 4 ? 0 : 1]), C = at <= 4 ? 4 : 5, R = at <= 4 ? 3 : 4, n = s.join('').replace(/\./g, '').length; return { C, R, n, mask: pack(s, rnd(C - s[0].length + 1), rnd(R - s.length + 1)), lines: at <= 4, text: `Dig ${n} squares`, say: `Dig ${n} squares to match the picture. Tap the grass to dig.` }; }
  if (at <= 8) { const [r, c] = pick(at === 6 ? [[2, 3], [2, 4], [2, 5], [3, 2]] : [[3, 4], [3, 3], [4, 3], [3, 5], [4, 4], [2, 5]]); return { C: 5, R: 4, n: r * c, r, c, text: `${r} rows of ${c}`, say: `Dig ${r} rows of ${c}. Rows go along, from side to side.`, ask: { q: 'One plant fits in each square. How many plants will fit?', a: r * c, w: [r + c === r * c ? r * c + 1 : r + c, r * c + c], hint: `Count in ${c}s: ${Array.from({ length: r }, (_, i) => c * (i + 1)).join(', ')}.` } }; }
  const [a, b] = pick([[3, 4], [2, 5], [3, 5], [4, 4], [2, 4], [4, 5]]), n = a * b, round = at >= 10;
  return { C: 5, R: 4, n, area: 1, text: `Room for ${n} plants`, say: `Dig one rectangle with room for exactly ${n} plants. You choose how long and how wide.`, ask: (w, h) => round ? { q: `Each square is 1 metre wide. How long is a fence all the way round?`, a: 2 * (w + h) + ' m', w: [w * h + (w * h === 2 * (w + h) ? 2 : 0) + ' m', w + h + ' m'], hint: `Add the four sides: ${w} and ${h} and ${w} and ${h}.` } : { q: `Which sum shows how many plants fit?`, a: `${h} × ${w} = ${n}`, w: [`${h} + ${w} = ${n}`, `${n} × ${w} = ${h}`], hint: `There are ${h} rows, with ${w} in every row.` } };
}
const size = m => { const s = squares(m), xs = s.map(a => a[0]), ys = s.map(a => a[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1; return { w, h, full: w * h === s.length }; };

export function bigDigger(place, field, pet, done) {
  const O = order(level(store.kid)); let mask = 0, queue = [], busy = null, slips = 0, over = false, phase = 'dig', found = null, wipes = 0, flies = [], geo = {}, told = 0, lines = O.lines;
  const dig = { x: 0, y: 0, arm: .2, flip: 1, mud: 0, roll: 0, set: 0 }, still = calm();
  const back = scenery((c, w, h) => { sky(c, w, h, place, .2); });
  const at = (x, y) => [geo.x + (x + .5) * geo.s, geo.y + (y + .5) * geo.s];
  const G = game('Big Digger', place, (c, w, h, t, dt) => {
    const s = Math.min(w * .96 / O.C, (h * .8 - 6) / O.R, 150); if (geo.s !== s || geo.w !== w || geo.h !== h) { geo = { s, w, h, x: (w - s * O.C) / 2, y: h - 8 - s * O.R }; lay(); }
    back(c, w, h); const u = s / 100;
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.roundRect(geo.x - 4, geo.y - 4, s * O.C + 8, s * O.R + 8, 18); c.fill();
    const turf = landOf[place] ? landOf[place].wall[2] : '#83cc59';
    for (let y = 0; y < O.R; y++) for (let x = 0; x < O.C; x++) { const X = geo.x + x * s, Y = geo.y + y * s, on = mask & bit(x, y); c.fillStyle = on ? '#4f2c1a' : turf; c.beginPath(); c.roundRect(X + 2, Y + 2, s - 4, s - 4, 12 * u + 4); c.fill();
      if (on) { c.fillStyle = '#7f4d2f'; c.beginPath(); c.roundRect(X + 2, Y + 9 * u + 2, s - 4, s - 9 * u - 4, 12 * u + 4); c.fill(); for (const [a, b] of [[.3, .4], [.65, .3], [.5, .7], [.78, .66]]) blob(c, '#a5683d', X + a * s, Y + b * s, 8 * u, 4.5 * u); }
      else { if ((x + y) % 2) { c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); } c.strokeStyle = 'rgba(40,40,70,.3)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); for (const d of [-5, 0, 5]) { c.moveTo(X + s * .3 + d * .5, Y + s * .72); c.lineTo(X + s * .3 + d, Y + s * .72 - 11 * u); } c.stroke(); if (lines && O.mask & bit(x, y)) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([9, 8]); c.beginPath(); c.roundRect(X + 8, Y + 8, s - 16, s - 16, 10); c.stroke(); c.setLineDash([]); } } }
    /* pets cheering at the back */
    pals.forEach((id, i) => petAt(c, id, w * (pals.length > 1 ? .12 + i * .16 : .14), geo.y - 2 - (still ? 0 : Math.abs(Math.sin(t * 3 + i)) * 5), .72 * Math.min(1, h / 420), t + i));
    if (!dig.set) { dig.set = 1; dig.x = w * .62; dig.y = geo.y + s * .25; }
    move(dt, s); if (phase !== 'mud') { c.save(); c.translate(dig.x, dig.y); const k = s / 118; c.scale(dig.flip * k, k); shadow(c, -2, 0, 46); drawDigger(c, G.L, { kid: G.kid, arm: dig.arm, mud: dig.mud, roll: dig.roll }); c.restore(); }
    flies = flies.filter(f => (f.t += dt) < .7); for (const f of flies) blob(c, '#7a4a2c', f.x + f.a * f.t * 160 * u, f.y - Math.sin(f.t / .7 * 3.14) * 46 * u, f.r * u);
    if (phase === 'mud') { const k = Math.min(w, h) / 86, j = still ? 0 : Math.sin(t * 2) * 3; c.fillStyle = 'rgba(31,21,71,.72)'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * .52 + j); if (wipes > 2) { blob(c, 'rgba(255,240,150,.35)', 0, 0, 36 * k * .8); } c.scale(k, k); drawMud(c, found); if (wipes < 3) { const r = 1 - wipes * .2; ink(c, g => { for (const [x, y, q] of LUMP.slice(0, 9 - wipes * 3)) g.fill(wipes % 2 ? '#8a5636' : '#7a4a2c', dot(x * r, y * r, q)); }); } c.restore(); }
  }, () => done(over));
  const LUMP = [[0, 0, 16], [-13, -6, 12], [13, -6, 12], [-9, 11, 12], [10, 11, 12], [0, -15, 11], [-18, 5, 9], [18, 4, 9], [0, 17, 9]];
  const pals = helpers(G.kid, place, 2, pet);

  /* the grass is made of real buttons, so it can be tapped, dragged over or reached with a keyboard */
  const grid = el('div', 'squares'), cells = []; G.box.append(grid);
  for (let y = 0; y < O.R; y++) for (let x = 0; x < O.C; x++) { const b = el('button', '', null, () => tap(x, y)); b.at = [x, y]; cells.push(b); grid.append(b); name(b); }
  function name(b) { const [x, y] = b.at; b.setAttribute('aria-label', `Row ${y + 1}, square ${x + 1}, ${mask & bit(x, y) ? 'dug' : 'grass'}`); }
  function lay() { Object.assign(grid.style, { left: geo.x + 'px', top: geo.y + 'px', width: geo.s * O.C + 'px', height: geo.s * O.R + 'px', gridTemplateColumns: `repeat(${O.C}, 1fr)` }); dig.set = 0; }

  function tap(x, y) {
    if (phase !== 'dig') return; const k = bit(x, y), waiting = queue.findIndex(q => q.k === k); if (waiting >= 0) return;
    if (O.mask) { if (mask & k) return say('That square is already dug.'); if (!(O.mask & k)) { slips++; play('nearly'); const b = cells[y * O.C + x]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if (slips > 1) lines = true; return say(slips > 1 ? 'Let’s keep that bit as grass. Look for the white lines.' : 'Let’s keep that bit as grass. Look at the picture again.'); } }
    queue.push({ k, x, y, fill: !!(mask & k) }); play('tap');
  }
  function move(dt, s) {
    if (!busy && queue.length) { busy = queue.shift(); busy.t = 0; busy.from = [dig.x, dig.y]; const [cx, cy] = at(busy.x, busy.y); dig.flip = busy.x < 1 ? -1 : 1; busy.to = [cx - dig.flip * s * .6, cy + s * .12]; }
    if (!busy) { dig.arm += (.2 - dig.arm) * Math.min(1, dt * 6); return; }
    const quick = O.n > 9 ? 1.7 : level(G.kid) > 5 ? 1.25 : 1, drive = .34, T = busy.t += dt * quick, f = Math.min(1, T / drive), e = f * f * (3 - 2 * f); dig.x = busy.from[0] + (busy.to[0] - busy.from[0]) * e; dig.y = busy.from[1] + (busy.to[1] - busy.from[1]) * e; if (f < 1) dig.roll += dt * 9;
    const a = T - drive; dig.arm = a < 0 ? .2 : a < .24 ? .2 + a / .24 * .8 : Math.max(0, 1 - (a - .24) / .3);
    if (a >= .24 && !busy.hit) { busy.hit = 1; mask ^= busy.k; dig.mud = busy.fill ? 0 : 1; play('dig'); const [cx, cy] = at(busy.x, busy.y); for (let i = 0; i < 7; i++) flies.push({ x: cx, y: cy, t: 0, a: Math.random() - .5, r: 4 + rnd(5) }); name(cells[busy.y * O.C + busy.x]); const n = squares(mask).length; if (!busy.fill) say(String(n), { caption: O.mask || n < O.n ? `${n}!` : null }); }
    if (a > .56) { dig.mud = 0; busy = null; if (!queue.length) check(); }
  }
  function check() {
    const n = squares(mask).length, z = n ? size(mask) : {};
    if (O.mask) { if (mask === O.mask) good(); return; }
    if (n === O.n && z.full && (O.area || z.w === O.c && z.h === O.r)) return good(z);
    if (n >= O.n && n !== told) { told = n; slips++; play('nearly'); say(n > O.n ? `That is ${n}. You need ${O.n}. Tap a dug square to fill it in again.` : O.area ? 'The number is right. Now make it one neat rectangle. Tap a dug square to fill it in.' : z.full && z.w === O.r ? `Nearly. That is ${z.h} rows of ${z.w}. Rows go along, side to side.` : `Every row needs ${O.c}. Tap a dug square to fill it in again.`); }
  }
  function good(z) {
    phase = 'asked'; play('right'); G.nudge(null);
    /* the field is kept straight away, so it is theirs even if they stop here */
    if (field != null) { farmOf(G.kid, place).p[field] = { m: mask, f: null, s: 0, at: 0, b: 0 }; save(); }
    const ask = typeof O.ask === 'function' ? O.ask(z.w, z.h) : O.ask; if (!ask) { say(`${squares(mask).length} squares. ${fresh('right')}`); return G.soon(() => deep(slips < 2), 1500); }
    G.soon(() => G.ask(ask.q, ask.a, ask.w, ask.hint, first => deep(first && slips < 3)), 700);
  }
  let extra = [];
  function deep(first) {
    extra = learned(G, 'maths', first); over = true; jobDone(G.kid, place, 'dig'); phase = 'deep'; const words = 'The ground is hard underneath. Let’s power up the digger and dig deep!';
    const go = () => doExercise({ quick: 1, make() {}, id: 'dig', move: 'turn', place, name: 'Big Digger', problem: 'The digger needs your muscle power!', how: 'Your squats power the digger’s arm.', won: 'What a deep hole!', pic: (c, d, t, cycle) => { const a = (1 - Math.cos(cycle * 6.283)) / 2; c.translate(-10, 0); c.scale(.84, .84); ink(c, g => g.fill('#7a4a2c', dot(50, 4, 34, 6 + d * 8))); blob(c, '#3a2118', 50, 6, 28, 3 + d * 8); ink(c, g => g.fill('#8a5636', dot(-58, 0, 8 + d * 26, 6 + d * 24))); drawDigger(c, G.L, { kid: G.kid, arm: a * .9, mud: a < .5 && cycle > .5 ? 1 : 0 }); } }, treasure);
    G.foot_(sym('go', 'bolt', 'Dig deep', go)); say(words); G.nudge(() => say(words));
  }
  function treasure() {
    const B = barnOf(G.kid), first = !Object.keys(B.mud).length; if (!first && field != null && Math.random() > .7) { phase = 'end'; return end('You dug a brand new patch!'); }
    found = dugUp(B.mud); wipes = 0; phase = 'mud'; grid.remove(); const wipe = el('button', 'wipe', null, () => { if (wipes > 2) return; wipes++; play('splash'); if (wipes < 3) return say(['', 'Something is under there! Keep wiping.', 'Nearly clean. One more!'][wipes]); wipe.remove(); play('level'); const isNew = !B.mud[found]; B.mud[found] = (B.mud[found] || 0) + 1; save(); const M = MUD[found]; end(isNew ? `You found a ${M.name.toLowerCase()}!` : `Another ${M.name.toLowerCase()}!`, `${M.fact} ${M.bye || ''}`, M); }); wipe.setAttribute('aria-label', 'Wipe the mud off'); G.box.append(wipe);
    card.remove(); G.foot_(el('p', 'say', 'Tap the mud to wipe it off.')); say('Something is stuck in the bucket! Tap it to wipe off the mud.'); G.nudge(() => say('Tap the muddy lump to wipe it clean.')); wipe.focus({ preventScroll: true });
  }
  const end = (line, fact = '', M) => G.end(line, { speak: fact || (field != null ? 'Now it needs some seeds.' : ''), extra: [...extra, M && el('p', 'fact', fact)].filter(Boolean) });

  /* the order card */
  const card = put(el('div', 'order'), O.r && canvas('shape', (c, w, h) => { const k = Math.min(w / (O.c + .6), h / 2.6); for (let x = 0; x < O.c; x++) { c.fillStyle = '#7a4a2c'; c.beginPath(); c.roundRect((w - k * O.c) / 2 + x * k + 1.5, h * .12, k - 3, k - 3, 4); c.fill(); } const y = h * .12 + k + h * .2, a = (w - k * O.c) / 2 + 4, b = w - a; ink(c, g => { g.line([[a, y], [b, y]], 4, '#ffc93c'); g.line([[b - 8, y - 7], [b, y], [b - 8, y + 7]], 4, '#ffc93c'); }); }, true), O.mask && canvas('shape', (c, w, h) => { const k = Math.min(w / O.C, h / O.R); c.translate((w - k * O.C) / 2, (h - k * O.R) / 2); for (let y = 0; y < O.R; y++) for (let x = 0; x < O.C; x++) { c.fillStyle = O.mask & bit(x, y) ? '#7a4a2c' : '#a5dc7c'; c.beginPath(); c.roundRect(x * k + 1.5, y * k + 1.5, k - 3, k - 3, 4); c.fill(); } }, true), el('b', '', O.text)); G.box.append(card);
  G.foot_(el('p', 'say', O.mask ? 'Tap the grass to dig. Match the picture.' : O.area ? 'Tap squares to dig. Tap again to fill one in.' : 'Tap squares to dig. Rows go along. Tap again to fill one in.')); say(O.say);
  G.nudge(() => { if (phase !== 'dig') return; lines = lines || !!O.mask; say(O.mask ? 'Tap a square with a white line round it.' : O.say); });
  cells[0].focus({ preventScroll: true });
}


/* The duck pond's submarine. It plays like Tractor Harvest: steer up and down through the water and collect only what the order card asks for.
   Halfway the engine needs the child's own power, and at the end they bring up one of the pond's secrets (POND in pondswim.js). */
import { el, put, round, sym, calm, rnd, shuffle, confetti } from './ui.js';
import { ink, dot, blob, INK } from './art.js';
import { P } from './pets.js';
import { game, level, learned, scenery, sky, helpers } from './farmgame.js';
import { farmOf, barnOf, duck } from './farmland.js';
import { look } from './vehicles.js';
import { childRider, petRider } from './rides.js';
import { crateWon } from './harvest.js';
import { task, drawItem, calledIt } from './tasks.js';
import { POND, drawPond, pondSwim } from './pondswim.js';
import { doExercise } from './exercise.js';
import { store, save } from './store.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

/* about 130 wide, middle at 0,0, facing right. roll: how far the propeller has turned */
export function drawSub(c, L, { rider, pal, t = 0, roll = 0, light } = {}) {
  if (light) { c.fillStyle = 'rgba(255,246,176,.3)'; c.beginPath(); P('M56 -6 L150 -36 L150 34 L56 8Z')(c); c.fill(); }
  ink(c, g => { g.at(-62, 2, 0, () => { const k = Math.cos(roll * 5); g.fill('#ffc93c', dot(-5, -12 * k, 5, Math.abs(12 * k) + 2)); g.fill('#ffc93c', dot(-5, 12 * k, 5, Math.abs(12 * k) + 2)); }); g.line([[6, -30], [6, -54], [20, -54]], 6, L.trim); g.fill(L.body, c => c.roundRect(-20, -42, 40, 20, 8)); g.fill(L.body, P('M-62 2 C-54 -30 -20 -32 12 -32 C46 -32 62 -16 62 2 C62 22 40 32 6 32 C-26 32 -56 28 -62 2Z')); g.top(c => { c.fillStyle = L.trim; c.beginPath(); c.roundRect(-52, 13, 104, 6, 3); c.fill(); blob(c, 'rgba(255,255,255,.3)', 10, -24, 30, 4); }); g.fill('#fff6b0', dot(58, 2, 6, 8)); });
  const port = (r, x, q, s, y) => { ink(c, g => g.fill('#bff0ff', dot(x, -4, q))); if (r) { c.save(); c.beginPath(); c.arc(x, -4, q, 0, 7); c.clip(); c.translate(x, y); c.scale(s, s); r(c, t); c.restore(); } c.strokeStyle = L.trim; c.lineWidth = 4; c.beginPath(); c.arc(x, -4, q, 0, 7); c.stroke(); }; port(rider, 22, 18, .9, 42); port(pal, -18, 13, .66, 12);
}
export function submarine(place, pet, done) {
  const kid = store.kid, F = farmOf(kid, place), B = barnOf(kid), still = calm(), n_ = B.did.sub || 0, subject = ['science', 'maths', 'literacy'][n_ % 3], age = level(kid, subject), O = task(kid, subject), N = age <= 5 ? 6 : 8, L = look(place, F.up.paint);
  B.pond = B.pond || {}; let phase = 'dock', lane = 1, y = null, far = 0, speed = 0, got = 0, slips = 0, items = [], nextAt = 0, dry = 0, half = false, dive = 0, hop = 0, geo = {}, shown = null, lastNo = -9, clock = 0, over = false, load = [];
  const pace = Math.min(.3, .15 + Math.max(0, age - 4) * .02), rider = childRider(kid), cheer = childRider(kid, { up: true }), pals = helpers(kid, place, 1, pet), pal = pals[0] && petRider(pals[0]);
  const water = scenery((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fe8f2'); g.addColorStop(.25, '#4fc0de'); g.addColorStop(1, '#1d6f9e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.12)'; for (const x of [.1, .4, .75]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * (x + .09), 0); c.lineTo(w * (x - .06), h); c.lineTo(w * (x - .24), h); c.fill(); } }), shore = scenery((c, w, h) => sky(c, w, h, place, .42));
  const G = game('Submarine', place, (c, w, h, t, dt) => {
    clock = t; if (phase === 'dock') return dock(c, w, h, t); const top = h * .2, LH = (h * .9 - top) / 3, s = Math.min(LH / 82, w / 400), nose = Math.min(w * .42, 150 * s); geo = { top, LH }; if (y == null) y = -1.2; y += (lane - y) * Math.min(1, dt * (dive < 1 ? 2.2 : 6)); dive += dt; hop = Math.max(0, hop - dt);
    speed += ((phase === 'go' ? 1 : .12) - speed) * Math.min(1, dt * 3); const v = pace * w * speed * dt; far += v; water(c, w, h);
    for (let i = 0; i < 3; i++) if (i === lane) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.roundRect(-20, top + i * LH + 4, w + 40, LH - 8, 20); c.fill(); }
    /* the pond going by: sand, weeds, and ducks' feet at the top */
    c.fillStyle = '#c9ab70'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 20) c.lineTo(x, h * .945 + Math.sin((x + far) / 60) * 7); c.lineTo(w, h); c.fill(); const gap = 170 * s; for (let k = Math.floor(far / gap); k * gap - far < w + 60; k++) { const x = k * gap - far, q = (k * 37 % 10) / 10; ink(c, g => { for (const d of [-12, 0, 12]) g.line([[x + d, h], [x + d + 4, h - (26 + q * 20) * s], [x + d - 3 + (still ? 0 : Math.sin(t * 1.6 + k + d) * 5), h - (48 + q * 34) * s]], 7 * s, k % 2 ? '#3fa05a' : '#58bb62'); }, 1.6); }
    for (let i = 0; i < 2; i++) { const x = ((w * (.3 + i * .6) - far * .3) % (w + 120) + w + 120) % (w + 120) - 60; ink(c, g => { g.fill('#fff6d8', dot(x, 1, 30 * s, 13 * s)); for (const d of [-1, 1]) g.line([[x + d * 8 * s, 12 * s], [x + (d * 8 + (still ? 0 : Math.sin(t * 6 + d) * 6)) * s, 25 * s]], 4 * s, '#ffa23f'); }); }
    if (phase === 'go') spawn(w, s); const Y = l => top + (l + .5) * LH, sy = Y(y) + (still ? 0 : Math.sin(t * 2) * 3) + (hop ? Math.sin(hop * 20) * 5 : 0);
    for (const i of items) { i.x -= v; if (i.fly != null) { i.fly += dt * 2.2; const f = Math.min(1, i.fly); at(c, i.from + (nose - 10 * s - i.from) * f, Y(i.lane) + (sy - Y(i.lane)) * f, s * 1.25 * (1 - f * .7), () => drawItem(c, i, { on: true })); if (f >= 1) { i.gone = 1; landed(); } continue; } if (i.out != null) { i.out += dt; c.save(); c.globalAlpha = Math.max(0, 1 - i.out); at(c, i.x + i.out * 90 * s, Y(i.lane) - i.out * 50 * s, s * 1.25, () => drawItem(c, i)); c.restore(); if (i.out > 1) i.gone = 1; continue; }
      at(c, i.x, Y(i.lane) + (still ? 0 : Math.sin(t * 2.4 + i.ph) * 4), s * 1.3, () => drawItem(c, i)); if (phase === 'go' && i.x < nose + 78 * s && i.x > nose - 50 * s && Math.abs(i.lane - y) < .5) hit(i); }
    items = items.filter(i => !i.gone && i.x > -90 * s);
    at(c, nose, sy, s * 1.1, () => { c.rotate(Math.max(-.25, Math.min(.25, (lane - y) * .25))); drawSub(c, L, { rider: phase === 'end' ? cheer : rider, pal, t, roll: far / 60 + t, light: true }); });
    if (!still) for (let i = 0; i < 6; i++) { const q = (t * .8 + i / 6) % 1; c.strokeStyle = `rgba(255,255,255,${.8 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.arc(nose - 78 * s - q * 60 * s, sy - q * 34 * s + i % 3 * 7, 3 + i % 3 * 2, 0, 7); c.stroke(); }
    if (shown) { const q = Math.min(1, shown.t += dt * 3), k = Math.min(w, h) / 105 * q; c.fillStyle = `rgba(13,40,80,${.55 * q})`; c.fillRect(0, 0, w, h); at(c, w / 2, h * .46, k, () => { blob(c, 'rgba(255,240,150,.4)', 0, 0, 32); drawPond(c, shown.id); }); }
  }, () => done && done(over));
  const at = (c, x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
  function dock(c, w, h, t) { shore(c, w, h); const s = Math.min(w / 240, h / 200), b = still ? 0 : Math.sin(t * 1.8) * 3; ink(c, g => g.fill('#d9c07f', dot(w / 2, h * .68, 112 * s, 52 * s))); ink(c, g => g.fill('#4db9df', dot(w / 2, h * .68, 101 * s, 45 * s))); c.save(); c.beginPath(); c.rect(0, 0, w, h * .7 + b); c.clip(); at(c, w / 2, h * .66 + b, s * 1.05, () => drawSub(c, L, { rider, pal, t, roll: t * .3 })); c.restore(); blob(c, '#8fe0ee', w / 2, h * .71 + b, 68 * s, 6 * s); for (const [x, y, f] of [[-76, .7, 0], [74, .74, 1], [-30, .81, 0]]) at(c, w / 2 + x * s, h * y + (still ? 0 : Math.sin(t * 2 + x) * 2), s, () => duck(c, !!f)); }

  const card = put(el('div', 'order'), el('b', '', O.text)), slots = el('div', 'tens'), tally = () => { slots.replaceChildren(...Array.from({ length: N }, (_, i) => el('i', i < got ? 'on' : ''))); slots.setAttribute('aria-label', `${got} of ${N}`); };
  function start() { phase = 'go'; dive = 0; y = -1.2; B.did.sub = n_ + 1; save(); G.tune('garden'); G.box.append(put(card, slots)); tally(); steer(); play('splash'); say(`Dive, dive, dive! ${O.say} Slide your finger up and down to steer.`, { caption: `${O.say} Slide up and down to steer.` }); nextAt = 60; }
  function spawn(w, s) {
    if (far < nextAt) return; nextAt = far + Math.max(w * .32, 175 * s); const last = items.at(-1), lanes = shuffle([0, 1, 2].filter(l => age > 4 || !last || Math.abs(last.lane - l) < 2)), make = (ok, l) => { let x, n = 0; do x = ok ? O.good() : O.bad(); while (x.tag && !ok && items.some(i => i.tag === x.tag) && ++n < 9); items.push({ ...x, ok, lane: l, x: w + 70 * s, ph: rnd(9) }); }, ok = dry > 0 || Math.random() < .55; dry = ok ? 0 : dry + 1; make(ok, lanes[0]); if (Math.random() < (age <= 4 ? .3 : .6)) make(!ok && Math.random() < .5, [0, 1, 2].filter(l => l !== lanes[0])[rnd(2)]);
  }
  function hit(i) {
    if (i.ok) { if (got >= N) return; i.fly = 0; i.from = i.x; got++; tally(); play('pop'); return say(calledIt(i), { caption: `${calledIt(i)}! ${got} of ${N}` }); }
    i.out = 0; slips++; hop = .5; play('boing'); if (clock - lastNo > 2.4) { lastNo = clock; say(O.no(i)); }
  }
  function landed() { if (got >= N) { if (phase === 'go') { phase = 'stop'; G.soon(surface, 900); } return; } if (!half && got >= N / 2) { half = true; phase = 'stop'; G.soon(engine, 600); } }
  function engine() {
    const words = 'Uh oh, the engine is running out of puff. It needs your power!', go = () => doExercise({ quick: 1, make() {}, id: 'engine', move: 'turn', place, name: 'Power the submarine', problem: 'The submarine needs your muscle power!', how: '', won: 'Full power! Off we go.', pic(c, d, t, cycle) { c.translate(6, -44 + (still ? 0 : Math.sin(t * 2) * 3)); c.scale(.72, .72); drawSub(c, L, { pal, t, roll: cycle ? t * (1 + d * 5) : 0, light: d > .5 }); } }, () => { phase = 'go'; steer(); say(`Off we go again! ${O.say}`, { caption: `${N - got} more to find.` }); });
    G.foot_(sym('go', 'bolt', 'Power the engine', go)); say(words); G.nudge(() => say(words)); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  function surface() {
    phase = 'end'; steerOff(); G.nudge(null); const all = Object.keys(POND), fresh_ = all.filter(i => !B.pond[i]), id = shuffle(fresh_.length ? fresh_ : all)[0], M = POND[id]; B.pond[id] = (B.pond[id] || 0) + 1; over = true; const extra = learned(G, O.subject, slips < 3); B.crates++; B.treats = Math.min(30, B.treats + 2); save(); play('level'); shown = { id, t: 0 }; G.foot_(); say(`All ${N}! And look what the submarine found. ${M.name}! ${M.fact}`, { caption: `${M.name}! ${M.fact}` }); confetti(G.p);
    G.soon(() => G.end(`You found: ${M.name.toLowerCase()}`, { extra: [...extra, crateWon(1), el('p', 'fact', M.fact)], speak: fresh('farm') }), 4200);
  }
  const to = l => { l = Math.max(0, Math.min(2, l)); if (l !== lane) { lane = l; play('tick'); } }, aim = e => { const r = G.box.getBoundingClientRect(); to(Math.floor((e.clientY - r.top - geo.top) / geo.LH)); };
  G.box.onpointerdown = e => { if (phase !== 'go') return; try { G.box.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } aim(e); e.preventDefault(); }; G.box.onpointermove = e => { if (phase === 'go' && (e.buttons || e.pressure)) aim(e); }; G.box.style.touchAction = 'none'; const steerOff = () => { G.box.onpointerdown = G.box.onpointermove = null; };
  G.p.addEventListener('keydown', e => { const d = { ArrowUp: -1, ArrowDown: 1, w: -1, s: 1 }[e.key]; if (d && phase === 'go') { to(lane + d); e.preventDefault(); } });
  function steer() { G.foot_(put(el('div', 'steer'), round('up', 'Steer up', () => to(lane - 1), 'big-round'), round('up', 'Steer down', () => to(lane + 1), 'big-round down'), el('p', 'say', O.say.split('. ')[0].replace(/\.?$/, '.')), round('sound', 'Hear it again', () => say(O.say)))); G.nudge(null); }
  if (window.sanctuary) window.sanctuary.sub = () => ({ items, lane, got, N, O, phase });
  const hello = 'Your submarine is ready! Shall we dive down and explore the pond?'; G.foot_(put(el('div', 'pair'), sym('go', 'drop', 'Dive in the submarine', start), sym('go also', 'hand', 'Go for a swim', () => pondSwim(place, pet)))); G.foot.querySelector('.go').focus({ preventScroll: true }); say(hello); G.nudge(() => phase === 'dock' && say(hello));
}

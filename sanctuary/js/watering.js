/* Watering Time: pump or dance for water, fill the can to the line, then give each plant what it asks for.
   field: which field is thirsty, or null for the flower bed by the pump, which always likes a drink. */
import { el, put, sym, calm, pick, rnd } from './ui.js';
import { ink, dot, blob, shadow } from './art.js';
import { P } from './pets.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt } from './farmgame.js';
import { farmOf } from './farmland.js';
import { squares, plant, RIPE } from './crops.js';
import { drawCan, drawDrop } from './vehicles.js';
import { doExercise } from './exercise.js';
import { store, save, energy } from './store.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

const RAIN = ['#ff6f7d', '#ffa23f', '#ffd84d', '#6ccb5f', '#4fb4f0', '#9a78e8'];
/* the can: top is what a full one holds, tick the small lines, marks which ones have numbers, goal where to stop, near how close is close enough */
export function jug(at) {
  if (at <= 4) { const n = pick([2, 3]); return { top: 4, tick: 1, marks: {}, goal: n, near: .55, line: 1, words: 'up to the yellow line', hint: 'Stop when the water touches the yellow line.' }; }
  if (at === 5) { const [g, w] = pick([[2, 'half full'], [4, 'right to the top'], [2, 'half full'], [1, 'just a little bit, up to 1']]); return { top: 4, tick: 1, marks: { 1: '1', 2: '2', 3: '3', 4: '4' }, goal: g, near: .5, words: w, hint: g === 2 ? 'Half full is in the middle, the same above and below.' : `Look for the number ${g}.` }; }
  if (at === 6) { const g = 1 + rnd(5); return { top: 6, tick: 1, marks: { 0: '0', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6' }, goal: g, near: .5, unit: 'litres', words: `to ${g} ${g === 1 ? 'litre' : 'litres'}`, hint: `Find the line with ${g} next to it.` }; }
  if (at <= 8) { const g = pick([1, 3, 5, 7, 9]); return { top: 10, tick: 1, marks: { 0: '0', 2: '2', 4: '4', 6: '6', 8: '8', 10: '10' }, goal: g, near: .5, unit: 'litres', words: `to ${g} ${g === 1 ? 'litre' : 'litres'}`, hint: `${g} is halfway between ${g - 1} and ${g + 1}.` }; }
  if (at === 9) { const [g, w, h] = pick([[2, 'a quarter full', 'Half of 8 is 4. Half again is 2.'], [6, 'three quarters full', 'One quarter of 8 is 2. Three of those make 6.'], [4, 'half full', 'Half of 8 is 4.']]); return { top: 8, tick: 1, marks: { 0: '0', 8: '8' }, goal: g, near: .5, unit: 'litres', words: w, hint: h }; }
  const g = pick([.25, .75, 1.25, 1.5, 1.75]); return { top: 2, tick: .25, marks: { 0: '0', 1: '1', 2: '2' }, goal: g, near: .12, unit: 'litres', words: `to ${(g * 1000).toLocaleString('en-GB')} ml`, hint: '1 litre is 1,000 ml. Each small line is 250 ml.' };
}
/* what each plant asks for: [what its bubble says, how many, a hint] */
export function thirst(at) {
  const n = (a, b) => a + rnd(b - a + 1), one = {
    4: () => { const k = n(1, 3); return [k, k]; }, 5: () => { const k = n(2, 5); return [k, k]; }, 6: () => { const k = n(1, 3); return pick([[n(3, 7)], [`${k} + ${k}`, k * 2], [`${k + 1} + 2`, k + 3]]); },
    7: () => { const k = n(1, 4), a = n(5, 9), b = n(1, 4); return pick([[`double ${k}`, k * 2], [`${a} − ${b}`, a - b], [`half of ${k * 2}`, k]]); }, 8: () => { const k = n(2, 4), m = n(2, 6); return pick([[`${k} × 2`, k * 2], [`${m * 3} ÷ 3`, m], [`10 − ${10 - m}`, m]]); },
    9: () => { const m = n(2, 7), d = pick([4, 6, 8]); return pick([[`${m * d} ÷ ${d}`, m], [`¼ of ${m * 4}`, m], [`⅓ of ${m * 3}`, m]]); }, 10: () => { const m = n(2, 7); return pick([[`10% of ${m * 10}`, m], [`⅕ of ${m * 5}`, m], [`${m * 9} ÷ 9`, m], [`3² − ${9 - m}`, m]]); }, 12: () => { const m = n(2, 7); return pick([[`25% of ${m * 4}`, m], [`n + 6 = ${m + 6}`, m], [`3n = ${m * 3}`, m], [`−2 + ${m + 2}`, m]]); }
  }[at === 11 ? 10 : at](); return one.length === 1 ? [one[0], one[0]] : one;
}

export function wateringTime(place, field, pet, done) {
  const kid = store.kid, at = level(kid), F = farmOf(kid, place), q = field != null ? F.p[field] : null, crop = q ? q.f : 'sunflower', J = jug(at), still = calm(), count = at <= 4 ? 3 : at <= 6 ? 4 : 5;
  const row = Array.from({ length: q ? Math.max(3, Math.min(count, squares(q.m).length)) : count }, () => { const [ask, n] = thirst(at); return { ask: String(ask), n, got: 0, ok: 0, grow: 0, wet: 0, fall: 9 }; });
  let phase = 'pump', lv = 0, hold = false, settle = 0, slips = 0, spill = 0, can = { x: .5, y: .2, tilt: 0, to: 0 }, rainbow = 0, over = false, timer = null, geo = [], extra = [];
  const back = scenery((c, w, h) => sky(c, w, h, place, .52)), pals = helpers(kid, place, 3, pet), word = J => `${J.words}`, drop = n => { const d = lookDrop(); return n === 1 ? `1 ${d}` : `${n} ${d}s`; }, lookDrop = () => G.L.drop || 'drop';
  const G = game('Watering Time', place, (c, w, h, t, dt) => {
    back(c, w, h); if (rainbow) bow(c, w, h, Math.min(1, rainbow += dt * .6)); pals.forEach((id, i) => petAt(c, id, w * (.1 + i * .4), h * .6 - (rainbow && !still ? Math.abs(Math.sin(t * 6 + i)) * 16 : 0), .7 * Math.min(1.1, h / 400), t + i, { flip: i === 2 }));
    if (phase === 'pump') pumpScene(c, w, h, t); else if (phase === 'fill') fillScene(c, w, h, t, dt); else rowScene(c, w, h, t, dt);
  }, () => done(over));
  function bow(c, w, h, f) { c.save(); c.lineWidth = Math.min(w, h) * .026; RAIN.forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = .9; c.beginPath(); c.arc(w / 2, h * .62, Math.min(w * .46, h * .56) - i * c.lineWidth * .96, Math.PI, Math.PI * (1 + f)); c.stroke(); }); c.restore(); }

  /* ---- 1: get some water ---- */
  function pumpScene(c, w, h, t) { const s = Math.min(w / 210, h / 170); c.save(); c.translate(w * .36, h * .86); c.scale(s * 1.35, s * 1.35); bigPump(c, still ? 0 : .15 + Math.sin(t * 1.5) * .12); c.restore(); c.save(); c.translate(w * .74, h * .88); c.scale(s * 1.2, s * 1.2); shadow(c, 0, 0, 30); drawCan(c, G.L); c.restore(); cloud(c, w * .76, h * .2 + (still ? 0 : Math.sin(t) * 5), s, 0, t); }
  function bigPump(c, a) { shadow(c, 0, 0, 26); ink(c, g => { g.line([[0, -2], [0, -62]], 17, '#4f78b8'); g.at(0, -62, a * -1.1, () => { g.line([[0, 0], [-38, -6]], 7, '#55486b'); g.fill('#ffc93c', dot(-40, -6, 6)); }); g.line([[6, -44], [26, -44], [26, -32]], 9, '#4f78b8'); g.fill('#ffc93c', dot(0, -66, 10, 8)); }); }
  const cloud = (c, x, y, s, rain, t) => { c.save(); c.translate(x, y); c.scale(s, s); ink(c, g => { for (const [a, b, r] of [[-26, 4, 15], [26, 4, 15], [-9, -7, 18], [12, -6, 17], [0, 6, 18]]) g.fill('#eaf4ff', dot(a, b, r)); g.top(c => { for (const a of [-8, 8]) blob(c, '#33204d', a, 2, 2.4, 3); c.strokeStyle = '#33204d'; c.lineWidth = 2; c.beginPath(); c.arc(0, 5, 5, .3, 2.84); c.stroke(); }); }); if (rain) for (let i = 0; i < 9; i++) { const y = (t * 1.6 + i * .37) % 1; c.save(); c.translate(-32 + i * 8, 24 + y * 62); c.scale(.42, .42); c.globalAlpha = 1 - y * .5; drawDrop(c, G.L); c.restore(); } c.restore(); };
  function choose() {
    const warm = G.L.drop === 'warm drop', words = q ? 'The plants are thirsty! Shall we pump some water, or dance for a rain cloud?' : 'The flowers would like a drink. Shall we pump some water, or dance for a rain cloud?';
    const go = (move, name, problem, how, won, pic) => doExercise({ quick: 1, make() {}, id: 'water', move, place, name, problem, how, won, pic }, filling);
    G.foot_(put(el('div', 'pair'), sym('go', 'drop', 'Pump the water', () => go('turn', 'Pump the water', 'The pump needs your muscle power!', 'Every pump brings up more water.', warm ? 'The warm water is ready!' : 'Gush! Plenty of water.', (c, d, t, cycle) => { const a = (1 - Math.cos(cycle * 6.283)) / 2; c.save(); c.translate(-14, 0); bigPump(c, 1 - a * 1.7); if (cycle && a > .35) { c.strokeStyle = warm ? '#ff9d3c' : '#4db9df'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(26, -28); c.lineTo(28, -10); c.stroke(); } c.restore(); ink(c, g => g.fill('#c98242', P('M-6 -22 L36 -22 L31 4 L-1 4Z'))); blob(c, '#3a2118', 15, -21, 18, 4); c.save(); c.beginPath(); c.rect(-8, -2 - d * 20, 48, 26); c.clip(); blob(c, warm ? '#ff9d3c' : '#4db9df', 15, -18 - d * 2, 18, 4.5); c.restore(); })),
      sym('go also', 'star', 'Do a rain dance', () => go('rainDance', 'Rain dance', 'Let’s dance to wake the rain cloud!', 'The cloud loves to watch you dance.', 'Here comes the rain!', (c, d, t, cycle) => { const hop = i => still || !cycle ? 0 : -Math.abs(Math.sin((cycle + i * .5) * 3.1416)) * 12; pals.slice(0, 2).forEach((id, i) => petAt(c, id, i ? -152 : 52, hop(i) + 2, .78, t + i, { flip: !i })); cloud(c, 0 - (1 - d) * 30, -92 + Math.sin(t * 2) * 3, .95, d > .3, t); ink(c, g => g.fill('#c98242', P('M-26 -22 L26 -22 L21 4 L-21 4Z'))); blob(c, '#3a2118', 0, -21, 22, 4); if (d > .35) blob(c, warm ? '#ff9d3c' : '#4db9df', 0, -19, 20, 4.5); }))));
    say(words); G.nudge(() => say(words));
  }

  /* ---- 2: fill the can to the line ---- */
  function fillScene(c, w, h, t, dt) {
    const H = h * .78, W = Math.min(w * .52, H * .78), x = (w - W) / 2 + W * .06, y = h * .94, top = y - H * .9, up = n => y - 8 - (y - 8 - top) * n / J.top * .96, warm = G.L.drop === 'warm drop';
    if (hold && lv < J.top) lv = Math.min(J.top, lv + dt * J.top / (at <= 5 ? 5.5 : 4.2) * (at <= 5 && Math.abs(J.goal - lv) < J.tick * .6 ? .55 : 1)); if (settle) { lv += (settle - lv) * Math.min(1, dt * 5); }
    spill = Math.max(0, spill - dt); if (spill) blob(c, warm ? '#ff9d3c' : '#4db9df', x + W * .5, y + 4, W * .8 * Math.min(1, (2.4 - spill) * 3), 13);
    ink(c, g => { g.line([[x - W * .02, top + H * .12], [x - W * .24, top + H * .16], [x - W * .22, y - H * .22], [x - W * .02, y - H * .16]], 13, G.L.trim); g.line([[x + W, y - H * .24], [x + W * 1.3, y - H * .62]], 20, G.L.body); g.at(x + W * 1.32, y - H * .65, .75, () => g.fill(G.L.trim, dot(0, 0, 9, 26))); g.fill(G.L.body, c => c.roundRect(x, top - 12, W, y - top + 12, [14, 14, 22, 22])); }, 3);
    c.save(); c.beginPath(); c.roundRect(x + 11, top, W - 22, y - top - 9, 12); c.clip(); c.fillStyle = '#f2fbff'; c.fillRect(x, top, W, y - top); c.fillStyle = warm ? '#ffb13d' : '#6fd0f0'; const L = up(lv), wob = hold && !still ? 5 : 2; if (lv > .01) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, L); for (let i = 0; i <= 8; i++) c.lineTo(x + W * i / 8, L + Math.sin(i * 1.5 + (still ? 0 : t * 5)) * wob); c.lineTo(x + W, y); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + W * .7, L + 14, 12, Math.max(0, y - L - 34)); }
    if (hold) { c.fillStyle = warm ? '#ff9d3c' : '#4db9df'; c.fillRect(x + W * .46, top, 16, Math.max(0, L - top)); }
    c.fillStyle = '#33204d'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `400 ${Math.max(22, H * .065)}px "Titan One", sans-serif`; for (let n = 0; n <= J.top + .001; n += J.tick) { const big = J.marks[n] != null; if (!J.line) c.fillRect(x + 11, up(n) - 2, big ? W * .24 : W * .14, 4); if (big && n) c.fillText(J.marks[n], x + W * .3, up(n)); } if (J.unit) { c.font = `700 ${Math.max(16, H * .045)}px Andika, sans-serif`; c.textAlign = 'right'; c.fillText(J.unit, x + W - 20, up(J.top) + 12); }
    c.restore(); if (J.line || slips > 1) { c.fillStyle = '#33204d'; c.fillRect(x - 8, up(J.goal) - 6, W + 16, 12); c.fillStyle = '#ffc93c'; c.fillRect(x - 6, up(J.goal) - 4, W + 12, 8); }
  }
  function filling() {
    phase = 'fill'; lv = 0; settle = 0; const words = `Fill the can ${J.words}. Hold the button, then let go.`, b = sym('go hold', 'up', 'Hold to fill', null);
    const on = e => { if (phase !== 'fill' || settle || spill) return; hold = true; b.classList.add('down'); play('drop'); e && e.preventDefault(); }, off = () => { if (!hold) return; hold = false; b.classList.remove('down'); judge(); };
    b.onpointerdown = e => { try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } on(e); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) on(e); }; b.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') off(); }; b.oncontextmenu = e => e.preventDefault(); b.onblur = off;
    function judge() {
      if (Math.abs(lv - J.goal) <= J.near) { settle = J.goal; b.disabled = true; play('right'); say(`${fresh('right')} ${J.unit || at < 5 ? '' : 'That is ' + (J.goal === 2 ? 'half full' : 'just right') + '.'}`); return G.soon(row_, 1700); }
      if (lv < J.goal) { if (lv > J.tick * .3) say(`A bit more. ${J.hint}`, { caption: J.hint }); return; }
      slips++; spill = 2.4; play('splash'); settle = Math.max(.01, J.goal - J.tick * 1.5); say(`Whoops, splosh! We tipped some out. ${J.hint}`, { caption: `Whoops, splosh! ${J.hint}` }); G.soon(() => { settle = 0; }, 1500);
    }
    G.foot_(el('h2', 'askline', `Fill it ${J.words}`), b); say(words); G.nudge(() => say(words)); b.focus({ preventScroll: true });
  }

  /* ---- 3: a drink for everyone ---- */
  const beds = el('div', 'squares');
  function rowScene(c, w, h, t, dt) {
    const n = row.length, two = w < 430 && n > 3, per = two ? Math.ceil(n / 2) : n, W = w / per, s = Math.min(W / 92, h * (two ? .36 : .62) / 150);
    row.forEach((p, i) => { const r = two && i >= per ? 1 : 0, k = two && r ? i - per : i, x = W * (k + .5), y = two ? h * (r ? .95 : .52) : h * .9; geo[i] = [x, y, W, s]; p.fall += dt; p.wet = Math.max(0, p.wet - dt); p.grow += (p.ok - p.grow) * Math.min(1, dt * 3);
      const puddle = p.wet ? Math.min(1, (2.2 - p.wet) * 4) : 0; if (puddle) { ink(c, g => g.fill(G.L.drop === 'warm drop' ? '#ffb13d' : '#6fd0f0', dot(x, y + 2, 42 * s * puddle, 13 * s * puddle))); for (let d = 0; d < 5; d++) blob(c, '#bfeeff', x + (d - 2) * 17 * s, y - Math.abs(Math.sin(p.wet * 5 + d)) * 22 * s, 3.5 * s); }
      c.save(); c.translate(x, y); const pop = 1 + Math.sin(Math.min(1, p.grow) * 3.14) * .25; c.scale(s * 1.22 * pop, s * 1.22 * pop); if (!p.ok && !still) c.rotate(Math.sin(t * 1.5 + i) * .03); plant(c, crop, p.ok ? 3 : 0, 2); face(c, p); c.restore();
      if (p.fall < .5) { c.save(); c.translate(x, y - (150 - p.fall / .5 * 120) * s * .8); c.scale(s * 1.1, s * 1.1); drawDrop(c, G.L); c.restore(); }
      ask(c, x, y - 92 * s, s, p); counter(c, x + 30 * s, y - 34 * s, s, p, dt); });
    const g = geo[can.to] || [w / 2, h * .3, 0, 1]; can.x += (Math.max(42 * g[3] * .78, g[0] - 34 * g[3]) - can.x) * Math.min(1, dt * 9); can.y += (g[1] - 126 * g[3] - can.y) * Math.min(1, dt * 9); can.tilt += ((phase === 'row' && row[can.to] && row[can.to].fall < .45 ? .6 : .05) - can.tilt) * Math.min(1, dt * 14);
    if (phase === 'row') { c.save(); c.translate(can.x, can.y); c.scale(g[3] * .78, g[3] * .78); drawCan(c, G.L, { tilt: can.tilt }); c.restore(); }
  }
  function face(c, p) { c.translate(0, -7); c.scale(1.4, 1.4); const y = 0; for (const x of [-7, 7]) { if (p.ok || p.wet) { c.strokeStyle = '#33204d'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 1, 2.8, Math.PI, 0); c.stroke(); } else blob(c, '#33204d', x, y, 2, 2.6); } c.strokeStyle = '#33204d'; c.lineWidth = 2; c.beginPath(); p.ok || p.wet ? c.arc(0, y + 2, 4.5, .2, 2.94) : c.arc(0, y + 6, 2.6, 0, 7); c.stroke(); }
  /* what it asks for. The youngest see every drop, then a number, then a sum */
  function ask(c, x, y, s, p) {
    const small = p.n <= 5 && at <= 5, wide = small && p.n > 3 ? 74 : Math.max(50, p.ask.length * 10 + 22); c.save(); c.translate(x, y); c.scale(s, s); ink(c, g => { g.fill(p.ok ? '#c9f29b' : '#ffffff', c => c.roundRect(-wide / 2, -21, wide, 38, 15)); g.fill(p.ok ? '#c9f29b' : '#ffffff', P('M-6 15 L0 24 L6 15Z')); });
    if (p.ok) { c.strokeStyle = '#2f7a38'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P('M-10 -2 L-2 6 L12 -10')(c); c.stroke(); }
    else if (small) { const k = p.n > 3 ? .58 : .72, gap = p.n > 3 ? 13.5 : 15; for (let i = 0; i < p.n; i++) { c.save(); c.translate((i - (p.n - 1) / 2) * gap, -3); c.scale(k, k); drawDrop(c, G.L, i < p.got); c.restore(); } }
    else { c.fillStyle = '#33204d'; c.font = `400 ${p.ask.length > 3 ? 17 : 24}px "Titan One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.ask, 0, -1); }
    c.restore();
  }
  /* how many it has had so far, shown and not said out loud */
  function counter(c, x, y, s, p, dt) { if (!p.got) return; p.bump = Math.max(0, (p.bump || 0) - dt); const k = s * (1 + (still ? 0 : p.bump * 1.4)); c.save(); c.translate(x, y); c.scale(k, k); ink(c, g => g.fill(p.ok ? '#9be36a' : '#ffc93c', dot(0, 0, 16))); c.fillStyle = '#2b1c05'; c.font = `400 ${p.got > 9 ? 17 : 21}px "Titan One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.got, 0, 1.5); c.restore(); }
  let wrong = 0;
  function row_() {
    phase = 'row'; G.tune('garden'); const words = at <= 5 ? `Now give each plant its ${lookDrop()}s. Tap a plant to water it.` : at === 6 ? `Each plant says how many ${lookDrop()}s it wants. Tap it that many times.` : `Work out how many ${lookDrop()}s each plant wants, then tap it that many times.`;
    G.box.append(beds); beds.style.inset = 0; row.forEach((p, i) => { const b = el('button', '', null, () => give(i)); b.setAttribute('aria-label', `Plant ${i + 1} wants ${p.ask} ${lookDrop()}s`); const place_ = () => { const g = geo[i]; if (!g) return G.soon(place_, 60); Object.assign(b.style, { position: 'absolute', left: g[0] - g[2] / 2 + 3 + 'px', width: g[2] - 6 + 'px', top: g[1] - 118 * g[3] + 'px', height: 128 * g[3] + 'px' }); }; G.soon(place_, 80); p.b = b; p.lay = place_; beds.append(b); });
    addEventListener('resize', relay); G.foot_(el('p', 'say', at <= 5 ? `Tap a plant to give it a ${lookDrop()}.` : 'Tap once for each drop. Stop when it has enough.')); say(words); G.nudge(() => { const p = row.find(p => !p.ok); if (p) { can.to = row.indexOf(p); say(at <= 5 ? `This one would like ${drop(p.n)}.` : `This plant wants ${p.ask}. Tap it to water it.`); } });
  }
  const relay = () => { if (!G.live()) return removeEventListener('resize', relay); G.soon(() => row.forEach(p => p.lay && p.lay()), 250); };
  function give(i) {
    const p = row[i]; if (phase !== 'row' || p.wet) return; if (p.ok) return say('That one is happy now.'); if (timer && can.to !== i) judge(can.to); if (phase !== 'row') return; can.to = i; p.got++; p.fall = 0; play('plip'); p.bump = .25; p.b.setAttribute('aria-label', `Plant ${i + 1} wants ${p.ask} ${lookDrop()}s. It has had ${p.got}`); clearTimeout(timer); timer = null; if (at <= 5 && p.got >= p.n) return judge(i); timer = G.soon(() => judge(i), at <= 5 ? 3200 : 2200);
  }
  function judge(i) {
    const p = row[i]; clearTimeout(timer); timer = null; if (p.ok || p.wet || !p.got) return;
    if (p.got === p.n) { p.ok = 1; p.b.setAttribute('aria-label', `Plant ${i + 1} is happy`); play('pop'); if (row.every(p => p.ok)) return finish(); return say(fresh('grown')); }
    if (p.got < p.n) return say(at <= 5 ? `Still thirsty! ${drop(p.n - p.got)} more, please.` : `Still thirsty. It has had ${p.got} so far.`);
    wrong++; p.wet = 2.2; play('splash'); p.got = 0; say(at <= 5 ? `Splish splash, a puddle! It only wanted ${drop(p.n)}. Let’s try again.` : `Splish splash, a puddle! ${p.ask} is fewer than that. Try again.`);
  }
  function finish() {
    phase = 'done'; G.foot_(); beds.remove(); G.nudge(null); rainbow = .01; play('level'); over = true; extra = learned(G, 'maths', wrong + Math.max(0, slips - 1) < 2); if (q) { q.s = 2; q.at = energy(kid); q.b = RIPE; } jobDone(kid, place, 'water'); save();
    say('Look, a rainbow! Every plant has had a drink.'); G.soon(() => G.end('You made a rainbow!', { speak: q ? 'They have grown! Now bring them in with the tractor.' : 'The flowers love you for it.', extra }), 2600);
  }
  choose();
}

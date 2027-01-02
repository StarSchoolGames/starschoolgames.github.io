/* More things to play on, added to the ones in rides.js and drawn the same way. Feet at 0,0.
   To add one: give it a line in RIDES, a picture in DRAW, what it does by itself in IDLE, and a go on it in rideplay.js.
   Then give it a price in SHOP and a place on the map in farmland.js. */
import { ink, dot, blob, shadow, INK } from './art.js';
import { P } from './pets.js';
import { RIDES, DRAW, IDLE, dress, sit, band, mascot, RAIN } from './rides.js';

Object.assign(RIDES, {
  crow: { name: 'Scarecrow', box: [200, 170], about: 'Dress it up in silly clothes.' }, tramp: { thing: 'trampoline', box: [210, 210] }, swings: { thing: 'swings', box: [220, 180] }, pool: { thing: 'splash pool', box: [220, 170] },
  stage: { thing: 'music stage', box: [220, 190] }, cups: { thing: 'teacups', box: [240, 150] }, ship: { thing: 'swing boat', box: [320, 210] }, rocket: { thing: 'rocket', box: [190, 210] }, train: { thing: 'train', box: [310, 160] }
});
/* the scarecrow's clothes. which: one number that remembers its hat, top and face */
export const CROW = { hat: 5, top: 4, face: 4 }, crowOf = n => { n = Math.max(0, (n || 1) - 1); return { hat: n % 5, top: Math.floor(n / 5) % 4, face: Math.floor(n / 20) % 4 }; }, crowNo = o => 1 + o.hat + o.top * 5 + o.face * 20;
function crow(c, place, { t = 0, which = 1, pose = 0, riders = [] }) {
  const D = dress(place), { hat, top, face } = crowOf(which), a = [[-40, -62, 40, -62], [-36, -92, 40, -44], [-40, -44, 36, -92], [-32, -96, 32, -96]][pose % 4], lean = Math.sin(t * 1.3) * .03, cloth = ['#3f8cf0', '#ff6f7d', '#6cbf55', '#9a78e8'][top]; shadow(c, 0, 0, 30); c.save(); c.rotate(lean);
  ink(c, g => {
    g.line([[0, 0], [0, -60]], 8, '#8a5a33'); g.line([[a[0], a[1]], [0, -62], [a[2], a[3]]], 13, cloth); for (const [x, y] of [[a[0], a[1]], [a[2], a[3]]]) for (const k of [-5, 0, 5]) g.line([[x, y], [x + Math.sign(x) * 9, y + k]], 3, '#f3c84a');
    g.fill(cloth, P('M-17 -70 L17 -70 L22 -26 L-22 -26Z')); g.top(c => { c.fillStyle = '#fff'; if (top === 0) for (const y of [-58, -44, -32]) c.fillRect(-20, y, 40, 4); if (top === 1) for (const [x, y] of [[-8, -58], [8, -50], [-6, -40], [10, -34]]) blob(c, '#fff', x, y, 3.4); if (top === 2) { blob(c, '#ffd84d', 0, -48, 8); blob(c, '#a5683d', 0, -48, 4); } if (top === 3) RAIN.slice(0, 5).forEach((k, i) => { c.fillStyle = k; c.fillRect(-20, -64 + i * 7, 40, 5); }); });
    for (const x of [-12, 0, 12]) g.line([[x, -26], [x * 1.2, -14]], 4, '#f3c84a'); g.fill('#f3dca4', dot(0, -88, 20));
    g.top(c => { const e = face === 2 ? 5 : 3; if (face === 3) { c.strokeStyle = INK; c.lineWidth = 2.6; for (const x of [-8, 8]) { c.beginPath(); c.arc(x, -89, 4, Math.PI, 0); c.stroke(); } } else for (const x of [-8, 8]) blob(c, INK, x, -91, e); blob(c, '#ff8f2e', 0, -85, 4, 3); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); face === 1 ? P('M-9 -79 L-5 -76 L-1 -79 L3 -76 L8 -79')(c) : c.arc(0, -83, 9, .4, 2.74); c.stroke(); if (face === 2) blob(c, '#ff6f91', 2, -73, 4, 5); });
    if (hat === 0) { g.fill('#c98a3c', dot(0, -104, 29, 6)); g.fill('#dba04b', P('M-16 -105 L-11 -126 L11 -126 L16 -105Z')); g.fill('#e2453f', c => c.rect(-16, -111, 32, 5)); }
    if (hat === 1) { g.fill('#9a78e8', P('M-20 -102 L2 -142 L20 -102Z')); g.fill('#ffd84d', dot(2, -142, 6)); }
    if (hat === 2) { g.fill('#ffc93c', P('M-19 -103 L-21 -127 L-9 -115 L0 -131 L9 -115 L21 -127 L19 -103Z')); for (const x of [-10, 0, 10]) g.fill('#ff6f7d', dot(x, -108, 3)); }
    if (hat === 3) { g.fill('#4fb4f0', c => { c.moveTo(-21, -101); c.arc(0, -101, 21, Math.PI, 0); }); g.fill('#fff', c => c.roundRect(-24, -106, 48, 9, 4)); g.fill('#fff', dot(0, -124, 7)); }
    if (hat === 4) { g.fill('#58ab48', P('M-18 -102 C-20 -130 20 -130 18 -102Z')); g.fill('#ff8fb8', dot(-9, -124, 7)); g.fill('#ffd84d', dot(4, -128, 7)); g.fill('#fff', dot(15, -119, 6)); }
  }); c.restore(); riders.forEach((r, i) => sit(c, r, i === 0 ? -72 : 46 + i * 20, 2, t + i));
}
/* ---- trampoline. hops: how high each is */
function tramp(c, place, { t = 0, riders = [], hops = [], squash = 0 }) {
  const D = dress(place); shadow(c, 0, 0, 90); ink(c, g => { for (const [x, y] of [[-70, 0], [70, 0], [-44, 4], [44, 4]]) g.line([[x, -32], [x * 1.04, y]], 7, '#8d86a8'); g.fill(D.a, dot(0, -36, 92, 24)); for (let i = 0; i < 12; i++) { const a = i * .5236; g.top(c => { c.strokeStyle = D.rain ? RAIN[i % 6] : D.b; c.lineWidth = 9; c.beginPath(); c.ellipse(0, -36, 87, 20.5, 0, a, a + .26); c.stroke(); }); } });
  blob(c, '#2f2a5a', 0, -36 + squash * 2, 74, 16); blob(c, 'rgba(255,255,255,.16)', -12, -40, 40, 7); mascot(c, place, 84, -52, .7); riders.forEach((r, i) => { const x = [0, -44, 44][i] || 0, h = hops[i] || 0; blob(c, 'rgba(10,5,40,.35)', x, -34, 17 - h * .07, 5); sit(c, r, x, -32 + squash * 6 - h, t + i); });
}
/* ---- swings. a: how far they have swung. hi: how much each joins in */
function swings(c, place, { t = 0, a = 0, riders = [] }) {
  const D = dress(place); shadow(c, 0, 0, 100); ink(c, g => { for (const s of [-1, 1]) { g.line([[s * 104, 2], [s * 88, -138]], 8, D.a); g.line([[s * 74, -6], [s * 88, -138]], 8, D.a); } g.line([[-94, -138], [94, -138]], 10, D.b); for (let i = -3; i <= 3; i++) g.fill(band(c, D, i + 9), P(`M${i * 25 - 11} -133 L${i * 25 + 11} -133 L${i * 25} -119Z`)); }); mascot(c, place, 0, -140, .8);
  [-54, 0, 54].forEach((x, i) => { c.save(); c.translate(x, -136); c.rotate(a * (1 - i * .12)); ink(c, g => { for (const d of [-13, 13]) g.line([[d, 0], [d, 104]], 2.4, '#fff6d8'); g.fill(D.a, c => c.roundRect(-19, 101, 38, 7, 3)); }); sit(c, riders[[1, 0, 2][i]], 0, 122, t + i, .92); c.restore(); });
}
/* ---- splash pool. hops: jumping. wet: how big the splash is. jet: the fountain */
function pool(c, place, { t = 0, riders = [], hops = [], wet = 0, jet = .35 }) {
  const D = dress(place), W = ['#4db9df', '#8fe0ee']; shadow(c, 0, 2, 104); ink(c, g => { g.fill(D.a, dot(0, -24, 104, 40)); g.fill(D.b, dot(0, -32, 100, 37)); g.fill(W[0], dot(0, -32, 86, 29)); }); blob(c, W[1], -24, -42, 40, 9); mascot(c, place, 0, -62, .9);
  c.strokeStyle = '#dff8ff'; c.lineCap = 'round'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { const s = (i - 3) * 13, h = 62 * jet; c.beginPath(); c.moveTo(0, -94); c.quadraticCurveTo(s * .6, -94 - h, s * 1.5, -62); c.stroke(); } for (let i = 0; i < 8; i++) { const k = (t * 1.2 + i * .13) % 1, s = (i - 3.5) * 11; blob(c, '#fff', s * 1.6 * k, -94 - Math.sin(k * 3.14) * 50 * jet + k * 36, 2.6); }
  riders.forEach((r, i) => { const x = [0, -56, 56][i], y = (i ? -28 : -16) - (hops[i] || 0) + Math.sin(t * 2 + i * 2) * 1.6; sit(c, r, x, y, t + i, .94); ink(c, g => { g.fill(band(c, D, i), dot(x, y - 4, 25, 10)); }); blob(c, W[0], x, y - 5, 14, 4); });
  if (wet > 0) for (let i = 0; i < 13; i++) { const a = i * .5 - 3.1, k = 1 - wet; blob(c, i % 2 ? '#fff' : '#9fe8ff', Math.cos(a) * 90 * k, -24 - Math.sin(k * 3.14) * (50 + i % 4 * 16), 6 * wet + 2); }
}
/* ---- music stage */
function stage(c, place, { t = 0, riders = [], hops = [], notes = [] }) {
  const D = dress(place); shadow(c, 0, 0, 104); ink(c, g => { g.fill(D.b, c => c.roundRect(-90, -128, 180, 112, 8)); for (let i = 0; i < 6; i++) g.top(c => { c.fillStyle = D.rain ? RAIN[i] : i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(51,32,77,.08)'; c.fillRect(-87 + i * 29, -125, 29, 106); }); for (const s of [-1, 1]) g.fill(D.a, P(`M${s * 94} -132 L${s * 58} -132 Q${s * 84} -76 ${s * 70} -18 L${s * 94} -18Z`)); for (let i = 0; i < 6; i++) g.fill(D.a, dot(-80 + i * 32, -126, 18, 13)); g.fill('#c98a4b', c => c.roundRect(-104, -26, 208, 26, 5)); }); mascot(c, place, 0, -136, .85);
  for (let i = 0; i < 7; i++) blob(c, Math.sin(t * 5 + i * 1.3) > 0 ? '#fff6b0' : '#ffb13d', -90 + i * 30, -12, 4.5); riders.forEach((r, i) => sit(c, r, [0, -46, 46][i], -26 - (hops[i] || 0), t + i));
  for (const n of notes) { c.save(); c.globalAlpha = Math.max(0, 1 - n.t / 1.6); c.translate(n.x + Math.sin(n.t * 5) * 6, -70 - n.t * 60); ink(c, g => { g.line([[6, 0], [6, -22], [15, -18]], 4, n.col); g.fill(n.col, dot(0, 0, 7, 5.5)); }); c.restore(); }
}
/* ---- teacups. a: how far the floor has turned */
function cups(c, place, { t = 0, a = 0, riders = [], plain }) {
  const D = dress(place); shadow(c, 0, 2, 116); ink(c, g => { g.fill(D.a, dot(0, -16, 116, 36)); g.fill('#fff6e6', dot(0, -24, 110, 32)); g.top(c => { for (let i = 0; i < 10; i++) { const q = a + i * .628; blob(c, D.rain ? RAIN[i % 6] : i % 2 ? D.a : D.b, Math.cos(q) * 94, -24 + Math.sin(q) * 25, 8, 4); } }); g.line([[0, -24], [0, -56]], 12, D.b); }); mascot(c, place, 0, -50, .8);
  [0, 1, 2].map(i => { const q = a + i * 2.094 + 1.571; return { i, x: Math.cos(q) * 64, y: -22 + Math.sin(q) * 19 }; }).sort((p, q) => p.y - q.y).forEach(({ i, x, y }) => { const col = plain ? D.a : D.rain ? RAIN[i * 2] : [D.a, D.b, '#ffffff'][i], h = Math.cos(a * 3 + i * 2); ink(c, g => { g.fill('#fff', dot(x, y + 3, 36, 10)); if (h < 0) { } g.at(x + h * 31, y - 15, 0, () => g.top(c => { c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.ellipse(0, 0, 9 * Math.abs(h) + 2, 9, 0, 0, 7); c.stroke(); c.strokeStyle = col; c.lineWidth = 6; c.stroke(); })); g.fill('#7a5a6a', dot(x, y - 30, 29, 8)); }); sit(c, riders[i], x, y - 14, t + i, .9); ink(c, g => { g.fill(col, P(`M${x - 30} ${y - 30} Q${x} ${y - 18} ${x + 30} ${y - 30} Q${x + 27} ${y + 2} ${x + 13} ${y + 3} L${x - 13} ${y + 3} Q${x - 27} ${y + 2} ${x - 30} ${y - 30}Z`)); g.top(c => { for (const d of [-13, 0, 13]) blob(c, 'rgba(255,255,255,.75)', x + d, y - 11 + Math.abs(d) * -.15, 3.6); }); }); });
}
/* ---- swing boat. a: how far it has swung */
function ship(c, place, { t = 0, a = 0, riders = [] }) {
  const D = dress(place); shadow(c, 0, 0, 84); ink(c, g => { for (const s of [-1, 1]) g.line([[s * 66, 0], [0, -158]], 10, '#8d86a8'); g.line([[-78, 0], [78, 0]], 8, '#8d86a8'); });
  c.save(); c.translate(0, -156); c.rotate(a); ink(c, g => { for (const s of [-1, 1]) g.line([[0, 0], [s * 58, 108]], 6, D.b); g.line([[0, 0], [0, 84]], 6, D.b); }); riders.forEach((r, i) => sit(c, r, [0, -38, 38][i], 124, t + i, .9)); mascot(c, place, 84, 96, .95);
  ink(c, g => { g.fill(D.a, P('M-92 92 Q-76 104 -60 106 L62 106 Q80 102 94 92 Q88 142 44 144 L-44 144 Q-88 142 -92 92Z')); g.top(c => { c.strokeStyle = D.b; c.lineWidth = 7; c.beginPath(); P('M-80 118 Q0 132 80 118')(c); c.stroke(); for (const x of [-46, -16, 16, 46]) blob(c, D.rain ? RAIN[(x + 46) / 16 | 0] || '#fff' : '#fff6d8', x, 133, 4.5); }); }); c.restore(); ink(c, g => g.fill('#ffc93c', dot(0, -157, 10)));
}
/* ---- rocket. fly: is the engine on */
function rocket(c, place, { t = 0, riders = [], fly = 0, pad = 1 }) {
  const D = dress(place); if (pad) { shadow(c, 0, 0, 60); ink(c, g => { g.fill('#8d86a8', c => c.roundRect(-58, -12, 116, 12, 4)); g.line([[-54, -10], [-54, -126]], 7, '#8d86a8'); for (const y of [-40, -70, -100]) g.line([[-54, y], [-30, y]], 5, '#8d86a8'); }); }
  if (fly) for (const [k, col] of [[1, '#ff8a2c'], [.62, '#ffd84d'], [.3, '#fff']]) { const h = (46 + Math.sin(t * 40) * 9) * k; c.fillStyle = col; c.beginPath(); P(`M${-17 * k} -20 Q0 ${h} ${17 * k} -20Z`)(c); c.fill(); }
  ink(c, g => { for (const s of [-1, 1]) g.fill(D.a, P(`M${s * 26} -66 L${s * 52} -24 L${s * 50} -10 L${s * 24} -26Z`)); g.fill('#fff6ff', P('M-26 -20 L-32 -74 Q-30 -124 0 -158 Q30 -124 32 -74 L26 -20Z')); g.fill(D.a, P('M-22 -128 Q-12 -148 0 -158 Q12 -148 22 -128 Q0 -120 -22 -128Z')); g.fill(D.b, c => c.rect(-27, -34, 54, 11)); g.fill('#bff0ff', dot(0, -94, 21)); if (riders[1]) g.fill('#bff0ff', dot(0, -52, 12)); });
  const port = (r, y, q, s, dy) => { if (!r) return; c.save(); c.beginPath(); c.arc(0, y, q, 0, 7); c.clip(); sit(c, r, 0, y + dy, t, s); c.restore(); c.strokeStyle = D.b; c.lineWidth = 5; c.beginPath(); c.arc(0, y, q, 0, 7); c.stroke(); }; port(riders[0], -94, 19, .9, 46); port(riders[1], -52, 11, .6, 17); mascot(c, place, 0, -152, .5);
}
/* ---- a little train going round and round. a: how far */
function train(c, place, { t = 0, a = 0, riders = [] }) {
  const D = dress(place), R = [122, 30], at = q => [Math.cos(q) * R[0], -28 + Math.sin(q) * R[1]]; shadow(c, 0, 2, 140);
  ink(c, g => { for (let i = 0; i < 26; i++) { const q = i * .2417, [x, y] = at(q); g.line([[x * .92, -28 + (y + 28) * .82], [x * 1.08, -28 + (y + 28) * 1.18]], 5, '#a5683d'); } }, 1.4); for (const k of [.95, 1.05]) { c.strokeStyle = '#6f6788'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, -28, R[0] * k, R[1] * k, 0, 0, 7); c.stroke(); }
  const tree = () => ink(c, g => { g.line([[0, -24], [0, -56]], 9, '#8a5a33'); for (const [x, y, r] of [[-14, -62, 15], [14, -62, 15], [0, -78, 17]]) g.fill(D.b, dot(x, y, r)); }); let planted = false;
  [0, 1, 2, 3].map(i => { const q = a - i * .5, [x, y] = at(q); return { i, x, y, f: Math.sin(q) > 0 ? -1 : 1 }; }).sort((p, q) => p.y - q.y).forEach(({ i, x, y, f }) => {
    if (!planted && y > -28) { planted = true; tree(); } c.save(); c.translate(x, y + 2); if (!i) { c.scale(f, 1); ink(c, g => { g.fill(D.a, c => c.roundRect(-28, -52, 24, 42, 4)); g.fill(D.b, c => c.roundRect(-33, -58, 34, 9, 4)); g.fill(D.a, c => c.roundRect(-8, -36, 36, 26, 9)); g.fill('#55486b', P('M12 -34 L10 -52 L24 -52 L22 -34Z')); g.fill('#bff0ff', c => c.roundRect(-23, -46, 14, 14, 3)); g.fill('#ffc93c', dot(28, -22, 5)); for (const X of [-18, 2, 18]) g.fill('#55486b', dot(X, -7, 7)); }); if (t) for (let k = 0; k < 3; k++) { const s = (t * .7 + k / 3) % 1; blob(c, `rgba(255,255,255,${.75 * (1 - s)})`, 17 - s * 26, -56 - s * 26, 5 + s * 9); } }
    else { sit(c, riders[i - 1], 0, -12, t + i, .84); ink(c, g => { const col = D.rain ? RAIN[i * 2 - 1] : i % 2 ? D.b : D.a; g.fill(col, c => c.roundRect(-23, -28, 46, 20, 6)); for (const X of [-13, 13]) g.fill('#55486b', dot(X, -6, 6.5)); }); } c.restore(); }); if (!planted) tree();
}
Object.assign(DRAW, { crow, tramp, swings, pool, stage, cups, ship, rocket, train });
/* what each does by itself on the farm, with pets on it */
const hop = (t, n, k, h) => n.map((_, i) => Math.abs(Math.sin(t * k + i * 1.4)) * h);
Object.assign(IDLE, {
  crow: () => ({ riders: [] }), tramp: (t, r) => ({ hops: hop(t, r, 2.8, 42) }), swings: t => ({ a: Math.sin(t * 1.7) * .42 }), pool: t => ({ jet: t ? .7 + Math.sin(t) * .25 : .6 }), stage: (t, r) => ({ hops: hop(t, r, 4, 9) }),
  cups: t => ({ a: t * .7 }), ship: t => ({ a: Math.sin(t * 1.25) * .55 }), rocket: () => ({}), train: t => ({ a: t * .55 + .9 })
});

/* The things to play on, bought at the farm shop with crates. Each is drawn once here and used three times:
   in the shop, standing on the farm with pets on it, and close up when the child has a go.
   To dress a new land: add a line to DRESS. Feet at 0,0. */
import { ink, dot, blob, shadow, explorer, standing, seated, cheering, INK } from './art.js';
import { P } from './pets.js';
import { HEAD, LOOK } from './vehicles.js';
import { creature } from './creatures.js';
import { sprite } from './crops.js';
import { calm } from './ui.js';

export const RAIN = ['#ff6f7d', '#ffa23f', '#ffd84d', '#6ccb5f', '#4fb4f0', '#9a78e8'];
/* a: main colour, b: second colour, word: what goes in front of the name */
const DRESS = {
  meadow: { word: 'Sunflower', a: '#6cbf55', b: '#ffc93c' }, river: { word: 'Duckling', a: '#3f8cf0', b: '#ffe27a' }, lane: { word: 'Hedgehog', a: '#8250bd', b: '#f2cfa4' },
  crags: { word: 'Mountain', a: '#f58a24', b: '#8d86a8' }, sea: { word: 'Coral', a: '#ff8fb8', b: '#35c1cf' }, dino: { word: 'Dino', a: '#58b85a', b: '#ffd84d' },
  cloud: { word: 'Rainbow', a: '#f7b3dc', b: '#a9d8ff', rain: 1 }, lagoon: { word: 'Flamingo', a: '#ff7fa8', b: '#5fd4c4' }, snow: { word: 'Snowy', a: '#4fb4f0', b: '#eaf6ff' },
  sav: { word: 'Safari', a: '#ffb13d', b: '#fff6d8', stripes: 1 }, lava: { word: 'Dragon', a: '#d9503f', b: '#ffc93c' }
};
/* in the order the shop shows them. box: how much room the close-up picture needs. pets: where they wait */
export const RIDES = {
  slide: { thing: 'slide', box: [200, 190] }, bouncy: { thing: 'bouncy castle', box: [200, 190] }, roundabout: { thing: 'roundabout', box: [200, 180] },
  wheel: { thing: 'Ferris wheel', box: [220, 240] }, coaster: { thing: 'roller coaster', box: [330, 200] }
};
export const rideName = (id, place) => id === 'ducks' ? 'Duck pond' : id === 'windmill' ? 'Windmill' : id === 'tree' ? 'Treehouse' : RIDES[id].name ? RIDES[id].name : `${DRESS[place].word} ${RIDES[id].thing}`;
export const dress = place => DRESS[place] || DRESS.meadow;

/* who sits on top of each land's things. About 34 tall, neck at 0,0 */
const OWN = {
  meadow(g) { for (let i = 0; i < 10; i++) g.fill('#ffc93c', dot(Math.cos(i * .628) * 14, -18 + Math.sin(i * .628) * 14, 7)); g.fill('#a5683d', dot(0, -18, 11)); },
  crags(g) { g.fill('#a07f97', P('M-18 2 L-14 -22 L-3 -36 L10 -30 L19 -12 L17 2Z')); },
  sea(g) { g.fill('#ffa23f', P('M-12 -18 L-26 -30 L-24 -18 L-26 -6Z')); g.fill('#ffa23f', dot(2, -18, 18, 14)); }
};
export function mascot(c, place, x, y, s = 1) {
  const h = LOOK[place] && LOOK[place].head; c.save(); c.translate(x, y); c.scale(s, s);
  ink(c, g => { if (h && HEAD[h]) HEAD[h](g); else { (OWN[place] || OWN.meadow)(g); g.top(c => { for (const a of [-4, 5]) blob(c, INK, a, -20, 2.2, 2.8); c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(.5, -15, 4.5, .3, 2.84); c.stroke(); }); } });
  c.restore();
}

/* ---- the people riding. up: arms in the air ---- */
export const childRider = (kid, { sit = true, up = false } = {}) => (c, t) => {
  const wheels = kid.look.wheels, base = sit || wheels ? { ...seated('front'), seat: !!wheels } : standing(0, 'front', 0, {});
  c.save(); c.scale(.72, .72); explorer(c, kid.look, up ? { ...base, arms: cheering(t).arms, armsOver: true } : base); c.restore();
};
export const petRider = id => (c, t) => { c.save(); c.scale(.62, .62); creature(c, id, calm() ? 0 : t, { land: true }); c.restore(); };
export const sit = (c, r, x, y, t, s = 1) => { if (!r) return; c.save(); c.translate(x, y); c.scale(s, s); r(c, t); c.restore(); };
export const band = (c, D, i) => D.rain ? RAIN[i % 6] : i % 2 ? D.b : D.a;

/* ---- slide. us: one number for each rider, 0 at the foot of the ladder, .5 at the top, 1 at the bottom of the slide */
const bez = (p, u) => { const v = 1 - u; return [0, 1].map(k => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };
const CHUTE = [[-26, -82], [22, -82], [20, -6], [78, -8]];
export const slideAt = u => u < .5 ? [-62 + u * 2 * 22, -u * 2 * 82] : bez(CHUTE, Math.min(1, (u - .5) * 2));
function slide(c, place, { t = 0, riders = [], us = [] }) {
  const D = dress(place); shadow(c, -20, 0, 66);
  ink(c, g => { for (const x of [-44, -24]) g.line([[x, 0], [x, -84]], 7, D.a); g.line([[-74, 0], [-50, -86]], 6, D.b); g.line([[-56, 0], [-34, -86]], 6, D.b); for (let i = 1; i < 6; i++) g.line([[-74 + i * 4, -i * 14.3], [-56 + i * 3.7, -i * 14.3]], 4, D.b); g.fill(D.a, x => x.roundRect(-52, -88, 34, 10, 4)); g.line([[-46, -88], [-46, -118]], 5, D.b); g.line([[-24, -88], [-24, -118]], 5, D.b); });
  mascot(c, place, -35, -114, .9);
  c.lineCap = 'round'; const line = (w, col, dy = 0) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(CHUTE[0][0], CHUTE[0][1] + dy); c.bezierCurveTo(CHUTE[1][0], CHUTE[1][1] + dy, CHUTE[2][0], CHUTE[2][1] + dy, CHUTE[3][0], CHUTE[3][1] + dy); c.stroke(); };
  line(28, INK); if (D.rain) RAIN.forEach((col, i) => line(3.9, col, -9 + i * 3.6)); else { line(22, D.b); line(7, D.a, 4); }
  ink(c, g => g.line([[54, -6], [54, 0]], 6, D.a));
  riders.forEach((r, i) => { const u = us[i]; if (u == null) return; const [x, y] = slideAt(u); sit(c, r, x, y - (u > .5 ? 2 : 0), t); });
}
/* ---- bouncy castle. hops: how high each rider is */
function bouncy(c, place, { t = 0, riders = [], hops = [], squash = 0 }) {
  const D = dress(place); shadow(c, 0, 0, 90);
  const tower = x => { ink(c, g => { g.fill(D.a, y => y.roundRect(x - 15, -100, 30, 92, 15)); g.fill(D.b, P(`M${x - 18} -96 L${x} -126 L${x + 18} -96Z`)); g.top(y => { for (const h of [-74, -48]) { y.fillStyle = D.b; y.fillRect(x - 13, h, 26, 7); } }); }); };
  ink(c, g => { for (let i = 0; i < 5; i++) g.fill(band(c, D, i + 1), y => y.roundRect(-70 + i * 28, -82 + squash * 5, 29, 62 - squash * 5, 14)); });
  mascot(c, place, 0, -80 + squash * 5, 1.1); tower(-76); tower(76);
  ink(c, g => g.fill(D.b, y => y.roundRect(-88, -30 + squash * 6, 176, 30 - squash * 6, 14)));
  riders.forEach((r, i) => sit(c, r, [0, -44, 44][i] || 0, -20 + squash * 5 - (hops[i] || 0), t + i));
  ink(c, g => { for (let i = 0; i < 6; i++) g.fill(band(c, D, i), dot(-70 + i * 28, -8, 15, 11)); });
}
/* ---- roundabout. a: how far it has turned */
function roundabout(c, place, { t = 0, a = 0, riders = [] }) {
  const D = dress(place); shadow(c, 0, 0, 84);
  ink(c, g => { g.fill(D.a, dot(0, -12, 82, 26)); g.fill(D.b, dot(0, -20, 78, 22)); g.top(y => { for (let i = 0; i < 8; i++) { const q = a + i * .785; y.strokeStyle = D.rain ? RAIN[i % 6] : D.a; y.lineWidth = 5; y.beginPath(); y.moveTo(0, -20); y.lineTo(Math.cos(q) * 72, -20 + Math.sin(q) * 19); y.stroke(); } }); });
  const seats = riders.map((r, i) => { const q = a + i * 6.283 / Math.max(1, riders.length) + 1.57; return { r, i, x: Math.cos(q) * 54, y: -20 + Math.sin(q) * 15 }; }).sort((p, q) => p.y - q.y);
  let post = false; const pole = () => { post = true; ink(c, g => { g.line([[0, -20], [0, -112]], 9, D.a); }); };
  for (const s of seats) { if (!post && s.y > -20) pole(); ink(c, g => g.line([[s.x, s.y], [s.x, s.y - 30]], 4, D.a)); sit(c, s.r, s.x, s.y - 2, t + s.i); }
  if (!post) pole();
  ink(c, g => { for (let i = 0; i < 6; i++) g.fill(band(c, D, i), P(`M0 -138 L${-66 + i * 22} -106 L${-44 + i * 22} -106Z`)); });
  mascot(c, place, 0, -132, .8);
}
/* ---- Ferris wheel. Riders sit in every other pod */
export const POD = (a, i) => { const q = a + i * 1.047 + 1.571; return [Math.cos(q) * 78, -112 + Math.sin(q) * 78]; };
function wheel(c, place, { t = 0, a = 0, riders = [] }) {
  const D = dress(place); shadow(c, 0, 0, 70);
  ink(c, g => { g.line([[-46, 0], [0, -112]], 10, D.a); g.line([[46, 0], [0, -112]], 10, D.a); g.line([[-54, 0], [54, 0]], 8, D.a); });
  c.lineCap = 'round'; for (const [w, col] of [[11, INK], [6, D.b]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, -112, 78, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { const [x, y] = POD(a, i); c.beginPath(); c.moveTo(0, -112); c.lineTo(x, y); c.stroke(); } }
  mascot(c, place, 0, -96, .95);
  for (let i = 0; i < 6; i++) { const [x, y] = POD(a, i), r = i % 2 ? null : riders[i / 2], col = D.rain ? RAIN[i] : i % 2 ? D.b : D.a;
    ink(c, g => g.line([[x, y], [x, y + 8]], 3, D.b)); sit(c, r, x, y + 24, t + i, .84); ink(c, g => { g.fill(col, P(`M${x - 22} ${y + 18} L${x + 22} ${y + 18} C${x + 20} ${y + 40} ${x - 20} ${y + 40} ${x - 22} ${y + 18}Z`)); g.fill(col, P(`M${x - 20} ${y + 2} Q${x} ${y - 12} ${x + 20} ${y + 2}Z`)); }); }
}
/* ---- roller coaster. u: how far along the front car is, 0 to 1 */
const TRACK = [[-150, -22], [-112, -24], [-62, -128], [-40, -128], [6, -26], [40, -30], [68, -92], [90, -92], [122, -28], [150, -22]];
export const trackAt = u => {
  u = ((u % 1) + 1) % 1; const x = -150 + u * 300; let i = 0; while (i < TRACK.length - 2 && x > TRACK[i + 1][0]) i++;
  const [x0, y0] = TRACK[i], [x1, y1] = TRACK[i + 1], f = (x - x0) / (x1 - x0), k = (1 - Math.cos(f * Math.PI)) / 2;
  return [x, y0 + (y1 - y0) * k, Math.atan2((y1 - y0) * Math.PI / 2 * Math.sin(f * Math.PI), x1 - x0)];
};
function rails(c, D) {
  shadow(c, 0, 0, 150);
  ink(c, g => { for (let x = -138; x <= 140; x += 34) g.line([[x, 0], [x, trackAt((x + 150) / 300)[1] + 4]], 5, D.b); });
  c.lineJoin = c.lineCap = 'round'; for (const [w, col] of [[11, INK], [6, D.a]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = trackAt(i / 90.001); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
}
function coaster(c, place, { t = 0, u = .06, riders = [], scale = 1 }) {
  const D = dress(place); sprite(c, 'rails:' + place, 330, 190, scale, q => rails(q, D));
  for (let i = 2; i >= 0; i--) { const [x, y, a] = trackAt(u - i * .115); c.save(); c.translate(x, y - 7); c.rotate(a * .8); sit(c, riders[i], 0, -4, t + i, .85);
    ink(c, g => { g.fill(D.rain ? RAIN[i * 2] : i % 2 ? D.b : D.a, y => y.roundRect(-18, -20, 36, 20, 8)); for (const w of [-10, 10]) g.fill('#55486b', dot(w, 1, 5)); }); if (!i) mascot(c, place, 14, -4, .52); c.restore(); }
}
/* funfair.js adds more to these three */
export const IDLE = {};
export const DRAW = { slide, bouncy, roundabout, wheel, coaster };
export const drawRide = (c, id, place, o = {}) => DRAW[id](c, place, o);

/* on the farm: pets playing by themselves, or just the picture for the shop */
export function idle(c, id, place, pets, time, scale, which) {
  const t = calm() ? 0 : time, riders = pets.map(petRider), o = { t, riders, scale, which };
  if (IDLE[id]) Object.assign(o, IDLE[id](t, riders));
  if (id === 'slide') o.us = riders.map((r, i) => t ? (t * .16 + i * .5) % 1 : .5 + i * .45);
  if (id === 'bouncy') o.hops = riders.map((r, i) => Math.abs(Math.sin(t * 3 + i * 1.4)) * 26);
  if (id === 'roundabout' || id === 'wheel') o.a = t * (id === 'wheel' ? .35 : 1.1);
  if (id === 'coaster') o.u = t ? t * .14 : .24;
  drawRide(c, id, place, o);
}

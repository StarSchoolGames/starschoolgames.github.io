/* The farm machines. Every land uses the same tractor, trailer, digger and watering can, dressed up to match.
   To dress a new land: add a line to LOOK. head: who is on the front. Wheels at 0,0, facing right. */
import { ink, dot, blob, explorer, seated, INK } from './art.js';
import { P } from './pets.js';
const RAIN = ['#ff6f7d', '#ffa23f', '#ffd84d', '#6ccb5f', '#4fb4f0', '#9a78e8'];
export const LOOK = {
  meadow: { tractor: 'tractor', digger: 'digger', body: '#e2453f', trim: '#ffd84d', hub: '#ffd84d' },
  river: { tractor: 'river tractor', digger: 'river digger', body: '#3f8cf0', trim: '#fff0cf', hub: '#ffffff', head: 'duck' },
  lane: { tractor: 'hedgehog tractor', digger: 'hedgehog digger', body: '#8250bd', trim: '#f2cfa4', hub: '#ffd84d', head: 'hedgehog' },
  crags: { tractor: 'mountain tractor', digger: 'rock digger', body: '#f58a24', trim: '#8d86a8', hub: '#e6c39c', big: 1 },
  sea: { tractor: 'submarine tractor', digger: 'submarine digger', body: '#ffc93c', trim: '#2a93c2', hub: '#ff8fb8', sub: 1, drop: 'bubble' },
  dino: { tractor: 'dino tractor', digger: 'dino digger', body: '#58b85a', trim: '#ffd84d', hub: '#ffd84d', head: 'dino', spikes: '#ffa23f' },
  cloud: { tractor: 'unicorn cart', digger: 'unicorn digger', body: '#f7b3dc', trim: '#ffffff', hub: '#ffffff', head: 'unicorn', star: 1 },
  lagoon: { tractor: 'flamingo tractor', digger: 'flamingo digger', body: '#ff7fa8', trim: '#fff0cf', hub: '#ffd84d', head: 'flamingo' },
  snow: { tractor: 'snow tractor', digger: 'snow digger', body: '#4fb4f0', trim: '#ffffff', hub: '#ff6f7d', head: 'penguin' },
  sav: { tractor: 'zebra tractor', digger: 'giraffe digger', body: '#ffffff', trim: '#ffb13d', hub: '#ffb13d', head: 'zebra', stripes: 1 },
  lava: { tractor: 'dragon tractor', digger: 'dragon digger', body: '#d9503f', trim: '#ffc93c', hub: '#ff8a2c', head: 'dragon', spikes: '#ffc93c', drop: 'warm drop' }
};
export const PAINTS = [['Red', '#e2453f'], ['Orange', '#ff9d3c'], ['Yellow', '#ffc93c'], ['Green', '#58b85a'], ['Blue', '#3f8cf0'], ['Purple', '#9a78e8'], ['Pink', '#ff8fc0']];
export const look = (place, paint) => ({ ...LOOK[place], ...(paint != null && PAINTS[paint] ? { body: PAINTS[paint][1] } : {}) });
const eye = (g, x, y, r = 3.2) => g.top(c => { blob(c, '#fff', x, y, r * 1.3); blob(c, INK, x + .7, y, r * .8, r); blob(c, '#fff', x + 1.4, y - 1, r * .3); });
const smile = (g, x, y, r = 5) => g.top(c => { c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, r, .3, 2); c.stroke(); });
/* who is riding on the front, about 34 tall, neck at 0,0 */
export const HEAD = {
  duck(g) { g.fill('#ffa23f', dot(17, -14, 9, 4)); g.fill('#ffe27a', dot(3, -16, 13)); eye(g, 7, -19); },
  hedgehog(g) { for (const [x, y] of [[-9, -6], [-10, -16], [-4, -25], [5, -28]]) g.fill('#6b3fa0', dot(x, y, 7)); g.fill('#f2cfa4', P('M2 -26 C14 -26 18 -18 27 -12 C22 -3 8 -2 0 -5Z')); g.top(c => blob(c, INK, 26, -12, 3)); eye(g, 11, -16, 2.8); },
  dino(g) { g.fill('#58b85a', P('M-8 2 L-8 -24 C-4 -36 14 -36 18 -28 C32 -28 36 -20 32 -13 C22 -8 12 -8 8 -6 L8 2Z')); g.top(c => { c.fillStyle = '#fff'; for (const x of [16, 22, 28]) { c.beginPath(); c.moveTo(x - 3, -13); c.lineTo(x, -7); c.lineTo(x + 3, -14); c.fill(); } blob(c, '#2f7a38', 29, -23, 1.6); }); eye(g, 10, -26); },
  unicorn(g) { g.fill('#ffd84d', P('M8 -30 L18 -52 L17 -28Z')); RAIN.slice(0, 5).forEach((col, i) => g.fill(col, dot(-8 - i % 2 * 3, -28 + i * 7, 6.5))); g.fill('#ffffff', P('M-6 2 L-5 -22 C-2 -34 14 -34 17 -26 L28 -14 C29 -7 22 -5 17 -8 L8 -10 L8 2Z')); g.fill('#ffffff', P('M0 -30 L2 -40 L8 -31Z')); g.top(c => { blob(c, '#ffb3d1', 14, -14, 3.5, 2.4); blob(c, INK, 25, -12, 1.2); }); eye(g, 10, -23); },
  flamingo(g) { g.line([[0, 2], [-4, -14], [2, -30]], 8, '#ff9cc2'); g.fill('#ff9cc2', dot(6, -34, 10, 8.5)); g.fill('#fff0cf', P('M14 -38 C24 -36 26 -28 22 -22 C20 -28 16 -30 13 -30Z')); g.top(c => blob(c, INK, 22, -25, 3, 3.6)); eye(g, 8, -36, 2.6); },
  penguin(g) { g.fill('#2b4672', dot(2, -16, 14, 16)); g.top(c => blob(c, '#fff', 7, -13, 9, 11)); g.fill('#ffa23f', P('M13 -16 L25 -12 L13 -9Z')); g.line([[-12, -4], [14, -1]], 6, '#ff6f7d'); eye(g, 8, -19, 2.8); },
  zebra(g) { g.fill('#fff', P('M-7 2 L-6 -22 C-3 -34 12 -34 16 -26 L28 -14 C29 -6 22 -4 17 -7 L8 -9 L8 2Z')); g.top(c => { c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); P('M-6 -6 L4 -8 M-6 -15 L3 -17 M-3 -26 L5 -24')(c); c.stroke(); blob(c, '#55486b', 24, -11, 5, 5); }); g.fill('#fff', P('M-1 -29 L0 -40 L7 -31Z')); eye(g, 9, -22, 2.8); },
  dragon(g) { for (const [x, y] of [[-10, -12], [-9, -24]]) g.fill('#ffc93c', P(`M${x + 5} ${y - 6} L${x - 6} ${y} L${x + 5} ${y + 6}Z`)); g.fill('#ffc93c', P('M-2 -30 L-8 -44 L5 -33Z')); g.fill('#e2604f', P('M-7 2 L-7 -22 C-3 -36 12 -35 16 -28 C30 -28 35 -19 30 -12 C22 -7 12 -8 8 -6 L8 2Z')); g.top(c => blob(c, INK, 28, -22, 1.5)); eye(g, 9, -25); }
};
const wheel = (g, x, r, L, a) => { if (L.star) { for (let i = 0; i < 6; i++) { const q = a + i * 1.047; g.fill('#dfe9ff', dot(x + Math.cos(q) * r * .7, -r + Math.sin(q) * r * .7, r * .42)); } } else g.fill('#3a3148', dot(x, -r, r)); g.fill(L.hub, dot(x, -r, r * .52)); g.top(c => { c.strokeStyle = 'rgba(51,32,77,.55)'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 3; i++) { const q = a + i * 1.047; c.moveTo(x - Math.cos(q) * r * .42, -r - Math.sin(q) * r * .42); c.lineTo(x + Math.cos(q) * r * .42, -r + Math.sin(q) * r * .42); } c.stroke(); }); };
const stripes = (c, x, y, w, h) => { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < w; i += 13) { c.moveTo(x + i, y); c.lineTo(x + i + 5, y + h); } c.stroke(); };
/* the child, sitting in the cab */
const driver = (c, kid, x, y, s) => { if (!kid) return; c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.rect(-40, -110, 80, 78); c.clip(); const p = seated('side'); p.seat = false; p.arms = [[[1, -45], [9, -38], [17, -40]], [[1, -45], [9, -37], [17, -38]]]; explorer(c, kid.look, p); c.restore(); };

/* about 112 wide and 82 tall. roll: how far the wheels have turned */
export function drawTractor(c, L, { kid, roll = 0 } = {}) {
  const R = L.big ? 24 : 21, r = L.big ? 17 : 13;
  if (L.sub) {
    ink(c, g => { g.at(-46, -36, roll * 2, () => { g.fill(L.hub, dot(0, -9, 4, 9)); g.fill(L.hub, dot(0, 9, 4, 9)); }); g.line([[2, -60], [2, -84], [16, -84]], 6, L.trim); });
    ink(c, g => { g.fill(L.body, dot(4, -37, 48, 25)); g.fill('#bff0ff', dot(-10, -48, 20, 19)); }); c.save(); c.beginPath(); c.arc(-10, -48, 19, 0, 7); c.clip(); driver(c, kid, -12, -4, .62); c.restore();
    ink(c, g => { g.top(c => { c.strokeStyle = L.trim; c.lineWidth = 5; c.beginPath(); c.ellipse(-10, -48, 20, 19, 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(10, -26, 34, 5, 0, 0, 7); c.fill(); }); g.fill('#bff0ff', dot(27, -40, 8)); eye(g, 42, -42, 3); smile(g, 42, -36, 5); wheel(g, -20, 13, L, roll); wheel(g, 26, 13, L, roll); }); return;
  }
  ink(c, g => { g.line([[-34, -44], [-34, -84]], 5, L.trim); g.line([[4, -44], [4, -84]], 5, L.trim); });
  driver(c, kid, -16, -14, .6);
  ink(c, g => {
    if (L.spikes) for (const x of [-34, -20, -6]) g.fill(L.spikes, P(`M${x - 7} -84 L${x} -97 L${x + 7} -84Z`)); g.fill(L.body, c => c.roundRect(-42, -88, 54, 9, 4));
    g.fill(L.body, P('M-38 -14 L-38 -40 Q-36 -46 -28 -46 L4 -46 L8 -44 L40 -42 Q48 -40 48 -30 L48 -14Z')); if (!L.head) { g.line([[24, -42], [24, -62]], 5, '#55486b'); g.top(c => blob(c, '#fff6b0', 46, -30, 5)); }
    g.top(c => { c.save(); c.beginPath(); P('M-38 -14 L-38 -40 Q-36 -46 -28 -46 L4 -46 L8 -44 L40 -42 Q48 -40 48 -30 L48 -14Z')(c); c.clip(); if (L.stripes) stripes(c, -40, -48, 100, 40); blob(c, 'rgba(255,255,255,.35)', 24, -39, 22, 3.5); c.restore(); });
    if (L.head) g.at(38, -36, Math.sin(roll) * .05, () => HEAD[L.head](g));
    wheel(g, -22, R, L, roll); wheel(g, 32, r, L, roll * 1.6);
  });
}
/* hooks on behind a tractor. 84 wide. load: a function that draws what is inside */
export function drawTrailer(c, L, load, roll = 0) {
  ink(c, g => g.line([[38, -16], [58, -16]], 5, '#55486b')); load && load();
  ink(c, g => { g.fill(L.star ? '#ffffff' : '#c98242', P('M-44 -40 L44 -40 L38 -12 L-38 -12Z')); g.top(c => { c.strokeStyle = L.star ? '#f7b3dc' : '#8a5a33'; c.lineWidth = 3; c.beginPath(); P('M-42 -30 L42 -30 M-40 -21 L40 -21')(c); c.stroke(); }); wheel(g, -20, 13, L, roll); wheel(g, 20, 13, L, roll); });
}
/* arm: 0 up high, 1 down in the ground. mud: how full the bucket is. The bucket touches the ground about 74 to the right */
export function drawDigger(c, L, { kid, arm = 0, mud = 0, roll = 0 } = {}) {
  const el = [34 + arm * 6, -94 + arm * 16], b = [62 + arm * 10, -62 + arm * 52];
  const body = P('M-34 -22 L-34 -52 L-4 -52 L-4 -44 L24 -42 Q28 -40 28 -34 L28 -22Z');
  ink(c, g => { g.line([[-30, -50], [-30, -84]], 5, L.trim); g.line([[6, -42], [6, -84]], 5, L.trim); });
  driver(c, kid, -14, -20, .6);
  ink(c, g => {
    if (L.spikes) for (const x of [-28, -14, 0]) g.fill(L.spikes, P(`M${x - 7} -84 L${x} -97 L${x + 7} -84Z`)); g.fill(L.body, c => c.roundRect(-38, -88, 52, 9, 4));
    g.fill(L.body, body); g.top(c => { c.save(); c.beginPath(); body(c); c.clip(); if (L.stripes) stripes(c, -36, -54, 70, 36); blob(c, 'rgba(255,255,255,.3)', 10, -38, 14, 3); c.restore(); if (L.sub) { blob(c, '#bff0ff', -18, -37, 7); c.strokeStyle = L.trim; c.lineWidth = 3; c.beginPath(); c.arc(-18, -37, 7, 0, 7); c.stroke(); } });
    g.fill('#3a3148', c => c.roundRect(-42, -22, 78, 22, 11)); for (const x of [-30, -12, 6, 24]) g.fill(L.hub, dot(x, -11, 6)); g.top(c => { c.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 7; i++) c.fillRect(-38 + ((i * 11 + roll * 12) % 74 + 74) % 74, -21, 4, 3); });
    g.line([[18, -38], el], 11, L.trim); g.line([el, b], 9, L.trim); g.fill('#55486b', dot(el[0], el[1], 5));
    g.at(b[0], b[1], -.5 + arm * 1, () => {
      if (mud > 0) g.fill('#7a4a2c', dot(4, 1, 15 * mud, 11 * mud));
      if (L.head === 'dino') { g.fill('#58b85a', P('M-12 -12 C0 -24 22 -18 24 -6 L-10 0Z')); g.fill('#58b85a', P('M-12 4 L22 4 C20 18 -6 20 -14 10Z')); g.top(c => { c.fillStyle = '#fff'; for (const x of [0, 8, 16]) { c.beginPath(); P(`M${x - 3} -3 L${x} 4 L${x + 3} -4Z M${x - 3} 5 L${x} -1 L${x + 3} 5Z`)(c); c.fill(); } }); eye(g, 2, -13, 3); }
      else { g.fill(L.body, P('M-12 -8 L20 -8 L16 8 Q4 20 -12 12Z')); g.top(c => { c.fillStyle = '#fff0cf'; for (const x of [0, 8, 16]) { c.beginPath(); P(`M${x - 3} -8 L${x} -14 L${x + 3} -8Z`)(c); c.fill(); } }); }
    });
    if (L.head && L.head !== 'dino') g.at(24, -38, 0, () => { g.top(c => c.scale(1, 1)); HEAD[L.head](g); });
  });
}
/* a watering can, 70 wide. fill: 0 to 1. see: cut away so the water shows */
export function drawCan(c, L, { tilt = 0 } = {}) {
  c.save(); c.rotate(tilt); ink(c, g => {
    g.line([[-20, -32], [-40, -34], [-36, -8], [-22, -8]], 6, L.trim); g.line([[20, -14], [44, -38]], 9, L.body); g.at(46, -41, .75, () => g.fill(L.trim, dot(0, 0, 5, 12)));
    g.fill(L.body, P('M-22 0 L-20 -36 L20 -36 L22 0Z')); g.line([[-16, -36], [0, -52], [16, -36]], 5, L.trim); g.top(c => { c.fillStyle = L.trim; c.fillRect(-21, -24, 42, 5); blob(c, 'rgba(255,255,255,.35)', -12, -12, 3, 8); });
  }); c.restore();
}
/* one drop, or whatever this land's plants drink. on: false is an empty outline */
export function drawDrop(c, L, on = true) {
  if (L.drop === 'bubble') { c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fillStyle = on ? '#9fe8ff' : 'rgba(51,32,77,.1)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = on ? '#1874a8' : '#8a7ba3'; c.stroke(); if (on) blob(c, '#fff', -3, -3, 2.6); return; }
  c.beginPath(); P('M0 -12 C6 -3 9 0 9 4 C9 14 -9 14 -9 4 C-9 0 -6 -3 0 -12Z')(c); c.fillStyle = on ? (L.drop ? '#ff9d3c' : '#38b6e8') : 'rgba(51,32,77,.1)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = on ? (L.drop ? '#b3471c' : '#1b6f9c') : '#8a7ba3'; c.stroke(); if (on) blob(c, 'rgba(255,255,255,.8)', -3, 4, 2, 3);
}

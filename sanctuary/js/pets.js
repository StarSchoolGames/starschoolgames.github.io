/* The creatures of the new lands: their pictures, and the words about them. Where each one lives and what it eats is in lands.js.
   Same rules as creatures.js: feet at 0,0, about 60 units tall, facing right, and every fact is about a real animal or a real thing. */
import { dot, blob, INK } from './art.js';
/* P('M0 0 L10 10 Q.. C.. Z') adds a shape to the current path */
export const P = s => c => { const t = s.match(/[A-Z]|-?[\d.]+/g); let i = 0, n = () => +t[i++]; while (i < t.length) { const k = t[i++]; if (k === 'M') c.moveTo(n(), n()); if (k === 'L') c.lineTo(n(), n()); if (k === 'Q') c.quadraticCurveTo(n(), n(), n(), n()); if (k === 'C') c.bezierCurveTo(n(), n(), n(), n(), n(), n()); if (k === 'Z') c.closePath(); } };
const stroke = (c, col, w, s) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P(s)(c); c.stroke(); };
const area = (c, col, s) => { c.fillStyle = col; c.beginPath(); P(s)(c); c.fill(); };
const face = (g, x1, x2, y, r = 4, mouth = [(x1 + x2) / 2, y + 7]) => g.top(c => {
  for (const x of [x1, x2]) { blob(c, INK, x, y, r, r * 1.25); blob(c, '#fff', x + r * .3, y - r * .45, r * .38); }
  blob(c, 'rgba(255,95,110,.38)', x1 - r * 1.5, y + r * 1.8, r, r * .65); blob(c, 'rgba(255,95,110,.38)', x2 + r * 1.5, y + r * 1.8, r, r * .65);
  if (mouth) { c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(mouth[0], mouth[1], 3.2, .2, Math.PI - .2); c.stroke(); }
});
const star = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
const RAIN = ['#ff6f7d', '#ffa23f', '#ffd84d', '#6ccb5f', '#4fb4f0', '#9a78e8'];

function horse(g, t, o) {
  const s = Math.sin(t * 2.4) * 3;
  o.tail.forEach((col, i) => g.line([[-17, -25], [-28 - i * 2, -27 + i * 4], [-31 - i + s * .4, -8 + i * 2]], 6, col));
  for (const x of [-13, -5, 6, 13]) { g.line([[x, -14], [x, -5]], 7, o.body); g.line([[x, -4], [x, -3]], 7.5, o.hoof); }
  if (o.wing) g.at(-4, -28, Math.sin(t * 5) * .18, () => { g.fill(o.wing, P('M0 2 C-4 -20 -22 -34 -36 -32 C-30 -26 -32 -22 -28 -18 C-26 -12 -22 -10 -18 -6 C-12 2 -6 6 0 2Z')); });
  g.fill(o.body, dot(-1, -21, 19, 12)); g.line([[9, -25], [13, -40]], 14, o.body);
  g.top(c => o.marks && o.marks(c));
  o.mane.forEach(([x, y, r], i) => g.fill(o.maneCol[i % o.maneCol.length], dot(x, y, r)));
  g.fill(o.body, P('M8 -52 L8 -65 L17 -56Z')); if (o.horn) g.fill(o.horn, P('M16 -55 L25 -77 L26 -53Z')); else g.fill(o.body, P('M20 -55 L26 -65 L28 -52Z'));
  g.fill(o.body, dot(18, -45, 14.5, 12.5)); g.fill(o.nose, dot(27, -38, 8.5, 7)); if (o.horn) g.top(c => stroke(c, 'rgba(255,255,255,.85)', 1.8, 'M18 -60 L25 -58 M20 -66 L25 -64'));
  if (o.fringe) g.fill(o.fringe, dot(10, -56, 6.5, 5, -.4));
  g.top(c => { o.faceMarks && o.faceMarks(c); blob(c, INK, 29, -40, 1.1); blob(c, INK, 32.5, -39.5, 1); }); face(g, 13.5, 25, -47, 3.5, [27, -37]);
}
const MANE = [[2, -28, 6], [0, -37, 7], [2, -47, 7], [6, -55, 6]];
function cat(g, t, o) {
  const s = Math.sin(t * 2) * 3;
  g.line(o.fat ? [[-10, -8], [-28, -8], [-36, -22], [-28 + s, -36]] : [[-10, -7], [-25, -6], [-31, -20], [-25 + s, -34]], o.fat ? 11 : 7, o.body); if (o.tip) g.fill(o.tip, dot(-28 + s * .9, -36, o.fat ? 6.5 : 5));
  g.fill(o.body, P('M-13 -4 C-17 -26 -8 -36 3 -36 C15 -36 22 -24 18 -4Z')); g.top(c => blob(c, o.belly, 4, -12, 9, 10)); g.fill(o.body, dot(-5, -4, 7, 4.5)); g.fill(o.body, dot(12, -4, 7, 4.5));
  g.fill(o.body, P('M-13 -46 L-14 -67 L2 -57Z')); g.fill(o.body, P('M8 -57 L23 -67 L23 -46Z')); g.top(c => { area(c, o.ear, 'M-10 -51 L-11 -61 L-3 -56Z M20 -51 L20 -61 L13 -56Z'); });
  g.fill(o.body, dot(5, -43, 20, 15.5)); g.top(c => { o.marks && o.marks(c); blob(c, o.belly, 5, -37, 8, 5.5); area(c, '#ff8fa6', 'M2.500 -40 L7.500 -40 L5 -37Z'); stroke(c, INK, 1.1, 'M-9 -38 L-20 -40 M-9 -36 L-19 -34 M19 -38 L30 -40 M19 -36 L29 -34'); stroke(c, INK, 1.7, 'M5 -37 Q2 -33 -1 -36 M5 -37 Q8 -33 11 -36'); });
  face(g, -4, 14, -45, 3.900, null);
}

function dragon(g, t, o) {
  const f = Math.sin(t * 4) * .16, s = Math.sin(t * 2) * 2, w = o.wing;
  g.fill(o.dark, P(`M-4 -24 C-20 -24 -28 -16 -42 ${-24 + s} C-36 -6 -18 -3 2 -6Z`)); g.fill(o.leaf || o.wing ? o.spike : o.horn, P(`M-38 ${-22 + s} L-52 ${-32 + s} L-50 ${-16 + s}Z`));
  if (w) { const wing = o.leaf ? 'M0 2 C-2 -20 -18 -38 -42 -40 C-44 -20 -28 2 -4 8Z' : 'M0 2 C-4 -18 -18 -36 -44 -40 C-38 -30 -42 -24 -38 -16 C-30 -18 -26 -14 -26 -6 C-18 -8 -12 -2 -8 6Z'; g.at(-5, -30, f, () => { g.fill(w, P(wing)); g.top(c => stroke(c, 'rgba(255,255,255,.6)', 2, 'M-4 0 Q-16 -22 -36 -34')); }); }
  g.fill(o.dark, dot(-7, -5, 9, 5)); g.fill(o.body, o.fat ? dot(1, -20, 20, 19) : P('M-14 -14 C-16 -36 0 -44 12 -38 C20 -32 20 -8 6 -4 C-6 -3 -13 -6 -14 -14Z')); g.top(c => { blob(c, o.belly, 6, -17, o.fat ? 12 : 8, o.fat ? 13 : 12); c.strokeStyle = 'rgba(51,32,77,.18)'; c.lineWidth = 1.8; c.beginPath(); for (const y of [-24, -17, -10]) { c.moveTo(0, y); c.lineTo(12, y); } c.stroke(); }); g.fill(o.dark, dot(10, -4, 9, 5)); g.line([[15, -25], [22, -20]], 5.5, o.body);
  if (o.spike && !o.leaf) for (const [x, y] of [[-9, -50], [-13, -40], [-15, -30]]) g.fill(o.spike, P(`M${x + 2} ${y - 5} L${x - 9} ${y - 3} L${x + 2} ${y + 6}Z`));
  g.fill(o.horn, P('M0 -62 L-8 -77 L9 -67Z')); g.fill(o.horn, P('M16 -67 L20 -81 L26 -64Z')); g.fill(o.body, P('M-8 -52 C-6 -69 18 -71 27 -61 C40 -59 42 -48 36 -42 C26 -34 4 -33 -4 -40 C-7 -43 -8 -48 -8 -52Z')); g.top(c => { blob(c, INK, 35, -53, 1.5); blob(c, o.belly, 32, -42, 6, 2.6, -.3); }); face(g, 7, 21, -53, 4, [22, -44]);
}

export const PETS = {
  /* ---- clouds ---- */
  twinklehoof: { name: 'Twinklehoof', kind: 'Unicorn', about: 'Its horn lights up when somebody is kind.', fact: 'Real horses can sleep standing up.',
    draw(g, t) { horse(g, t, { body: '#ffffff', nose: '#ffe0ec', hoof: '#f7b93a', horn: '#ffcf45', tail: ['#ff7fa8', '#ffc63d', '#5fc3ef'], mane: MANE, maneCol: ['#9a78e8', '#4fb4f0', '#ffc63d', '#ff7fa8'], fringe: '#ff7fa8', marks: c => { star(c, '#ffcf45', -9, -22, 5.5); } }); } },
  flutterfoal: { name: 'Flutterfoal', kind: 'Baby flying unicorn', about: 'It is still learning to fly, so it lands on its bottom.', fact: 'A real foal can stand up about an hour after it is born.', floats: 10,
    draw(g, t) { horse(g, t, { body: '#e3cdfb', nose: '#f8e6ff', hoof: '#8f6ad6', horn: '#ff9cc8', wing: '#ffffff', tail: ['#ff9cc8', '#ffc4de'], mane: MANE, maneCol: ['#ff9cc8', '#ffc4de'], fringe: '#ffc4de', marks: c => { for (const [x, y] of [[-12, -18], [-6, -25], [3, -17]]) blob(c, '#fff', x, y, 2); } }); } },
  prismane: { name: 'Prismane', kind: 'Rainbow unicorn', about: 'It shoots rainbows from its horn, and paints the sky with them.', fact: 'Real rainbows appear when sunlight shines through raindrops.',
    draw(g, t) {
      const k = (t % 3.2) / 1.6; if (k < 1.5) g.top(c => { const far = Math.min(1, k * 1.6), fade = k > 1 ? Math.max(0, 1 - (k - 1) * 2) : 1; c.globalAlpha = fade; c.lineCap = 'butt'; RAIN.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 3.4; c.beginPath(); c.arc(56, -62 + i * .4, 31 - i * 3.2, Math.PI, Math.PI + Math.PI * far); c.stroke(); }); });
      horse(g, t, { body: '#7fe0d0', nose: '#d4fff4', hoof: '#5b4bb0', horn: '#ffffff', tail: RAIN.slice(0, 5), mane: MANE.concat([[9, -60, 5]]), maneCol: RAIN, fringe: '#ff6f7d', marks: c => { RAIN.slice(0, 4).forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.arc(-8, -17, 9 - i * 2.1, Math.PI, 0); c.stroke(); }); } });
    } },
  puffkin: { name: 'Puffkin', kind: 'Cloud bunny', about: 'Its tail is a tiny cloud. Sometimes it rains.', fact: 'Happy rabbits leap and twist in the air. It is called a binky.',
    draw(g, t) {
      const e = Math.sin(t * 2.2) * .07; for (const [x, y, r] of [[-20, -12, 7], [-26, -17, 6], [-19, -20, 7]]) g.fill('#ffffff', dot(x, y, r));
      g.at(-3, -50, -.18 - e, () => { g.fill('#ffd3e4', dot(0, -15, 6.5, 18)); g.top(c => blob(c, '#ff8fb5', 0, -14, 3, 12)); }); g.at(11, -50, .22 + e, () => { g.fill('#ffd3e4', dot(0, -15, 6.5, 18)); g.top(c => blob(c, '#ff8fb5', 0, -14, 3, 12)); });
      g.fill('#ffd3e4', dot(1, -17, 17, 16)); g.top(c => blob(c, '#fff6fa', 4, -13, 10, 10)); g.fill('#ffd3e4', dot(-8, -4, 9, 5)); g.fill('#ffd3e4', dot(13, -4, 9, 5)); g.fill('#ffdeea', dot(4, -40, 18, 15)); face(g, -4, 13, -42, 4, null);
      g.top(c => { area(c, '#ff6f95', 'M2 -37 L8 -37 L5 -34Z'); c.fillStyle = '#fff'; c.fillRect(2.5, -32, 2.5, 4); c.fillRect(5.3, -32, 2.5, 4); stroke(c, INK, 1.5, 'M5 -34 Q2 -30 -1 -33 M5 -34 Q8 -30 11 -33'); });
    } },
  moonpurr: { name: 'Moonpurr', kind: 'Night-sky cat', about: 'It purrs so softly that stars come closer to listen.', fact: 'Real cats sleep for more than half of every day.',
    draw(g, t) { cat(g, t, { body: '#5a53b8', belly: '#c9c4ff', ear: '#ff9cc8', tip: '#ffe27a', marks: c => { c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(5, -53, 4.5, .6, 4.6); c.quadraticCurveTo(3, -52, 8.7, -50.5); c.fill(); blob(c, '#fff', -9, -50, 1.2); blob(c, '#fff', 18, -51, 1.2); } }); } },
  /* ---- lagoon ---- */
  pinkaloo: { name: 'Pinkaloo', kind: 'Flamingo', about: 'It wins every game of musical statues.', fact: 'Real flamingos turn pink because of the food they eat.',
    draw(g, t) {
      const s = Math.sin(t * 1.6) * 1.2; g.line([[1, -28], [1, -3]], 3.6, '#ff8a5f'); g.line([[1, -2], [9, -2]], 4, '#ff8a5f'); g.line([[6, -28], [14, -17], [2, -14]], 3.6, '#ff8a5f');
      g.fill('#f2578f', P('M-10 -40 L-32 -42 L-24 -33 L-30 -28 L-10 -28Z')); g.fill('#ff86b0', dot(-1, -35, 18, 11.5)); g.fill('#f2578f', dot(-5, -36, 11, 7, .15));
      g.line([[12, -38], [23, -46], [14 + s, -58], [19 + s, -68]], 7.5, '#ff86b0'); g.fill('#ff9dc0', dot(21 + s, -70, 11, 10)); g.fill('#fff0e0', P(`M29 -73 Q42 -72 39 -58 Q34 -62 29 -65Z`)); g.top(c => area(c, INK, 'M37 -66 Q41 -66 39 -58 Q35 -61 34 -63Z')); face(g, 17.5 + s, 26 + s, -71, 2.9, null);
    } },
  flufflet: { name: 'Flufflet', kind: 'Flamingo chick', about: 'It practises standing on one leg, and falls over a lot.', fact: 'Real flamingo chicks are grey and fluffy, not pink.',
    draw(g, t) {
      g.line([[-4, -12], [-5, -2], [2, -2]], 4, '#e88a78'); g.line([[7, -12], [8, -2], [15, -2]], 4, '#e88a78'); for (const [x, y, r] of [[-15, -20, 9], [-10, -29, 9], [0, -31, 9], [12, -25, 9], [13, -16, 8], [-8, -13, 9], [3, -12, 9], [0, -21, 14]]) g.fill('#dcd6e2', dot(x, y, r));
      g.at(-5, -22, Math.sin(t * 6) * .15, () => g.fill('#c4bccd', dot(-3, 0, 9, 6))); for (const [x, y] of [[4, -64], [9, -67], [14, -64]]) g.line([[9, -56], [x, y]], 3, '#dcd6e2'); g.fill('#e9e4ee', dot(9, -46, 15.5, 14)); g.fill('#ffb7a6', P('M19 -47 Q32 -46 29 -37 Q24 -40 18 -40Z')); g.top(c => area(c, INK, 'M27 -42 Q31 -42 29 -37 Q26 -39 25 -40Z')); face(g, 4, 16, -48, 3.700, null);
    } },
  snapdoodle: { name: 'Snapdoodle', kind: 'Crocodile', about: 'It looks fierce, but it only wants to hold your bag.', fact: 'Real crocodile mums carry their babies in their mouths.',
    draw(g, t) {
      const j = Math.max(0, Math.sin(t * 2.5)) * .12; g.fill('#4fa564', P('M-8 -22 C-24 -22 -34 -16 -44 -4 C-32 -6 -20 -6 -8 -6Z')); for (const x of [-32, -24, -16, -7, 2]) g.fill('#2f7d4c', P(`M${x - 5} ${-18 - (x + 32) * .22} L${x} ${-29 - (x + 32) * .2} L${x + 5} ${-20 - (x + 32) * .22}Z`));
      for (const x of [-14, 8]) g.fill('#3f9157', dot(x, -5, 8, 5)); g.fill('#5cb872', dot(-2, -17, 19, 13)); g.top(c => blob(c, '#e5f0a8', 0, -11, 14, 7));
      g.at(12, -24, j, () => { g.fill('#4fa564', P('M0 0 L30 0 Q36 3 30 8 L0 9Z')); }); g.fill('#5cb872', P('M4 -42 Q16 -46 22 -35 L42 -33 Q49 -28 43 -23 L8 -22 Q-4 -28 4 -42Z')); g.fill('#5cb872', dot(7, -42, 7)); g.fill('#5cb872', dot(19, -42, 7));
      g.top(c => { c.fillStyle = '#fff'; for (const x of [20, 27, 34, 41]) { c.beginPath(); c.moveTo(x - 2.5, -23); c.lineTo(x + 2.5, -23); c.lineTo(x, -18.5); c.fill(); } blob(c, INK, 42, -30, 1.3); blob(c, 'rgba(255,95,110,.45)', 15, -29, 4, 2.6); for (const x of [7, 19]) { blob(c, '#fff', x, -43, 5); blob(c, INK, x + .8, -42.5, 3, 3.6); blob(c, '#fff', x + 1.8, -44, 1.1); } });
    } },
  mangobeak: { name: 'Mangobeak', kind: 'Toucan', about: 'It can smell a ripe mango from three trees away.', fact: 'A real toucan’s huge beak is very light, because it is full of air pockets.',
    draw(g, t) {
      g.line([[-2, -8], [-2, -2]], 4, '#4fb4d8'); g.line([[7, -8], [7, -2]], 4, '#4fb4d8'); g.fill('#3a2f5c', P('M-10 -18 L-30 -2 L-20 2 L-4 -10Z')); g.fill('#473a70', P('M-16 -18 C-16 -44 -6 -62 8 -62 C22 -62 24 -46 20 -30 C18 -10 4 -4 -6 -8 C-12 -10 -16 -14 -16 -18Z')); g.top(c => area(c, '#fff3c4', 'M6 -38 C18 -40 22 -36 18 -26 C14 -18 6 -18 4 -26Z')); g.at(-7, -30, Math.sin(t * 4) * .1, () => g.fill('#3a2f5c', dot(-1, 4, 8, 14, .25)));
      g.fill('#ffa32b', P('M17 -58 C34 -64 50 -54 48 -38 C42 -44 32 -44 19 -42Z')); g.top(c => { area(c, '#ffdc4f', 'M18 -56 C32 -61 42 -56 46 -48 C36 -54 28 -52 18 -50Z'); area(c, '#e2453f', 'M42 -54 C48 -50 49 -44 48 -38 C46 -41 43 -43 40 -43.500Z'); stroke(c, 'rgba(51,32,77,.5)', 1.5, 'M19 -48 Q34 -50 45 -43'); blob(c, '#7fd4f0', 11, -52, 6.5); blob(c, INK, 11.5, -52, 3.6, 4.2); blob(c, '#fff', 12.8, -54, 1.3); blob(c, 'rgba(255,95,110,.5)', 11, -42, 3.6, 2.3); });
    } },
  /* ---- snow ---- */
  frostbrush: { name: 'Frostbrush', kind: 'Snow fox', about: 'It paints frost patterns on windows with its tail.', fact: 'A real Arctic fox is brown in summer and white in winter.',
    draw(g, t) {
      g.at(-12, -10, Math.sin(t * 2.4) * .12, () => { g.fill('#d5ecfb', P('M2 4 C-14 8 -32 -4 -30 -24 C-29 -38 -18 -44 -12 -42 C-14 -30 -4 -22 4 -12Z')); g.top(c => area(c, '#7cc8f0', 'M-30 -24 C-29 -38 -18 -44 -12 -42 C-13 -36 -12 -32 -10 -28 L-16 -31 L-19 -24 L-24 -28Z')); });
      for (const x of [-8, 1, 10]) g.line([[x, -10], [x, -3]], 7, '#9db8d6'); g.fill('#f4fbff', dot(1, -17, 15, 12)); g.fill('#f4fbff', P('M-6 -44 L-7 -64 L8 -52Z')); g.fill('#f4fbff', P('M13 -52 L28 -64 L27 -44Z')); g.top(c => area(c, '#8fb6dc', 'M-3 -49 L-4 -58 L3 -52Z M18 -52 L25 -58 L24 -49Z'));
      g.fill('#ffffff', P('M-10 -41 Q-2 -56 10 -55 Q23 -56 31 -41 Q22 -27 10 -25 Q-2 -27 -10 -41Z')); g.top(c => { area(c, '#d5ecfb', 'M4 -54 L10 -42 L16 -54Z'); blob(c, INK, 10, -31, 3, 2.3); }); face(g, 2, 19, -41, 3.600, null);
    } },
  waddlewump: { name: 'Waddlewump', kind: 'Penguin', about: 'It knitted its own scarf and would like you to notice.', fact: 'Real emperor penguin dads keep the egg warm on their feet.',
    draw(g, t) {
      const r = Math.sin(t * 3) * .05; g.fill('#ffab2e', dot(-7, -3, 9, 4)); g.fill('#ffab2e', dot(10, -3, 9, 4)); g.at(0, 0, r, () => {
        g.at(-16, -32, .35 + r * 3, () => g.fill('#33477a', dot(0, 9, 5.5, 14))); g.at(19, -32, -.35 - r * 3, () => g.fill('#33477a', dot(0, 9, 5.5, 14))); g.fill('#3f5794', P('M-19 -20 C-20 -48 -14 -64 2 -64 C18 -64 23 -48 22 -20 C22 -4 -18 -4 -19 -20Z')); g.top(c => { blob(c, '#ffffff', 2, -18, 15, 14); blob(c, '#ffffff', -4, -46, 9, 9); blob(c, '#ffffff', 9, -46, 9, 9); });
        g.fill('#ff5f6d', c => c.roundRect(-18, -37, 40, 8, 4)); g.fill('#ff5f6d', c => c.roundRect(9, -34, 9, 20, 3)); g.top(c => { c.fillStyle = '#fff'; for (const x of [-12, -4, 4]) c.fillRect(x, -36, 3, 6); c.fillRect(10, -20, 7, 2.5); }); g.fill('#ffab2e', P('M-2 -44 L8 -44 L3 -37Z')); face(g, -5, 11, -49, 3.700, null); }); } },
  flurrybear: { name: 'Flurrybear', kind: 'Polar bear cub', about: 'It catches snowflakes on its nose and names them all.', fact: 'Under its white fur, a real polar bear has black skin.',
    draw(g, t) {
      g.fill('#dcebf7', dot(-9, -5, 9, 5.5)); g.fill('#dcebf7', dot(13, -5, 9, 5.5)); g.fill('#f2f9ff', dot(1, -20, 20, 18)); g.top(c => blob(c, '#ffffff', 3, -15, 12, 11)); g.fill('#f2f9ff', dot(-12, -57, 7)); g.fill('#f2f9ff', dot(17, -57, 7)); g.top(c => { blob(c, '#a9c6e4', -12, -56, 3.600); blob(c, '#a9c6e4', 17, -56, 3.600); }); g.fill('#ffffff', dot(2.5, -45, 19.5, 16)); g.top(c => { blob(c, '#dcebf7', 3, -38, 9, 7); blob(c, INK, 3, -42, 3.800, 2.700); }); face(g, -6, 12, -47, 3.600, [3, -37]);
      g.at(-17, -26, .5 + Math.sin(t * 3) * .2, () => g.line([[0, 0], [-7, 10]], 9, '#f2f9ff')); g.line([[19, -26], [29, -35]], 9, '#f2f9ff'); g.top(c => { const y = -46 + Math.sin(t * 2) * 2; stroke(c, '#4fa9e0', 2, `M31 ${y - 7} L31 ${y + 7} M25 ${y - 3.5} L37 ${y + 3.5} M25 ${y + 3.5} L37 ${y - 3.5}`); });
    } },
  snowpurr: { name: 'Snowpurr', kind: 'Snow leopard cub', about: 'It wraps up in its own tail at bedtime.', fact: 'Real snow leopards can’t roar. They make a soft puffing sound instead.',
    draw(g, t) { const ring = (c, x, y, r) => { c.strokeStyle = '#76809e'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, .5, 5.6); c.stroke(); }; cat(g, t, { fat: 1, body: '#e4e8f2', belly: '#ffffff', ear: '#8f9ab8', tip: '#76809e', marks: c => { for (const [x, y, r] of [[-3, -54, 2], [5, -56, 2], [13, -54, 2], [-11, -43, 2], [21, -43, 2], [-9, -24, 3], [-10, -14, 2.6], [15, -24, 2.8], [-27, -10, 2.4], [-33, -22, 2.4]]) ring(c, x, y, r); } }); } },
  /* ---- savannah ---- */
  tootrunk: { name: 'Tootrunk', kind: 'Baby elephant', about: 'It plays tunes on its trunk, mostly loud ones.', fact: 'A real elephant’s trunk has no bones at all.',
    draw(g, t) {
      const e = Math.sin(t * 2.2) * .1; g.line([[-22, -24], [-31, -14]], 3.5, '#8494b8'); g.fill('#5c6a90', dot(-32, -12, 3)); for (const x of [-15, -4, 8, 17]) g.line([[x, -14], [x, -5]], 11, x === -4 || x === 8 ? '#8494b8' : '#98a8cb'); g.fill('#98a8cb', dot(-1, -25, 24, 17)); g.top(c => { for (const x of [-15, 17]) for (const d of [-3, 0, 3]) blob(c, '#eef2fb', x + d, -1.500, 1.500, 1.300); });
      g.fill('#a8b7d8', dot(18, -42, 18, 16.5)); g.line([[29, -36], [38, -30], [43, -38 + e * 20], [41, -49 + e * 20]], 8.5, '#a8b7d8'); g.at(6, -44, -e, () => { g.fill('#98a8cb', dot(-10, 2, 15, 17, .15)); g.top(c => blob(c, '#ffb9cb', -10, 3, 9.5, 11.5, .15)); }); g.fill('#ff8a4f', P('M12 -58 L20 -66 L28 -56 Q20 -61 12 -58Z')); face(g, 15, 27, -45, 3.500, [22, -35]);
    } },
  skynibble: { name: 'Skynibble', kind: 'Giraffe', about: 'It tells everyone the weather before it arrives.', fact: 'A real giraffe has seven bones in its neck, the same as you.',
    draw(g, t) {
      const s = Math.sin(t * 1.5) * 1.5; g.line([[-17, -24], [-25, -14]], 3.5, '#e8a83c'); g.fill('#7a4a24', dot(-26, -12, 3)); for (const x of [-12, -4, 6, 12]) { g.line([[x, -14], [x, -5]], 6, '#f7c65a'); g.line([[x, -4], [x, -3]], 6.5, '#7a4a24'); } g.fill('#f7c65a', dot(-1, -23, 17, 11)); g.line([[9, -25], [14 + s * .5, -62]], 11, '#f7c65a');
      g.top(c => { for (const [x, y, r] of [[-10, -25, 4], [-2, -20, 3.5], [3, -28, 4], [11, -36, 3.2], [10, -46, 3], [14, -54, 3], [-13, -18, 2.4]]) blob(c, '#c9782e', x, y, r, r * .85, .4); });
      for (const x of [13, 21]) { g.line([[x + s, -76], [x + s, -85]], 3.5, '#f7c65a'); g.fill('#7a4a24', dot(x + s, -86, 3)); } g.fill('#f7c65a', dot(4 + s, -74, 7, 3.5, .4)); g.fill('#f7c65a', dot(19 + s, -69, 13, 11)); g.fill('#ffe3a8', dot(27 + s, -63, 9, 6.5)); g.fill('#5fb14f', dot(38 + s, -60, 6, 3, -.4)); g.top(c => { blob(c, INK, 29 + s, -65, 1.1); blob(c, INK, 32.5 + s, -64.5, 1); }); face(g, 14 + s, 25 + s, -71, 3.2, [26 + s, -62]);
    } },
  zigzeb: { name: 'Zigzeb', kind: 'Zebra', about: 'Its stripes change direction when it laughs.', fact: 'Every real zebra has its own pattern of stripes.',
    draw(g, t) { horse(g, t, { body: '#ffffff', nose: '#5b5470', hoof: '#3f3757', tail: ['#3f3757'], mane: [[3, -30, 5], [1, -38, 5], [2, -46, 5], [5, -54, 5], [10, -59, 5]], maneCol: ['#3f3757', '#ffffff'], marks: c => stroke(c, '#3f3757', 3, 'M-14 -30 L-10 -24 L-15 -17 M-6 -32 L-2 -25 L-7 -17 L-4 -12 M3 -32 L6 -25 L1 -18 L4 -12 M12 -28 L10 -20'), faceMarks: c => stroke(c, '#3f3757', 2.2, 'M16 -57 L18 -53 M21 -57 L21 -53 M7 -49 L10 -47 M6 -43 L10 -42') }); } },
  peekit: { name: 'Peekit', kind: 'Meerkat', about: 'It pops up, looks round, and waves to everyone.', fact: 'Real meerkats take turns to stand guard for their family.',
    draw(g, t) {
      const l = Math.sin(t * 1.3) * 3; g.line([[-8, -6], [-24, -4], [-34, -10]], 5, '#c99358'); g.fill('#3f2f38', dot(-35, -11, 3)); g.fill('#d9a76c', dot(-6, -4, 7, 4)); g.fill('#d9a76c', dot(9, -4, 7, 4)); g.fill('#d9a76c', P('M-11 -5 C-14 -26 -9 -44 2 -44 C13 -44 17 -26 14 -5Z')); g.top(c => blob(c, '#fbe8c8', 2, -18, 8, 14)); g.line([[-9, -32], [-5, -22]], 5.5, '#c99358'); g.at(13, -33, Math.sin(t * 5) * .25, () => g.line([[0, 0], [11, -10]], 5.5, '#c99358'));
      g.fill('#7b5a44', dot(-10 + l * .3, -58, 4.5)); g.fill('#7b5a44', dot(15 + l * .3, -58, 4.5)); g.fill('#e6b87f', dot(3 + l * .3, -54, 14.5, 13)); g.top(c => { c.translate(l, 0); blob(c, '#5a3f38', -3, -55, 6, 6.5, .3); blob(c, '#5a3f38', 9, -55, 6, 6.5, -.3); blob(c, '#fbe8c8', 3, -47, 6, 4.5); blob(c, INK, 3, -49.5, 2.6, 1.9); blob(c, '#fff', -2.500, -55, 3.8, 4.2); blob(c, '#fff', 8.500, -55, 3.8, 4.2); blob(c, INK, -2, -55, 2.700, 3.3); blob(c, INK, 9, -55, 2.700, 3.3); blob(c, '#fff', -1, -56.5, 1); blob(c, '#fff', 10, -56.5, 1); stroke(c, INK, 1.5, 'M0 -46 Q3 -43.500 6 -46'); });
    } },
  /* ---- dinosaurs ---- */
  rumblerex: { name: 'Rumblerex', kind: 'T. rex', about: 'Its tummy rumbles louder than its roar.', fact: 'Some real T. rex teeth were as long as a banana.',
    draw(g, t) {
      const s = Math.sin(t * 2) * 2; g.fill('#4fae5a', P(`M-6 -26 C-20 -26 -32 -20 -44 ${-26 + s} C-36 -8 -18 -4 0 -6Z`)); g.fill('#3f9650', dot(-6, -10, 9, 10)); g.fill('#3f9650', dot(-3, -3, 9, 4)); g.fill('#5cc068', P('M-14 -14 C-16 -36 0 -46 12 -40 C20 -34 20 -8 6 -5 C-6 -4 -13 -7 -14 -14Z')); g.top(c => { area(c, '#f4efab', 'M6 -34 C17 -32 18 -12 8 -7 C2 -8 0 -26 6 -34Z'); }); g.fill('#3f9650', dot(8, -3, 9, 4)); for (const [x, y] of [[-32, -23], [-22, -26], [-13, -31], [-8, -41]]) g.fill('#ff9d3c', P(`M${x - 5} ${y + 4} L${x - 3} ${y - 8} L${x + 5} ${y + 1}Z`));
      g.line([[14, -27], [22, -25], [23, -20]], 4.5, '#4fae5a'); g.fill('#5cc068', P('M-6 -56 C-4 -72 18 -74 28 -66 C42 -64 44 -52 38 -44 C26 -36 6 -34 -2 -42 C-6 -46 -7 -50 -6 -56Z')); g.top(c => { area(c, '#a33a55', 'M10 -45 Q26 -44 38 -50 Q36 -42 26 -40 Q16 -39 10 -45Z'); c.fillStyle = '#fff'; for (const [x, y] of [[17, -45], [24, -46], [31, -48]]) { c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y - .6); c.lineTo(x, y + 5); c.fill(); } blob(c, INK, 36, -58, 1.5); for (const [x, y] of [[-1, -62], [5, -66], [0, -54]]) blob(c, '#3f9650', x, y, 2); }); face(g, 11, 25, -58, 4, null);
    } },
  tripetal: { name: 'Tripetal', kind: 'Triceratops', about: 'Its frill opens in the sunshine, just like a flower.', fact: 'The name triceratops means “three-horned face”.',
    draw(g, t) {
      g.fill('#e88b4a', P('M-16 -24 C-28 -22 -36 -14 -42 -6 C-30 -6 -20 -8 -12 -10Z')); for (const x of [-15, -5, 8]) g.line([[x, -12], [x, -5]], 11, '#d97a3c'); g.fill('#f29b56', dot(-4, -22, 21, 15)); g.top(c => { for (const [x, y] of [[-14, -28], [-6, -32], [-16, -19]]) blob(c, '#ffc78a', x, y, 3); });
      const o = Math.sin(t * 1.6) * 1.2; for (let i = 0; i < 9; i++) { const a = -3.5 + i * .52; g.fill(i % 2 ? '#ff7fa8' : '#ffd25a', dot(13 + Math.cos(a) * (18 + o), -43 + Math.sin(a) * (17 + o), 8)); } g.fill('#e88b4a', dot(13, -43, 17.5, 16.5)); g.fill('#fff6df', P('M11 -48 L7 -68 L18 -52Z')); g.fill('#fff6df', P('M22 -51 L30 -69 L30 -48Z')); g.fill('#f7ad6c', dot(20, -36, 16, 13)); g.fill('#fff6df', P('M28 -42 L37 -54 L36 -38Z')); g.fill('#ffd98f', P('M33 -36 Q42 -34 36 -25 Q31 -27 29 -30Z')); face(g, 13, 25, -38, 3.6, [23, -29]);
    } },
  longleaf: { name: 'Longleaf', kind: 'Long-necked dinosaur', about: 'Birds use its neck as a slide.', fact: 'Some real long-necked dinosaurs were longer than two buses.',
    draw(g, t) {
      const s = Math.sin(t * 1.4) * 2; g.fill('#3d8fc0', P(`M-10 -28 C-26 -28 -36 -18 -48 ${-20 + s} C-38 -8 -22 -6 -6 -10Z`)); for (const x of [-14, -4, 8]) g.line([[x, -12], [x, -5]], 11, '#3d8fc0'); g.fill('#56abd9', dot(-3, -22, 20, 14)); g.line([[9, -25], [20, -40], [19 + s * .5, -62]], 12, '#56abd9'); g.top(c => { blob(c, '#d6f2ff', -1, -14, 13, 6); for (const [x, y, r] of [[-14, -28, 4], [-5, -32, 3.4], [3, -28, 3], [17, -42, 3], [19, -52, 2.5]]) blob(c, '#8fe0c0', x, y, r); });
      g.fill('#6cbf4f', dot(10 + s, -80, 8, 4, .6)); g.fill('#6cbf4f', dot(20 + s, -83, 8, 4, -.9)); g.fill('#56abd9', dot(23 + s, -70, 15, 12)); g.top(c => { blob(c, INK, 34 + s, -71, 1.2); }); face(g, 18 + s, 29 + s, -72, 3.5, [27 + s, -64]);
    } },
  spikelet: { name: 'Spikelet', kind: 'Stegosaurus', about: 'Its plates glow like lanterns on dark nights.', fact: 'A real stegosaurus had four sharp spikes on its tail.',
    draw(g, t) {
      const w = .8 + Math.sin(t * 2.5) * .2; g.fill('#8a62c4', P('M-12 -24 C-26 -22 -36 -14 -46 -14 C-36 -4 -20 -4 -8 -10Z')); for (const [x, y] of [[-42, -14], [-35, -17]]) g.fill('#fff6df', P(`M${x - 3} ${y} L${x - 5} ${y - 13} L${x + 4} ${y - 1}Z`)); [[-25, -21, 7], [-15, -33, 9], [-3, -39, 10.500], [9, -38, 9]].forEach(([x, y, r]) => { g.fill('#ffb13d', P(`M${x - r * .8} ${y + 5} L${x - r} ${y - r * .7} L${x} ${y - r * 2} L${x + r} ${y - r * .7} L${x + r * .8} ${y + 5}Z`)); g.top(c => blob(c, `rgba(255,240,150,${w})`, x, y - r * .55, r * .45, r * .75)); });
      for (const x of [-14, -4, 9]) g.line([[x, -12], [x, -5]], 11, '#8a62c4'); g.fill('#a47adb', P('M-24 -12 C-22 -36 -8 -40 2 -38 C16 -36 22 -26 20 -12 C10 -6 -14 -6 -24 -12Z')); g.top(c => blob(c, '#e9d8ff', -1, -12, 16, 5)); g.fill('#b18be4', dot(27, -25, 15, 12)); g.top(c => blob(c, INK, 39, -26, 1.2)); face(g, 22, 33, -27, 3.5, [31, -19]);
    } },
  skyflap: { name: 'Skyflap', kind: 'Flying reptile', about: 'It gives rides to beetles who have tired legs.', fact: 'Pterosaurs flew in dinosaur times, but they were not dinosaurs.', floats: 16,
    draw(g, t) {
      const f = Math.sin(t * 4) * .22; for (const s of [-1, 1]) g.at(s * 7, -30, s * f, () => { g.fill('#f2764f', P(`M0 -6 Q${s * 18} -26 ${s * 42} -18 Q${s * 34} -10 ${s * 32} 2 Q${s * 24} -4 ${s * 19} 7 Q${s * 10} 2 0 12Z`)); g.top(c => stroke(c, '#ffc08a', 2.4, `M${s * 4} 0 Q${s * 18} -14 ${s * 34} -13`)); });
      g.line([[-4, -10], [-5, -3]], 4, '#c9502f'); g.line([[5, -10], [6, -3]], 4, '#c9502f'); g.fill('#ff8f5f', dot(0, -22, 10, 14)); g.top(c => blob(c, '#ffe3bd', 1, -19, 6, 9)); g.fill('#ffc93c', P('M-4 -50 Q-20 -62 -28 -60 Q-20 -48 -6 -42Z')); g.fill('#ff8f5f', dot(2, -46, 13, 11.5)); g.fill('#ffc93c', P('M11 -52 L38 -44 L11 -38Z')); g.top(c => stroke(c, 'rgba(51,32,77,.6)', 1.6, 'M12 -44 L33 -44')); face(g, -2, 9, -48, 3.5, null);
    } },
  /* ---- dragons ---- */
  emberwing: { name: 'Emberwing', kind: 'Fire dragon', about: 'It toasts marshmallows for everyone, but only when asked.', fact: 'Real lava is rock that has melted deep under the ground.',
    draw(g, t) { dragon(g, t, { body: '#ef5644', dark: '#c93a35', belly: '#ffd98f', wing: '#ffa23f', horn: '#fff3d0', spike: '#ffb52e' }); const k = t % 2.6; if (k < 1.1) g.top(c => { const r = Math.sin(k / 1.1 * Math.PI); for (const [x, y, q, col] of [[46, -40, 9, '#ff7a2c'], [54, -42, 7, '#ffb52e'], [47, -40, 5, '#fff0a0']]) blob(c, col, x, y, q * r + .1, q * r * .8 + .1); }); } },
  mossywing: { name: 'Mossywing', kind: 'Forest dragon', about: 'Flowers open wherever it lands.', fact: 'Real “flying dragon” lizards glide from tree to tree.',
    draw(g, t) { dragon(g, t, { body: '#6cbf5f', dark: '#479648', belly: '#eaf6b8', wing: '#a5dd6a', leaf: 1, horn: '#a5683d', spike: '#3f8f4d' }); for (const [x, y, c] of [[0, -62, '#ff8fb8'], [11, -66, '#ffd84d'], [22, -62, '#b58cf0']]) { for (let i = 0; i < 5; i++) { const a = i * 1.257; g.fill(c, dot(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.7)); } g.top(q => blob(q, '#fff6c9', x, y, 2.1)); } } },
  glittergulp: { name: 'Glittergulp', kind: 'Crystal dragon', about: 'It polishes its crystals every night and hums.', fact: 'Real diamonds were carried up from deep underground by volcanoes.',
    draw(g, t) { const w = .55 + Math.sin(t * 2.6) * .35; for (const [x, y, h, a, col] of [[-30, -22, 13, -.9, '#7fe3f0'], [-21, -31, 20, -.55, '#ff9fd0'], [-9, -37, 22, -.3, '#7fe3f0']]) g.at(x, y, a, () => { g.fill(col, P(`M-6 6 L-6 ${-h * .6} L0 ${-h} L6 ${-h * .6} L6 6Z`)); g.top(c => area(c, `rgba(255,255,255,${w})`, `M-3 2 L-3 ${-h * .55} L0 ${-h * .8} L0 2Z`)); }); dragon(g, t, { body: '#8f6ad6', dark: '#6b48b5', belly: '#e9dcff', horn: '#7fe3f0', fat: 1 }); } },
  puddledrake: { name: 'Puddledrake', kind: 'Water dragon', about: 'It cools hot lava into stepping stones for its friends.', fact: 'Real marine iguanas are lizards that swim in the sea.',
    draw(g, t) {
      const s = Math.sin(t * 2.2) * 2; g.line([[6, -8], [-8, -5], [-22, -9], [-26, -20], [-36, -25 + s]], 12, '#3a8fd0'); g.fill('#8fe6f5', P(`M-34 ${-26 + s} L-50 ${-36 + s} L-47 ${-25 + s} L-52 ${-16 + s} L-36 ${-19 + s}Z`)); g.line([[-16, -6], [-20, -2]], 7, '#2f78b5'); for (const [x, y] of [[-17, -14], [-4, -15]]) g.fill('#8fe6f5', P(`M${x - 6} ${y + 5} L${x - 3} ${y - 8} L${x + 6} ${y + 4}Z`));
      g.line([[2, -9], [12, -16], [12, -34]], 17, '#4aa5e4'); g.top(c => { stroke(c, '#d9f5ff', 7, 'M7 -7 L17 -14 L17 -28'); }); g.line([[9, -8], [8, -3]], 7, '#3a8fd0'); g.line([[19, -12], [21, -3]], 7, '#3a8fd0');
      g.at(2, -52, -.5 + s * .05, () => g.fill('#8fe6f5', P('M0 -4 L-20 -12 L-16 -2 L-22 7 L-10 7 L0 8Z'))); g.fill('#fff3d0', P('M8 -60 L2 -75 L15 -64Z')); g.fill('#fff3d0', P('M19 -63 L21 -78 L27 -61Z')); g.fill('#5cb6f2', P('M0 -52 C2 -68 26 -70 34 -58 C46 -56 48 -46 42 -41 C30 -34 8 -34 2 -42 C0 -45 0 -48 0 -52Z')); g.top(c => { blob(c, INK, 41, -52, 1.4); for (const k of [0, 1, 2]) { const m = (t * .6 + k / 3) % 1; c.globalAlpha = 1 - m; blob(c, '#ffffff', 47 + m * 6, -54 - m * 20, 2 + m * 4); } c.globalAlpha = 1; }); face(g, 13, 27, -53, 3.8, [25, -44]);
    } },
  snorekel: { name: 'Snorekel', kind: 'Baby dragon', about: 'It hatched last week and will not come out of its shell.', fact: 'Real baby lizards have a tiny egg tooth to help them break out.',
    draw(g, t) {
      const b = Math.sin(t * 3) * 1.2; for (const s of [-1, 1]) g.at(s * 16 + 2, -36 + b, s * (.2 + Math.sin(t * 7) * .2), () => g.fill('#ffb84d', P(`M0 4 L${s * 20} -13 L${s * 18} -2 L${s * 22} 5 L${s * 9} 9Z`))); g.fill('#ffd95e', dot(2, -26 + b, 17, 18)); g.fill('#fff3d0', P(`M-9 ${-58 + b} L-14 ${-71 + b} L-1 ${-63 + b}Z`)); g.fill('#fff3d0', P(`M9 ${-63 + b} L20 ${-71 + b} L17 ${-57 + b}Z`)); g.fill('#ffe27f', dot(4, -46 + b, 20, 16.5)); g.top(c => { blob(c, INK, 2, -42 + b, 1); blob(c, INK, 7, -42 + b, 1); blob(c, '#ffb84d', -8, -56 + b, 3); blob(c, '#ffb84d', 0, -59 + b, 2.4); }); face(g, -4, 13, -48 + b, 4.3, [4.5, -38 + b]);
      g.fill('#f3f0ff', P('M-22 -26 L-14 -19 L-7 -28 L1 -19 L9 -28 L17 -19 L26 -27 C29 -6 16 0 2 0 C-12 0 -25 -6 -22 -26Z')); g.top(c => { for (const [x, y, r] of [[-12, -10, 4], [3, -8, 3], [15, -12, 3.6], [-1, -15, 2]]) blob(c, '#a98cf0', x, y, r); });
    } },
  /* ---- sea ---- */
  gardenwhale: { name: 'Gardenwhale', kind: 'Whale', about: 'A tiny coral garden grows on its back.', fact: 'Real whales come up to the top to breathe air, just like you.', floats: 8,
    draw(g, t) {
      const s = Math.sin(t * 2) * 3; g.fill('#3a78c9', P(`M-22 -24 C-34 -26 -36 -36 -50 ${-40 + s} C-48 ${-34 + s} -46 ${-30 + s} -42 ${-27 + s} C-48 ${-24 + s} -50 ${-18 + s} -50 ${-13 + s} C-38 -14 -32 -12 -18 -14Z`));
      g.line([[-4, -44], [-8, -56]], 4, '#ff7fa8'); g.line([[-4, -44], [1, -58]], 4, '#ff7fa8'); g.fill('#ffb13d', dot(9, -49, 5, 6)); g.fill('#7ad08a', dot(-12, -46, 4, 7, -.3)); g.fill('#4a8fe0', P('M-30 -20 C-28 -44 -6 -50 12 -48 C36 -46 44 -30 40 -18 C34 -2 -24 2 -30 -20Z')); g.top(c => { area(c, '#dcefff', 'M-18 -11 C0 -12 22 -14 40.500 -19 C36 -3 -8 -1 -18 -11Z'); stroke(c, '#a9cdf0', 1.6, 'M-4 -9 Q12 -9 34 -14 M2 -5 Q14 -5 28 -9'); }); g.at(0, -14, .3 + s * .04, () => g.fill('#3a78c9', dot(-4, 8, 6, 11, .5)));
      g.top(c => { const k = calmWave(t); stroke(c, '#bfeaff', 3.4, `M20 -52 Q20 ${-62 - k} 12 ${-64 - k} M20 -52 Q21 ${-63 - k} 29 ${-65 - k}`); }); face(g, 15, 31, -28, 3.700, [24, -21]);
    } },
  loopflip: { name: 'Loopflip', kind: 'Dolphin', about: 'It does a somersault every time you say its name.', fact: 'Every real dolphin has its own whistle, a bit like a name.', floats: 12,
    draw(g, t) {
      const s = Math.sin(t * 3) * .1; g.at(-2, -26, -.12 + s, () => { g.fill('#2f9fc4', P('M-24 6 C-34 6 -38 0 -44 -6 C-46 4 -42 8 -38 11 C-44 14 -46 18 -44 24 C-36 22 -28 20 -20 12Z')); g.fill('#2f9fc4', P('M8 -14 Q4 -34 -9 -37 Q-3 -26 -8 -11Z')); g.fill('#4cc0e0', P('M-28 8 C-20 -16 6 -26 24 -14 C29 -10 30 -6 32 -4 C40 -5 46 -2 46 2 C44 6 34 8 28 8 C14 20 -12 18 -28 8Z')); g.top(c => { area(c, '#e5f9ff', 'M-18 10 C0 10 14 4 30 5 C40 6 44 4 46 2 C44 6 34 8 28 8 C14 19 -6 18 -18 10Z'); stroke(c, INK, 1.7, 'M24 5 Q34 5 42 3'); }); g.at(0, 8, s * 2, () => g.fill('#2f9fc4', P('M-6 0 Q-14 12 -12 20 Q0 16 6 2Z'))); face(g, 11, 24, -4, 3.6, null); });
    } },
  nibblefin: { name: 'Nibblefin', kind: 'Baby shark', about: 'It has lots of teeth and only eats jelly with them.', fact: 'Real sharks have no bones. They are bendy inside, like your ears.', floats: 10,
    draw(g, t) {
      const s = Math.sin(t * 4) * 3; g.fill('#6f86a8', P(`M-22 -24 C-32 -26 -36 -40 -46 ${-46 + s} C-46 ${-34 + s} -42 -28 -38 -24 C-42 -18 -44 ${-12 + s} -42 ${-6 + s} C-34 -10 -28 -16 -20 -18Z`)); g.fill('#6f86a8', P('M-10 -40 Q-6 -60 6 -64 Q6 -52 12 -40Z')); g.fill('#8ca4c6', P('M-28 -22 C-24 -42 4 -48 24 -42 C40 -37 46 -26 42 -18 C32 -4 -18 -4 -28 -22Z')); g.top(c => { area(c, '#f1f7ff', 'M-16 -14 C4 -18 20 -20 42.500 -20 C36 -4 -4 -4 -16 -14Z'); stroke(c, '#5d7294', 2, 'M-3 -31 Q-6 -26 -3 -21 M3 -31 Q0 -26 3 -21'); }); g.at(0, -12, .2 + s * .03, () => g.fill('#6f86a8', P('M-6 0 Q-16 10 -16 18 Q-2 14 6 2Z')));
      g.top(c => { area(c, '#a33a55', 'M15 -19 Q26 -15 38 -20 Q35 -8 26 -8 Q17 -9 15 -19Z'); c.fillStyle = '#fff'; for (const x of [19, 24, 29, 34]) { c.beginPath(); c.moveTo(x - 2.5, -17.500); c.lineTo(x + 2.5, -17.500); c.lineTo(x, -13); c.fill(); } }); face(g, 17, 34, -29, 3.9, null);
    } },
  swirlhorn: { name: 'Swirlhorn', kind: 'Narwhal, the sea unicorn', about: 'Its horn is a rainbow lolly. Please don’t lick it.', fact: 'A real narwhal’s horn is actually one very long tooth.', floats: 10,
    draw(g, t) {
      const s = Math.sin(t * 2.4) * 3; g.fill('#8a9fe0', P(`M-22 -22 C-32 -22 -36 -32 -46 ${-36 + s} C-46 -28 -42 -24 -38 -21 C-44 -16 -46 ${-10 + s} -44 ${-6 + s} C-34 -8 -28 -10 -18 -14Z`)); g.fill('#ffffff', P('M23 -42 L45 -74 L33 -38Z')); g.top(c => { c.beginPath(); P('M23 -42 L45 -74 L33 -38Z')(c); c.clip(); RAIN.forEach((col, i) => stroke(c, col, 3.6, `M${20 + i * 4} ${-46 - i * 5} L${34 + i * 4} ${-40 - i * 5}`)); });
      g.fill('#b3c3f5', P('M-28 -20 C-26 -40 -4 -46 14 -44 C36 -42 42 -28 38 -17 C30 -2 -22 0 -28 -20Z')); g.top(c => { area(c, '#f4f6ff', 'M-16 -10 C2 -12 20 -14 38.500 -18 C32 -3 -6 -2 -16 -10Z'); for (const [x, y, r] of [[-16, -28, 3], [-7, -35, 3.4], [-4, -26, 2.2], [3, -39, 2.6], [-20, -20, 2]]) blob(c, '#7f92d8', x, y, r); }); g.at(0, -12, .3 + s * .04, () => g.fill('#8a9fe0', dot(-4, 6, 5.5, 10, .5))); face(g, 13, 29, -26, 3.8, [22, -19]);
    } },
  octopop: { name: 'Octopop', kind: 'Octopus', about: 'It gives the best hugs: eight at once.', fact: 'A real octopus has three hearts.', floats: 6,
    draw(g, t) {
      const s = i => Math.sin(t * 2.5 + i) * 3; [[-14, -34, -12], [-9, -22, 0], [-3, -8, 2], [4, 9, 2], [10, 24, 0], [16, 37, -12]].forEach(([a, b, y], i) => g.line([[a, -24], [(a + b) / 2, -8 + Math.abs(i - 2.5)], [b + s(i), y], [b + s(i) + (i < 3 ? -5 : 5), y - 7]], 8.5, i % 2 ? '#e8577f' : '#f26d90')); g.fill('#ff85a4', P('M-20 -24 C-28 -44 -16 -66 2 -66 C20 -66 32 -44 24 -24 C18 -14 -14 -14 -20 -24Z')); g.top(c => { for (const [x, y, r] of [[-10, -56, 3.5], [-2, -61, 2.4], [14, -56, 3]]) blob(c, '#ffc2d2', x, y, r); }); face(g, -6, 12, -36, 4.6, [3, -28]);
    } },
  tickletail: { name: 'Tickletail', kind: 'Seahorse', about: 'It holds your finger with its tail so you don’t get lost.', fact: 'Real seahorse dads carry the babies in a pouch.', floats: 8,
    draw(g, t) {
      const s = Math.sin(t * 2) * 1.5; g.line([[-2, -24], [-6, -10], [3, -1], [12, -5], [10, -12], [5, -11]], 7, '#f2b233'); g.at(-11, -32, Math.sin(t * 9) * .2, () => g.fill('#ff8a5f', P('M0 -8 Q-16 -12 -17 0 Q-14 8 0 7Z'))); g.fill('#ffc94a', P('M-10 -44 C-16 -30 -10 -14 0 -16 C14 -18 16 -34 8 -46Z')); g.top(c => { blob(c, '#fff0b8', 3, -29, 7, 11); stroke(c, '#e09a2a', 1.6, 'M-3 -35 Q3 -32 9 -35 M-3 -29 Q3 -26 10 -29 M-2 -23 Q3 -20 8 -23'); }); for (const [x, y] of [[-10, -60], [-4, -68], [5, -71]]) g.fill('#ff8a5f', dot(x + s * .3, y, 4.5)); g.line([[10, -52], [29, -47]], 7.5, '#ffc94a'); g.fill('#ffc94a', dot(30, -47, 4.5, 5)); g.fill('#ffd566', dot(3, -55, 15, 13.5)); face(g, -1, 12, -57, 3.800, [7, -48]);
    } }
};
function calmWave(t) { return Math.sin(t * 3) * 2; }

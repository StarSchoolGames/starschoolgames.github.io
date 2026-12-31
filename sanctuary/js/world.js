/* The world: map, walking, obstacles and wandering creatures.
   Places are measured in squares. (0,0) is the top left of the map. */
import { calm, rnd, pick, busy } from './ui.js';
import { explorer, standing, ink, dot, blob, shadow, INK } from './art.js';
import { CREATURES, creature, byId, PLACES } from './creatures.js';
import { store, save, isClear } from './store.js';
import { play } from './sound.js';
import { FOODS, TOOLS, drawFood, drawTool } from './food.js';
import { calm as still } from './ui.js';

const W = 44, H = 34, T = 48;                                         // 44 x 34 squares, each 48 units wide
/* ---------- the map ---------- [left, top, right, bottom] of the ground you can walk on */
const GROUND = [['crags', 2, 3, 17, 13], ['lane', 21, 2, 41, 11], ['hub', 1, 17, 16, 31], ['meadow', 18, 15, 29, 31], ['river', 33, 15, 41, 31]];
const GAPS = [[17, 24, 17, 28]];                                       // open ways through
const BLOCKS = [                                                       // hedges, trees and rocks inside the open ground
  [28, 3, 29, 4], [33, 2, 34, 5], [34, 7, 37, 8], [38, 4, 39, 5], [22, 2, 23, 3],
  [5, 6, 6, 7], [13, 9, 14, 10], [2, 11, 3, 13], [15, 3, 17, 4],
  [20, 18, 21, 18], [27, 28, 28, 29], [19, 30, 20, 31], [27, 17, 28, 17],
  [35, 17, 36, 17], [39, 28, 41, 29], [35, 29, 36, 30]
];
/* To add an obstacle: give it squares to block, a middle to stand near, and one of the exercises. */
export const OBSTACLES = [
  { id: 'log', cells: [30, 23, 32, 24], at: [30.6, 24], move: 'starJumps', place: 'river', name: 'Fallen log', verb: 'Chop the log', problem: 'A fallen log is stuck on the bank. Let’s chop it loose and make a bridge.', how: 'Every star jump is one big chop.', won: 'Chop, chop, splash! You made a bridge.' },
  { id: 'bramble', cells: [24, 12, 25, 14], at: [25, 14.2], move: 'plank', place: 'lane', name: 'Bramble tunnel', verb: 'Open the tunnel', problem: 'Brambles are blocking the lane. Hold strong and we can push a tunnel through.', how: 'The brambles lift while you hold still.', won: 'You held strong! The tunnel is open.' },
  { id: 'boulder', cells: [18, 6, 20, 7], at: [20.4, 7], move: 'pressUps', place: 'crags', name: 'Big boulder', verb: 'Move the boulder', problem: 'A boulder has rolled across the path. It needs strong arms to shift it.', how: 'Each push rolls it a bit further.', won: 'It rolled away! The crags are open.' }
];
const PENS = [['meadow', 2, 21, 5, 23], ['river', 12, 21, 15, 23], ['lane', 2, 28, 5, 30], ['crags', 12, 28, 15, 30]];
const HOUSE = { x: 9, y: 21, id: 'house' };
const PATHS = [[[9, 21.5], [9, 26], [25, 26], [25, 6.5], [31.5, 6.5], [31.5, 10.3], [39.5, 10.3]], [[25, 24], [37, 24], [37, 20], [39, 20]], [[25, 7], [9.5, 7], [9.5, 4.5]], [[37, 24], [37, 27.5]]];
const SIGNS = [
  { x: 28.6, y: 22.6, text: 'Riverbank', say: 'This way to the Riverbank.' }, { x: 23.2, y: 16.2, text: 'Hedgerow Lane', say: 'This way to Hedgerow Lane.' },
  { x: 22.8, y: 5.6, text: 'Rocky Crags', say: 'This way to the Rocky Crags.' }, { x: 18.6, y: 25, text: 'Sanctuary', say: 'This way home to the Sanctuary.' }
];

/* Where food grows. in: true blocks the square, like a bush or a rock. Fishing piers stand on the bank. */
export const SPOTS = [
  ['clover', 7, 29.4], ['clover', 20.5, 23.4], ['clover', 27.6, 20.5], ['clover', 22, 29.6],
  ['berries', 27.5, 16.9, 1], ['berries', 19.5, 21, 1], ['berries', 31.5, 4.6, 1], ['berries', 40.5, 8, 1], ['berries', 22.5, 9.9, 1],
  ['acorns', 19.6, 28.1, 1], ['acorns', 40.4, 17, 1], ['acorns', 36.500, 4.9, 1],
  ['moss', 3.6, 9, 1], ['moss', 11.5, 11.9, 1], ['moss', 15.5, 8.500, 1],
  ['fish', 29.4, 21.4, 0], ['fish', 29.4, 28.6, 0], ['fish', 33.7, 19.3, 0], ['fish', 33.7, 27.6, 0]
].map(([food, x, y, block], i) => ({ type: 'spot', id: 'spot' + i, food, x, y, block }));
export const FINDS = [{ type: 'tool', id: 'basket', x: 7, y: 26 }, { type: 'tool', id: 'rod', x: 21.4, y: 19.8 }];

const solid = new Uint8Array(W * H).fill(1), I = (x, y) => y * W + x;
export const map = { W, H, solid };
const box = (b, v) => { for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) solid[I(x, y)] = v; };
GROUND.forEach(g => box(g.slice(1), 0)); GAPS.forEach(g => box(g, 0)); BLOCKS.forEach(b => box(b, 1)); PENS.forEach(p => box(p.slice(1), 1));
box([7, 18, 10, 20], 1); box([7, 17, 10, 17], 1); SIGNS.forEach(s => solid[I(Math.floor(s.x), Math.floor(s.y - .3))] = 1);
SPOTS.forEach(s => { if (s.block) solid[I(Math.floor(s.x), Math.floor(s.y - .3))] = 1; });
const wall = Uint8Array.from(solid);                                   // what is drawn as hedge, rock or trees
PENS.forEach(p => { for (let y = p[2]; y <= p[4]; y++) for (let x = p[1]; x <= p[3]; x++) wall[I(x, y)] = 0; }); for (let y = 17; y < 21; y++) for (let x = 7; x < 11; x++) wall[I(x, y)] = 0; [...SIGNS, ...SPOTS.filter(s => s.block)].forEach(s => wall[I(Math.floor(s.x), Math.floor(s.y - .3))] = 0);
for (let y = 15; y < 33; y++) for (let x = 30; x < 33; x++) wall[I(x, y)] = 0;
OBSTACLES.forEach(o => { for (let y = o.cells[1]; y <= o.cells[3]; y++) for (let x = o.cells[0]; x <= o.cells[2]; x++) wall[I(x, y)] = 0; });
export function refreshObstacles() { OBSTACLES.forEach(o => box(o.cells, isClear(o.id) ? 0 : 1)); }
const blocked = (x, y) => x < 0 || y < 0 || x >= W || y >= H || solid[I(Math.floor(x), Math.floor(y))];
const placeAt = (x, y) => { const g = GROUND.find(g => x >= g[1] && x < g[3] + 1 && y >= g[2] && y < g[4] + 1); return g && g[0]; };
/* the same "random" every time, so trees don't jump about between visits */
const seed = (x, y, k = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
export const regionOf = placeAt;
const kindOf = (x, y) => x <= 19 && y <= 15 ? 'rock' : y <= 14 && x >= 20 ? 'hedge' : 'wood';

/* ---------- the painted ground, drawn once ---------- */
const COLOUR = { hub: '#93d565', meadow: '#93d565', river: '#ecd99c', lane: '#7dbb5e', crags: '#dfbd95' };
function paintGround(c) {
  c.fillStyle = '#6fb457'; c.fillRect(0, 0, W * T, H * T);
  for (const [k, a, b, x, y] of GROUND) { c.fillStyle = COLOUR[k]; c.fillRect((a - .6) * T, (b - .6) * T, (x - a + 2.2) * T, (y - b + 2.2) * T); }
  c.fillStyle = COLOUR.meadow; c.fillRect(16.6 * T, 23.500 * T, 1.6 * T, 6 * T); c.fillRect(24 * T, 11 * T, 2 * T, 4 * T); c.fillStyle = COLOUR.crags; c.fillRect(17 * T, 5.500 * T, 3 * T, 3 * T);
  /* soft patches so the grass isn't flat */
  for (let i = 0; i < 260; i++) { const x = seed(i, 1) * W, y = seed(i, 2) * H, p = placeAt(x, y); if (p) blob(c, p === 'river' || p === 'crags' ? 'rgba(255,255,255,.16)' : i % 2 ? 'rgba(255,255,160,.16)' : 'rgba(30,110,50,.09)', x * T, y * T, (20 + seed(i, 3) * 46), (12 + seed(i, 4) * 22)); }
  /* river */
  const river = (w, col) => { c.strokeStyle = col; c.lineWidth = w * T; c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(31.5 * T, 14.6 * T); c.bezierCurveTo(31 * T, 18 * T, 32 * T, 21 * T, 31.5 * T, 24 * T); c.bezierCurveTo(31 * T, 27 * T, 32 * T, 30 * T, 31.5 * T, 35 * T); c.stroke(); };
  river(3.5, '#d9c07f'); river(3.1, '#8fe0ee'); river(2.7, '#4db9df'); river(1.5, '#3aa6d2');
  /* paths */
  c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[1.5, 'rgba(120,80,40,.22)'], [1.3, '#f3dca4'], [.8, '#fbeac0']]) for (const p of PATHS) { c.strokeStyle = col; c.lineWidth = w * T; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * T, y * T) : c.moveTo(x * T, y * T)); c.stroke(); }
  for (let i = 0; i < 90; i++) { const p = pickPath(i); blob(c, 'rgba(160,110,60,.2)', p[0] * T, p[1] * T, 3 + seed(i, 9) * 4, 2 + seed(i, 8) * 2); }
  river(0, '#0000');
  { c.save(); c.beginPath(); c.rect(29.95 * T, 22 * T, 3.1 * T, 4 * T); c.clip(); river(3.1, '#8fe0ee'); river(2.7, '#4db9df'); river(1.5, '#3aa6d2'); c.restore(); }
  /* flowers, tufts, pebbles */
  for (let i = 0; i < 520; i++) {
    const x = seed(i, 11) * W, y = seed(i, 12) * H, p = placeAt(x, y); if (!p || wall[I(Math.floor(x), Math.floor(y))] || onPath(x, y)) continue; const X = x * T, Y = y * T;
    if (p === 'crags') { blob(c, '#b99677', X, Y, 6, 4); blob(c, '#f0d5b1', X - 1, Y - 1.5, 4, 2.2); }
    else if (p === 'river' && i % 3) blob(c, i % 2 ? '#fff6d8' : '#d6bd7f', X, Y, 3.5, 2.5);
    else if (i % 3 === 0) { c.strokeStyle = p === 'lane' ? '#4f9148' : '#5daa45'; c.lineWidth = 2.500; c.beginPath(); for (const d of [-5, 0, 5]) { c.moveTo(X + d * .4, Y); c.quadraticCurveTo(X + d * .6, Y - 6, X + d, Y - 10); } c.stroke(); }
    else { const col = ['#ffffff', '#ffdf5a', '#ff9ec4', '#b9a2ff'][i % 4]; for (let k = 0; k < 5; k++) blob(c, col, X + Math.cos(k * 1.257) * 3.6, Y + Math.sin(k * 1.257) * 3.6, 2.8); blob(c, col === '#ffdf5a' ? '#e8842c' : '#ffc42e', X, Y, 2.3); }
  }
  /* pens */
  for (const [k, a, b, x, y] of PENS) { c.fillStyle = { meadow: '#7ec953', river: '#63c4e4', lane: '#5b9f52', crags: '#c9a07d' }[k]; c.beginPath(); c.roundRect(a * T + 6, b * T + 2, (x - a + 1) * T - 12, (y - b + 1) * T - 8, 18); c.fill(); if (k === 'river') blob(c, '#ecd99c', (a + .9) * T, (y + .3) * T, 40, 24); if (k === 'crags') { blob(c, '#a07b66', (a + 1) * T, (b + .8) * T, 30, 17); blob(c, '#e6c39c', (a + 1) * T - 3, (b + .7) * T - 3, 22, 11); } }
  /* hedges, rocks and woodland: dark first, then lighter on top, lit from the top left */
  const each = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (wall[I(x, y)]) f(x, y, kindOf(x, y), seed(x, y)); };
  const tone = { hedge: ['#1f5c43', '#2f7f52', '#4aa261', '#74c274'], wood: ['#2c6b42', '#3f8f4d', '#5bad58', '#86c96b'] };
  each((x, y, k, s) => { if (k !== 'rock') blob(c, tone[k][0], (x + .5) * T, (y + .74) * T, T * .68, T * .6); else { c.fillStyle = '#7b5a78'; c.beginPath(); c.roundRect((x - .1) * T, (y + .1) * T, T * 1.2, T * 1.22, 14); c.fill(); } });
  each((x, y, k, s) => { if (k !== 'rock') blob(c, tone[k][1], (x + .5) * T, (y + .44) * T, T * .68, T * .62); else { c.fillStyle = '#a07f97'; c.beginPath(); c.roundRect((x - .1) * T, (y - .15) * T, T * 1.2, T * 1.02, 16); c.fill(); } });
  each((x, y, k, s) => { if (k !== 'rock') { blob(c, tone[k][2], (x + .3 + s * .3) * T, (y + .28 + s * .1) * T, T * .36, T * .3); if (s > .45) blob(c, tone[k][3], (x + .25 + s * .2) * T, (y + .2) * T, T * .17, T * .12); } else { c.fillStyle = s > .5 ? '#c3a3b3' : '#b592a6'; c.beginPath(); c.roundRect((x + .05 + s * .1) * T, (y - .06 + s * .1) * T, T * (.55 + s * .3), T * .5, 12); c.fill(); } });
  each((x, y, k, s) => { if (k === 'hedge' && s > .62) { const X = (x + .2 + seed(x, y, 3) * .6) * T, Y = (y + .2 + seed(x, y, 4) * .5) * T; for (const [a, b] of [[0, 0], [6, 3], [2, 7]]) blob(c, s > .8 ? '#ffd1e1' : '#8a55c4', X + a, Y + b, 3.6); } });
  /* cave mouth */
  { const X = 9.5 * T, Y = 3.500 * T; blob(c, '#7b5a78', X, Y - 34, 112, 84); blob(c, '#a07f97', X, Y - 44, 104, 78); blob(c, '#c3a3b3', X - 34, Y - 84, 46, 24); c.fillStyle = '#7b5a78'; c.fillRect(X - 112, Y - 6, 224, 14); c.fillStyle = '#2b1e4a'; c.beginPath(); c.moveTo(X - 52, Y + 8); c.quadraticCurveTo(X - 58, Y - 74, X, Y - 78); c.quadraticCurveTo(X + 58, Y - 74, X + 52, Y + 8); c.fill(); c.fillStyle = '#46307a'; c.beginPath(); c.moveTo(X - 32, Y + 8); c.quadraticCurveTo(X - 34, Y - 46, X, Y - 50); c.quadraticCurveTo(X + 34, Y - 46, X + 32, Y + 8); c.fill();
    for (const [a, h, col] of [[-64, 34, '#7fe3f0'], [-50, 22, '#b9f3f7'], [62, 38, '#ff9fd0'], [76, 24, '#ffc9e4']]) { c.fillStyle = col; c.beginPath(); c.moveTo(X + a - 8, Y + 12); c.lineTo(X + a - 5, Y + 12 - h); c.lineTo(X + a + 2, Y + 4 - h); c.lineTo(X + a + 9, Y + 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(X + a - 4, Y + 10); c.lineTo(X + a - 3, Y + 10 - h * .8); c.lineTo(X + a, Y + 10); c.fill(); } }
}
const pickPath = i => { const p = PATHS[i % PATHS.length], k = Math.floor(seed(i, 5) * (p.length - 1)), t = seed(i, 6), a = p[k], b = p[k + 1]; return [a[0] + (b[0] - a[0]) * t + (seed(i, 7) - .5) * .9, a[1] + (b[1] - a[1]) * t + (seed(i, 17) - .5) * .9]; };
const onPath = (x, y) => PATHS.some(p => p.some((a, i) => { const b = p[i + 1]; return b && x > Math.min(a[0], b[0]) - .9 && x < Math.max(a[0], b[0]) + .9 && y > Math.min(a[1], b[1]) - .9 && y < Math.max(a[1], b[1]) + .9; }));

/* ---------- things that stand up, so you can walk behind them ---------- */
function tree(c, k) {
  shadow(c, 0, 0, 30); c.fillStyle = '#7d4f33'; c.beginPath(); c.roundRect(-8, -34, 16, 36, 5); c.fill(); c.fillStyle = '#5f3a27'; c.fillRect(1, -34, 7, 34);
  const p = [['#2f7f4a', '#4ba355', '#79c765'], ['#3a8a3f', '#62b04a', '#97d264'], ['#d4688f', '#f290b3', '#ffc2d6']][k % 3];
  for (const [i, dx, dy, s] of [[0, 3, 4, 1], [1, 0, 0, .93], [2, -9, -11, .5]]) for (const [x, y, r] of i < 2 ? [[-20, -48, 23], [20, -48, 23], [0, -72, 27], [0, -46, 24]] : [[-4, -72, 25], [-20, -46, 17]]) blob(c, p[i], x + dx, y + dy, r * s);
}
function house(c) {
  shadow(c, 0, -4, 112); c.fillStyle = '#fff0cf'; c.beginPath(); c.roundRect(-92, -98, 184, 98, 6); c.fill(); c.fillStyle = '#ead3a0'; c.fillRect(20, -98, 72, 98);
  c.fillStyle = '#2c7d6a'; c.beginPath(); c.moveTo(-112, -88); c.quadraticCurveTo(-60, -110, 0, -168); c.quadraticCurveTo(60, -110, 112, -88); c.lineTo(104, -76); c.lineTo(-104, -76); c.fill(); c.fillStyle = '#3fa287'; c.beginPath(); c.moveTo(-112, -88); c.quadraticCurveTo(-60, -110, 0, -168); c.lineTo(10, -84); c.lineTo(-108, -82); c.fill();
  c.fillStyle = '#7b4a2e'; c.beginPath(); c.roundRect(-25, -62, 50, 62, [25, 25, 0, 0]); c.fill(); c.fillStyle = '#a5683d'; c.beginPath(); c.roundRect(-19, -56, 38, 56, [19, 19, 0, 0]); c.fill(); blob(c, '#ffc93c', 11, -26, 3.5);
  for (const x of [-60, 60]) { c.fillStyle = '#7b4a2e'; c.beginPath(); c.roundRect(x - 18, -62, 36, 32, 6); c.fill(); c.fillStyle = '#9fe4f5'; c.beginPath(); c.roundRect(x - 14, -58, 28, 24, 4); c.fill(); c.fillStyle = '#7b4a2e'; c.fillRect(x - 1.5, -58, 3, 24); c.fillStyle = '#ff6f91'; for (const d of [-12, 0, 12]) blob(c, '#ff6f91', x + d, -27, 5); }
  blob(c, '#1d3f38', 0, -112, 24); blob(c, '#ffc93c', 0, -112, 20); blob(c, '#1d3f38', 0, -106, 9, 7); for (const [x, y] of [[-11, -115], [-4, -122], [4, -122], [11, -115]]) blob(c, '#1d3f38', x, y, 3.6);
}
function fence(c, w, h, front) {
  c.lineCap = 'round'; const post = (x, y) => { c.strokeStyle = '#8a5a33'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 22); c.stroke(); c.strokeStyle = '#e9b877'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - .5, y - 1); c.lineTo(x - .5, y - 22); c.stroke(); };
  const rail = (y) => { for (const d of [-8, -16]) { c.strokeStyle = '#8a5a33'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, y + d); c.lineTo(w, y + d); c.stroke(); c.strokeStyle = '#d9a35f'; c.lineWidth = 3.5; c.stroke(); } };
  const y = front ? h : 0; rail(y); for (let i = 0; i <= 4; i++) post(w * i / 4, y); if (!front) for (let i = 1; i < 4; i++) { post(0, h * i / 4); post(w, h * i / 4); }
}
function sign(c, text) {
  shadow(c, 0, 0, 14); c.fillStyle = '#8a5a33'; c.fillRect(-4, -34, 8, 34); c.font = '400 15px "Titan One", sans-serif'; const w = Math.max(60, c.measureText(text).width + 20);
  ink(c, g => g.fill('#fff0cf', c => c.roundRect(-w / 2, -58, w, 28, 8)), 2); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(text, 0, -39);
}
export function obstacle(c, id, done, t = 0) {
  if (id === 'log') { const f = done; ink(c, g => {                     // done: 0 = stuck on the bank, 1 = across the water
    const x1 = -6 - f * 24, x2 = 10 + f * 128, y1 = -40 + f * 40, y2 = 36 - f * 36, w = 34 + f * 14; g.line([[x1, y1], [x2, y2]], w, '#a5683d');
    if (f < .8) { g.line([[0, -8], [26, -30]], 9, '#a5683d'); g.line([[4, 14], [-20, 2]], 8, '#a5683d'); g.fill('#5bad58', dot(30, -36, 14, 11)); g.fill('#5bad58', dot(-26, -2, 11, 9)); }
    g.top(c => { c.strokeStyle = '#c98a55'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(x1, y1 - w * .2); c.lineTo(x2, y2 - w * .2); c.stroke(); blob(c, '#f0c98f', x1 - (f ? 8 : 0), y1 - (f ? 0 : 6), 12, w * .4); blob(c, '#d79f62', x1 - (f ? 8 : 0), y1 - (f ? 0 : 6), 7, w * .22); if (f > .8) { c.strokeStyle = 'rgba(80,40,20,.35)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(i * 22, -14); c.lineTo(i * 22, 16); } c.stroke(); } });
  }, 2.6); }
  if (id === 'bramble') { const o = done; ink(c, g => {                  // the tangle rises as you hold
    for (const s of [-1, 1]) g.line([[s * 46, 22], [s * 50, -26], [s * 34, -62], [0, -76]], 26, '#2f7f52');
    if (o < 1) { const y = -o * 74, k = 1 - o * .6; for (const [a, b, r] of [[-26, -10, 25], [24, -14, 26], [0, 6, 25], [-14, -40, 22], [18, -42, 21]]) g.fill('#3f7a4c', dot(a, b * k + y * .8, r * k)); g.line([[-40, 10 + y], [-12, -30 + y * .8], [14, 4 + y], [42, -28 + y * .7]], 6, '#8b4a6b'); g.line([[-38, -30 + y * .7], [0, -10 + y], [38, 12 + y]], 6, '#a55a7e'); }
  }, 2.6); for (const [x, y] of [[-46, -8], [46, -20], [-36, -58], [34, -62], [0, -78], [-14, -66]]) { blob(c, '#8a55c4', x, y, 5.5); blob(c, '#c9a5ee', x - 1.5, y - 2, 1.8); } if (o < .7) for (const [x, y] of [[-20, -24], [16, -8], [6, -36], [-4, 8]]) blob(c, '#8a55c4', x, y - o * 60, 5); }
  if (id === 'boulder') { const f = done; c.save(); c.translate(f * 20, -f * 46); shadow(c, 0, 26, 50 - f * 12); c.scale(1 - f * .28, 1 - f * .28); c.rotate(f * 2.4); ink(c, g => g.fill('#8e7d9c', c => { c.moveTo(-44, 14); c.quadraticCurveTo(-50, -22, -22, -42); c.quadraticCurveTo(12, -56, 38, -28); c.quadraticCurveTo(54, 2, 34, 26); c.quadraticCurveTo(-4, 38, -44, 14); }), 2.8); blob(c, '#b9a8c4', -10, -20, 25, 15, -.4); blob(c, '#d3c5da', -16, -26, 11, 6, -.4); c.strokeStyle = 'rgba(51,32,77,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, -34); c.lineTo(20, -14); c.lineTo(10, 2); c.moveTo(20, -14); c.lineTo(34, -6); c.stroke(); c.restore(); }
}

/* a place to gather food. ready: false while it grows back */
function spot(c, s, ready, t) {
  if (s.food === 'clover') { blob(c, 'rgba(40,120,60,.28)', 0, 2, 36, 17); for (const [x, y, k] of [[-20, -2, .62], [18, 0, .66], [-3, 7, .72], [2, -10, .6], [-30, 7, .5], [30, 8, .5]]) if (ready || k < .55) { c.save(); c.translate(x, y); c.scale(k, k); drawFood(c, 'clover'); c.restore(); } }
  if (s.food === 'berries') { shadow(c, 0, 2, 34); ink(c, g => { for (const [x, y, r] of [[-18, -14, 17], [18, -14, 17], [0, -28, 19], [0, -12, 18]]) g.fill('#3f8f4d', dot(x, y, r)); }); for (const [x, y, r] of [[-20, -22, 9], [6, -36, 10], [18, -20, 8]]) blob(c, '#62b04a', x, y, r, r * .7); if (ready) for (const [x, y] of [[-20, -10], [-6, -26], [10, -16], [22, -10], [2, -4], [8, -34]]) { blob(c, '#33204d', x, y, 6.500); blob(c, '#6b45b5', x, y, 5); blob(c, '#cdb8f0', x - 1.5, y - 1.5, 1.4); } }
  if (s.food === 'acorns') { shadow(c, 0, 2, 38); ink(c, g => { g.line([[0, 0], [0, -40]], 18, '#7d4f33'); for (const [x, y, r] of [[-26, -52, 24], [26, -52, 24], [0, -80, 29], [0, -54, 26]]) g.fill('#5c9a3a', dot(x, y, r)); }); for (const [x, y, r] of [[-28, -60, 13], [-6, -90, 16], [24, -62, 11]]) blob(c, '#84bf55', x, y, r, r * .75); if (ready) for (const [x, y] of [[-24, 4], [20, 6], [-4, 11], [34, -2]]) { c.save(); c.translate(x, y); c.scale(.45, .45); drawFood(c, 'acorns'); c.restore(); } }
  if (s.food === 'moss') { shadow(c, 0, 4, 32); ink(c, g => g.fill('#9a8fae', c => { c.moveTo(-28, 4); c.quadraticCurveTo(-32, -26, -10, -34); c.quadraticCurveTo(18, -40, 28, -16); c.quadraticCurveTo(34, 2, 24, 6); c.closePath(); })); blob(c, '#c3b9d2', -8, -20, 11, 7, -.4); if (ready) for (const [x, y, k] of [[4, -32, .75], [18, -10, .7], [-16, -6, .7]]) { c.save(); c.translate(x, y); c.scale(k, k); drawFood(c, 'moss'); c.restore(); } }
  if (s.food === 'fish') { const d = s.x < 31 ? 1 : -1; c.save(); c.scale(d, 1); ink(c, g => { g.line([[30, 0], [30, 18]], 7, '#7a4d2a'); g.line([[58, 0], [58, 18]], 7, '#7a4d2a'); g.fill('#c98a4b', c => c.roundRect(-4, -14, 72, 24, 4)); }); c.strokeStyle = 'rgba(90,50,20,.4)'; c.lineWidth = 2.500; c.beginPath(); for (const x of [10, 24, 38, 52]) { c.moveTo(x, -13); c.lineTo(x, 9); } c.stroke(); if (ready) { const k = still() ? 0 : Math.sin(t * 1.3) * 7; c.fillStyle = 'rgba(20,70,120,.45)'; c.beginPath(); c.ellipse(86 + k, 26, 13, 5, 0, 0, 7); c.moveTo(74 + k, 26); c.lineTo(66 + k, 20); c.lineTo(66 + k, 32); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(86 + k, 26, 20, 9, 0, 0, 7); c.stroke(); } c.restore(); }
}

/* fixed things to draw each frame, lowest on the screen last */
const PROPS = [{ y: 21, x: 9, r: 4, d: house }];
SIGNS.forEach(s => PROPS.push({ x: s.x, y: s.y, r: 2, d: c => sign(c, s.text) }));
PENS.forEach(([k, a, b, x, y]) => { const w = (x - a + 1) * T, h = (y - b + 1) * T; PROPS.push({ x: a, y: b, r: 6, d: c => fence(c, w, h, false) }, { x: a, y: y + 1, r: 6, d: c => { c.translate(0, -h); fence(c, w, h, true); } }); });
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (wall[I(x, y)] && kindOf(x, y) === 'wood') { const s = seed(x, y, 6), edge = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && !wall[I(x + a, y + b)]); if (edge ? s > .45 : s > .8) PROPS.push({ x: x + .3 + s * .3, y: y + .75, r: 3, tree: y > 14 && x > 17 && x < 30 && s > .86 ? 2 : Math.floor(s * 20) % 2 }); }

/* A small picture of the whole world for the maps, drawn once per size */
const small = {};
export function mapPicture(px) {                                         // px: how many dots wide one square is
  if (small[px]) return small[px]; const p = document.createElement('canvas'); p.width = W * px; p.height = H * px; const c = p.getContext('2d'); c.scale(px / T, px / T); paintGround(c);
  PROPS.filter(o => o.tree != null || o.d === house).sort((a, b) => a.y - b.y).forEach(o => { c.save(); c.translate(o.x * T, o.y * T); o.d ? o.d(c) : tree(c, o.tree); c.restore(); });
  return small[px] = p;
}
export const SIZE = [W, H];

/* ---------- running it ---------- */
export function startWorld(canvas, on) {                                // on: { near, meet, obstacle, house, sign, place }
  const c = canvas.getContext('2d'), k = store.kid; let running = true, last = 0, time = 0, vw = 0, vh = 0, Z = 1, D = 1, ground = null, groundScale = 0, treePics = [];
  const me = { x: 9, y: 23.4, view: 'front', flip: false, walk: 0, path: null, then: null }, keys = new Set(), pad = { x: 0, y: 0 };
  let near = null, place = null, tap = null, idle = 0;
  refreshObstacles();

  /* creatures wander about in their own part of the map */
  const wild = []; const open = {}; for (const g of GROUND) { open[g[0]] = []; for (let y = g[2]; y <= g[4]; y++) for (let x = g[1]; x <= g[3]; x++) if (!solid[I(x, y)]) open[g[0]].push([x + .5, y + .6]); }
  const empty = {};                                                     // food spots that are growing back, and when they'll be ready
  const spawn = id => { const z = byId[id].place, far = open[z].filter(p => Math.hypot(p[0] - me.x, p[1] - me.y) > 5 && Math.hypot(p[0] - 25, p[1] - 14) > 2.5 && !wild.some(w => Math.hypot(w.x - p[0], w.y - p[1]) < 2.5)), p = pick(far.length ? far : open[z]); wild.push({ id, x: p[0], y: p[1], tx: p[0], ty: p[1], wait: 1 + rnd(4), flip: rnd(2), ph: rnd(9), type: 'creature' }); };
  CREATURES.forEach((x, i) => { spawn(x.id); if (x.questions === 2 && i % 3 === 0) spawn(x.id); });

  function size() {
    D = Math.min(1.75, devicePixelRatio || 1); vw = canvas.clientWidth; vh = canvas.clientHeight; if (!vw || !vh) return; canvas.width = Math.round(vw * D); canvas.height = Math.round(vh * D);
    Z = Math.min(84, Math.max(46, Math.min(vw / 8.5, vh / 8.5))) / T;
    const want = Math.min(1.5, Z * D, 3400 / (W * T)); if (Math.abs(want - groundScale) > .08) { groundScale = want; ground = document.createElement('canvas'); ground.width = W * T * want; ground.height = H * T * want; const g = ground.getContext('2d'); g.scale(want, want); paintGround(g);
      treePics = [0, 1, 2].map(i => { const p = document.createElement('canvas'), s = Math.min(2, Z * D); p.width = 104 * s; p.height = 124 * s; const q = p.getContext('2d'); q.scale(s, s); q.translate(52, 110); tree(q, i); return p; }); }
  }
  const watch = new ResizeObserver(size); watch.observe(canvas); size();

  const R = .27, free = (x, y) => !blocked(x - R, y - .18) && !blocked(x + R, y - .18) && !blocked(x - R, y + .12) && !blocked(x + R, y + .12);
  /* click or tap to walk: finds a way round anything solid */
  function route(tx, ty, reach = 0) {
    const s = [Math.floor(me.x), Math.floor(me.y)], from = new Int32Array(W * H).fill(-1), q = [I(...s)]; from[q[0]] = q[0]; let best = q[0], score = Infinity;
    for (let i = 0; i < q.length; i++) {
      const n = q[i], x = n % W, y = Math.floor(n / W), d = Math.hypot(x + .5 - tx, y + .6 - ty); if (d < score - .01) { score = d; best = n; } if (d <= Math.max(.75, reach)) { best = n; break; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + a, Y = y + b; if (blocked(X, Y) || from[I(X, Y)] >= 0 || a && b && (blocked(x + a, y) || blocked(x, y + b))) continue; from[I(X, Y)] = n; q.push(I(X, Y)); }
    }
    const p = []; for (let n = best; n !== from[n]; n = from[n]) p.unshift([n % W + .5, Math.floor(n / W) + .6]); if (!reach && score < .75 && !blocked(tx, ty)) p.push([tx, ty]);
    if (!p.length && reach) p.push([s[0] + .5, s[1] + .6]);             // already in the right square: step to its middle, so it is close enough to use
    /* if the straight line to the first step would clip a corner, go by the middle of this square first */
    if (p.length) for (let i = 1; i <= 6; i++) if (!free(me.x + (p[0][0] - me.x) * i / 6, me.y + (p[0][1] - me.y) * i / 6)) { p.unshift([s[0] + .5, s[1] + .6]); break; }
    return p;
  }
  const ready = s => !(empty[s.id] > time);
  const things = () => [...wild, ...SPOTS.filter(ready), ...FINDS.filter(f => !k.tools[f.id]), ...OBSTACLES.filter(o => !isClear(o.id)).map(o => ({ type: 'obstacle', o, x: o.at[0], y: o.at[1], far: -.4 })), { type: 'house', x: HOUSE.x, y: HOUSE.y }, ...PENS.map(p => ({ type: 'house', pen: p[0], x: (p[1] + p[3] + 1) / 2, y: p[4] + .6, far: .5 })), ...SIGNS.map(s => ({ type: 'sign', s, x: s.x, y: s.y }))];
  const gap = t => Math.hypot(t.x - me.x, (t.y - me.y) * 1.05);
  const rank = t => gap(t) + (t.far || 0) - (target && Math.hypot(target.x - t.x, target.y - t.y) < .3 ? 1 : 0);   // whatever they were heading for comes first
  const REACH = { creature: 1.7, obstacle: 2.2, house: 2.2, sign: 1.4, spot: 1.5, tool: 1.4 };
  function use(t = near) { if (!t || busy()) return; me.path = null; keys.clear(); if (t.x !== me.x) { me.flip = t.x < me.x; } play('tap'); if (t.type === 'creature') { t.flip = me.x < t.x; on.meet(t); } else if (t.type === 'obstacle') on.obstacle(t.o); else if (t.type === 'house') on.house(t.pen); else if (t.type === 'spot') on.spot(t); else if (t.type === 'tool') on.tool(t); else on.sign(t.s); }

  const KEY = { ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
  const down = e => { if (busy() || e.ctrlKey || e.metaKey || e.altKey) return; const n = KEY[e.key] || KEY[e.key.toLowerCase()]; if (n) { keys.add(n); me.path = null; e.preventDefault(); } else if ((e.key === ' ' || e.key === 'Enter' || e.key === 'e') && !(document.activeElement && document.activeElement.tagName === 'BUTTON' && e.key !== 'e')) { use(); e.preventDefault(); } };
  const up = e => { const n = KEY[e.key] || KEY[(e.key || '').toLowerCase()]; if (n) keys.delete(n); }, drop = () => keys.clear();
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', drop);
  const cam = () => { const w = vw / Z / T, h = vh / Z / T; return [w > W ? (W - w) / 2 : Math.min(W - w, Math.max(0, me.x - w / 2)), h > H ? (H - h) / 2 : Math.min(H - h, Math.max(0, me.y - .6 - h / 2))]; };
  canvas.onpointerdown = e => {
    if (busy()) return; const r = canvas.getBoundingClientRect(), [cx, cy] = cam(), x = cx + (e.clientX - r.left) / Z / T, y = cy + (e.clientY - r.top) / Z / T;
    const hit = things().map(t => [t, t.type === 'creature' ? Math.hypot(t.x - x, t.y - .7 - y) - .9 : t.type === 'house' && !t.pen ? Math.max(Math.abs(t.x - x) - 2, Math.abs(t.y - 1.6 - y) - 1.6) : t.pen ? Math.max(Math.abs(t.x - x) - 2, Math.abs(t.y - 1.8 - y) - 1.600) : t.type === 'obstacle' ? Math.hypot(t.x - x, t.y - .4 - y) - 1.4 : Math.hypot(t.x - x, t.y - .8 - y) - .7]).filter(t => t[1] < 0).sort((a, b) => a[1] - b[1])[0];
    if (hit) { const t = hit[0]; if (gap(t) < REACH[t.type]) return use(t); me.path = route(t.x, t.y, REACH[t.type] - .3); me.then = t; } else { me.path = route(x, y); me.then = null; }
    tap = { x: hit ? hit[0].x : x, y: hit ? hit[0].y : y, t: time };
  };

  function step(dt) {
    let dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + pad.x, dy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0) + pad.y;
    if (dx || dy) { me.path = null; me.then = null; }
    if (me.path) { if (!me.path.length) { const t = me.then; me.path = me.then = null; if (t && gap(t) < REACH[t.type] + .5) use(t); } else { const [x, y] = me.path[0], d = Math.hypot(x - me.x, y - me.y); if (d < .1) me.path.shift(); else { dx = (x - me.x) / d; dy = (y - me.y) / d; } } }
    const n = Math.hypot(dx, dy);
    if (n > .01) {
      const v = 4.1 * dt * Math.min(1, n) / n, ox = me.x, oy = me.y;
      if (free(me.x + dx * v, me.y)) me.x += dx * v; if (free(me.x, me.y + dy * v)) me.y += dy * v;
      if (me.path && Math.hypot(me.x - ox, me.y - oy) < v * .1) { me.stuck = (me.stuck || 0) + dt; if (me.stuck > .4) { me.path.shift(); me.stuck = 0; } } else me.stuck = 0;
      me.walk += dt; idle = 0; if (Math.abs(dx) > Math.abs(dy) * .9) { me.view = 'side'; me.flip = dx < 0; } else { me.view = dy < 0 ? 'back' : 'front'; me.flip = false; }
    } else { me.walk = 0; if ((idle += dt) > 2.5) { me.view = 'front'; me.flip = false; } }
    for (const w of wild) {
      if (gap(w) < 2.2) { w.flip = me.x < w.x; continue; }                // it stops and looks at you
      if ((w.wait -= dt) > 0) continue; const d = Math.hypot(w.tx - w.x, w.ty - w.y);
      if (d < .08) { w.wait = 1.5 + rnd(4); const o = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]].map(([a, b]) => [w.x + a, w.y + b, a, b]).filter(([x, y, a]) => !blocked(x, y) && !blocked(x - Math.sign(a), y) && placeAt(x, y) === byId[w.id].place && !(x > 23 && x < 27 && y > 11 && y < 16)); if (o.length) [w.tx, w.ty] = pick(o); }
      else { w.x += (w.tx - w.x) / d * dt * .9; w.y += (w.ty - w.y) / d * dt * .9; if (Math.abs(w.tx - w.x) > .05) w.flip = w.tx < w.x; }
    }
    const best = things().filter(t => gap(t) < REACH[t.type]).sort((a, b) => rank(a) - rank(b))[0] || null;
    if ((best && (best.id || best.type)) !== (near && (near.id || near.type)) || (best && near && best.x !== near.x && best.type !== 'creature')) on.near(best); near = best;
    const z = placeAt(me.x, me.y); if (z && z !== place) { const first = !place; place = z; if (!k.zones[z] && z !== 'hub') { k.zones[z] = 1; save(); } on.place(z, first); }
  }

  /* the paw prints go to `target`, { x, y, reach }. Set with api.lead() */
  let target = null, trail = null, trailWait = 0;
  function makeTrail() {
    if (!target || Math.hypot(target.x - me.x, target.y - me.y) < (target.reach || 1.4)) { trail = null; return; }
    const p = route(target.x, target.y, 1.3); trail = [];
    let px = me.x, py = me.y, left = 1.1; for (const [x, y] of p) { let d = Math.hypot(x - px, y - py); while (d > left && trail.length < 9) { px += (x - px) / d * left; py += (y - py) / d * left; d -= left; left = .8; trail.push([px, py, Math.atan2(y - py, x - px)]); } left -= d; px = x; py = y; if (trail.length >= 9) break; }
  }
  /* can you walk there with the way things are now? */
  let reachKey = '', reachSet = null;
  function reachable(x, y) {
    const key = OBSTACLES.map(o => +isClear(o.id)).join(); if (key !== reachKey) { reachKey = key; reachSet = new Uint8Array(W * H); const q = [I(9, 23)]; reachSet[q[0]] = 1; while (q.length) { const n = q.pop(); for (const m of [n + 1, n - 1, n + W, n - W]) if (!solid[m] && !reachSet[m]) { reachSet[m] = 1; q.push(m); } } }
    const X = Math.floor(x), Y = Math.floor(y - .1); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (reachSet[I(X + a, Y + b)]) return true; return false;
  }

  function draw() {
    const [cx, cy] = cam(), S = Z * T, calmly = calm(); c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#2c6b42'; c.fillRect(0, 0, vw, vh);
    c.imageSmoothingQuality = 'medium'; c.drawImage(ground, -cx * S, -cy * S, W * S, H * S);
    const see = (x, y, r) => x > cx - r && x < cx + vw / S + r && y > cy - .5 && y < cy + vh / S + r, put = (x, y, f) => { c.save(); c.translate((x - cx) * S, (y - cy) * S); c.scale(Z, Z); f(); c.restore(); };
    if (!calmly) for (let i = 0; i < 9; i++) { const y = 15 + ((i * 2.1 + time * .5) % 18), x = 30.6 + (i * .73 % 1.6); if (see(x, y, 1) && !(y > 22.6 && y < 24.9)) put(x, y, () => { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 9, .5, 2.6); c.stroke(); }); }
    if (tap && time - tap.t < .6) put(tap.x, tap.y, () => { const f = (time - tap.t) / .6; c.strokeStyle = `rgba(255,255,255,${1 - f})`; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 8 + f * 22, 5 + f * 12, 0, 0, 6.3); c.stroke(); });
    /* the trail: paw prints leading to whatever the child is looking for */
    if (trail) trail.forEach(([x, y, a], i) => { if (see(x, y, 1)) put(x, y, () => { const n = trail.length, on = calmly ? 1 : .55 + .45 * Math.sin(time * 4 - i * .9); c.rotate(a); c.globalAlpha = Math.min(1, (n - i) / 3) * (.7 + on * .3); for (const [col, e] of [['#33204d', 2], ['#ffd84d', 0]]) { blob(c, col, 0, i % 2 ? 5 : -5, 7 + e, 6 + e); for (const d of [-6, 0, 6]) blob(c, col, 9 + (d ? 0 : 2), (i % 2 ? 5 : -5) + d * .9, 2.600 + e); } }); });
    const list = [];
    for (const s of SPOTS) if (see(s.x, s.y, 3)) list.push([s.food === 'clover' ? 0 : s.food === 'fish' ? .5 : s.y, () => put(s.x, s.y, () => spot(c, s, ready(s), time))]);
    for (const f of FINDS) if (!k.tools[f.id] && see(f.x, f.y, 2)) list.push([f.y, () => put(f.x, f.y, () => { shadow(c, 0, 4, 20); if (!calmly) c.translate(0, -8 + Math.sin(time * 3) * 3); c.fillStyle = 'rgba(255,240,150,.5)'; c.beginPath(); c.arc(0, -4, 30, 0, 7); c.fill(); drawTool(c, f.id); })]);
    for (const p of PROPS) if (see(p.x, p.y, p.r)) list.push([p.y, () => put(p.x, p.y, () => p.d ? p.d(c) : c.drawImage(treePics[p.tree], -52, -110, 104, 124))]);
    for (const o of OBSTACLES) { const done = isClear(o.id), [a, b] = { log: [30.4, 23.9], bramble: [25, 13.7], boulder: [19.8, 6.9] }[o.id]; if (see(a, b, 3.5)) list.push([done ? { log: 0, bramble: 15.1, boulder: 6 }[o.id] : b + .4, () => put(a, b, () => { obstacle(c, o.id, done ? 1 : 0); })]); }
    for (const [z, a, b, x, y] of PENS) if (see((a + x) / 2, (b + y) / 2, 4)) { const mine = Object.entries(k.pens).filter(([id, n]) => n && byId[id].place === z).flatMap(([id, n]) => Array(Math.min(2, n)).fill(id)).slice(0, 4); mine.forEach((id, i) => { const sx = a + 1 + (i % 2) * 1.9 + (calmly ? 0 : Math.sin(time * .5 + i * 2) * .3), sy = b + 1.25 + Math.floor(i / 2) * 1.25; list.push([sy, () => put(sx, sy, () => { shadow(c, 0, 0, 18); c.scale(.72, .72); creature(c, id, calmly ? 0 : time + i, { flip: Math.cos(time * .5 + i * 2) < 0 }); })]); }); }
    for (const w of wild) if (see(w.x, w.y, 2)) list.push([w.y, () => put(w.x, w.y, () => { const go = w.wait <= 0 && gap(w) >= 2.2 && !byId[w.id].floats ? Math.abs(Math.sin(time * 8)) * 5 : 0; shadow(c, 0, 0, 21); c.translate(0, -go); creature(c, w.id, calmly ? 0 : time + w.ph, { flip: w.flip }); if (!w.fed && gap(w) < 4.5) { c.translate(0, go); const y = -82 - (byId[w.id].floats || 0); if (near !== w) { ink(c, g => { g.fill('#ffffff', dot(24, y, 19, 16)); g.fill('#ffffff', dot(13, y + 21, 4)); }, 1.8); c.translate(24, y); c.scale(.68, .68); drawFood(c, byId[w.id].food); } } })]);
    list.push([me.y, () => put(me.x, me.y, () => { shadow(c, 0, 0, k.look.wheels ? 24 : 18); c.scale(.92, .92); explorer(c, k.look, { ...standing(me.walk ? me.walk * 1.7 % 1 : calmly ? 0 : time * .4 % 1, me.view, me.walk ? 1 : 0, { wheels: k.look.wheels }), flip: me.flip && me.view === 'side' }); })]);
    list.sort((a, b) => a[0] - b[0]).forEach(p => p[1]());
    /* a yellow marker over anything you can use */
    const mark = (x, y, big) => put(x, y, () => { const b = calmly ? 0 : Math.sin(time * 5) * 4; c.translate(0, b); if (!big) c.scale(.75, .75); ink(c, g => g.fill('#ffc93c', c => { c.moveTo(-13, -14); c.lineTo(13, -14); c.lineTo(0, 4); c.closePath(); }), 3); });
    const top = t => t.type === 'creature' ? 1.75 + (byId[t.id].floats || 0) / 48 : t.type === 'house' && !t.pen ? 3.75 : t.type === 'obstacle' ? 1.9 : t.type === 'sign' ? 1.45 : t.type === 'tool' ? 1.1 : t.type === 'spot' ? { clover: .7, fish: .8, moss: 1, berries: 1.2, acorns: 2.500 }[t.food] : 3.3;
    for (const o of OBSTACLES) if (!isClear(o.id) && see(o.at[0], o.at[1], 2) && !(near && near.o === o)) mark(o.at[0], o.at[1] - 1.9); if (near) mark(near.x, near.y - top(near), true);
  }
  function loop(t) { if (!running) return; requestAnimationFrame(loop); if (t - last < 22) return; const dt = Math.min(.06, (t - last) / 1000 || 0); last = t; if (busy()) { return; } time += dt; if ((trailWait -= dt) < 0) { trailWait = .3; makeTrail(); on.tick && on.tick(); } if (!vw) return size(); step(dt); draw(); }
  requestAnimationFrame(loop);

  return {
    me, wild, pad, use, reachable, ready, spots: SPOTS, lead(t) { if (!target !== !t || t && (target.x !== t.x || target.y !== t.y)) trailWait = Math.min(trailWait, .05); target = t; }, target: () => target,
    walkTo(x, y) { me.path = route(x, y, 1.2); me.then = null; }, picked(s) { empty[s.id] = time + 40; near = null; on.near(null); }, forget() { near = null; on.near(null); }, near: () => near, place: () => place,
    nearby: () => things().filter(t => (t.type === 'creature' || t.type === 'obstacle' || t.type === 'spot') && gap(t) < 5.5).sort((a, b) => gap(a) - gap(b)),
    befriended(w) { const i = wild.indexOf(w); if (i >= 0) wild.splice(i, 1); near = null; on.near(null); setTimeout(() => running && spawn(w.id), 30000); },
    home() { me.x = 9; me.y = 23; me.path = null; me.view = 'front'; },
    refresh() { refreshObstacles(); near = null; on.near(null); },
    stop() { running = false; watch.disconnect(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', drop); canvas.onpointerdown = null; }
  };
}

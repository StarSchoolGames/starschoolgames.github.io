/* What grows in the farm's fields, and how a field remembers itself.
   Any food in food.js that can be planted grows here too. VEG adds ordinary farm vegetables, which only live on the farm.
   A field is null (still grass) or { m, f, s, at, b }:
     m: which squares were dug, one bit for each square of a 5 by 4 grid   f: what is planted   s: 0 soil, 1 planted and thirsty, 2 watered
     at: how much moving and answering had been done when it was watered   b: extra help it has had since
   Nothing grows by waiting, and nothing ever wilts. */
import { ink, dot, blob } from './art.js';
import { P } from './pets.js';
import { FOODS, drawFood } from './food.js';
import { drawCrop, canPlant } from './farm.js';
import { energy } from './store.js';

export const COLS = 5, ROWS = 4, RIPE = 4;                                // RIPE: how much growing a crop needs. Watering Time gives it all at once
const leaf = (g, x, y, a, r = 8, col = '#5dae49') => g.fill(col, dot(x, y, r, r * .46, a));
const shine = (g, x, y, r = 3) => g.top(c => blob(c, 'rgba(255,255,255,.5)', x, y, r, r * 1.5, .4));
/* one: a single one. colour and the first letter are used on order cards. grow: can be planted in a field */
export const VEG = {
  carrot: { one: 'carrot', name: 'carrots', colour: 'orange', grow: 1, draw(g) { for (const a of [-2.1, -1.57, -1.04]) leaf(g, Math.cos(a) * 11, -9 + Math.sin(a) * 8, a, 9); g.fill('#ff8f2e', P('M-9 -7 Q0 -12 9 -7 Q8 8 0 19 Q-8 8 -9 -7Z')); g.top(c => { c.strokeStyle = '#d96a14'; c.lineWidth = 2; c.beginPath(); P('M-7 -1 L-1 0 M7 5 L2 6')(c); c.stroke(); }); } },
  tomato: { one: 'tomato', name: 'tomatoes', colour: 'red', grow: 1, draw(g) { g.fill('#f04438', dot(0, 3, 15, 13)); for (const a of [-2.7, -1.9, -1.2, -.4]) leaf(g, Math.cos(a) * 6, -9 + Math.sin(a) * 2, a, 6); shine(g, -6, -1); } },
  strawberry: { one: 'strawberry', name: 'strawberries', colour: 'red', grow: 1, draw(g) { g.fill('#f23a4e', P('M0 18 C-12 10 -17 -2 -12 -8 C-6 -13 6 -13 12 -8 C17 -2 12 10 0 18Z')); for (const a of [-2.6, -1.57, -.5]) leaf(g, Math.cos(a) * 7, -10 + Math.sin(a) * 2, a, 7); g.top(c => { for (const [x, y] of [[-6, -2], [1, 1], [7, -2], [-3, 6], [4, 8]]) blob(c, '#ffe08a', x, y, 1.3, 1.9); }); } },
  sweetcorn: { one: 'sweetcorn', name: 'sweetcorn', colour: 'yellow', grow: 1, draw(g) { g.fill('#ffd23f', dot(0, -2, 8.5, 17)); g.top(c => { for (let y = -13; y < 10; y += 5) for (const x of [-4, 0, 4]) blob(c, '#e8a91c', x, y, 1.7); }); g.fill('#6cbf55', P('M-3 18 C-16 12 -14 0 -10 -7 C-6 2 -3 8 -3 18Z')); g.fill('#5dae49', P('M3 18 C16 12 14 0 10 -7 C6 2 3 8 3 18Z')); } },
  pumpkin: { one: 'pumpkin', name: 'pumpkins', colour: 'orange', grow: 1, draw(g) { g.line([[0, -8], [3, -16]], 5, '#4f9a42'); g.fill('#f58a24', dot(-9, 4, 10, 12)); g.fill('#f58a24', dot(9, 4, 10, 12)); g.fill('#ff9d3c', dot(0, 4, 9, 13)); shine(g, -4, -1); } },
  sunflower: { one: 'sunflower', name: 'sunflowers', colour: 'yellow', grow: 1, draw(g) { for (let i = 0; i < 10; i++) { const a = i * .628; g.fill('#ffc93c', dot(Math.cos(a) * 12, Math.sin(a) * 12, 6.5, 3.8, a)); } g.fill('#7a4a2c', dot(0, 0, 8.5)); g.top(c => { for (const [x, y] of [[-3, -3], [3, -2], [0, 3]]) blob(c, '#a5683d', x, y, 1.6); }); } },
  pea: { one: 'pea pod', name: 'peas', colour: 'green', draw(g) { g.fill('#4f9a42', P('M-18 -4 C-10 14 10 14 18 -6 C10 2 -8 4 -18 -4Z')); for (const [x, y] of [[-8, 2], [0, 4], [8, 1]]) g.fill('#9be36a', dot(x, y, 4.6)); } },
  broccoli: { one: 'broccoli', name: 'broccoli', colour: 'green', draw(g) { g.line([[0, 17], [0, 2]], 9, '#a9d66a'); for (const [x, y, r] of [[-9, -2, 9], [9, -2, 9], [0, -9, 10]]) g.fill('#3f9650', dot(x, y, r)); g.top(c => { for (const [x, y] of [[-10, -5], [-2, -12], [7, -5]]) blob(c, '#6cbf55', x, y, 3); }); } },
  cabbage: { one: 'cabbage', name: 'cabbages', colour: 'green', draw(g) { g.fill('#6cbf55', dot(-8, 4, 11, 12)); g.fill('#6cbf55', dot(8, 4, 11, 12)); g.fill('#a9e07c', dot(0, 1, 12, 13)); g.top(c => { c.strokeStyle = '#5dae49'; c.lineWidth = 2; c.beginPath(); P('M0 13 L0 -7 M0 5 L-7 -2 M0 3 L7 -4')(c); c.stroke(); }); } },
  beetroot: { one: 'beetroot', name: 'beetroot', colour: 'purple', draw(g) { for (const a of [-2, -1.57, -1.1]) leaf(g, Math.cos(a) * 10, -10 + Math.sin(a) * 7, a, 9, '#4f9a42'); g.fill('#a82d72', P('M0 19 C-4 14 -14 11 -14 1 C-14 -10 14 -10 14 1 C14 11 4 14 0 19Z')); shine(g, -6, 0); } },
  pepper: { one: 'pepper', name: 'peppers', colour: 'red', draw(g) { g.line([[0, -10], [2, -17]], 4, '#4f9a42'); g.fill('#e8362c', P('M0 -10 C8 -15 17 -9 14 3 C13 14 6 18 0 15 C-6 18 -13 14 -14 3 C-17 -9 -8 -15 0 -10Z')); shine(g, -7, -2); } },
  potato: { one: 'potato', name: 'potatoes', colour: 'brown', draw(g) { g.fill('#c99a5f', dot(0, 2, 16, 12, -.2)); g.top(c => { for (const [x, y] of [[-7, 0], [3, -3], [6, 6], [-2, 7]]) blob(c, '#8f6434', x, y, 1.7); }); } },
  mushroom: { one: 'mushroom', name: 'mushrooms', colour: 'white', draw(g) { g.fill('#fff0cf', c => c.roundRect(-6, -2, 12, 19, 5)); g.fill('#f3e6d2', P('M-17 2 C-17 -20 17 -20 17 2Z')); g.top(c => { for (const [x, y] of [[-7, -6], [4, -9], [9, -3]]) blob(c, '#cbb291', x, y, 2.6); }); } }
};
export const drawVeg = (c, id, bad) => VEG[id] ? ink(c, g => VEG[id].draw(g), 2) : drawFood(c, id, bad);
export const many = id => (VEG[id] || FOODS[id]).name;
const SINGLE = { berries: 'blackberry', acorns: 'acorn', clover: 'clover', moss: 'moss' };
export const single = id => VEG[id] ? VEG[id].one : SINGLE[id] || FOODS[id].name.replace(/leaves$/, 'leaf').replace(/berries$/, 'berry').replace(/(mango|chilli)es$/, '$1').replace(/([^s])s$/, '$1');
/* what this farm can plant: the pets' favourites from here first, then ordinary vegetables */
export const choices = (kid, place, favourites) => [...Object.keys(FOODS).filter(f => canPlant(f) && favourites.has(f)), ...Object.keys(VEG).filter(v => VEG[v].grow)];

/* ---- a field ---- */
export const squares = m => { const s = []; for (let i = 0; i < COLS * ROWS; i++) if (m >> i & 1) s.push([i % COLS, Math.floor(i / COLS)]); return s; };
export const bit = (x, y) => 1 << (y * COLS + x);
export const growth = (kid, q) => !q || q.f == null ? -1 : q.s < 2 ? 0 : (e => e >= RIPE ? 3 : e >= RIPE / 2 ? 2 : 1)(energy(kid) - q.at + (q.b || 0));
/* what the field needs next: 'dig', 'plant', 'water', 'help' or 'pick' */
export const needs = (kid, q) => !q ? 'dig' : q.f == null ? 'plant' : q.s < 2 ? 'water' : growth(kid, q) < 3 ? 'help' : 'pick';

/* one plant, feet at 0,0, about 44 wide. stage as in growth() */
export function drawPlant(c, f, stage) {
  if (!VEG[f]) return drawCrop(c, f, stage); if (stage < 2) return drawCrop(c, 'clover', stage);
  const tall = f === 'sweetcorn' || f === 'sunflower', put = (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); drawVeg(c, f); c.restore(); };
  ink(c, g => g.fill('#7a4a2c', dot(0, -5, 25, 9))); blob(c, '#9a6340', -3, -8, 17, 4);
  if (f === 'carrot') { if (stage > 2) ink(c, g => g.fill('#ff8f2e', P('M-11 -6 Q-10 -20 0 -20 Q10 -20 11 -6Z'))); ink(c, g => { for (const a of [-2.3, -1.9, -1.57, -1.24, -.84]) leaf(g, Math.cos(a) * 16, -18 + Math.sin(a) * (stage > 2 ? 16 : 10), a, 13); }); return; }
  if (tall) { const h = stage > 2 ? 54 : 34; ink(c, g => { g.line([[0, -8], [0, -h]], 5, '#4f9a42'); for (const [x, y, a] of [[-11, -20, .5], [11, -26, -.5]]) leaf(g, x, y, a, 11, '#6cbf55'); }); if (stage > 2) f === 'sunflower' ? put(0, -h - 6, 1.1) : (put(-9, -34, .72), put(10, -44, .72)); else blob(c, '#ffe9a8', 0, -h, 4); return; }
  if (f === 'pumpkin') { ink(c, g => { g.line([[-20, -8], [-6, -16], [10, -12], [22, -8]], 4, '#4f9a42'); for (const [x, y, a] of [[-16, -18, .3], [14, -19, -.3], [0, -24, 0]]) leaf(g, x, y, a, 11, '#6cbf55'); }); stage > 2 ? put(0, -20, 1.15) : blob(c, '#ffd84d', 2, -26, 4); return; }
  ink(c, g => { for (const [x, y, r] of [[-12, -16, 11], [12, -16, 11], [0, -26, f === 'tomato' ? 15 : 11]]) g.fill('#58ab48', dot(x, y, r)); }); if (stage > 2) { put(-13, -15, .62); put(13, -16, .62); put(1, -29, .68); } else for (const [x, y] of [[-10, -19], [9, -20], [0, -30]]) blob(c, f === 'tomato' ? '#ffe27a' : '#ffffff', x, y, 3.2);
}
/* a picture painted once and used again, so a field full of plants stays quick on an old tablet. Feet near the bottom middle */
const kept = {};
export function sprite(c, key, w, h, scale, draw) {
  const s = Math.max(1, Math.ceil(scale * 4) / 4), k = key + s; let p = kept[k];
  if (!p) { p = kept[k] = document.createElement('canvas'); p.width = w * s; p.height = h * s; const q = p.getContext('2d'); q.scale(s, s); q.translate(w / 2, h - 12); draw(q); }
  c.drawImage(p, -w / 2, 12 - h, w, h);
}
export const plant = (c, f, stage, scale = 1) => sprite(c, `p:${f}:${stage}`, 76, 100, scale, q => drawPlant(q, f, stage));

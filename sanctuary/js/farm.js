/* Homes grow from a pen to a garden to a farm, where the child plants food. Nothing grows by waiting: crops grow when the child
   moves (2) or answers a question (1), anywhere in the sanctuary. kid.homes[place] = { lv, toys: [ids], plots: [{ f, at }], crops } */
import { ink, dot, blob } from './art.js';
import { drawFood, FOODS } from './food.js';
import { energy } from './store.js';
export const LEVELS = [
  { name: 'Pen', plots: 0, toys: 2 },
  { name: 'Garden', plots: 3, toys: 4, need: 1, move: 'squats', title: 'Dig the garden', how: 'Every squat digs up another bit of soil.', won: 'Your garden is ready to plant!' },
  { name: 'Farm', plots: 6, toys: 6, need: 3, crops: 1, move: 'reaches', title: 'Build the farm', how: 'Every stretch lifts another piece of the barn.', won: 'You built a whole farm!' }
];
export const GROW = 5;                                                 // how much moving and answering one crop needs
export const homeOf = (k, place) => k.homes[place] = k.homes[place] || { lv: 0, toys: [], plots: [], crops: 0 };
export const stageOf = (k, p) => Math.min(3, Math.floor((energy(k) - p.at) / GROW * 3));         // 0 planted, 1 sprout, 2 growing, 3 ready to pick
export const leftToGo = (k, p) => Math.max(0, GROW - (energy(k) - p.at));
export const ready = (k, place) => ((k.homes[place] || {}).plots || []).filter(p => p && stageOf(k, p) === 3).length;
export const canPlant = f => !FOODS[f].wild;
/* a crop on its mound of soil, about 50 wide */
export function drawCrop(c, f, stage) {
  ink(c, g => g.fill('#7a4a2c', dot(0, -5, 25, 9))); blob(c, '#9a6340', -3, -8, 17, 4);
  if (stage === 0) for (const x of [-9, 0, 9]) blob(c, '#f3dca4', x, -8, 2.6, 2);
  if (stage === 1) ink(c, g => { g.line([[0, -8], [0, -20]], 3.5, '#5dae49'); g.fill('#7fd062', dot(-6, -22, 6.5, 4, .5)); g.fill('#7fd062', dot(6, -24, 6.5, 4, -.5)); });
  if (stage > 1) { ink(c, g => { g.line([[0, -8], [0, -36]], 4.5, '#4f9a42'); for (const [x, y, a] of [[-11, -20, .5], [11, -24, -.5], [-9, -34, .6], [9, -38, -.6]]) g.fill('#6cbf55', dot(x, y, 10, 5.5, a)); }); if (stage > 2) for (const [x, y, s] of [[-14, -28, .62], [14, -32, .62], [0, -46, .74]]) { c.save(); c.translate(x, y); c.scale(s, s); drawFood(c, f); c.restore(); } else blob(c, '#ffe9a8', 0, -43, 4); }
}
export function drawBarn(c) { ink(c, g => { g.fill('#d9503f', c => { c.moveTo(-40, 0); c.lineTo(-40, -42); c.lineTo(-28, -66); c.lineTo(0, -80); c.lineTo(28, -66); c.lineTo(40, -42); c.lineTo(40, 0); }); g.line([[-45, -40], [-30, -68], [0, -84], [30, -68], [45, -40]], 7, '#fff0cf'); g.fill('#fff0cf', c => c.roundRect(-18, -34, 36, 34, 3)); g.fill('#fff0cf', dot(0, -56, 8)); g.top(c => { c.fillStyle = '#b53a30'; c.fillRect(-14, -30, 28, 30); c.strokeStyle = '#fff0cf'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, 0); c.moveTo(14, -30); c.lineTo(-14, 0); c.stroke(); blob(c, '#5a2b24', 0, -56, 5); }); }); }

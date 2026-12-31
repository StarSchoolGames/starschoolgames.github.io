/* What there is to gather, and the tools for it. To add a food: add it here, draw it below, and give it some spots in world.js. */
import { ink, dot, blob } from './art.js';
export const FOODS = {
  clover:  { name: 'clover', tool: 'basket', title: 'Clover patch', where: 'in the Meadow and near the Sanctuary', ask: 'clover leaves', bad: 'grass', pickThis: 'three round leaves', oops: 'That is just grass. Clover has three round leaves.' },
  berries: { name: 'blackberries', tool: 'basket', title: 'Blackberry bush', where: 'on bushes in the Meadow and Hedgerow Lane', ask: 'ripe blackberries', bad: 'red', pickThis: 'the dark purple ones', oops: 'That one is still red, so it is not ripe. Look for dark purple.' },
  acorns:  { name: 'acorns', tool: 'basket', title: 'Oak tree', where: 'under the oak trees', ask: 'brown acorns', bad: 'green', pickThis: 'the brown ones on the ground', oops: 'That one is still green. Look for a brown acorn.' },
  moss:    { name: 'moss', tool: 'basket', title: 'Mossy rock', where: 'on rocks in the Rocky Crags', ask: 'tufts of moss', bad: 'pebble', pickThis: 'the soft green tufts', oops: 'That is a pebble! Moss is soft and green.' },
  fish:    { name: 'fish', tool: 'rod', title: 'Fishing spot', where: 'at the little piers along the river', ask: 'fish' }
};
export const TOOLS = {
  basket: { name: 'basket', find: 'It is by the path, close to the Sanctuary.', got: 'You found the basket! Now you can gather clover, blackberries, acorns and moss.' },
  rod: { name: 'fishing rod', find: 'Someone left it leaning on a tree at the top of the Meadow.', got: 'You found the fishing rod! Look for the little piers along the river.' }
};
export const MOST = 9;
/* pictures, about 30 units across, middle at 0,0. bad: the unripe or wrong kind */
export function drawFood(c, id, bad) {
  ink(c, g => {
    if (id === 'clover') { if (bad) { for (const [x, a] of [[-6, -14], [0, -17], [6, -13]]) g.line([[x * .4, 12], [x * .7, 0], [x, a]], 3.5, '#5daa45'); } else { g.line([[0, 2], [1, 15]], 3.500, '#3f8f4d'); for (const a of [-1.57, .52, 2.62]) g.fill('#58b85a', dot(Math.cos(a) * 7.500, Math.sin(a) * 7.5 - 2, 7)); g.top(c => { for (const a of [-1.57, .52, 2.62]) { c.strokeStyle = '#a8e29a'; c.lineWidth = 2; c.beginPath(); c.arc(Math.cos(a) * 5, Math.sin(a) * 5 - 2, 3.5, a - 1.1, a + 1.1); c.stroke(); } }); } }
    if (id === 'berries') { const col = bad ? ['#e2464f', '#f26b6b'] : ['#4a2a86', '#6b45b5']; g.fill('#58a84f', dot(-5, -13, 7, 3.5, .5)); g.fill('#58a84f', dot(5, -13, 7, 3.5, -.5)); [[-6, -6], [6, -6], [0, -8], [-8, 2], [8, 2], [0, 0], [-4, 9], [4, 9], [0, 13]].forEach(([x, y], i) => g.fill(col[i % 2], dot(x, y, 5.5))); g.top(c => { for (const [x, y] of [[-7, -8], [4, -8], [-1, -2], [6, 0]]) blob(c, 'rgba(255,255,255,.55)', x, y, 1.500); }); }
    if (id === 'acorns') { g.line([[0, -12], [2, -18]], 3.5, '#7a4d2a'); g.fill(bad ? '#8cc152' : '#c07a38', c => { c.moveTo(-9, -4); c.quadraticCurveTo(-9, 12, 0, 17); c.quadraticCurveTo(9, 12, 9, -4); }); g.fill(bad ? '#6a9c3a' : '#7a4d2a', c => { c.moveTo(-12, -2); c.quadraticCurveTo(-11, -14, 0, -14); c.quadraticCurveTo(11, -14, 12, -2); c.closePath(); }); g.top(c => blob(c, 'rgba(255,255,255,.4)', -4, 5, 2, 4)); }
    if (id === 'moss') { if (bad) { g.fill('#a9a3b5', dot(0, 2, 14, 10, -.2)); g.top(c => blob(c, '#d3cfdc', -4, -2, 5, 3, -.3)); } else { for (const [x, y, r] of [[-9, 4, 8], [9, 4, 8], [0, -3, 10], [0, 7, 9]]) g.fill('#6fb83f', dot(x, y, r)); g.top(c => { for (const [x, y] of [[-6, -4], [3, -8], [8, 1], [-10, 3], [1, 3]]) blob(c, '#aee06c', x, y, 2.4); }); } }
    if (id === 'fish') { g.fill('#3fa3d8', c => { c.moveTo(-9, 0); c.lineTo(-20, -9); c.lineTo(-17, 0); c.lineTo(-20, 9); }); g.fill('#62c3ee', dot(2, 0, 15, 9)); g.top(c => { blob(c, '#d9f4ff', 3, 4, 10, 3.500); blob(c, '#33204d', 10, -2, 2.2, 2.6); blob(c, '#fff', 10.7, -3, .8); c.strokeStyle = '#2f86b8'; c.lineWidth = 1.800; c.beginPath(); c.arc(4, 0, 6, 2, 4.2); c.stroke(); }); }
  }, 2);
}
export function drawTool(c, id) {
  ink(c, g => {
    if (id === 'basket') { g.top(() => {}); g.line([[-15, 0], [-12, -16], [0, -22], [12, -16], [15, 0]], 4, '#b9773a'); g.fill('#d99a4e', c => { c.moveTo(-18, -2); c.lineTo(18, -2); c.lineTo(14, 17); c.lineTo(-14, 17); c.closePath(); }); g.top(c => { c.strokeStyle = '#a5662d'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, 4); c.lineTo(17, 4); c.moveTo(-15.500, 10); c.lineTo(15.500, 10); for (const x of [-9, 0, 9]) { c.moveTo(x, -2); c.lineTo(x * .85, 17); } c.stroke(); }); }
    else { g.line([[-14, 20], [12, -24]], 4.500, '#a5662d'); g.line([[-14, 20], [-8, 10]], 7, '#54479c'); g.fill('#ffc93c', dot(-4, 8, 4.500)); g.top(c => { c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(12, -24); c.quadraticCurveTo(22, -6, 15, 8); c.stroke(); blob(c, '#ef4b4b', 15, 10, 4); blob(c, '#fff', 15, 12, 4, 2); }); }
  }, 2);
}

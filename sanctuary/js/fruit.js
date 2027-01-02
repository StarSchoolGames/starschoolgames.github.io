/* The fruit trees and what grows on them: pictures only. What you do with them is in orchard.js.
   To add a fruit: give it a line here. */
import { ink, dot, blob, shadow } from './art.js';
import { P } from './pets.js';

const stalk = (g, x = 0, y = -10) => { g.line([[x, y + 2], [x + 2, y - 8]], 3.5, '#7a4a2c'); g.fill('#6cbf55', dot(x + 9, y - 6, 7, 3.6, -.4)); };
/* about 34 wide, middle at 0,0 */
export const FRUIT = {
  apple: { one: 'apple', many: 'apples', draw(g) { stalk(g, 0, -10); g.fill('#f04438', P('M0 -9 C8 -16 18 -9 16 3 C14 14 6 18 0 15 C-6 18 -14 14 -16 3 C-18 -9 -8 -16 0 -9Z')); g.top(c => blob(c, 'rgba(255,255,255,.55)', -7, -3, 3, 5, .4)); } },
  orange: { one: 'orange', many: 'oranges', draw(g) { stalk(g, 0, -12); g.fill('#ff9d2e', dot(0, 2, 15)); g.top(c => { for (const [x, y] of [[-5, 6], [4, 8], [7, 0], [0, 2]]) blob(c, '#e57f12', x, y, 1.2); blob(c, 'rgba(255,255,255,.5)', -6, -4, 3, 4, .5); }); } },
  pear: { one: 'pear', many: 'pears', draw(g) { stalk(g, 0, -15); g.fill('#b5d84a', P('M0 -15 C8 -15 7 -5 11 0 C18 9 11 18 0 18 C-11 18 -18 9 -11 0 C-7 -5 -8 -15 0 -15Z')); g.top(c => blob(c, 'rgba(255,255,255,.5)', -6, 5, 3, 5, .3)); } },
  cherry: { one: 'cherry', many: 'cherries', draw(g) { g.line([[-7, 6], [1, -15]], 3, '#4f9a42'); g.line([[8, 8], [1, -15]], 3, '#4f9a42'); g.fill('#d81f4a', dot(-8, 8, 9)); g.fill('#d81f4a', dot(8, 9, 9)); g.top(c => { blob(c, '#fff', -11, 5, 2.2); blob(c, '#fff', 5, 6, 2.2); }); } },
  lemon: { one: 'lemon', many: 'lemons', draw(g) { stalk(g, -2, -9); g.fill('#ffe14a', P('M-19 4 C-14 -12 10 -14 15 -3 L20 2 L15 7 C8 18 -12 16 -19 4Z')); g.top(c => blob(c, 'rgba(255,255,255,.7)', -4, -3, 5, 3, -.2)); } },
  plum: { one: 'plum', many: 'plums', draw(g) { stalk(g, 0, -11); g.fill('#8a4bc4', dot(0, 2, 13, 15)); g.top(c => { c.strokeStyle = '#6a34a0'; c.lineWidth = 2; c.beginPath(); c.arc(8, 2, 13, 2.2, 4.1); c.stroke(); blob(c, 'rgba(255,255,255,.45)', -5, -3, 2.6, 4.5, .4); }); } }
};
export const drawFruit = (c, f) => ink(c, g => FRUIT[f].draw(g), 2);
export const HANG = [[-34, -84], [30, -92], [-8, -112], [-20, -64], [20, -66], [44, -72], [-48, -64], [4, -84]];
/* feet at 0,0, about 130 tall. left: how many fruit are still up there. lean: how far it is wobbling */
export function fruitTree(c, f, { left = 8, lean = 0 } = {}) {
  shadow(c, 0, 0, 42); c.save(); c.transform(1, 0, -lean * .3, 1, 0, 0); ink(c, g => { g.line([[0, 0], [0, -56]], 18, '#8a5a33'); g.line([[0, -34], [-24, -58]], 9, '#8a5a33'); g.line([[0, -38], [24, -60]], 9, '#8a5a33'); for (const [x, y, r] of [[-38, -70, 25], [38, -70, 25], [-20, -100, 27], [22, -100, 27], [0, -76, 30]]) g.fill('#58ab48', dot(x, y, r)); }); for (const [x, y, r] of [[-26, -108, 14], [14, -112, 13], [-44, -76, 10], [32, -80, 10]]) blob(c, '#7cc95f', x, y, r, r * .7);
  HANG.slice(0, left).forEach(([x, y]) => { c.save(); c.translate(x, y); c.scale(.62, .62); drawFruit(c, f); c.restore(); }); c.restore();
}

/* The child's explorer: a small portrait, and the page for choosing a look. */
import { el, put, round, panel, stage, calm, icon } from './ui.js';
import { explorer, standing, backdrop, shadow, LOOKS, LOOK_NAMES, plainLook } from './art.js';
import { store, save } from './store.js';
import { choice, WAY } from './grownups.js';
import { play } from './sound.js';

export const portrait = (k, cls = '') => stage(cls, (c, w, h) => { const s = Math.min(w / 72, h / 112); c.translate(w / 2, h * .95); c.scale(s, s); explorer(c, k.look, standing(0, 'front', 0, { wheels: k.look.wheels })); }, true);

const WORDS = { skin: ['Lightest', 'Light', 'Medium', 'Tan', 'Brown', 'Dark'], hair: ['Black', 'Brown', 'Chestnut', 'Blonde', 'Red', 'Purple'], style: ['Short', 'Bob', 'Long', 'Curls', 'Puffs', 'Headscarf'], outfit: ['Dungarees', 'Hoodie', 'Dress', 'Sports'], colour: ['Coral', 'Sunshine', 'Sky', 'Leaf', 'Pink', 'Violet'], badge: ['Star', 'Paw', 'Leaf', 'Moon', 'Bolt', 'Heart'], wheels: ['Walking', 'Wheelchair'] };
/* first: the very first visit, which also asks how the child likes to move. back: where the back button goes */
export function maker(done, first, back) {
  const k = store.kid, look = { ...plainLook(), ...(k.look || { skin: 2, colour: 1 }) }; let moves = k.moves;
  const p = panel('maker', () => p.close()), out = () => { p.close(); back && back(); }; p.escape = out; p.setAttribute('aria-label', 'My explorer');
  const pic = stage('scene', (c, w, h, t) => { backdrop(c, w, h, 'hub', .62); const s = Math.min(w / 110, h / 128); c.translate(w / 2, h * .9); c.scale(s, s); shadow(c, 0, 0, 22); explorer(c, look, standing(calm() ? 0 : t * .4 % 1, 'front', 0, { wheels: look.wheels })); });
  const f = el('div', 'side'), how = el('div'), ways = () => how.replaceChildren(choice('Way of moving', WAY, moves, v => { moves = v; }));
  /* A plain button, not a form: some phone previews block forms without saying so */
  const go = el('button', 'go', first ? 'Start exploring' : 'Save', () => { Object.assign(k, { look, moves, made: 1 }); save(); p.close(); done(); });
  f.append(el('h2', 'goal', first ? 'Make your explorer' : 'Change my look'));
  for (const part of ['skin', 'style', 'hair', 'outfit', 'colour', 'badge', 'wheels']) {
    const g = el('fieldset', 'choice'), row = el('div', 'swatches'); put(g, el('legend', '', LOOK_NAMES[part]), row);
    const draw = () => row.replaceChildren(...WORDS[part].map((w, i) => { const c = part === 'skin' || part === 'hair' ? LOOKS[part][i] : part === 'colour' ? LOOKS.colour[i][0] : null, b = el('button', (c ? 'dab' : 'word') + (i === look[part] ? ' on' : ''), c || part === 'badge' ? '' : w, () => { look[part] = i; if (part === 'wheels' && i && first) { moves = 'seated'; ways(); } play('tap'); draw(); row.children[i].focus(); }); if (c) { b.style.setProperty('--c', c); if (part === 'colour') b.style.setProperty('--d', LOOKS.colour[i][1]); } if (part === 'badge') { b.classList.replace('word', 'glyph'); b.append(icon(LOOKS.badge[i])); } b.setAttribute('aria-label', w); b.setAttribute('aria-pressed', i === look[part]); return b; })); draw(); f.append(g);
  }
  if (first) { ways(); f.append(how, el('p', 'fine', 'You will do real exercises, such as star jumps and bunny hops. Standing and seated ways count just the same.')); }
  f.append(go);
  put(p, put(el('div', 'split'), put(el('div', 'pic'), pic, round('back', 'Back', out, 'corner')), f)); go.focus({ preventScroll: true }); f.scrollTop = 0;
}

/* Pieces shared by several panels: Dr. Donj with her speech bubble, and the celebration. */
import { el, put, sym, stage, confetti, icon, calm } from './ui.js';
import { captionsIn, say, fresh } from './voice.js';
import { play } from './sound.js';
import { store } from './store.js';

export const donjPic = () => { const i = el('img', 'donj'); i.src = 'donj.svg'; i.alt = ''; return i; };
/* Dr. Donj and whatever she is saying. Her words are the captions for that panel. */
export function guide(p) {
  const words = el('p', 'words'), row = put(el('div', 'guide'), donjPic(), put(el('div', 'bubble'), words));
  words.setAttribute('aria-live', 'polite'); const off = captionsIn(words), was = p.onclosed; p.onclosed = () => { off(); was && was(); };
  return row;
}
/* The XP, level and badges just won */
export function winnings(won) {
  const box = el('div', 'won'); put(box, put(el('div', 'xp'), icon('star'), el('b', '', '+' + won.xp + ' XP')));
  if (won.levels) put(box, put(el('div', 'xp up'), icon('bolt'), el('b', '', 'Level ' + store.kid.level + '!')));
  won.badges.forEach(b => put(box, put(el('div', 'xp new'), badgePic(b), put(el('span', ''), el('b', '', b[1]), el('small', '', 'New badge')))));
  if (won.levels || won.badges.length) setTimeout(() => play('level'), 550);
  return box;
}
export function badgePic(b, off) { return put(el('i', 'medal' + (off ? ' off' : '')), icon(b[2])); }
export function cheer(p, kind) { play('win'); confetti(p); const t = fresh(kind); say(t); return t; }

/* One home close up: its pets, toys and garden. Also the toy workshop. */
import { el, put, round, sym, panel, stage, calm, icon, pick } from './ui.js';
import { backdrop, shadow } from './art.js';
import { CREATURES, byId, creature, PLACES } from './creatures.js';
import { guide, winnings, cheer } from './guide.js';
import { store, save, reward } from './store.js';
import { doExercise } from './exercise.js';
import { MOVES } from './scaling.js';
import { roundsLeft, turnFor } from './rounds.js';
import { TOYS, drawToy, drawMaking } from './toys.js';
import { LEVELS, homeOf, stageOf, leftToGo, canPlant, drawCrop, drawBarn } from './farm.js';
import { FOODS, MOST, known } from './food.js';
import { foodPic } from './forage.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';

export const living = (kid, place) => CREATURES.filter(k => k.place === place).flatMap(k => Array(kid.pens[k.id] || 0).fill(k.id));
export const placesOf = kid => ['meadow', 'river', 'lane', 'crags', ...Object.keys(kid.lands)];
/* the moving picture of a home: pets go and play beside the toys */
export function homePic(kid, place, decor) {
  return stage('scene', (c, w, h, t) => {
    const home = homeOf(kid, place), all = living(kid, place), show = all.slice(0, 7), s = Math.min(w / 330, h / 165), still = calm(), spot = (x, y, k, f) => { c.save(); c.translate(x, y); c.scale(s * k, s * k); f(); c.restore(); };
    backdrop(c, w, h, place, .5); decor && decor(c, w, h, t); if (home.lv > 1) spot(w * .86, h * .7, .8, () => drawBarn(c));
    const list = [], toyX = home.toys.map((_, i) => w * (.5 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) * .15 - .02));
    home.toys.forEach((id, i) => list.push([h * (i % 2 ? .74 : .7), () => spot(toyX[i], h * (i % 2 ? .74 : .7), .86, () => { shadow(c, 0, 0, 30); drawToy(c, id, still ? 0 : t + i); })]));
    show.forEach((id, i) => { const toy = i < toyX.length, y = h * (toy ? .8 + (i % 2) * .04 : .76 + (i * 37 % 16) / 100), x = (toy ? toyX[i] + 50 * s * (i % 2 ? 1 : -1) : w * (.5 + ((i % 2 ? 1 : -1) * Math.ceil((i + (toyX.length ? 2 : 0)) / 2)) * .125)) + (still ? 0 : Math.sin(t * .6 + i * 1.7) * 9 * s), hop = toy && !still ? Math.abs(Math.sin(t * 3 + i)) * 12 : 0;
      list.push([y, () => spot(x, y, 1, () => { shadow(c, 0, 0, 22 - hop * .4); c.translate(0, -hop); creature(c, id, still ? 0 : t + i, { flip: toy ? i % 2 === 1 : Math.cos(t * .6 + i * 1.7) < 0 }); })]); });
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    home.plots.forEach((p, i) => { if (p) spot(w * (.09 + i * .165), h * .98, .72, () => drawCrop(c, p.f, stageOf(kid, p))); });
  });
}
const toyPic = id => stage('food', (c, w, h) => { c.translate(w / 2, h * .9); c.scale(w / 76, w / 76); drawToy(c, id, .3); }, true);
const pageTop = (p, title) => put(el('header', 'top'), round('back', 'Back', () => p.close()), el('h1', '', title));

/* main.js puts the way into the farm here */
export const farmGate = { open: null };
/* inside: opened from the barn, so there is no need for the gate */
export function homeView(place, changed, inside) {
  const kid = store.kid, home = homeOf(kid, place), p = panel('homeview', () => p.close()), body = el('div', 'inner wide'), talk = guide(p); p.setAttribute('aria-label', PLACES[place] + ' home'); const was = p.onclosed; p.onclosed = () => { was && was(); hush(); changed && changed(); };
  const pic = put(el('div', 'pic tall'), homePic(kid, place)); put(p, pageTop(p, `${PLACES[place]} home`), body);
  function draw(won) {
    const all = living(kid, place), L = LEVELS[home.lv], next = LEVELS[home.lv + 1]; while (home.plots.length < L.plots) home.plots.push(null);
    const bits = [talk, won && winnings(won), pic, home.lv > 1 && !inside && farmGate.open && sym('go', 'play', 'Walk into the farm', () => farmGate.open(place))];
    if (next) {
      const more = next.need - all.length, crops = (next.crops || 0) - (home.crops || 0), card = put(el('div', 'build'), icon('hammer'), put(el('span'), el('b', '', `Turn it into a ${next.name.toLowerCase()}`), el('small', '', next.plots === 3 ? 'You can plant food for your pets.' : 'It has a barn, more toys and twice as much room to plant.')));
      if (more > 0) put(card, el('small', 'ask-for', `Needs ${more} more ${more === 1 ? 'friend' : 'friends'} living here`)); else if (crops > 0) put(card, el('small', 'ask-for', 'Pick your first crop here to unlock it')); else put(card, sym('go', 'hammer', next.title, upgrade));
      bits.push(card);
    }
    if (L.plots) bits.push(el('h2', '', L.name), put(el('p', 'fine'), 'Crops grow every time you move or answer a question.'), put(el('div', 'grid plots'), ...home.plots.map(plot)));
    const room = L.toys - home.toys.length, stock = Object.keys(TOYS).filter(t => kid.toys[t]);
    bits.push(el('h2', '', 'Toys'), put(el('div', 'grid plots'), ...home.toys.map((t, i) => put(tile(t, 'Tap to put away', () => { home.toys.splice(i, 1); kid.toys[t] = (kid.toys[t] || 0) + 1; save(); play('tap'); draw(); say(`${TOYS[t].name} is back in the toy box.`); }), icon('tick'))), ...(room > 0 ? stock.map(t => tile(t, kid.toys[t] > 1 ? `${kid.toys[t]} in the toy box` : 'In the toy box', () => { kid.toys[t]--; home.toys.push(t); save(); draw(); cheer(p, 'made'); }, 'spare')) : [])),
      room <= 0 ? el('p', 'fine', next ? 'The toy space is full. A bigger home has room for more.' : 'The toy space is full.') : sym('go also', 'hammer', 'Make a toy', () => workshop(draw)));
    body.replaceChildren(...bits.filter(Boolean));
  }
  const tile = (t, words, on, cls = '') => put(el('button', 'tile toy ' + cls, null, on), toyPic(t), el('b', '', TOYS[t].name), el('small', '', words));
  function plot(q, i) {
    const s = q ? stageOf(kid, q) : -1, b = el('button', 'tile plot' + (s === 3 ? ' ripe' : ''), null, () => {
      if (!q) return seeds(f => { home.plots[i] = { f, at: kid.did.grow || 0 }; save(); play('home'); draw(); say(`You planted ${FOODS[f].name}. Move or answer questions to help it grow.`); });
      if (s < 3) { const n = leftToGo(kid, q); play('tap'); return say(`${FOODS[q.f].name[0].toUpperCase() + FOODS[q.f].name.slice(1)}: nearly there. ${n > 2 ? 'Clear the way somewhere, or answer a few questions.' : 'One more exercise or a couple of questions will do it.'}`); }
      kid.food[q.f] = Math.min(MOST, (kid.food[q.f] || 0) + 3); home.plots[i] = null; home.crops = (home.crops || 0) + 1; kid.did.crops = (kid.did.crops || 0) + 1; draw(reward(8)); cheer(p, 'grew'); body.scrollTop = 0; say(`${fresh('grew')} That is enough ${FOODS[q.f].name} to feed 3 pets.`);
    });
    return put(b, stage('', (c, w, h) => { const k = Math.min(w / 76, h / 74); c.translate(w / 2, h * .94); c.scale(k, k); if (q) drawCrop(c, q.f, s); else { c.fillStyle = '#7a4a2c'; c.beginPath(); c.ellipse(0, -6, 27, 10, 0, 0, 7); c.fill(); c.fillStyle = '#9a6340'; c.beginPath(); c.ellipse(-3, -8, 19, 5, 0, 0, 7); c.fill(); } }, true), el('b', '', q ? FOODS[q.f].name : 'Empty'), el('small', '', !q ? 'Plant something' : s === 3 ? 'Ready to pick!' : ['Just planted', 'Sprouting', 'Nearly ready'][s]));
  }
  function seeds(chosen) {
    const q = panel('seeds', () => q.close()), liked = new Set(CREATURES.filter(k => k.place === place).map(k => k.food)), list = known(FOODS, kid).filter(canPlant).sort((a, b) => liked.has(b) - liked.has(a)), t = guide(q); q.setAttribute('aria-label', 'Choose what to plant');
    put(q, pageTop(q, 'What shall we plant?'), put(el('div', 'inner'), t, put(el('div', 'grid plots'), ...list.map(f => put(el('button', 'tile toy', null, () => { q.close(); chosen(f); }), foodPic(f), el('b', '', FOODS[f].name), liked.has(f) && el('small', '', 'Pets here love it')))))); say('Choose what to plant. Some pets that live here have favourites.'); q.querySelector('button').focus({ preventScroll: true });
  }
  function upgrade() {
    const n = LEVELS[home.lv + 1]; doExercise({ id: 'build', move: n.move, place, name: n.title, problem: n.title + '! We need strong bodies for this job.', how: n.how, won: n.won,
      pic: (c, d, t) => n.plots === 3 ? [-30, 0, 30].forEach((x, i) => { c.save(); c.translate(x, -4 - i % 2 * 12); const k = Math.max(.02, Math.min(1, d * 3 - i)); c.scale(k, k); drawCrop(c, 'clover', d >= 1 ? 2 : 0); c.restore(); }) : (c.save(), c.beginPath(), c.rect(-60, 4 - d * 100, 120, d * 100), c.clip(), drawBarn(c), c.restore(), c.globalAlpha = .25, drawBarn(c), c.globalAlpha = 1),
      make: () => { home.lv++; save(); } }, () => draw());
  }
  draw(); const all = living(kid, place); say(home.plots.some(x => x && stageOf(kid, x) === 3) ? 'Something in the garden is ready to pick!' : !all.length ? 'Nobody lives here yet. Bring a friend home and they will love it.' : home.toys.length ? `${byId[pick(all)].name} is having a lovely time.` : 'Your pets would love a toy to play with.');
  p.querySelector('button').focus({ preventScroll: true });
}

export function workshop(changed) {
  const kid = store.kid, p = panel('workshop', () => p.close()), body = el('div', 'inner wide'), talk = guide(p); p.setAttribute('aria-label', 'Toy workshop'); const was = p.onclosed; p.onclosed = () => { was && was(); hush(); changed && changed(); };
  put(p, pageTop(p, 'Toy workshop'), body);
  function draw() {
    const stock = Object.keys(TOYS).filter(t => kid.toys[t]);
    body.replaceChildren(talk, ...(stock.length ? [el('h2', '', 'Ready to give'), put(el('div', 'grid plots'), ...stock.map(t => put(el('button', 'tile toy spare', null, () => give(t)), toyPic(t), el('b', '', TOYS[t].name), el('small', '', `You have ${kid.toys[t]}. Give it`))))] : []),
      el('h2', '', 'Make a toy'), put(el('div', 'grid plots'), ...Object.entries(TOYS).map(([t, T]) => put(el('button', 'tile toy', null, () => make(t)), toyPic(t), el('b', '', T.name), el('small', '', !roundsLeft(kid) ? 'Dance or questions' : (n => n[0].toUpperCase() + n.slice(1))(MOVES[turnFor(kid, T.move)].name))))));
  }
  function make(t) {
    const T = TOYS[t]; doExercise({ id: 'toy', move: T.move, place: 'hub', name: T.name, problem: `Let’s make a ${T.name.toLowerCase()}!`, how: T.how, won: `You made a ${T.name.toLowerCase()}!`, pic: (c, d, s) => drawMaking(c, t, d, calm() ? 0 : s), make: () => { kid.toys[t] = (kid.toys[t] || 0) + 1; kid.did.toys = (kid.did.toys || 0) + 1; } }, () => { save(); draw(); body.scrollTop = 0; });
  }
  function give(t) {
    const q = panel('seeds', () => q.close()), g = guide(q), list = placesOf(kid).filter(z => living(kid, z).length); q.setAttribute('aria-label', 'Choose a home');
    put(q, pageTop(q, 'Who is it for?'), put(el('div', 'inner'), g, put(el('div', 'grid homes'), ...list.map(z => { const h = homeOf(kid, z), full = h.toys.length >= LEVELS[h.lv].toys; return put(el('button', 'tile toy' + (full ? ' full' : ''), null, () => { if (full) { play('nearly'); return say('That home has no more room for toys. Make the home bigger, or choose another one.'); } kid.toys[t]--; h.toys.push(t); save(); q.close(); draw(); cheer(p, 'made'); homeView(z, draw); }), stage('', (c, w, hh, s) => { c.translate(w / 2, hh * .92); c.scale(hh / 88, hh / 88); creature(c, living(kid, z)[0], calm() ? 0 : s, { land: true }); }), el('b', '', PLACES[z]), el('small', '', full ? 'No room' : 'Give it')); }))));
    say(list.length ? `Who would like the ${TOYS[t].name.toLowerCase()}?` : 'Bring some friends home first. Then you can give them toys.'); q.querySelector('button').focus({ preventScroll: true });
  }
  draw(); say('Choose a toy to make.'); p.querySelector('button').focus({ preventScroll: true });
}

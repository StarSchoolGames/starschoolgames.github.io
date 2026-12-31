/* The backpack (Mini Sanctuary) and the Big Sanctuary where creatures live. Habitats grow as friends move in. */
import { el, put, round, sym, panel, stage, calm, icon } from './ui.js';
import { backdrop, shadow, blob, ink } from './art.js';
import { CREATURES, byId, creature, PLACES } from './creatures.js';
import { guide, winnings, cheer, badgePic } from './guide.js';
import { store, reward, settled, PARTY, BADGES } from './store.js';
import { scanner } from './scanner.js';
import { say, hush } from './voice.js';
import { FOODS, TOOLS } from './food.js';
import { foodPic, toolPic } from './forage.js';
import { SUBJECTS, levelIn, pips, PIPS } from './questions.js';

export const STEPS = [[0, 'Empty'], [1, 'Cosy'], [3, 'Comfy'], [6, 'Grand']];
const stepOf = n => STEPS.findLastIndex ? STEPS.findLastIndex(s => n >= s[0]) : STEPS.filter(s => n >= s[0]).length - 1;
const living = (kid, place) => CREATURES.filter(k => k.place === place).flatMap(k => Array(kid.pens[k.id] || 0).fill(k.id));

function decor(c, w, h, step, t) {
  const s = Math.min(w / 260, h / 150), at = (x, y, f) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
  if (step >= 3) { c.strokeStyle = '#fff'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(0, h * .06); c.quadraticCurveTo(w / 2, h * .3, w, h * .06); c.stroke(); for (let i = 1; i < 12; i++) { const f = i / 12, x = w * f, y = h * (.06 + .48 * f * (1 - f)); c.fillStyle = ['#ff6f91', '#ffc93c', '#4cc9f0', '#7bd650'][i % 4]; c.beginPath(); c.moveTo(x - 7 * s, y); c.lineTo(x + 7 * s, y); c.lineTo(x, y + 14 * s); c.fill(); } }
  if (step >= 2) at(w * .13, h * .8, () => { ink(c, g => { g.fill('#c98242', c => c.roundRect(-26, -34, 52, 36, 5)); g.fill('#ff6f61', c => { c.moveTo(-34, -32); c.lineTo(0, -58); c.lineTo(34, -32); }); }); c.fillStyle = '#4a2a1c'; c.beginPath(); c.roundRect(-12, -24, 24, 26, [12, 12, 0, 0]); c.fill(); });
  if (step >= 1) at(w * .9, h * .93, () => { ink(c, g => g.fill('#4cc9f0', c => c.ellipse(0, -11, 11, 11, 0, 0, 7))); blob(c, '#fff', -3, -15, 4, 3); c.strokeStyle = '#ffc93c'; c.lineWidth = 4; c.beginPath(); c.arc(0, -11, 7, .2, 2); c.stroke(); });
}
function habitat(kid, place) {
  const all = living(kid, place), step = stepOf(all.length), next = STEPS[step + 1], box = el('section', 'habitat');
  const pic = stage('scene', (c, w, h, t) => {
    backdrop(c, w, h, place, .5); decor(c, w, h, step, t); const show = all.slice(0, 7), s = Math.min(w / 330, h / 165);
    show.map((id, i) => ({ id, i, y: h * (.72 + (i * 37 % 24) / 100) })).sort((a, b) => a.y - b.y).forEach(({ id, i, y }) => { const x = w * (.5 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) * .125) + (calm() ? 0 : Math.sin(t * .6 + i * 1.7) * 9 * s); c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 0, 0, 22); creature(c, id, calm() ? 0 : t + i, { flip: Math.cos(t * .6 + i * 1.7) < 0 }); c.restore(); });
  });
  pic.setAttribute('aria-hidden', 'true');
  return put(box, pic, put(el('div', 'label'), el('h2', '', PLACES[place]), el('span', '', all.length ? `${STEPS[step][1]} home, ${all.length} living here` : 'Waiting for its first friend'), next && el('small', '', `${next[0] - all.length} more to make it ${next[1].toLowerCase()}`)));
}
export function bigSanctuary(changed, jump) {
  const kid = store.kid, p = panel('big-s', () => p.close()); p.setAttribute('aria-label', 'Big Sanctuary'); p.onclosed = hush;
  const body = el('div', 'inner wide'), talk = guide(p); put(p, put(el('header', 'top'), round('back', 'Back to the map', () => p.close()), el('h1', '', 'Big Sanctuary')), body);
  function draw(won, up) {
    const n = kid.party.length;
    body.replaceChildren(talk, ...(won ? [winnings(won)] : []), ...(n ? [sym('go', 'home', `Settle in ${n} ${n === 1 ? 'friend' : 'friends'}`, settle)] : []), put(el('div', 'habitats'), ...['meadow', 'river', 'lane', 'crags'].map(x => { const h = habitat(kid, x); h.dataset.place = x; if (up && up.includes(x)) h.classList.add('up'); return h; })));
  }
  function settle() {
    const was = {}, moved = [...kid.party]; for (const id of moved) { const z = byId[id].place; if (!(z in was)) was[z] = stepOf(living(kid, z).length); }
    for (const id of moved) kid.pens[id] = (kid.pens[id] || 0) + 1; kid.party = []; const up = Object.keys(was).filter(z => stepOf(living(kid, z).length) > was[z]);
    draw(reward(5 * moved.length + 10 * up.length), up); const line = cheer(p, 'home'); if (up.length) say(`${line} The ${PLACES[up[0]]} home is now ${STEPS[stepOf(living(kid, up[0]).length)][1].toLowerCase()}.`); changed(); body.scrollTop = 0;
  }
  draw(); say(kid.party.length ? 'Welcome home! Shall we settle your friends in?' : settled(kid) ? 'Everyone is happy to see you.' : 'This is where your new friends will live. Go and meet some!');
  if (jump) requestAnimationFrame(() => { const h = body.querySelector(`[data-place=${jump}]`); h && !kid.party.length && h.scrollIntoView({ block: 'center' }); });
  p.querySelector('button').focus({ preventScroll: true });
}
export function backpack(goHome) {
  const kid = store.kid, p = panel('bag', () => p.close()); p.setAttribute('aria-label', 'Backpack'); p.onclosed = hush;
  const body = el('div', 'inner'), slots = el('div', 'grid slots'), talk = guide(p);
  for (let i = 0; i < PARTY; i++) { const id = kid.party[i]; if (!id) { slots.append(el('div', 'tile empty')); continue; }
    slots.append(put(el('button', 'tile', null, () => scanner([], id)), stage('', (c, w, h, t) => { const s = Math.min(w / 92, h / 84); c.translate(w / 2, h * .9); c.scale(s, s); creature(c, id, calm() ? 0 : t + i, { land: true }); }), el('b', '', byId[id].name))); }
  put(body, talk, el('h2', '', 'Mini Sanctuary'), slots, kid.party.length && sym('go', 'home', 'Take them home', () => { p.close(); goHome(); }), el('h2', '', 'Food and tools'), put(el('div', 'grid slots'), ...Object.keys(TOOLS).map(t => put(el('div', 'tile bagged' + (kid.tools[t] ? '' : ' off')), toolPic(t), el('b', '', TOOLS[t].name), el('small', '', kid.tools[t] ? 'Got it' : 'Not found yet'))), ...Object.keys(FOODS).map(f => put(el('div', 'tile bagged' + (kid.food[f] ? '' : ' off')), foodPic(f), el('b', '', FOODS[f].name), el('small', '', 'Feeds ' + (kid.food[f] || 0))))),
    el('h2', '', 'Brain levels'), put(el('div', 'brains'), ...Object.entries(SUBJECTS).map(([s, name]) => { const row = el('div', 'brain'), d = el('span', 'pips'); for (let i = 0; i < PIPS; i++) d.append(el('i', i < pips(kid, s) ? 'on' : '')); return put(row, el('b', '', name), el('span', '', 'Level ' + levelIn(kid, s)), d); })), el('h2', '', 'Badges'), put(el('div', 'badges'), ...BADGES.map(b => put(el('div', kid.badges[b[0]] ? '' : 'off'), badgePic(b, !kid.badges[b[0]]), el('b', '', b[1]), el('small', '', b[3])))));
  put(p, put(el('header', 'top'), round('back', 'Back to the map', () => p.close()), el('h1', '', 'Backpack')), body);
  say(kid.party.length ? `${kid.party.length} of ${PARTY} places are full.` : 'Your backpack is empty. Go and make a friend!'); p.querySelector('button').focus({ preventScroll: true });
}

/* The balloon: choosing a land, spending a ticket, and the flight. */
import { el, put, round, panel, stage, calm, icon } from './ui.js';
import { backdrop, explorer, standing, blob } from './art.js';
import { LANDS, landOf } from './lands.js';
import { CREATURES, creature } from './creatures.js';
import { balloon, here } from './world.js';
import { store, save, tickets, kinds, PER } from './store.js';
import { guide } from './guide.js';
import { say, hush } from './voice.js';
import { play } from './sound.js';

export function travel(go) {
  const kid = store.kid, at = here().id, p = panel('travel', () => p.close()), body = el('div', 'inner wide'), talk = guide(p), n = tickets(kid), left = LANDS.filter(l => !kid.lands[l.id]).length; p.setAttribute('aria-label', 'Choose where to fly'); p.onclosed = (was => () => { was && was(); hush(); })(p.onclosed);
  const more = PER - kinds(kid) % PER, need = `Make friends with ${more} more new ${more === 1 ? 'pet' : 'pets'} to earn a ticket.`;
  const met = id => CREATURES.filter(k => (id === 'hub' ? !k.zone : k.place === id)), card = (id, name, line) => {
    const open = id === 'hub' || kid.lands[id], can = open || n > 0, mine = met(id), got = mine.filter(k => kid.met[k.id] === 2).length, b = el('button', 'land' + (open ? '' : can ? ' new' : ' shut'), null, () => {
      if (id === at) return p.close(); if (!can) { play('nearly'); return say(`${name} is waiting for you. ${need}`); } if (!open) { kid.lands[id] = 1; const g = landOf[id].gift; if (g) kid.tools[g] = 1; save(); } p.close(); fly(id, name, go);
    });
    b.style.background = id === 'hub' ? '#2f7a54' : landOf[id].deep; const show = id === 'hub' ? [mine[0], mine[13]] : [mine[mine.length - 1], mine[0]];
    return put(b, stage('scene', (c, w, h) => { backdrop(c, w, h, id, .6); const s = h / 150; show.forEach((k, i) => { c.save(); c.translate(w * (i ? .72 : .32), h * (i ? .93 : .9)); c.scale(s * (i ? .9 : 1.1), s * (i ? .9 : 1.1)); creature(c, k.id, .4, { flip: !!i, land: true, ...(kid.met[k.id] || can && !open ? {} : open ? {} : { dark: '#33204d' }) }); c.restore(); }); }, true),
      put(el('span', 'about'), el('b', '', name), el('span', '', line), put(el('small'), icon(id === at ? 'tick' : can ? 'balloon' : 'lock'), id === at ? 'You are here' : open ? `${got} of ${mine.length} friends. Fly here` : can ? 'Use a ticket' : 'Needs a ticket')));
  };
  put(p, put(el('header', 'top'), round('back', 'Back to the map', () => p.close()), el('h1', '', 'Where shall we fly?'), left && put(el('div', 'tickets'), icon('balloon'), el('b', '', `${Math.max(0, n)} ${n === 1 ? 'ticket' : 'tickets'}`))), put(body, talk, put(el('div', 'lands'), card('hub', 'The Sanctuary', 'Home, with the meadow, river, lane and crags.'), ...LANDS.map(l => card(l.id, l.name, l.line)))));
  say(!left ? 'Every land is open. Where would you like to go?' : n > 0 ? `You have ${n} ${n === 1 ? 'ticket' : 'tickets'}. Choose a new land!` : Object.keys(kid.lands).length ? `Fly anywhere you have been before. ${need}` : `The balloon goes to new lands. ${need}`); p.querySelector('button').focus({ preventScroll: true });
}
function fly(id, name, go) {
  const kid = store.kid, p = panel('flight', () => {}); p.setAttribute('aria-label', 'Flying to ' + name); play('go'); const end = () => { if (!p.isConnected) return; p.close(); go(id); };
  const pic = stage('scene', (c, w, h, t) => {
    const k = Math.min(1, t / 2.6), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5cb8f0'); g.addColorStop(1, '#ffe9c4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = ((i * .29 + 1.4 - k * (.5 + i % 3 * .25)) % 1.3 - .15) * w, y = h * (.1 + (i * .37) % .8), s = h / 500 * (1 + i % 3 * .4); for (const [a, b, r] of [[-34, 0, 20], [-12, -12, 27], [16, -8, 24], [38, 2, 17]]) blob(c, 'rgba(255,255,255,.85)', x + a * s, y + b * s, r * s); }
    const s = Math.min(w, h) / 260; c.translate(w * (.2 + k * .6), h * (.84 - Math.sin(k * Math.PI) * .2) + (calm() ? 0 : Math.sin(t * 3) * 5)); c.scale(s, s); c.save(); c.beginPath(); c.rect(-60, -130, 120, 104); c.clip(); c.translate(0, -2); c.scale(.62, .62); explorer(c, kid.look, standing(0, 'front', 0, {})); c.restore(); balloon(c);
  });
  put(p, pic, el('h2', 'flying', `Flying to ${name}…`)); say(`Hold on tight! Here we go to ${name}.`); setTimeout(end, calm() ? 900 : 2700); p.onclick = end;
}

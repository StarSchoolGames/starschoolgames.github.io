/* The Pet Scanner: looks at what is close by, and keeps a guide to every creature. */
import { el, put, round, sym, panel, stage, calm } from './ui.js';
import { backdrop, shadow } from './art.js';
import { CREATURES, byId, creature, PLACES } from './creatures.js';
import { guide } from './guide.js';
import { facts } from './capture.js';
import { store, save, kinds } from './store.js';
import { FOODS } from './food.js';
import { say, hush } from './voice.js';
import { play } from './sound.js';

export function scanner(nearby = [], open) {
  const kid = store.kid, p = panel('scan', () => p.close()); p.setAttribute('aria-label', 'Pet Scanner'); p.onclosed = hush;
  const body = el('div', 'inner'), talk = guide(p); put(p, put(el('header', 'top'), round('back', 'Back', () => body.dataset.one && !open ? all() : p.close()), el('h1', '', 'Pet Scanner')), body);
  const status = id => kid.met[id] === 2 ? 'Friend' : kid.met[id] ? 'Spotted' : 'Not found yet';
  function tile(id) {
    const met = kid.met[id], b = el('button', 'tile' + (met ? '' : ' unknown'), null, () => one(id)); b.setAttribute('aria-label', (met ? byId[id].name : 'Mystery creature') + ', ' + status(id));
    const pic = stage('', (c, w, h, t) => { const s = Math.min(w / 92, h / 84); c.translate(w / 2, h * .9); c.scale(s, s); creature(c, id, 0, met ? { land: true } : { land: true, dark: '#082b2b' }); }, true);
    return put(b, pic, el('b', '', met ? byId[id].name : '? ? ?'), el('small', '', status(id)));
  }
  function all() {
    delete body.dataset.one; const seen = nearby.filter(t => t.type === 'creature'), blocks = nearby.filter(t => t.type === 'obstacle'), grow = [...new Set(nearby.filter(t => t.type === 'spot').map(t => t.food))], ids = [...new Set(seen.map(t => t.id))];
    ids.forEach(id => { if (!kid.met[id]) kid.met[id] = 1; }); if (ids.length) save();
    body.replaceChildren(talk); const near = el('div', 'grid');
    ids.forEach(id => near.append(tile(id))); if (ids.length) put(body, el('h2', '', 'Close by'), near);
    blocks.forEach(b => put(body, facts([[b.o.name, b.o.problem + ' ' + b.o.how]])));
    if (grow.length) put(body, facts(grow.map(f => [FOODS[f].title, `You can get ${FOODS[f].name} here.`])));
    put(body, el('h2', '', `Your guide: ${kinds(kid)} of ${CREATURES.length} friends`), put(el('div', 'grid'), ...CREATURES.map(x => tile(x.id))));
    play('scan'); say(ids.length ? `Beep beep! I can see ${ids.map(i => byId[i].name).join(' and ')} close by.` : blocks.length ? `Something is in the way. It is a ${blocks[0].o.name.toLowerCase()}.` : 'Nothing close by. Tap a shadow for a clue about where to look.');
  }
  function one(id) {
    const k = byId[id], met = kid.met[id]; body.dataset.one = 1; play('scan');
    const pic = stage('scene', (c, w, h, t) => {
      backdrop(c, w, h, k.place, .62); c.save(); const s = Math.min(w / 120, h / 100); c.translate(w / 2, h * .88); c.scale(s, s); shadow(c, 0, 0, 24); creature(c, id, calm() ? 0 : t, met ? {} : { dark: '#2b1e5b' }); c.restore();
      if (t < 1.4 && !calm()) { const y = h * (t / 1.4); c.fillStyle = 'rgba(120,255,214,.22)'; c.fillRect(0, 0, w, y); c.fillStyle = '#8bffdc'; c.fillRect(0, y - 3, w, 5); }
    });
    const n = kid.pens[id] || 0, bag = kid.party.filter(x => x === id).length;
    body.replaceChildren(put(el('div', 'pic'), pic), talk, el('h2', '', met ? k.name : 'Mystery creature'),
      met ? facts([['Status', status(id)], ['Lives in', PLACES[k.place]], ['Nature', k.temper], ['Likes to eat', k.eats], ['To make friends', met === 2 ? `Bring it ${FOODS[k.food].name}` : `Bring it ${FOODS[k.food].name}, found ${FOODS[k.food].where}`], ['About', k.about], ['Did you know?', k.fact], ...(met === 2 ? [['With you', `${bag} in your backpack, ${n} in the Sanctuary`]] : [])])
        : facts([['Clue', `It lives in the ${PLACES[k.place]}.`]]));
    body.scrollTop = 0; say(met ? `${k.name}. ${k.about} ${k.fact}` : `Nobody has scanned this one yet. Try looking in the ${PLACES[k.place]}.`, { caption: met ? k.about : 'Nobody has scanned this one yet.' });
  }
  open ? one(open) : all(); p.querySelector('button').focus({ preventScroll: true });
}

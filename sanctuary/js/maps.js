/* The little map in the corner and the big map. Tapping something on the big map makes the paw prints lead there. */
import { farmOf, SHOP } from './farmland.js';
import { rideName } from './rides.js';
import { el, put, round, panel, stage, calm, icon } from './ui.js';
import { mapPicture, SIZE, OBSTACLES, SPOTS, FINDS, STANDS, here } from './world.js';
import { creature, byId, PLACES, CREATURES } from './creatures.js';
import { FOODS, TOOLS, drawFood, drawTool } from './food.js';
import { store, isClear } from './store.js';
import { blob, explorer, standing } from './art.js';
import { seek } from './quest.js';
import { guide } from './guide.js';
import { say, hush } from './voice.js';
import { play } from './sound.js';

const star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineWidth = 3; c.strokeStyle = '#33204d'; c.stroke(); c.fillStyle = '#ffd84d'; c.fill(); };
/* pets are pink if they'd be a new friend, white if you already know one. You are the big yellow dot. */
export function miniMap(world, open) {
  const [W, H] = SIZE, b = el('button', 'mini', null, open), pic = mapPicture(10); b.setAttribute('aria-label', 'Open the map');
  const c = el('canvas'), x = c.getContext('2d'); c.width = W * 8; c.height = H * 8; b.append(c); let n = 0;
  b.draw = () => {
    n++; const s = 8, k = store.kid; if (!k) return; x.drawImage(pic, 0, 0, c.width, c.height); x.fillStyle = 'rgba(43,30,91,.18)'; x.fillRect(0, 0, c.width, c.height);
    for (const o of OBSTACLES) if (!isClear(o.id)) { blob(x, '#33204d', o.at[0] * s, (o.at[1] - .5) * s, 11); blob(x, '#ff9d3c', o.at[0] * s, (o.at[1] - .5) * s, 8); }
    for (const w of world.wild) { blob(x, '#33204d', w.x * s, w.y * s, 9.5); blob(x, k.met[w.id] === 2 ? '#ffffff' : '#ff5f97', w.x * s, w.y * s, 7); }
    const t = world.target(); if (t) star(x, t.x * s, t.y * s, calm() || n % 4 < 2 ? 18 : 14);
    blob(x, '#33204d', world.me.x * s, world.me.y * s, 14); blob(x, '#ffffff', world.me.x * s, world.me.y * s, 11.5); blob(x, '#2f7df0', world.me.x * s, world.me.y * s, 8.5);
  };
  return b;
}
export function bigMap(world, done) {
  const [W, H] = SIZE, kid = store.kid, p = panel('atlas', () => p.close()); p.setAttribute('aria-label', 'Map'); p.onclosed = () => { hush(); done(); };
  const talk = guide(p), tabs = el('div', 'ways'), view = el('div', 'mapview'), sheet = el('div', 'sheet'); let show = 'pets'; sheet.style.aspectRatio = W + ' / ' + H;
  const bg = stage('', (c, w, h) => { c.drawImage(mapPicture(24), 0, 0, w, h); }, true); view.append(put(sheet, bg));
  const at = (e, x, y) => { e.style.left = x / W * 100 + '%'; e.style.top = y / H * 100 + '%'; return e; };
  const pin = (cls, x, y, label, draw, go) => { const b = at(el('button', 'flag ' + cls, null, go), x, y); b.setAttribute('aria-label', label); b.title = label; if (draw) b.append(stage('', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 60, w / 60); draw(c); }, true)); return b; };
  const lead = (w, words) => { seek(w); play('go'); p.close(); say(words); };
  function marks() {
    sheet.querySelectorAll('.flag, .spotname').forEach(e => e.remove());
    if (here().farm) {                                                   // on a farm: the places to go, and where you are
      const up = farmOf(kid, here().farm).up;
      for (const s of STANDS) { if (s.id in SHOP && !up[s.id]) continue;                // a play thing goes on the map once it is there
        const [n, i] = s.id in SHOP ? [rideName(s.id, here().farm), 'star'] : { board: ['Job board', 'book'], barn: ['Barn', 'home'], pump: ['Pump', 'drop'], digger: ['Digger', 'spade'], tractor: ['Tractor', 'wheel'], giant: ['Giant vegetable', 'sprout'], shop: ['Farm shop', 'star'], gate: ['Gate', 'back'] }[s.id]; sheet.append(pin('home', s.x, s.y - .8, n, null, () => { play('go'); p.close(); world.walkTo(s.x, s.y); say(`Off to the ${n.toLowerCase()}!`); })); sheet.lastChild.append(icon(i)); }
      return sheet.append(pin('me-pin', world.me.x, world.me.y - .5, 'You are here', c => { c.translate(0, 27); c.scale(.56, .56); explorer(c, kid.look, standing(0, 'front', 0, { wheels: kid.look.wheels })); }, () => say('You are here.')));
    }
    for (const [k, x, y] of here().names) sheet.append(at(el('span', 'spotname', PLACES[k]), x, y));
    for (const o of OBSTACLES) if (!isClear(o.id)) sheet.append(put(pin('block', o.at[0], o.at[1] - .4, o.name, null, () => lead({ spot: { x: o.at[0], y: o.at[1], reach: 1.9, text: o.verb } }, `${o.problem} Follow the paw prints.`)), icon('bolt')));
    if (show === 'pets') for (const w of world.wild) { const k = byId[w.id], m = kid.met[w.id], n = m ? k.name : 'A mystery pet'; sheet.append(pin(m === 2 ? 'known' : 'new', w.x, w.y - .4, `${n}. Likes ${FOODS[k.food].name}`, c => { c.translate(0, k.floats ? 20 : 24); c.scale(.72, .72); creature(c, w.id, 0, m ? { land: true } : { land: true, dark: '#33204d' }); }, () => lead({ w }, `Let’s find ${m ? k.name : 'that mystery pet'}! It likes ${FOODS[k.food].name}. Follow the paw prints.`))); }
    if (show === 'food') { for (const s of SPOTS) sheet.append(pin(world.ready(s) ? 'new' : 'known rest', s.x, s.y - .3, `${FOODS[s.food].title}${world.ready(s) ? '' : ', growing back'}`, c => { c.scale(1.25, 1.25); drawFood(c, s.food); }, () => !world.ready(s) ? say('That one is growing back. Try another one for now.') : lead({ spot: { keep: 1, x: s.x, y: s.y, text: `Go to the ${FOODS[s.food].title.toLowerCase()}` } }, kid.tools[FOODS[s.food].tool] ? `Off to get ${FOODS[s.food].name}! Follow the paw prints.` : `You will need the ${TOOLS[FOODS[s.food].tool].name} for that. ${TOOLS[FOODS[s.food].tool].find}`)));
      for (const f of FINDS) if (!kid.tools[f.id]) sheet.append(pin('tool', f.x, f.y - .3, TOOLS[f.id].name, c => drawTool(c, f.id), () => lead({ spot: { keep: 1, x: f.x, y: f.y, reach: 1.3, text: `Find the ${TOOLS[f.id].name}` } }, `Let’s find the ${TOOLS[f.id].name}. Follow the paw prints.`))); }
    const home = here().back; sheet.append(pin('home', home.x, home.y - 2, 'Sanctuary', null, () => lead({ spot: { ...home, text: 'Go to the Sanctuary' } }, 'Heading home. Follow the paw prints.'))); sheet.lastChild.append(icon('home'));
    for (const s of STANDS) { const n = s.id === 'balloon' ? 'Balloon' : 'Toy workshop'; sheet.append(pin('home', s.x, s.y - 1.2, n, null, () => lead({ spot: { x: s.x, y: s.y + .4, text: 'Go to the ' + n.toLowerCase() } }, `Off to the ${n.toLowerCase()}. Follow the paw prints.`))); sheet.lastChild.append(icon(s.id === 'balloon' ? 'balloon' : 'hammer')); }
    const me = pin('me-pin', world.me.x, world.me.y - .5, 'You are here', c => { c.translate(0, 27); c.scale(.56, .56); explorer(c, kid.look, standing(0, 'front', 0, { wheels: kid.look.wheels })); }, () => say('You are here.')); sheet.append(me);
  }
  function tab() { tabs.replaceChildren(...[['pets', 'Pets'], ['food', 'Food']].map(([k, t]) => { const b = el('button', k === show ? 'on' : '', t, () => { show = k; play('tap'); tab(); marks(); say(k === 'pets' ? 'Tap a pet to follow the paw prints to it. Shadows are pets you have not met.' : 'Tap a food to find where it grows.'); }); b.setAttribute('aria-pressed', k === show); return b; })); }
  put(p, put(el('header', 'top'), round('back', 'Back to the world', () => p.close()), el('h1', '', 'Map'), here().farm ? null : tabs), put(el('div', 'inner wide'), talk, view));
  tab(); marks(); say(here().farm ? 'Tap a place to walk there.' : 'Tap a pet to follow the paw prints to it. Shadows are pets you have not met.');
  requestAnimationFrame(() => { view.scrollLeft = sheet.offsetWidth * world.me.x / W - view.clientWidth / 2; view.scrollTop = sheet.offsetHeight * world.me.y / H - view.clientHeight / 2; }); p.querySelector('button').focus({ preventScroll: true });
}

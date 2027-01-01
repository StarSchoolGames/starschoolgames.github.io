/* Starts the sanctuary and joins the parts together. Star School opens this page in a frame: see host.js. */
import { $, el, put, round, sym, panel, icon, closeAll } from './ui.js';
import { host } from './host.js';
import { store, save, openKid, PARTY } from './store.js';
import { loadQuestions } from './questions.js';
import { startWorld, use, here } from './world.js';
import { landOf } from './lands.js';
import { travel } from './travel.js';
import { homeView, workshop, living, farmGate } from './homes.js';
import { byId, PLACES } from './creatures.js';
import { meet } from './capture.js';
import { doExercise } from './exercise.js';
import { scanner } from './scanner.js';
import { bigSanctuary, backpack } from './sanctuary.js';
import { maker, portrait } from './profiles.js';
import { grownups, soundControls } from './grownups.js';
import { donjPic } from './guide.js';
import { captionsIn, say, hush } from './voice.js';
import { sound, play } from './sound.js';
import { xpFor } from './scaling.js';
import { miniMap, bigMap } from './maps.js';
import { FOODS, TOOLS } from './food.js';
import { next as nextStep, seek, reset, arrived } from './quest.js';
import { gather, foundTool, foodPic, toolPic } from './forage.js';
import { farmActions } from './farmjobs.js';
import { isFarm } from './farmland.js';

const app = $('app'); let world, letGo;
const leaveWorld = () => { if (world) { world.stop(); world = null; } if (letGo) { letGo(); letGo = null; } hush(); };

/* ---------- the world ---------- */
/* land: 'hub', one of the lands, or 'farm:' and a place for the farm there. from: a pen to start beside */
function explore(land = 'hub', from) {
  const kid = store.kid, farm = land.startsWith('farm:') && isFarm(kid, land.slice(5)) ? land.slice(5) : null; if (!farm && !landOf[land]) land = 'hub';
  leaveWorld(); use(land); reset(); app.className = 'world';
  const map = el('canvas', 'map'), words = el('p', 'words'), bubble = put(el('div', 'caption'), donjPic(), words), act = el('button', 'act'), me = el('button', 'me'), bag = round('bag', 'Backpack', () => backpack(home)), count = el('b', 'count'), sign = el('div', 'place');
  map.setAttribute('role', 'application'); map.setAttribute('aria-label', 'The world. Walk with the arrow keys or W A S D. Press space to use what is close by.'); map.tabIndex = 0; words.setAttribute('aria-live', 'polite'); words.dataset.fade = 1; bag.append(count); act.hidden = true;
  const bar = el('i'), lv = el('small');
  const refresh = () => { if (!store.kid) return; bar.style.transform = `scaleX(${kid.xp / xpFor(kid.level)})`; lv.textContent = 'Level ' + kid.level; count.textContent = kid.party.length; count.hidden = !kid.party.length; count.classList.toggle('full', kid.party.length >= PARTY); };
  put(me, portrait(kid), put(el('span'), el('b', '', kid.name), lv, put(el('span', 'xpbar'), bar))); me.setAttribute('aria-label', kid.name + ', open the menu'); me.onclick = () => menu();
  const goal = el('button', 'todo'), left = el('div', 'left'); let step = null, shown = '';
  put(app.replaceChildren() || app, map, put(left, me), farm ? put(el('nav', 'tools'), round('book', 'Job board', () => F.board()), bag, round('back', 'Leave the farm', () => off()), round('gear', 'Menu', () => menu())) : put(el('nav', 'tools'), round('scan', 'Pet Scanner', () => scanner(world.nearby())), bag, round('home', 'Go home to the Sanctuary', () => home()), round('gear', 'Menu', () => menu())), sign, bubble, dpad(), act);
  letGo = captionsIn(words);
  const off = () => { const out = landOf[farm] ? farm : 'hub'; explore(out, farm); };
  const home = () => { if (farm) { off(); return bigSanctuary(() => {}); } play('home'); world.home(); bigSanctuary(refresh); };
  const F = farm && farmActions(farm, { world: () => world, refresh() { if (world) world.refresh(); refresh(); }, think: () => think(), leave: off });
  const DO = { creature: ['heart', t => 'Meet ' + (kid.met[t.id] ? byId[t.id].name : 'creature')], obstacle: ['bolt', t => t.o.verb], house: ['home', t => into(t.pen) ? 'Into the farm' : 'Sanctuary'], sign: ['book', () => 'Read sign'], spot: ['leaf', t => t.food === 'fish' ? 'Go fishing' : 'Pick ' + FOODS[t.food].name], tool: ['star', t => 'Pick up ' + TOOLS[t.id].name], stand: ['balloon', t => t.id === 'balloon' ? 'Fly away' : 'Make toys'] };
  const into = pen => isFarm(kid, pen) && !kid.party.length;            // with friends in the backpack, the pen settles them in first
  const tell = () => say(step.hint, { caption: step.hint.replace(' Follow the paw prints.', '') });   // shorter to read than to hear
  const findFood = w => { if (w) seek({ w }); think(); if (step) tell(); };
  world = startWorld(map, {
    near(t) { act.hidden = !t; if (!t) return; const [pic, name] = F ? F.label(t) : t.id === 'workshop' ? ['hammer', DO.stand[1]] : DO[t.type]; act.replaceChildren(icon(pic), el('span', '', F ? name : name(t))); act.onclick = () => { world.use(); }; },
    meet: w => { meet(w, { made: x => { world.befriended(x); seek(null); refresh(); think(); }, goHome: home, find: findFood }); },
    spot: s => { arrived(); gather(s, { done: got => { if (got) world.picked(s); else world.forget(); refresh(); think(); }, lead: t => { seek({ food: s.food }); think(); if (step) tell(); } }); },
    tool: t => { arrived(); foundTool(t.id, () => { world.forget(); refresh(); think(); if (step) tell(); }); },
    tick: () => { think(); mini.draw(); },
    obstacle: o => doExercise(o, () => { world.refresh(); refresh(); }),
    field: i => F.field(i), farm: id => F.farm(id), pet: w => F.pet(w),
    house: pen => into(pen) ? enter(pen) : pen && living(kid, pen).length && !kid.party.length ? homeView(pen, refresh) : bigSanctuary(() => { refresh(); world.refresh(); }, pen), stand: id => id === 'balloon' ? travel(l => explore(l)) : workshop(refresh), sign: s => say(s.say),
    place(z, first) { if (first) return; sign.textContent = PLACES[z]; sign.classList.remove('show'); void sign.offsetWidth; sign.classList.add('show'); }
  });
  const mini = miniMap(world, () => bigMap(world, () => { think(); }));
  put(left, mini, goal); goal.onclick = () => { play('tap'); if (step) tell(); };
  /* what to do next: the yellow label, the star on the map and the paw prints all follow this */
  function think() {
    if (!world || !store.kid) return; step = F ? F.next() : nextStep(world); world.lead(step && { x: step.x, y: step.y, reach: step.reach || 1.5 }); goal.hidden = !step; if (!step || step.text === shown) return;
    shown = step.text; goal.replaceChildren(step.food ? foodPic(step.food) : step.tool ? toolPic(step.tool) : icon(step.creature ? 'paw' : step.pic), el('span', '', step.text)); goal.setAttribute('aria-label', step.text + '. Tap for a hint'); goal.classList.remove('new'); void goal.offsetWidth; goal.classList.add('new');
  }
  function menu() {
    const p = panel('menu', () => p.close()); p.setAttribute('aria-label', 'Menu'); p.onclosed = refresh;
    put(p, put(el('div', 'inner card'), put(el('header', 'top'), round('back', 'Back to the map', () => p.close()), el('h1', '', 'Menu')),
      sym('go', 'book', 'Go to school', () => host.school()), sym('go also', 'star', 'Change my look', () => { p.close(); maker(() => explore(here().id)); }), sym('go also', 'back', 'Leave the sanctuary', () => host.leave()), sym('go also', 'shield', 'Grown-ups', () => { p.close(); grownups(() => {}); }), soundControls(),
      el('p', 'fine', 'Walk with the arrow keys, W A S D, the pad, or by tapping where to go. Space or the yellow button uses what is close by.'))); p.querySelector('button').focus({ preventScroll: true });
  }
  if (from) { const p = here().PENS.find(p => p[0] === from); if (p) world.at((p[1] + p[3] + 1) / 2, p[4] + 1.9); }
  refresh(); save(); think(); mini.draw(); map.focus({ preventScroll: true });
  say(farm ? F.hello() : land !== 'hub' ? landOf[land].hello : kid.tools.basket ? 'Welcome back! Your pets have missed you.' : 'Welcome to the sanctuary! The pets are hungry. Follow the paw prints to find the basket.');
  window.sanctuary = { world, store };                                     // handy when testing in the browser console
}
/* through the gate and into a farm */
const enter = place => { closeAll(); play('go'); explore('farm:' + place); };
farmGate.open = enter;
/* One round pad: press or slide anywhere on it */
function dpad() {
  const d = el('div', 'dpad'); d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<svg viewBox="0 0 120 120"><g fill="currentColor"><path d="M60 12l15 20H45zM60 108l15-20H45zM12 60l20-15v30zM108 60L88 45v30z"/></g><circle cx="60" cy="60" r="19" fill="#ffc93c"/></svg>'; const nub = d.querySelector('circle');
  const set = e => { const r = d.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } nub.setAttribute('transform', `translate(${x * 24} ${y * 24})`); if (world) { world.pad.x = n < .2 ? 0 : x; world.pad.y = n < .2 ? 0 : y; } }, off = () => { nub.removeAttribute('transform'); if (world) world.pad.x = world.pad.y = 0; };
  d.onpointerdown = e => { d.setPointerCapture(e.pointerId); set(e); e.preventDefault(); }; d.onpointermove = e => { if (d.hasPointerCapture(e.pointerId)) set(e); }; d.onpointerup = d.onpointercancel = d.onlostpointercapture = off; return d;
}
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('touch'); }, true);

/* ---------- go ---------- */
if (!host) location.replace('../');
else (async () => {
  openKid(); sound.volume = store.kid.volume; sound.muted = host.quiet(); await loadQuestions();
  addEventListener('pagehide', hush);
  if (host.settings) return grownups(() => host.leave());
  store.kid.made ? explore(host.start) : maker(() => explore(), true, () => host.leave());
})();

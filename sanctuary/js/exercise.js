/* Moving past an obstacle: explain, show, 3-2-1, go, celebrate.
   There is no camera and nothing is checked. The child says when they have done it, and a grown-up can step in. */
import { el, put, sym, round, panel, stage, calm } from './ui.js';
import { EXERCISES, explorer, standing, cheering, backdrop, shadow, INK } from './art.js';
import { obstacle } from './world.js';
import { guide, winnings, cheer } from './guide.js';
import { target, pace, MOVES } from './scaling.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';
import { store, reward } from './store.js';
import { gate } from './grownups.js';
import { today } from './ui.js';
import { addEnergy } from './store.js';
import './moves.js';

const WAYS = { full: 'Full', gentle: 'Standing', seated: 'Seated' };
export function doExercise(o, cleared) {
  const kid = store.kid, unit = MOVES[o.move].unit, goal = target(o.move, kid), beat = pace(o.move, kid.age), total = unit === 'secs' ? goal : goal * beat;
  let way = kid.look.wheels ? 'seated' : kid.moves, turn = () => ex().beat || MOVES[o.move].beat || 3, phase = 'brief', at = 0, last = 0, reps = 0, paused = false, timer, shown = 0;
  const ex = () => EXERCISES[o.move][way];
  const amount = () => unit === 'secs' ? (ex().beat || MOVES[o.move].beat ? `${ex().name.replace(/^a /, '').replace(/^./, x => x.toUpperCase())} for ${goal} seconds` : `Hold ${ex().name} for ${goal} seconds`) : `${goal} ${goal === 1 ? ex().name.replace(/es$|s$/, '') : ex().name}`;
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };
  const p = panel('move', () => leave()); p.setAttribute('aria-label', o.name); p.onclosed = () => { clearTimeout(timer); hush(); };
  const leave = () => p.close();

  /* the picture: the child's own explorer, with the obstacle giving way as they go */
  const pic = stage('scene', (c, w, h, t) => {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    if (phase === 'go' && !paused && !document.hidden) { at += dt; tick(); }
    backdrop(c, w, h, o.place, .62); const s = Math.min(w / 215, h / 128), y = h * .88, x = w / 2 - 38 * s, e = ex();
    const cycle = phase === 'go' ? (unit === 'secs' ? at / turn() : at / beat) : t / (unit === 'secs' ? turn() : beat * 1.15), moving = phase === 'demo' || phase === 'go';
    const part = phase === 'go' || phase === 'ask' ? Math.min(1, at / total) : phase === 'won' ? 1 : 0; shown += (part - shown) * .14;
    if (o.pic || o.land) { c.save(); c.translate(w / 2 + 50 * s, y); c.scale(s * .74, s * .74); const d = phase === 'won' ? shown : shown * .92; o.pic ? o.pic(c, d, t, moving ? cycle : 0) : obstacle(c, o.id, d, calm() ? 0 : t); c.restore(); }
    else { c.save(); c.translate(w / 2 + (o.id === 'log' ? 46 : 62) * s, y - (o.id === 'boulder' ? 16 : 22) * s); c.scale(s * .7, s * .7); obstacle(c, o.id, o.id === 'log' ? (phase === 'won' ? shown : 0) : shown * (phase === 'won' ? 1 : .8)); 
    if (o.id === 'log' && phase === 'go') { c.fillStyle = '#ffd98f'; for (let i = 0; i < 5; i++) { const f = (at / beat) % 1; if (f > .5) { c.beginPath(); c.arc((i - 2) * 16 * (f * 2), -20 - i * 6 + (f - .5) * 60, 3.5, 0, 7); c.fill(); } } }
    c.restore(); }
    c.save(); c.translate(x, y); c.scale(s, s);
    if (e.wall && phase !== 'won' && phase !== 'ask') { c.fillStyle = '#7b4a2e'; c.fillRect(e.wall - 1, -92, 10, 94); c.fillStyle = '#d9a35f'; c.fillRect(e.wall - 1, -92, 5, 94); }
    shadow(c, 0, 0, (phase === 'demo' || phase === 'count' || phase === 'go') && e.pose(0).flat ? 46 : 20);
    const pose = phase === 'won' || phase === 'ask' ? (kid.look.wheels || way === 'seated' ? { ...EXERCISES.starJumps.seated.pose(.35 + Math.sin(t * 5) * .1) } : cheering(t * .9 % 1)) : phase === 'brief' ? standing(t * .4 % 1, 'front', 0, { wheels: kid.look.wheels }) : phase === 'count' ? e.pose(0) : e.pose(cycle % 1, Math.floor(cycle));
    explorer(c, kid.look, pose); c.restore();
    if (phase === 'demo') light(Math.min(2, Math.floor((cycle % 1) * 3)));
  });
  const big = el('div', 'big'), scene = put(el('div', 'pic'), pic, big), side = el('div', 'side'), talk = guide(p);
  const x = round('back', o.make ? 'Back' : 'Back to the map', leave, 'corner'); put(p, put(el('div', 'split'), put(scene, x), side));
  let light = () => {};
  const grown = () => sym('quiet', 'tick', 'Grown-up: mark as done', () => { const was = paused; paused = true; gate(() => { at = total; finish(true); }, () => { paused = was; }); });
  const show = (...stuff) => { side.replaceChildren(talk, ...stuff.filter(Boolean)); };

  function ways() {
    const row = el('div', 'ways'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Way of moving');
    for (const k in WAYS) { const b = el('button', k === way ? 'on' : '', WAYS[k], () => { way = k; play('tap'); phase === 'demo' ? demo() : brief(true); }); b.setAttribute('aria-pressed', k === way); row.append(b); }
    return row;
  }
  function brief(again) {
    phase = 'brief'; big.textContent = '';
    show(el('h2', 'goal', amount()), ways(), sym('go', 'play', 'Show me how', demo), grown());
    say(again ? `${amount()}. ${o.how}` : `${o.problem} ${o.how}`);
  }
  function demo() {
    phase = 'demo'; const list = el('ol', 'cues'), li = ex().cues.map(t => { const l = el('li', '', t); list.append(l); return l; });
    light = i => li.forEach((l, n) => l.classList.toggle('on', n === i));
    show(el('h2', 'goal', amount()), list, ways(), sym('go', 'play', 'I’m ready', count), grown());
    const words = (o.quick ? `${o.problem} ` : '') + 'Find some space around you. ' + ex().cues.join(' '); say(words, { caption: 'Find some space. Stop if anything hurts.' });
  }
  function count() {
    phase = 'count'; at = 0; reps = 0; paused = false; let n = 3; show(el('h2', 'goal', amount()), grown());
    const next = () => { if (n) { big.textContent = n; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); play('tick'); say(String(n), { caption: 'Get ready…' }); n--; later(next, 1000); } else { big.textContent = 'Go!'; play('go'); say('Go!'); later(go, 650); } };
    next();
  }
  let bar, praised;
  function go() {
    phase = 'go'; praised = {}; big.textContent = unit === 'secs' ? goal : '0'; bar = el('i'); const pause = sym('go also', 'pause', 'Pause', () => { paused = !paused; pause.replaceChildren(...sym('', paused ? 'play' : 'pause', paused ? 'Carry on' : 'Pause').childNodes); if (paused) say('Have a rest. Carry on when you are ready.'); });
    const meter = put(el('div', 'meter'), bar); meter.setAttribute('role', 'progressbar'); show(el('h2', 'goal', amount()), meter, pause, grown());
  }
  function tick() {
    bar.style.transform = `scaleX(${Math.min(1, at / total)})`;
    const n = unit === 'secs' ? Math.floor(at) : Math.floor(at / beat + .5);              // counted at the hard part of each move
    if (n > reps && n <= goal) {
      reps = n; const left = goal - n; big.textContent = unit === 'secs' ? left : n;
      if (unit === 'reps') { play('rep'); const extra = goal > 3 && n === Math.ceil(goal / 2) ? fresh('halfway') : goal > 8 && left === 2 ? fresh('nearly') : goal > 6 && n % 4 === 2 ? fresh('moving') : ''; say(n + '. ' + extra, { caption: extra || null }); }
      else if (left <= 3 && left > 0) { play('tick'); say(String(left), { caption: 'Nearly there!' }); } else if (n === Math.ceil(goal / 2) && goal > 7) say(fresh('halfway')); else if (n % 5 === 0 && left > 4) say(fresh('moving'));
    }
    if (at >= total) ask();
  }
  function ask() {
    phase = 'ask'; big.textContent = ''; play('go'); say('And rest. Did you do it?');
    show(sym('go', 'tick', 'I did it!', () => finish(false)), sym('go also', 'play', 'Try again', () => { shown = 0; count(); }));
  }
  function finish() {
    if (phase === 'won') return; clearTimeout(timer); phase = 'won'; big.textContent = ''; kid.did[o.move] = (kid.did[o.move] || 0) + goal; kid.did.moves = (kid.did.moves || 0) + 1; addEnergy(2); if (o.make) o.make(); else kid.cleared[o.id] = today(); const won = reward(20 + goal);
    x.remove(); cheer(p, 'done');
    if (o.quick) { const was = p.onclosed; p.onclosed = () => { was(); cleared(); }; show(el('h2', 'goal', o.won), winnings(won)); return later(leave, won.badges.length || won.levels ? 3200 : 2000); }
    show(el('h2', 'goal', o.won), winnings(won), sym('go', 'play', 'Carry on', leave)); cleared(); side.querySelector('.go').focus();
  }
  o.quick ? demo() : brief(); side.querySelector('.go').focus({ preventScroll: true });
}

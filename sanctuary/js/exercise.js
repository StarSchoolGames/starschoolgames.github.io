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
import { music, hushMusic } from './music.js';
import { LIMIT, DANCES, roundsLeft, turnFor, roundDone, nextDance } from './rounds.js';
import { askOne } from './ask.js';
import './moves.js';

const WAYS = { full: 'Full', gentle: 'Standing', seated: 'Seated' };
/* o.move: 'turn' takes the next of the five in rounds.js. A dance or a story exercise is used as it is */
export function doExercise(o, cleared) {
  const kid = store.kid; if (DANCES.includes(o.move)) return run(o, cleared); if (!roundsLeft(kid)) return rest(o, cleared);
  const move = turnFor(kid, o.move), how = move === o.move ? o.how : move === 'plank' || move === 'chair' ? 'Hold still and strong until the job is done.' : `Every ${{ starJumps: 'star jump', pressUps: 'press-up', kicks: 'kick', squats: 'squat' }[move]} gets a bit more of the job done.`; run({ ...o, move, how }, cleared);
}
/* they have done enough for this hour: a dance or two questions does the job instead */
function rest(o, cleared) {
  const kid = store.kid; let part = 0, shown = 0, over = false; const p = panel('move', () => p.close()); p.setAttribute('aria-label', 'Time for a rest'); const side = el('div', 'side'), talk = guide(p), was = p.onclosed; p.onclosed = () => { was && was(); hush(); if (over) cleared(); };
  const pic = stage('scene', (c, w, h, t) => { shown += (part - shown) * .1; backdrop(c, w, h, o.place, .62); const s = Math.min(w / 215, h / 128), y = h * .88; c.save(); c.translate(w / 2 + 50 * s, y); c.scale(s * .74, s * .74); o.pic ? o.pic(c, shown, t, 0) : obstacle(c, o.id, shown, calm() ? 0 : t); c.restore(); c.save(); c.translate(w / 2 - 38 * s, y); c.scale(s, s); shadow(c, 0, 0, 20); explorer(c, kid.look, over ? cheering(t * .9 % 1) : standing(t * .4 % 1, 'front', 0, { wheels: kid.look.wheels })); c.restore(); });
  const x = round('back', 'Back', () => p.close(), 'corner'); put(p, put(el('div', 'split'), put(el('div', 'pic'), pic, x), side)); const show = (...a) => side.replaceChildren(talk, ...a.filter(Boolean));
  const done = () => { over = true; part = 1; x.remove(); addEnergy(2); if (o.make) o.make(); else kid.cleared[o.id] = today(); const won = reward(15); show(el('h2', 'goal', o.won), winnings(won), sym('go', 'play', 'Carry on', () => p.close())); cheer(p, 'done'); side.querySelector('.go').focus({ preventScroll: true }); };
  const ask = n => askOne({ p, side, talk, lead: n ? 'One more to go. Take your time.' : 'Two questions will do this job.', right() { part = (n + 1) / 2; }, then: () => n ? done() : ask(1) });
  show(el('h2', 'goal', 'Time to rest your legs'), sym('go', 'note', 'Do a dance', () => { p.close(); run({ ...o, move: nextDance(kid), how: 'Dance along with me.' }, cleared); }), sym('go also', 'book', 'Answer 2 questions', () => ask(0)));
  say(`You have done ${LIMIT} exercises, so your body needs a rest. Would you like to do a dance, or answer two questions?`); side.querySelector('.go').focus({ preventScroll: true });
}
function run(o, cleared) {
  const kid = store.kid, unit = MOVES[o.move].unit, want = target(o.move, kid), goal = EXERCISES[o.move].full.steps && want > 4 ? want - want % 4 : want, beat = pace(o.move, kid.age), total = unit === 'secs' ? goal : goal * beat;
  let way = kid.look.wheels ? 'seated' : kid.moves, turn = () => ex().beat || MOVES[o.move].beat || 3, phase = 'brief', at = 0, last = 0, reps = 0, paused = false, timer, shown = 0;
  const ex = () => EXERCISES[o.move][way], BAR = 4;                  // BAR: how long each move of a dance lasts
  let lesson = 0, since = 0, called = -1;
  const amount = () => unit === 'secs' ? (ex().beat || MOVES[o.move].beat ? `${ex().name.replace(/^a /, '').replace(/^./, x => x.toUpperCase())} for ${goal} seconds` : `Hold ${ex().name} for ${goal} seconds`) : `${goal} ${goal === 1 ? ex().name.replace(/es$|s$/, '') : ex().name}`;
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };
  const p = panel('move', () => leave()); p.setAttribute('aria-label', o.name); p.onclosed = () => { clearTimeout(timer); hush(); hushMusic(); };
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
    const pose = phase === 'won' || phase === 'ask' ? (kid.look.wheels || way === 'seated' ? { ...EXERCISES.starJumps.seated.pose(.35 + Math.sin(t * 5) * .1) } : cheering(t * .9 % 1)) : phase === 'brief' ? standing(t * .4 % 1, 'front', 0, { wheels: kid.look.wheels }) : phase === 'count' ? e.pose(0) : e.steps ? danceTo(e, phase === 'go' ? at : (since += dt), dt) : e.pose(cycle % 1, Math.floor(cycle));
    explorer(c, kid.look, pose); c.restore();
    if (phase === 'demo' && !e.steps) light(Math.min(2, Math.floor((cycle % 1) * 3)));
  });
  const big = el('div', 'big'), scene = put(el('div', 'pic'), pic, big), side = el('div', 'side'), talk = guide(p);
  const x = round('back', o.make ? 'Back' : 'Back to the map', leave, 'corner'); put(p, put(el('div', 'split'), put(scene, x), side));
  let light = () => {};
  /* a dance: which move they are on, and how far through it */
  const danceTo = (e, s) => { const m = e.steps[phase === 'go' ? Math.floor(Math.min(s, total - .01) / BAR) % e.steps.length : lesson]; return m.pose(s / m.turn % 1); };
  /* teach the moves one at a time, slowly. Any of them can be tapped to see it again */
  function teach(i, all) {
    const s = ex().steps; lesson = i; since = 0; light(i); big.className = 'big call'; big.textContent = s[i].call; say(`${all && !i ? (o.quick ? o.problem + ' ' : '') + 'Find some space, and learn the moves with me. ' : ''}${s[i].call}. ${s[i].cue}`, { caption: s[i].cue });
    if (all) later(() => phase === 'demo' && (i < s.length - 1 ? teach(i + 1, true) : (say('Now you know all four! Press I’m ready and the music will start. I will tell you when to change.', { caption: 'Press I’m ready and the music will start!' }))), (i ? 5200 : 8600));
  }
  const grown = () => sym('quiet', 'tick', 'Grown-up: mark as done', () => { const was = paused; paused = true; gate(() => { at = total; finish(true); }, () => { paused = was; }); });
  const which = () => !DANCES.includes(o.move) && el('p', 'rounds', `Exercise ${LIMIT - roundsLeft(kid) + 1} of ${LIMIT} this hour`);
  const show = (...stuff) => { side.replaceChildren(talk, ...stuff.filter(Boolean)); };

  function ways() {
    const row = el('div', 'ways'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Way of moving');
    for (const k in WAYS) { const b = el('button', k === way ? 'on' : '', WAYS[k], () => { way = k; play('tap'); phase === 'demo' ? demo() : brief(true); }); b.setAttribute('aria-pressed', k === way); row.append(b); }
    return row;
  }
  function brief(again) {
    phase = 'brief'; big.textContent = '';
    show(el('h2', 'goal', amount()), which(), ways(), sym('go', 'play', 'Show me how', demo), grown());
    say(again ? `${amount()}. ${o.how}` : `${o.problem} ${o.how}`);
  }
  function demo() {
    if (ex().steps) return lessons();
    phase = 'demo'; const list = el('ol', 'cues'), li = ex().cues.map(t => { const l = el('li', '', t); list.append(l); return l; });
    light = i => li.forEach((l, n) => l.classList.toggle('on', n === i));
    show(el('h2', 'goal', amount()), which(), list, ways(), sym('go', 'play', 'I’m ready', count), grown());
    const words = (o.quick ? `${o.problem} ` : '') + 'Find some space around you. ' + ex().cues.join(' '); say(words, { caption: 'Find some space. Stop if anything hurts.' });
  }
  function lessons() {
    phase = 'demo'; clearTimeout(timer); const list = el('div', 'moves'), b = ex().steps.map((s, i) => { const x = put(el('button', '', null, () => { play('tap'); teach(i); }), el('i', '', i + 1), put(el('span'), el('b', '', s.call), el('small', '', s.cue))); list.append(x); return x; });
    light = i => b.forEach((x, n) => x.classList.toggle('on', n === i)); show(list, sym('go', 'play', 'I’m ready', count), ways(), grown()); teach(0, true);
  }
  function count() {
    clearTimeout(timer); big.className = 'big'; called = -1; hushMusic(); phase = 'count'; at = 0; reps = 0; paused = false; let n = 3; show(el('h2', 'goal', amount()), grown());
    const next = () => { if (n) { big.textContent = n; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); play('tick'); say(String(n), { caption: 'Get ready…' }); n--; later(next, 1000); } else { big.textContent = 'Go!'; play('go'); say('Go!'); later(go, 650); } };
    next();
  }
  let bar, praised;
  function go() {
    phase = 'go'; praised = {}; big.textContent = unit === 'secs' ? goal : '0'; bar = el('i'); const pause = sym('go also', 'pause', 'Pause', () => { paused = !paused; pause.replaceChildren(...sym('', paused ? 'play' : 'pause', paused ? 'Carry on' : 'Pause').childNodes); if (ex().steps) paused ? hushMusic() : music(ex().tune, { from: at }); if (paused) say('Have a rest. Carry on when you are ready.'); });
    const meter = put(el('div', 'meter'), bar); meter.setAttribute('role', 'progressbar');
    if (ex().steps) { const row = put(el('div', 'moves now'), ...ex().steps.map((s, i) => put(el('div'), el('i', '', i + 1), put(el('span'), el('b', '', s.call), el('small', '', s.cue))))); light = i => [...row.children].forEach((x, n) => x.classList.toggle('on', n === i)); big.className = 'big call'; big.textContent = ''; show(row, meter, pause, grown()); return music(ex().tune); }
    show(el('h2', 'goal', amount()), meter, pause, grown());
  }
  function tick() {
    bar.style.transform = `scaleX(${Math.min(1, at / total)})`;
    if (ex().steps) {                                                   // call out each move as it starts, and warn them just before it changes
      const s = ex().steps, k = Math.floor(at / BAR), left = BAR - at % BAR, next = at < total - BAR && left < 1.1;
      if (k !== called && at < total) { called = k; const m = s[k % s.length]; light(k % s.length); big.textContent = m.call + '!'; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); say(m.call + '!', { caption: m.cue }); }
      scene.classList.toggle('soon', next); scene.dataset.next = next ? `Next: ${s[(k + 1) % s.length].call}` : ''; if (at >= total) { scene.classList.remove('soon'); big.className = 'big'; hushMusic(); ask(); } return;
    }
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
    if (phase === 'won') return; clearTimeout(timer); hushMusic(); scene.classList.remove('soon'); big.className = 'big'; phase = 'won'; big.textContent = ''; kid.did[o.move] = (kid.did[o.move] || 0) + goal; kid.did.moves = (kid.did.moves || 0) + 1; addEnergy(2); roundDone(kid, o.move); if (o.make) o.make(); else kid.cleared[o.id] = today(); const won = reward(20 + goal);
    x.remove(); cheer(p, 'done');
    if (o.quick) { const was = p.onclosed; p.onclosed = () => { was(); cleared(); }; show(el('h2', 'goal', o.won), winnings(won)); return later(leave, won.badges.length || won.levels ? 3200 : 2000); }
    show(el('h2', 'goal', o.won), winnings(won), sym('go', 'play', 'Carry on', leave)); cleared(); side.querySelector('.go').focus();
  }
  o.quick ? demo() : brief(); side.querySelector('.go').focus({ preventScroll: true });
}

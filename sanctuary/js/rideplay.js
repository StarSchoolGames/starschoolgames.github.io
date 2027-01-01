/* Having a go on the things from the farm shop. No points and no way to get it wrong: one big button, and something happy every time. */
import { el, put, sym, calm, rnd } from './ui.js';
import { ink, dot, blob } from './art.js';
import { game, scenery, sky, helpers } from './farmgame.js';
import { store } from './store.js';
import { RIDES, rideName, drawRide, childRider, petRider, trackAt } from './rides.js';
import { windmill, treehouse, duck } from './farmland.js';
import { say } from './voice.js';
import { play } from './sound.js';

const BOX = { ducks: [200, 150], windmill: [220, 190], tree: [190, 180] };

export function haveAGo(place, id, pet, done) {
  const name = rideName(id, place), still = calm(), pals = helpers(store.kid, place, 2, pet), box = (RIDES[id] || {}).box || BOX[id];
  const back = scenery((c, w, h) => sky(c, w, h, place, .6));
  let geo = { x: 0, y: 0, s: 1 }, n = 0, a = 0, v = 0, up = 0, step = 0, going = 0, u = .06, atTop = false, clock = 0, wave = 0;
  const hops = [0, 0, 0], vy = [0, 0, 0], us = [0, null, null], crumbs = [], ducks = [[-40, 4], [10, 20], [45, -2]].map(([x, y]) => ({ x, y, hx: x, hy: y, flip: false }));
  const kid = store.kid, child = childRider(kid, { sit: id !== 'bouncy' && id !== 'tree' && id !== 'windmill' && id !== 'ducks' }), cheer = childRider(kid, { sit: id !== 'bouncy' && id !== 'tree' && id !== 'windmill' && id !== 'ducks', up: true });
  const pets = pals.map(petRider), riders = () => [up > 0 ? cheer : child, ...pets];
  const at = (c, r, x, y, t) => { if (!r) return; c.save(); c.translate(x, y); r(c, t); c.restore(); };

  const G = game(name, place, (c, w, h, t, dt) => {
    clock = t; up = Math.max(0, up - dt); wave = Math.max(0, wave - dt); back(c, w, h);
    const s = Math.min(w / box[0], h * .94 / box[1]); geo = { x: w / 2, y: h * .93, s }; c.save(); c.translate(geo.x, geo.y); c.scale(s, s); STEP[id](dt); PIC[id](c, t, s); c.restore();
  }, done);

  /* what moves, every frame */
  const spin = dt => { a += v * dt; v *= Math.pow(.6, dt); };
  const STEP = {
    slide() { us.forEach((x, i) => { if (x == null) return; if (x > .5 || i) us[i] = x + .011 * (x > .5 ? 1.3 : .7); if (us[i] >= 1) { us[i] = i ? null : 0; if (!i) { step = 0; going = 0; play('boing'); } } }); pets.forEach((p, i) => { if (us[i + 1] == null && us[0] > .5 + i * .18 && going) us[i + 1] = .01; }); },
    bouncy(dt) { for (let i = 0; i < 3; i++) { if (hops[i] > 0 || vy[i] > 0) { hops[i] += vy[i] * dt; vy[i] -= 420 * dt; if (hops[i] <= 0) { hops[i] = 0; vy[i] = 0; } } } },
    roundabout: spin, wheel(dt) { spin(dt); const top = ((a % 6.283) + 6.283) % 6.283; const here = Math.abs(top - 3.14) < .25; if (here && !atTop && v > .05) { say('You are at the top! You can see the whole farm.'); up = 1.5; } atTop = here; },
    coaster(dt) { if (!going) return; const [, , slope] = trackAt(u); u += dt * (slope < -.15 ? .09 : slope > .15 ? .34 : .2); if (u >= 1.06) { going = 0; u = .06; play('win'); say('What a ride! Shall we go again?'); button(); } },
    ducks(dt) { for (const d of ducks) { const food = crumbs[0], tx = food ? food.x : d.hx, ty = food ? food.y : d.hy, dx = tx - d.x, dy = ty - d.y, far = Math.hypot(dx, dy); if (far > 2) { d.x += dx / far * Math.min(far, 34 * dt); d.y += dy / far * Math.min(far, 34 * dt); d.flip = dx < 0; } else if (food) { crumbs.shift(); play('pop'); } } },
    windmill: spin, tree() {}
  };
  /* what is drawn */
  const PIC = {
    slide(c, t, s) { drawRide(c, id, place, { t, scale: geo.s, riders: riders(), us }); },
    bouncy(c, t) { drawRide(c, id, place, { t, riders: riders(), hops, squash: still ? 0 : hops[0] < 6 && n ? .4 : 0 }); },
    roundabout(c, t) { drawRide(c, id, place, { t, a, riders: riders() }); },
    wheel(c, t) { drawRide(c, id, place, { t, a, riders: riders() }); },
    coaster(c, t) { drawRide(c, id, place, { t, u, riders: riders(), scale: geo.s }); },
    ducks(c, t) {
      ink(c, g => g.fill('#d9c07f', dot(0, -40, 96, 48))); ink(c, g => g.fill('#4db9df', dot(0, -40, 84, 40))); blob(c, '#8fe0ee', -20, -52, 40, 12);
      for (const f of crumbs) blob(c, '#f3dca4', f.x, f.y - 40, 3.5);
      [...ducks].sort((p, q) => p.y - q.y).forEach(d => { c.save(); c.translate(d.x, d.y - 40 + (still ? 0 : Math.sin(t * 3 + d.hx) * 1.5)); duck(c, d.flip); c.restore(); });
      at(c, up > 0 ? cheer : child, -74, 6, t); pets.forEach((p, i) => at(c, p, 62 + i * 26, 2 - i * 12, t + i));
    },
    windmill(c, t) {
      c.save(); c.scale(1.25, 1.25); windmill(c, a / .9 + (still ? 0 : t * .2)); c.restore();
      if (v > 5) for (let i = 0; i < 14; i++) { const k = (t * .5 + i * .17) % 1; blob(c, ['#ff9ec4', '#ffd84d', '#ffffff'][i % 3], -90 + k * 180, -150 + (i % 5) * 26 + Math.sin(k * 9 + i) * 12, 4, 3, k * 6); }
      at(c, up > 0 ? cheer : child, -62, 2, t); pets.forEach((p, i) => at(c, p, 50 + i * 30, 2, t + i));
    },
    tree(c, t) {
      treehouse(c); const climbed = step / 4, x = climbed < 1 ? 22 : -8, y = -climbed * 58, jump = wave > 0 && !still ? Math.abs(Math.sin(t * 9)) * 7 : 0;
      at(c, wave > 0 ? cheer : child, x, y - (climbed < 1 ? 0 : jump), t);
      pets.forEach((p, i) => climbed < 1 ? at(c, p, -44 - i * 26, 2, t + i) : at(c, p, i ? -34 : 30, -58 - jump, t + i));
      if (climbed >= 1) ink(c, g => { g.line([[-46, -70], [46, -70]], 4, '#8a5a33'); for (let k = -46; k <= 46; k += 23) g.line([[k, -70], [k, -57]], 4, '#8a5a33'); });
    }
  };

  /* the one thing to press */
  const count = () => { n++; say(String(n), { caption: `${n}!` }); };
  const push = (k, words) => { v = Math.min(k * 3.5, v + k); up = 1; play('go'); if (v > k * 2.5) say(words); else count(); };
  const DO = {
    slide: ['up', 'Climb up!', () => { if (going || step >= 4) return; step++; us[0] = step / 8; play('tip'); if (step < 4) return say(String(step), { caption: `${step}!` }); going = 1; us[0] = .51; up = 1.4; say('Four! Wheee!'); }],
    bouncy: ['up', 'Bounce!', () => { if (hops[0] > 8) return; vy[0] = 210; up = .8; play('boing'); count(); pets.forEach((p, i) => G.soon(() => { vy[i + 1] = 180; }, 140 + i * 120)); }],
    roundabout: ['bolt', 'Push!', () => push(1.6, 'Wheee! So fast!')],
    wheel: ['bolt', 'Go round!', () => { v = Math.min(1.5, v + .7); play('go'); }],
    coaster: ['play', 'Go!', () => { if (going) { up = 2; play('boing'); return say('Arms up!'); } going = 1; u = .07; play('go'); say('Here we go! Press again to put your arms up.'); button(); }],
    ducks: ['heart', 'Throw some food', () => { if (crumbs.length > 5) return say('The ducks are still munching.'); crumbs.push({ x: rnd(120) - 60, y: rnd(40) - 18 }); up = .8; play('drop'); count(); }],
    windmill: ['bolt', 'Blow!', () => { v = Math.min(9, v + 2.2); up = .6; play('splash'); say(v > 5 ? 'Whoosh! Look at it spin!' : 'Blow again!'); }],
    tree: ['up', 'Climb!', () => { if (step < 4) { step++; play('tip'); if (step < 4) say(String(step), { caption: `${step}!` }); else { say('Four! You are at the top. Give everyone a wave!'); button(); } return; } wave = 2.5; play('win'); say('Hello, farm!'); }]
  };
  function button() {
    const [pic, label, f] = DO[id], words = id === 'coaster' && going ? 'Arms up!' : id === 'tree' && step >= 4 ? 'Wave!' : label;
    G.foot_(put(el('div', 'pair'), sym('go', pic, words, f), sym('go also', 'tick', 'All done', () => G.p.close()))); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  button(); const hello = `${name}! Press ${DO[id][1].replace('!', '')}.`; say(hello); G.nudge(() => say(hello));
}

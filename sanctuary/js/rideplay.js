/* Having a go on the things from the farm shop. No points and no way to get it wrong: a big button for the main thing,
   a second one for something silly, and stars, balloons and butterflies to catch while they ride.
   STEP is what moves, PIC is what is drawn, DO is the big button and MORE is the second one. */
import { el, put, sym, icon, calm, rnd, pick, confetti } from './ui.js';
import { ink, dot, blob } from './art.js';
import { game, scenery, sky, helpers } from './farmgame.js';
import { store, save } from './store.js';
import { RIDES, rideName, drawRide, childRider, petRider, trackAt } from './rides.js';
import { CROW, crowOf, crowNo } from './funfair.js';
import { windmill, treehouse, duck, farmOf } from './farmland.js';
import { pondSwim } from './pondswim.js';
import { TUNES } from './music.js';
import { say } from './voice.js';
import { play, chime } from './sound.js';

const BOX = { ducks: [200, 150], windmill: [220, 190], tree: [190, 180] }, STAND = ['bouncy', 'tree', 'windmill', 'ducks', 'tramp', 'stage', 'crow'];
const SLIDES = [['Sitting down', 0], ['On your tummy', 1], ['Spinning round', 2], ['Arms up high', 3]];
const SPACE = [['the Moon', 'There is no wind on the Moon, so footprints stay there for a very long time.'], ['Mars', 'Mars looks red because its soil is rusty.'], ['Saturn', 'Saturn’s rings are made of ice and rock.']];
const NOTES = [['#ff6f7d', 523.3], ['#ffa23f', 587.3], ['#ffd84d', 659.3], ['#6ccb5f', 784], ['#4fb4f0', 880], ['#9a78e8', 1046.5]];
const SPY = ['the barn. It looks tiny', 'your tractor', 'the pond, all blue and sparkly', 'the fields in neat rows', 'the farm shop and its stripy roof', 'all the way to the hills', 'the gate where you came in'];

export function haveAGo(place, id, pet, done) {
  const name = rideName(id, place), still = calm(), pals = helpers(store.kid, place, 2, pet), box = (RIDES[id] || {}).box || BOX[id], kid = store.kid, F = farmOf(kid, place);
  const back = scenery((c, w, h) => sky(c, w, h, place, .6));
  let geo = { x: 0, y: 0, s: 1, w: 1, h: 1 }, n = 0, a = id === 'train' ? .9 : 0, v = 0, way = 1, up = 0, step = 0, going = 0, u = .06, atTop = false, clock = 0, wave = 0, style = 0, flip = 0, wet = 0, jet = .35, kite = 0, bell = 0, where = 0, fly = 0, pose = 0, left = 5, notes = [], auto = null, order = [0, 1, 2], caught = 0, flying = [], sparks = [];
  const hops = [0, 0, 0], vy = [0, 0, 0], us = [0, null, null], crumbs = [], ducks = [[-40, 4], [10, 20], [45, -2]].map(([x, y]) => ({ x, y, hx: x, hy: y, flip: false, hop: 0 }));
  const how = { sit: !STAND.includes(id) }, child = childRider(kid, how), cheer = childRider(kid, { ...how, up: true }), pets = pals.map(petRider);
  const turned = (r, q, y = -26) => (c, t) => { c.save(); c.translate(0, y); c.rotate(q); c.translate(0, -y); r(c, t); c.restore(); };
  const me = () => { const r = up > 0 ? cheer : child; if (id === 'slide' && us[0] > .5) return style === 1 ? turned(child, 1.25, -14) : style === 2 && !still ? turned(child, us[0] * 19, -22) : style === 3 ? cheer : r; return flip > 0 && !still ? turned(cheer, (1 - flip) * 6.283) : r; }, riders = () => { const all = [me(), ...pets]; return order.map(i => all[i]); };
  const at = (c, r, x, y, t) => { if (!r) return; c.save(); c.translate(x, y); r(c, t); c.restore(); };

  const G = game(name, place, (c, w, h, t, dt) => {
    clock = t; up = Math.max(0, up - dt); wave = Math.max(0, wave - dt); flip = Math.max(0, flip - dt * 1.25); wet = Math.max(0, wet - dt * 1.3); bell = Math.max(0, bell - dt); back(c, w, h);
    const s = Math.min(w / box[0], h * .94 / box[1]); geo = { x: w / 2, y: h * .93, s, w, h }; c.save(); c.translate(geo.x, geo.y); c.scale(s, s); STEP[id](dt); PIC[id](c, t, s); c.restore(); drift(c, w, h, t, dt);
  }, done);

  /* ---- things to catch ---- */
  const chips = el('div', 'chips'), stars = put(el('div', 'chip'), icon('star'), el('b', '', '0')), tally = put(el('div', 'chip tell'), icon('up'), el('b', '', '0')); tally.hidden = true; G.box.append(put(chips, stars, tally));
  const COL = ['#ff6f7d', '#ffd84d', '#4fb4f0', '#9a78e8', '#6ccb5f', '#ff8fb8'];
  function drift(c, w, h, t, dt) {
    if (flying.length < 3 && Math.random() < dt * .8) { const side = rnd(2), kind = id === 'rocket' && fly > 1 ? 0 : rnd(3); flying.push({ kind, x: kind === 1 ? w * (.1 + Math.random() * .8) : side ? -30 : w + 30, y: kind === 1 ? h + 40 : h * (.14 + Math.random() * .5), vx: kind === 1 ? 0 : (side ? 1 : -1) * w / (still ? 16 : 9), vy: kind === 1 ? -h / (still ? 15 : 8) : 0, col: COL[rnd(6)], ph: Math.random() * 6 }); }
    flying = flying.filter(f => { f.x += f.vx * dt; f.y += f.vy * dt; return f.x > -50 && f.x < w + 50 && f.y > -60; });
    const k = Math.max(.9, Math.min(1.35, Math.min(w, h) / 380)); for (const f of flying) { c.save(); c.translate(f.x, f.y + (still || f.kind === 1 ? 0 : Math.sin(t * 2 + f.ph) * 12)); c.scale(k, k);
      if (f.kind === 0) { c.rotate(Math.sin(t + f.ph) * .3); ink(c, g => g.fill('#ffd84d', c => { for (let i = 0; i < 10; i++) { const q = -1.571 + i * .6283, r = i % 2 ? 9 : 20; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); })); }
      if (f.kind === 1) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(6, 32, 0, 44); c.stroke(); ink(c, g => g.fill(f.col, dot(0, 0, 17, 21))); blob(c, 'rgba(255,255,255,.55)', -6, -8, 4, 6, .4); }
      if (f.kind === 2) { const q = still ? .8 : .35 + Math.abs(Math.sin(t * 9 + f.ph)) * .65; ink(c, g => { for (const s of [-1, 1]) { g.fill(f.col, dot(s * 11 * q, -7, 11 * q, 12)); g.fill(f.col, dot(s * 8 * q, 9, 8 * q, 8)); } g.line([[0, -12], [0, 13]], 4, '#55486b'); }); }
      c.restore(); }
    sparks = sparks.filter(p => (p.t += dt) < .6); for (const p of sparks) for (let i = 0; i < 7; i++) blob(c, i % 2 ? '#fff' : p.col, p.x + Math.cos(i * .9) * p.t * 90, p.y + Math.sin(i * .9) * p.t * 90, 6 * (1 - p.t / .6));
  }
  G.box.addEventListener('pointerdown', e => {
    const r = G.box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, f = flying.map(f => [f, Math.hypot(f.x - x, f.y - y)]).filter(f => f[1] < 54).sort((a, b) => a[1] - b[1])[0];
    if (f) { flying.splice(flying.indexOf(f[0]), 1); sparks.push({ x: f[0].x, y: f[0].y, t: 0, col: f[0].col }); caught++; stars.lastChild.textContent = caught; play('pop'); if (caught % 10 === 0) { confetti(G.p); play('level'); say(`You have caught ${caught}! What quick hands.`); } return; }
    const X = (x - geo.x) / geo.s, Y = (y - geo.y) / geo.s; if (id === 'ducks') { const d = ducks.find(d => Math.hypot(d.x - X, d.y - 54 - Y) < 24); if (d) { d.hop = .5; play('quack'); return say('Quack, quack!'); } if (Math.hypot(X / 84, (Y + 40) / 40) < 1) { crumbs.push({ x: X, y: Y + 40 }); play('plip'); } }
  });

  /* ---- what moves, every frame ---- */
  const spin = dt => { a += v * way * dt; v *= Math.pow(.6, dt); }, fall = pull => dt => { for (let i = 0; i < 3; i++) if (hops[i] > 0 || vy[i] > 0) { hops[i] += vy[i] * dt; vy[i] -= pull * dt; if (hops[i] <= 0) { hops[i] = 0; vy[i] = 0; } } };
  const pendulum = pull => dt => { for (let i = 0; i < 3; i++) { v -= Math.sin(a) * pull * dt / 3; a += v * dt / 3; } v *= Math.pow(.82, dt); };
  const STEP = {
    slide() { us.forEach((x, i) => { if (x == null) return; if (x > .5 || i) us[i] = x + .011 * (x > .5 ? 1.3 : .7); if (us[i] >= 1) { us[i] = i ? null : 0; if (!i) { step = 0; going = 0; play('boing'); } } }); pets.forEach((p, i) => { if (us[i + 1] == null && us[0] > .5 + i * .18 && going) us[i + 1] = .01; }); },
    bouncy: fall(420), tramp: fall(380), stage: dt => { fall(420)(dt); notes = notes.filter(x => (x.t += dt) < 1.6); }, crow: () => {},
    roundabout: spin, cups: spin, windmill: spin, wheel(dt) { spin(dt); const top = ((a % 6.283) + 6.283) % 6.283, here = Math.abs(top - 3.14) < .25; if (here && !atTop && v > .05) { say('You are at the top! You can see the whole farm.'); up = 1.5; } atTop = here; },
    swings: pendulum(7), ship: pendulum(4.2), train(dt) { a += v * dt; v *= Math.pow(.86, dt); },
    pool(dt) { for (let i = 0; i < 3; i++) if (hops[i] > 0 || vy[i] > 0) { hops[i] += vy[i] * dt; vy[i] -= 420 * dt; if (hops[i] <= 0) { hops[i] = 0; vy[i] = 0; wet = 1; play('splash'); } } jet += ((going ? 1.1 : .35) - jet) * Math.min(1, dt * 3); },
    coaster(dt) { if (!going) return; const [, , slope] = trackAt(u); u += dt * (slope < -.15 ? .09 : slope > .15 ? .34 : .2); if (u >= 1.06) { going = 0; u = .06; play('win'); say('What a ride! Shall we go again?'); button(); } },
    ducks(dt) { for (const d of ducks) { d.hop = Math.max(0, d.hop - dt); const food = crumbs[0], tx = food ? food.x : d.hx, ty = food ? food.y : d.hy, dx = tx - d.x, dy = ty - d.y, far = Math.hypot(dx, dy); if (far > 2) { d.x += dx / far * Math.min(far, 34 * dt); d.y += dy / far * Math.min(far, 34 * dt); d.flip = dx < 0; } else if (food) { crumbs.shift(); play('pop'); } } },
    rocket(dt) { if (!fly) return; const was = fly; fly += dt; if (was < 2.4 && fly >= 2.4) { const s = SPACE[where]; say(`Look, it’s ${s[0]}! ${s[1]}`); up = 3; } if (was < 9.5 && fly >= 9.5) say('Time to fly home.'); if (fly > 12) { fly = 0; left = 5; play('win'); say('A perfect landing! Where shall we fly next?'); button(); } },
    tree() {}
  };
  /* ---- what is drawn ---- */
  const ride = (o = {}) => (c, t) => drawRide(c, id, place, { t, scale: geo.s, riders: riders(), ...(typeof o === 'function' ? o(t) : o) });
  const PIC = {
    slide: ride(() => ({ us })), bouncy: ride(() => ({ hops, squash: still ? 0 : hops[0] < 6 && n ? .4 : 0 })), tramp: ride(() => ({ hops, squash: still ? 0 : hops[0] < 6 && n ? .5 : 0 })), roundabout: ride(() => ({ a })), wheel: ride(() => ({ a })), coaster: ride(() => ({ u })),
    swings: ride(() => ({ a })), ship: ride(() => ({ a })), cups: ride(() => ({ a })), train: ride(() => ({ a })), pool: ride(() => ({ hops, wet, jet })), stage: ride(() => ({ hops, notes })), crow: ride(() => ({ which: F.up.crow, pose, riders: riders() })),
    rocket(c, t) {
      const rise = fly < 2 ? fly * fly * 90 : fly < 9.8 ? 0 : 200 * Math.max(0, 1 - (fly - 9.8) / 1.9), space = fly > 1.6 && fly < 10, dark = fly > 1.1 && fly < 10.3 ? Math.min(1, (fly - 1.1) * 2, (10.3 - fly) * 2) : 0;
      if (dark) { c.save(); c.globalAlpha = dark; c.fillStyle = '#16103a'; c.fillRect(-geo.w, -geo.h * 2, geo.w * 2, geo.h * 3); for (let i = 0; i < 40; i++) { const y = -((i * 47.3 - (still ? 0 : t * 26)) % 260 + 260) % 260; blob(c, '#fff', (i * 71.7 % 340) - 170, y, 1 + i % 3 * .6); }
        const k = Math.min(1, Math.max(0, (fly - 1.8) / 1.5)), x = 62, y = -150 + (1 - k) * -90; if (where === 0) ink(c, g => { g.fill('#e9e4d4', dot(x, y, 34)); for (const [a, b, r] of [[-10, -8, 8], [12, 4, 6], [-4, 14, 5]]) g.top(c => blob(c, '#c9c2b0', x + a, y + b, r)); }); if (where === 1) ink(c, g => { g.fill('#e2703f', dot(x, y, 34)); g.top(c => { blob(c, '#c4552a', x - 8, y + 6, 17, 6, .3); blob(c, '#fff0e0', x, y - 30, 11, 4); }); }); if (where === 2) ink(c, g => { g.fill('#f2cf8a', dot(x, y, 27)); g.top(c => { c.strokeStyle = '#c99a5f'; c.lineWidth = 9; c.beginPath(); c.ellipse(x, y, 48, 12, -.3, -.5, 3.65); c.stroke(); c.strokeStyle = '#ffe9bd'; c.lineWidth = 3; c.stroke(); }); }); c.restore(); }
      c.save(); if (space) { c.translate(-18 + (still ? 0 : Math.sin(t * 1.5) * 5), -18 + (still ? 0 : Math.sin(t * 2.1) * 4)); c.rotate(.16); c.scale(.82, .82); } else c.translate(0, -rise); drawRide(c, id, place, { t, riders: riders(), fly: fly > 0, pad: !fly }); c.restore();
    },
    ducks(c, t) {
      ink(c, g => g.fill('#d9c07f', dot(0, -40, 96, 48))); ink(c, g => g.fill('#4db9df', dot(0, -40, 84, 40))); blob(c, '#8fe0ee', -20, -52, 40, 12);
      for (const f of crumbs) blob(c, '#f3dca4', f.x, f.y - 40, 3.5);
      [...ducks].sort((p, q) => p.y - q.y).forEach(d => { c.save(); c.translate(d.x, d.y - 40 + (still ? 0 : Math.sin(t * 3 + d.hx) * 1.5 - Math.sin(d.hop * 6.28) * 14)); duck(c, d.flip); c.restore(); });
      at(c, up > 0 ? cheer : child, -74, 6, t); pets.forEach((p, i) => at(c, p, 62 + i * 26, 2 - i * 12, t + i));
    },
    windmill(c, t) {
      c.save(); c.scale(1.25, 1.25); windmill(c, a / .9 + (still ? 0 : t * .2)); c.restore();
      if (v > 5) for (let i = 0; i < 14; i++) { const k = (t * .5 + i * .17) % 1; blob(c, ['#ff9ec4', '#ffd84d', '#ffffff'][i % 3], -90 + k * 180, -150 + (i % 5) * 26 + Math.sin(k * 9 + i) * 12, 4, 3, k * 6); }
      if (kite) { const s = still ? 0 : Math.sin(t * 1.6), x = -72 + s * 12, y = -96 - Math.min(40, v * 6) + Math.cos(t * 2.1) * 5; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-52, -44); c.quadraticCurveTo(-52, -70, x, y + 16); c.stroke(); ink(c, g => g.at(x, y, .2 + s * .2, () => { g.fill('#ffd84d', c => { c.moveTo(0, -20); c.lineTo(15, 0); c.lineTo(0, 20); c.lineTo(-15, 0); c.closePath(); }); g.fill('#ff6f7d', dot(0, 0, 5)); for (const k of [27, 35]) g.fill('#4fb4f0', dot(Math.sin(t * 5 + k) * 3, k, 4, 2.5)); })); }
      at(c, kite || up > 0 ? cheer : child, -62, 2, t); pets.forEach((p, i) => at(c, p, 50 + i * 30, 2, t + i));
    },
    tree(c, t) {
      treehouse(c); const climbed = step / 4, x = climbed < 1 ? 22 : -8, y = -climbed * 58, jump = wave > 0 && !still ? Math.abs(Math.sin(t * 9)) * 7 : 0;
      ink(c, g => { g.line([[44, -96], [58, -96]], 4, '#8a5a33'); g.at(56, -94, bell > 0 && !still ? Math.sin(t * 16) * .5 * bell : 0, () => { g.fill('#ffc93c', c => { c.moveTo(-9, 16); c.quadraticCurveTo(-7, 0, 0, 0); c.quadraticCurveTo(7, 0, 9, 16); c.closePath(); }); g.fill('#a5762d', dot(0, 17, 3.4)); }); });
      at(c, wave > 0 ? cheer : child, x, y - (climbed < 1 ? 0 : jump), t);
      pets.forEach((p, i) => climbed < 1 ? at(c, p, -44 - i * 26, 2, t + i) : at(c, p, i ? -34 : 30, -58 - jump, t + i));
      if (climbed >= 1) ink(c, g => { g.line([[-46, -70], [46, -70]], 4, '#8a5a33'); for (let k = -46; k <= 46; k += 23) g.line([[k, -70], [k, -57]], 4, '#8a5a33'); });
    }
  };

  /* ---- the buttons ---- how many is shown on the picture, and not said out loud */
  const count = () => { n++; tally.hidden = false; tally.lastChild.textContent = n; if (n % 10 === 0) { say(`${n}! You are really good at this.`); play('level'); } }, show = (k, pic) => { tally.hidden = false; tally.lastChild.textContent = k; };
  const push = (k, words) => { v = Math.min(k * 3.5, v + k); up = 1; play('go'); count(); if (v > k * 2.5) say(words); };
  const jump = (i, speed) => { if (hops[i] > 0 || vy[i] > 0) return; vy[i] = speed; hops[i] = .01; }, friends = speed => pets.forEach((p, i) => G.soon(() => jump(i + 1, speed), 140 + i * 120));
  const trick = speed => () => { if (hops[0] > 8) return; jump(0, speed); flip = 1; play('boing'); say(pick(['Wheee! Right over!', 'What a flip!', 'Upside down and back again!'])); friends(speed * .8); };
  const shove = (k, words) => { const d = v < -.05 || v === 0 && a >= 0 && n % 2 ? -1 : 1, most = id === 'ship' ? 2.2 : 2; v = Math.max(-most, Math.min(most, v + d * k)); up = .8; play('go'); count(); if (Math.abs(v) > most * .8) say(words); };
  const other = () => { way = -way; v = Math.max(v, 1.4); play('boing'); say('Now the other way round!'); }, toot = words => () => { play('toot'); up = 1.2; pets.forEach((p, i) => jump(i + 1, 90)); say(words); };
  const ring = k => { const [col, f] = NOTES[k]; chime(f); notes.push({ x: -75 + k * 30, t: 0, col }); jump(0, 110); up = .5; friends(100); };
  const look = (part, words) => () => { const o = crowOf(F.up.crow); o[part] = (o[part] + 1) % CROW[part]; F.up.crow = crowNo(o); save(); play('pop'); button(); say(words[o[part]]); };
  const DO = {
    slide: ['up', 'Climb up!', () => { if (going || step >= 4) return; step++; us[0] = step / 8; play('tip'); if (step < 4) return show(step); going = 1; us[0] = .51; up = 1.4; show(4); say('Wheee!'); }],
    bouncy: ['up', 'Bounce!', () => { if (hops[0] > 8) return; jump(0, 210); up = .8; play('boing'); count(); friends(180); }], tramp: ['up', 'Bounce!', () => { if (hops[0] > 8) return; jump(0, 230); up = .8; play('boing'); count(); friends(200); }],
    roundabout: ['bolt', 'Push!', () => push(1.6, 'Wheee! So fast!')], cups: ['bolt', 'Spin!', () => push(1.2, 'Round and round and round we go!')], wheel: ['bolt', 'Go round!', () => { v = Math.min(1.5, v + .7); play('go'); }],
    coaster: ['play', 'Go!', () => { if (going) { up = 2; play('boing'); return say('Arms up!'); } going = 1; u = .07; play('go'); say('Here we go! Press again to put your arms up.'); button(); }],
    ducks: ['heart', 'Feed them', () => { if (crumbs.length > 5) return say('The ducks are still munching.'); crumbs.push({ x: rnd(120) - 60, y: rnd(40) - 18 }); up = .8; play('plip'); count(); }],
    windmill: ['bolt', 'Blow!', () => { v = Math.min(9, v + 2.2); up = .6; play('splash'); say(v > 5 ? 'Whoosh! Look at it spin!' : 'Blow again!'); }],
    tree: ['up', 'Climb!', () => { if (step < 4) { step++; play('tip'); show(step); if (step === 4) { say('You are at the top. Give everyone a wave!'); button(); } return; } wave = 2.5; play('win'); say('Hello, farm!'); }],
    swings: ['bolt', 'Push!', () => shove(.9, 'So high! Can you touch the clouds?')], ship: ['bolt', 'Swing!', () => shove(.75, 'Hold on tight! What big waves!')], train: ['play', 'Go faster!', () => { v = Math.min(3, v + .8); play('chug'); up = .8; say(v > 2.4 ? 'Full speed ahead!' : 'Chuff, chuff, chuff!'); }],
    pool: ['drop', 'Jump in!', () => { if (hops[0] > 4) return; jump(0, 200); up = .9; play('boing'); count(); if (n % 3 === 0) friends(170); }],
    rocket: ['bolt', 'Count down', () => { if (fly) return; if (left > 1) { show(left); say(String(left), { caption: `${left}!` }); play('tick'); left--; return; } show(1); say('1! Blast off!'); left = 0; fly = .01; play('blast'); button(); }],
    crow: ['star', 'Change the hat', look('hat', ['A straw hat for a sunny day.', 'A wizard hat! Abracadabra.', 'A crown! Hello, your majesty.', 'A woolly hat for the snow.', 'A hat made of flowers.'])], stage: null
  };
  const MORE = {
    slide: ['turn', SLIDES[0][0], () => { style = (style + 1) % 4; play('pop'); button(); say(`${SLIDES[style][0]}! Now climb up.`); }], bouncy: ['turn', 'Do a flip', trick(280)], tramp: ['turn', 'Do a flip', trick(310)], roundabout: ['turn', 'Other way', other], cups: ['turn', 'Other way', other],
    wheel: ['scan', 'What can you see?', () => { play('scan'); up = 1; say(`I can see ${pick(SPY)}!`); }], coaster: ['note', 'Toot the horn', toot('Toot toot! Coming through!')], ducks: ['drop', 'Go for a swim', () => pondSwim(place, pet, () => G.live() && G.tune('garden'))],
    windmill: ['star', 'Fly a kite', () => { kite = kite ? 0 : 1; v = Math.max(v, 3); play('go'); button(); say(kite ? 'Up it goes! Blow hard to lift it higher.' : 'Down it comes.'); }], tree: ['note', 'Ring the bell', () => { bell = 1.6; play('bell'); say('Ding dong! Snacks are ready!'); wave = Math.max(wave, 1); }],
    swings: ['turn', 'Swap places', () => { order = [order[2], order[0], order[1]]; play('pop'); say('All change!'); }], ship: ['note', 'Shout ahoy!', toot('Ahoy there! I can see land!')], train: ['note', 'Toot toot!', toot('Toot toot! All aboard!')],
    pool: ['up', 'Big fountain', () => { going = going ? 0 : 1; play('splash'); button(); say(going ? 'Whoosh! Everybody is getting wet!' : 'The fountain is little again.'); }],
    rocket: ['star', 'Go to the Moon', () => { if (fly) { up = 2; play('boing'); return say('Wave to everyone back at the farm!'); } where = (where + 1) % 3; play('pop'); button(); say(`Let’s fly to ${SPACE[where][0]}.`); }],
    crow: ['heart', 'Change the top', look('top', ['Stripes!', 'Spots!', 'A big sunflower.', 'A rainbow top.'])],
    stage: ['note', 'Play a tune', () => { if (auto) return; const L = TUNES.fair.lead.slice(0, 24); let k = 0; say('Dance along!'); auto = 1; const go = () => { if (k >= L.length) { auto = null; return; } const m = L[k++]; if (m) { const i = [0, 1, 2, 3, 4, 5][[72, 74, 76, 79, 81, 84].reduce((b, x, j, all) => Math.abs(x - m) < Math.abs(all[b] - m) ? j : b, 0)]; ring(i); } G.soon(go, 215); }; go(); }]
  };
  function button() {
    const face = { coaster: going && 'Arms up!', tree: step >= 4 && 'Wave!', rocket: fly && 'Flying!' }, other = { slide: SLIDES[style][0], windmill: kite ? 'Bring the kite down' : 'Fly a kite', pool: going ? 'Little fountain' : 'Big fountain', rocket: fly ? 'Wave' : `Go to ${SPACE[where][0]}` };
    const first = DO[id] && sym('go', DO[id][0], face[id] || DO[id][1], DO[id][2]), [pic, words, f] = MORE[id], second = sym(first ? 'go also' : 'go', pic, other[id] || words, f), had = document.activeElement && document.activeElement.classList.contains('also');
    const third = id === 'crow' && sym('go also', 'hand', 'Silly pose', () => { pose++; play('boing'); up = 1; if (pose % 2) { const o = crowOf(F.up.crow); o.face = (o.face + 1) % CROW.face; F.up.crow = crowNo(o); save(); } say('Can you do this pose too?'); });
    const keys = id === 'stage' && put(el('div', 'keys'), ...NOTES.map(([col], i) => { const b = el('button', '', String(i + 1)); b.style.background = col; b.setAttribute('aria-label', `Chime bar ${i + 1}`); b.onpointerdown = e => { e.preventDefault(); ring(i); count(); }; b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); ring(i); count(); } }; return b; }));
    G.foot_(keys, put(el('div', 'pair three'), first, second, third, sym('go also quiet-go', 'tick', 'All done', () => G.p.close()))); (had ? second : first || second).focus({ preventScroll: true });
  }
  button(); if (id !== 'stage') G.tune(id === 'ducks' || id === 'crow' ? 'garden' : 'fair');
  const hello = id === 'stage' ? 'The music stage! Tap the coloured bars to play a tune, and your pets will dance.' : id === 'crow' ? 'Your scarecrow would like some new clothes. Press Change the hat.' : id === 'ducks' ? 'The duck pond! Feed the ducks, or go for a swim and look for treasure.' : `${name}! Press ${DO[id][1].replace('!', '')}.`; say(hello); G.nudge(() => say(caught ? hello : 'You can tap the stars, balloons and butterflies to catch them, too.'));
}

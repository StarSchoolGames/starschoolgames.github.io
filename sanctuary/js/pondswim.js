/* Swimming in the pond: dive under, look behind the weeds and stones, and see what is hiding.
   Found things are kept in kid.farm.pond, { id: how many }, and shown beside what came out of the mud. */
import { el, put, sym, stage as canvas, icon, calm, shuffle, rnd, confetti } from './ui.js';
import { ink, dot, blob, explorer, INK } from './art.js';
import { P } from './pets.js';
import { game, scenery, helpers, petAt } from './farmgame.js';
import { barnOf } from './farmland.js';
import { doExercise } from './exercise.js';
import { store, save } from './store.js';
import { say } from './voice.js';
import { play } from './sound.js';

const gold = '#ffc93c';
/* rich: treasure. The rest really do live in ponds. About 40 wide, middle at 0,0 */
export const POND = {
  coins: { name: 'Gold coins', rich: 1, fact: 'Gold never goes rusty, even after hundreds of years in the water.', draw(g) { for (const [x, y] of [[-9, 8], [9, 8], [0, -4]]) { g.fill(gold, dot(x, y, 10)); g.top(c => { c.strokeStyle = '#b57f0b'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 6, 0, 7); c.stroke(); }); } } },
  chest: { name: 'Treasure chest', rich: 1, fact: 'It is full of shiny stones. I wonder who left it here?', draw(g) { g.fill('#9a5f34', c => c.roundRect(-19, -2, 38, 19, 3)); for (const [x, y, k] of [[-10, -5, '#ff6f7d'], [0, -8, gold], [10, -5, '#4fb4f0']]) g.fill(k, dot(x, y, 6)); g.fill('#b9773a', P('M-20 -8 C-20 -24 20 -24 20 -8 L16 -12 C12 -18 -12 -18 -16 -12Z')); g.fill(gold, c => c.rect(-4, 1, 8, 9)); } },
  crown: { name: 'Lost crown', rich: 1, fact: 'Somebody important has been very careless.', draw(g) { g.fill(gold, P('M-18 13 L-20 -12 L-9 0 L0 -17 L9 0 L20 -12 L18 13Z')); for (const [x, k] of [[-10, '#ff6f7d'], [0, '#4fb4f0'], [10, '#6ccb5f']]) g.fill(k, dot(x, 7, 3.4)); } },
  ring: { name: 'Sparkly ring', rich: 1, fact: 'Diamonds are the hardest stones in nature.', draw(g) { g.top(c => { c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.arc(0, 6, 11, 0, 7); c.stroke(); c.strokeStyle = gold; c.lineWidth = 5.5; c.stroke(); }); g.fill('#bff0ff', P('M-9 -10 L-5 -17 L5 -17 L9 -10 L0 0Z')); } },
  key: { name: 'Rusty key', rich: 1, fact: 'Iron goes rusty when it is wet. What could this open?', draw(g) { g.line([[-4, 0], [18, 0]], 6, '#c9763a'); g.line([[12, 0], [12, 8]], 5, '#c9763a'); g.line([[18, 0], [18, 8]], 5, '#c9763a'); g.fill('#c9763a', dot(-9, 0, 10)); g.top(c => blob(c, '#2a6f8f', -9, 0, 4)); } },
  bottle: { name: 'Message in a bottle', rich: 1, fact: 'The message says: hello from a duck!', draw(g) { g.at(0, 0, .5, () => { g.fill('#9fe0b5', P('M-9 18 L-9 -4 Q-8 -10 -4 -12 L-4 -19 L4 -19 L4 -12 Q8 -10 9 -4 L9 18Z')); g.fill('#a5683d', c => c.rect(-4, -23, 8, 6)); g.fill('#fff6d8', c => c.rect(-4, -4, 8, 18)); }); } },
  boat: { name: 'Toy boat', rich: 1, fact: 'Boats float because they are full of air. This one sprang a leak.', draw(g) { g.line([[0, 4], [0, -19]], 3, '#8a5a33'); g.fill('#fff', P('M2 -18 L16 1 L2 1Z')); g.fill('#ff6f7d', P('M-19 4 L19 4 L12 15 L-12 15Z')); } },
  boot: { name: 'Old welly', rich: 1, fact: 'No treasure here, but a snail has moved in.', draw(g) { g.fill('#58ab48', P('M-10 -18 L5 -18 L5 3 Q18 4 18 15 L-10 15Z')); g.fill('#fff0cf', dot(-3, -18, 8, 3.4)); g.fill('#ffa23f', dot(8, -3, 6)); } },
  frog: { name: 'Frog', fact: 'Frogs can breathe through their skin under the water.', draw(g) { g.fill('#6cbf55', dot(0, 5, 16, 11)); for (const s of [-1, 1]) { g.fill('#6cbf55', dot(s * 15, 11, 8, 4)); g.fill('#6cbf55', dot(s * 8, -7, 6)); g.top(c => { blob(c, '#fff', s * 8, -8, 3.6); blob(c, INK, s * 8, -8, 2); }); } g.top(c => { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 1, 8, .4, 2.74); c.stroke(); }); } },
  newt: { name: 'Newt', fact: 'If a newt loses a leg, it can grow a new one.', draw(g) { g.line([[-20, 9], [-12, 2], [0, 2], [10, -3]], 8, '#a5703d'); for (const [x, y] of [[-6, 11], [6, 8], [-8, -7], [5, -10]]) g.line([[x * .6, 1], [x, y]], 3.5, '#a5703d'); g.fill('#a5703d', dot(14, -5, 7, 6)); g.top(c => { blob(c, INK, 16, -7, 1.7); for (const x of [-12, -4, 4]) blob(c, '#ffa23f', x, 2, 2); }); } },
  nymph: { name: 'Baby dragonfly', fact: 'Baby dragonflies live under the water until they are ready to fly.', draw(g) { for (const s of [-1, 1]) for (const y of [-6, 1, 7]) g.line([[0, y], [s * 15, y + 5]], 3, '#8f7a3a'); g.fill('#b59a4a', dot(0, 5, 7, 14)); g.fill('#b59a4a', dot(0, -12, 8, 7)); g.top(c => { blob(c, INK, -5, -13, 2.6); blob(c, INK, 5, -13, 2.6); }); } },
  snail: { name: 'Pond snail', fact: 'Pond snails help to clean the pond by nibbling the slime.', draw(g) { g.fill('#d9b37a', P('M-20 13 Q-12 3 4 5 L16 5 Q22 -2 20 12Z')); g.fill('#a5683d', dot(-3, -2, 13)); g.top(c => { c.strokeStyle = '#6e3f1e'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 22; i++) { const q = i * .5, r = 11 - i * .48; c.lineTo(-3 + Math.cos(q) * r, -2 + Math.sin(q) * r); } c.stroke(); blob(c, INK, 18, 3, 1.6); }); } },
  tadpole: { name: 'Tadpoles', fact: 'Tadpoles grow legs, lose their tails and turn into frogs.', draw(g) { for (const [x, y, k] of [[-6, -9, 1], [8, 2, .9], [-8, 11, .8]]) { g.line([[x, y], [x - 9, y + 2], [x - 16 * k, y - 2]], 3.4, '#4a3b57'); g.fill('#4a3b57', dot(x + 3, y, 7 * k, 6 * k)); g.top(c => blob(c, '#fff', x + 5, y - 2, 1.5)); } } },
  mussel: { name: 'Swan mussel', fact: 'A mussel cleans the water while it is eating.', draw(g) { g.fill('#6f5a4a', P('M-19 4 C-14 -16 14 -16 19 2 C10 16 -12 15 -19 4Z')); g.top(c => { c.strokeStyle = '#a5907a'; c.lineWidth = 2; for (const r of [5, 9, 13]) { c.beginPath(); c.ellipse(-4, 5, r, r * .7, 0, 3.3, 6); c.stroke(); } }); } }
};
export const drawPond = (c, id, dark) => dark ? ink(c, g => { g.fill('#2a5f8f', dot(0, 0, 17)); g.top(c => { c.fillStyle = '#bfe3f5'; c.font = '400 22px "Titan One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 1); }); }) : ink(c, g => POND[id].draw(g), 2);
const treasure = have => { const some = list => { const fresh = shuffle(list.filter(i => !have[i])), old = shuffle(list.filter(i => have[i])); return [...fresh, ...old]; }, all = Object.keys(POND), rich = some(all.filter(i => POND[i].rich)), live = some(all.filter(i => !POND[i].rich)); return shuffle([...rich.slice(0, 3), ...live.slice(0, 2)]); };
/* where things hide, as a part of the width and height, and what is in front of them */
const HIDE = [[.14, .86, 'weed'], [.38, .9, 'rock'], [.63, .84, 'log'], [.87, .9, 'weed'], [.5, .6, 'lily']];

export function pondSwim(place, pet, done) {
  const kid = store.kid, B = barnOf(kid), still = calm(); B.pond = B.pond || {}; let things = [], me = { x: .5, y: .3, tx: .5, ty: .3, flip: 1, go: null, kick: 0 }, phase = 'dive', shown = null, got = 0, size = [1, 1];
  const pals = helpers(kid, place, 1, pet), back = scenery((c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fe8f2'); g.addColorStop(.25, '#4fc0de'); g.addColorStop(1, '#1d6f9e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.13)'; for (const x of [.1, .36, .7]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * (x + .09), 0); c.lineTo(w * (x - .06), h); c.lineTo(w * (x - .24), h); c.fill(); }
    c.fillStyle = '#c9ab70'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .88); c.quadraticCurveTo(w * .25, h * .8, w * .5, h * .9); c.quadraticCurveTo(w * .75, h * .97, w, h * .86); c.lineTo(w, h); c.fill(); for (let i = 0; i < 26; i++) blob(c, i % 3 ? '#b59459' : '#e9d596', w * (i * .137 % 1), h * (.93 + i * .029 % .07), 5, 3);
  });
  const cover = (c, kind, k, open, t) => {
    c.save(); c.scale(k, k); const s = still ? 0 : Math.sin(t * 1.4) * 5, o = open * 34;
    if (kind === 'weed') ink(c, g => { for (const [x, h, d] of [[-24, 62, -1], [-10, 84, -1], [4, 70, 1], [18, 88, 1], [30, 56, 1]]) g.line([[x + d * o * .5, 24], [x + 6 + d * o + s * .4, 24 - h * .5], [x - 5 + d * o * 1.3 + s, 24 - h]], 9, x % 4 ? '#3fa05a' : '#58bb62'); });
    if (kind === 'rock') ink(c, g => g.at(o * 1.5, -o * .3, o * .02, () => { g.fill('#8e8a9f', P('M-38 24 L-34 -6 L-14 -28 L16 -24 L36 -2 L38 24Z')); g.top(c => { blob(c, '#b5b1c4', -8, -12, 13, 7, -.3); blob(c, '#6cbf55', 14, -18, 12, 5, .3); }); }));
    if (kind === 'log') ink(c, g => g.at(0, -o, -o * .012, () => { g.line([[-44, 10], [44, 4]], 30, '#8a5a33'); g.fill('#e0b27a', dot(46, 4, 9, 15)); g.top(c => { c.strokeStyle = '#a5683d'; c.lineWidth = 3; c.beginPath(); c.arc(46, 4, 5, 0, 7); c.stroke(); blob(c, '#58bb62', -20, -7, 14, 5); }); }));
    if (kind === 'lily') ink(c, g => { g.line([[0, -140 - o], [6 + s, -60 - o], [0, -14 - o]], 5, '#3fa05a'); for (const [x, y, r] of [[-22 - o * .6, -2, 24], [22 + o * .6, 2, 24], [0, 10 + o * .5, 20]]) g.fill('#58bb62', dot(x, y, r, r * .6)); });
    c.restore();
  };
  const swimmer = (c, t) => { const q = t * (me.kick > 0 ? 7 : 2.4), k = Math.sin(q) * 6, r = q * .7, arm = d => [[17, -30], [17 + Math.cos(r + d) * 13, -30 + Math.sin(r + d) * 9], [22 + Math.cos(r + d) * 23, -30 + Math.sin(r + d) * 15]]; c.save(); c.translate(-8, 30); explorer(c, kid.look, { view: 'side', flat: true, neck: [19, -30], hip: [-15, -28], head: [39, -36], tilt: -.05, toe: [-5, 1], legs: [[[-15, -28], [-28, -27 + k * .5], [-42, -27 + k]], [[-15, -28], [-28, -27 - k * .5], [-42, -27 - k]]], arms: [arm(0), arm(3.14)] });
    c.translate(39, -36); ink(c, g => { g.fill('#ff6f7d', c => c.roundRect(1, -8, 20, 15, 6)); g.fill('#dff8ff', c => c.roundRect(4, -5, 14, 9, 4)); g.line([[2, -1], [-22, -3]], 3, '#ff6f7d'); }); c.restore(); };
  const fish = Array.from({ length: 4 }, (_, i) => ({ y: .2 + i * .15, v: (i % 2 ? 1 : -1) * (.05 + i * .012), col: ['#ffa23f', '#ffe27a', '#ff8fb8', '#b9f3f7'][i], x: i * .27 }));
  const G = game('Pond swim', place, (c, w, h, t, dt) => {
    size = [w, h]; back(c, w, h); const k = Math.max(.8, Math.min(w / 560, h / 400)) * 1.05;
    for (let i = 0; i < 2; i++) { const x = (still ? .3 + i * .4 : (t * .03 + i * .5) % 1.2 - .1) * w; ink(c, g => { g.fill('#fff6d8', dot(x, 2, 34 * k, 16 * k)); for (const s of [-1, 1]) g.line([[x + s * 9 * k, 14 * k], [x + (s * 9 + (still ? 0 : Math.sin(t * 6 + s) * 7)) * k, 30 * k]], 5 * k, '#ffa23f'); }); }
    for (const f of fish) { if (!still) f.x = (f.x + f.v * dt + 1.2) % 1.2; c.save(); c.translate((f.x - .1) * w, h * f.y + (still ? 0 : Math.sin(t * 1.5 + f.y * 20) * 8)); c.scale((f.v > 0 ? 1 : -1) * k * .8, k * .8); ink(c, g => { g.fill(f.col, P('M-14 0 L-28 -10 L-28 10Z')); g.fill(f.col, dot(0, 0, 18, 10)); g.top(c => blob(c, INK, 9, -2, 2)); }); c.restore(); }
    things.forEach((o, i) => { const x = o.x * w, y = o.y * h; o.open += ((o.found ? 1 : 0) - o.open) * Math.min(1, dt * 4); if (o.open > .05) { c.save(); c.translate(x, y - o.open * 14); c.scale(k * 1.25 * o.open, k * 1.25 * o.open); blob(c, 'rgba(255,240,150,.4)', 0, 0, 30); drawPond(c, o.id); c.restore(); } c.save(); c.translate(x, y); cover(c, o.kind, k, o.open, t + i); c.restore(); if (!o.found && !still && Math.sin(t * 1.3 + i * 1.9) > .93) blob(c, '#fffbe0', x + Math.sin(i * 7) * 18, y - 20, 5 * k); });
    const dx = me.tx - me.x, dy = me.ty - me.y, d = Math.hypot(dx * w, dy * h), v = Math.min(d, 260 * k * dt); me.kick = d > 4 ? .3 : Math.max(0, me.kick - dt); if (d > 2) { me.x += dx * w / d * v / w; me.y += dy * h / d * v / h; if (Math.abs(dx * w) > 4) me.flip = Math.sign(dx); } else if (me.go) { const o = me.go; me.go = null; reveal(o); }
    pals.forEach((id, i) => petAt(c, id, (me.x - me.flip * .13) * w, me.y * h + 34 * k + (still ? 0 : Math.sin(t * 2) * 5), .72 * k, t, { flip: me.flip < 0 }));
    c.save(); c.translate(me.x * w, me.y * h + (still ? 0 : Math.sin(t * 2) * 4)); c.scale(me.flip * k, k); swimmer(c, t); c.restore();
    if (!still) for (let i = 0; i < 9; i++) { const q = (t * .3 + i * .21) % 1; c.strokeStyle = `rgba(255,255,255,${.8 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.arc((i < 3 ? me.x + me.flip * .06 + Math.sin(i * 9 + t) * .012 : i * .137 % 1) * w, (i < 3 ? me.y * h - q * h * .3 : h * (1 - q)), 3 + i % 3 * 2, 0, 7); c.stroke(); }
    if (shown) { const q = Math.min(1, shown.t += dt * 3), s = Math.min(w, h) / 150 * q; c.fillStyle = `rgba(13,40,80,${.5 * q})`; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * .46); blob(c, 'rgba(255,240,150,.4)', 0, 0, 44 * s); c.scale(s * 1.5, s * 1.5); drawPond(c, shown.id); c.restore(); }
  }, () => done && done());

  const chip = put(el('div', 'chip'), icon('star'), el('b', '', '0 of 5')), spots = el('div', 'spots'); G.box.append(put(el('div', 'chips'), chip), spots);
  spots.addEventListener('pointerdown', e => { if (phase !== 'swim' || e.target !== spots) return; const r = spots.getBoundingClientRect(); me.go = null; me.tx = Math.min(.95, Math.max(.05, (e.clientX - r.left) / r.width)); me.ty = Math.min(.9, Math.max(.16, (e.clientY - r.top) / r.height)); });
  function begin() {
    phase = 'swim'; got = 0; chip.lastChild.textContent = '0 of 5'; shown = null; G.tune('garden'); const ids = treasure(B.pond); things = HIDE.map(([x, y, kind], i) => ({ x, y, kind, id: ids[i], open: 0, found: false })); spots.replaceChildren();
    things.forEach((o, i) => { const b = el('button', '', null, () => { if (phase !== 'swim') return; if (o.found) return; play('tap'); me.go = o; me.tx = o.x + (o.x > .5 ? -.07 : .07); me.ty = o.y - .1; }); b.setAttribute('aria-label', `Look behind the ${{ weed: 'pond weed', rock: 'rock', log: 'log', lily: 'lily leaves' }[o.kind]}`); b.style.left = o.x * 100 + '%'; b.style.top = o.y * 100 + '%'; spots.append(b); o.b = b; });
    G.foot_(el('p', 'say', 'Tap the weeds, the rock, the log and the leaves. What is hiding there?')); const words = 'Five things are hiding in the pond. Tap somewhere to swim there and have a look.'; say(words); G.nudge(() => say(got ? `${5 - got} more to find. Look for a twinkle.` : words));
  }
  function reveal(o) {
    if (o.found) return; o.found = true; o.b.remove(); got++; chip.lastChild.textContent = `${got} of 5`; const M = POND[o.id], fresh = !B.pond[o.id]; B.pond[o.id] = (B.pond[o.id] || 0) + 1; save(); play(M.rich ? 'level' : 'pop'); phase = 'look'; G.nudge(null);
    G.soon(() => { shown = { id: o.id, t: 0 }; if (fresh) confetti(G.p); G.foot_(el('h2', 'askline', M.name), put(el('div', 'pair'), el('p', 'fact', M.fact), sym('go', 'play', got < 5 ? 'Keep swimming' : 'Finish', () => { shown = null; if (got < 5) { phase = 'swim'; G.foot_(el('p', 'say', `${5 - got} more to find.`)); me.ty = Math.max(.25, me.y - .2); me.tx = me.x; say(`${5 - got} more to find.`); G.nudge(() => say('Tap a hiding place to swim there.')); } else over(); }))); say(`${M.name}! ${M.fact}`); G.foot.querySelector('.go').focus({ preventScroll: true }); }, 650);
  }
  function over() {
    phase = 'done'; spots.replaceChildren(); const n = Object.keys(B.pond).length, all = Object.keys(POND).length; play('win'); confetti(G.p);
    G.foot_(el('h2', 'askline', `You found ${n} of the ${all} pond secrets`), put(el('div', 'pair'), sym('go', 'drop', 'Dive again', begin), sym('go also', 'tick', 'Climb out', () => G.p.close()))); say(`What a swim! You know ${n} of the ${all} pond secrets. ${n < all ? 'Dive again to look for more.' : 'That is every single one!'} And remember, in a real pond, only ever swim with a grown-up.`); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  const dive = () => doExercise({ quick: 1, make() {}, id: 'swim', move: 'swims', place, name: 'Pond swim', problem: 'Goggles on! Show me your best swimming arms.', how: 'Every stroke takes you deeper.', won: 'Splash! In you go!', pic(c, d, t) { ink(c, g => g.fill('#d9c07f', dot(0, -12, 62, 26))); ink(c, g => g.fill('#4db9df', dot(0, -12, 53, 20))); blob(c, '#8fe0ee', -12, -18, 24, 6); c.save(); c.translate(6, -22 - Math.sin(t * 2) * 2); c.scale(.5 + d * .5, .5 + d * .5); drawPond(c, 'coins'); c.restore(); } }, begin);
  G.foot_(sym('go', 'drop', 'Jump in', dive)); dive();
}

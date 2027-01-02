/* The pet care hut: work out what a pet needs, pick the right thing for the job, then rub, brush or mend until it feels better. */
import { el, put, sym, calm, pick, rnd, shuffle } from './ui.js';
import { ink, dot, blob, shadow } from './art.js';
import { P } from './pets.js';
import { game, level, learned, jobDone, scenery, sky, helpers, petAt, picture } from './farmgame.js';
import { barnOf } from './farmland.js';
import { crateWon } from './harvest.js';
import { byId, CREATURES } from './creatures.js';
import { doExercise } from './exercise.js';
import { store, save } from './store.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';

/* need: what is wrong. clue: a harder way to ask, for children who can read. do_: what the rubbing button says */
export const CARE = {
  sponge: { name: 'sponge', need: n => `${n} is covered in mud! What do we need to wash it off?`, clue: 'This is full of tiny holes, so it soaks up lots of soapy water.', hint: 'Look for something soft and bubbly.', do_: 'Scrub', job: 'Rub the mud to wash it off.', done: 'All clean!', draw(g) { g.fill('#ffd84d', c => c.roundRect(-18, -9, 36, 22, 7)); g.top(c => { for (const [x, y] of [[-10, 0], [-2, 6], [6, -2], [12, 6]]) blob(c, '#e0a92c', x, y, 2.4); }); for (const [x, y, r] of [[-10, -12, 6], [0, -15, 7], [9, -11, 5]]) g.fill('#eafaff', dot(x, y, r)); } },
  brush: { name: 'brush', need: n => `${n} is all tangled! What do we need to make it smooth?`, clue: 'This has lots of bristles, to get rid of tangles.', hint: 'Look for something with lots of bristles.', do_: 'Brush', job: 'Rub the tangles to brush them out.', done: 'So smooth and shiny!', draw(g) { for (let x = -16; x < 8; x += 5) g.line([[x, 2], [x, 15]], 2.6, '#fff6d8'); g.fill('#9a78e8', c => c.roundRect(-20, -8, 30, 12, 6)); g.line([[8, -3], [20, -7]], 8, '#9a78e8'); } },
  plaster: { name: 'plaster', need: n => `${n} has a little scratch. What do we need to cover it?`, clue: 'This keeps dirt out of a scratch while it gets better.', hint: 'Look for something sticky that covers a scratch.', do_: 'Put it on', job: 'Tap the sore places to cover them up.', done: 'All better!', draw(g) { g.at(0, 0, -.5, () => { g.fill('#f2b98a', c => c.roundRect(-20, -8, 40, 16, 8)); g.fill('#ffe3c9', c => c.rect(-7, -8, 14, 16)); g.top(c => { for (const x of [-14, 14]) for (const y of [-3, 3]) blob(c, '#c98a5a', x, y, 1.3); }); }); } },
  toothbrush: { name: 'toothbrush', draw(g) { g.at(0, 0, -.5, () => { g.line([[-20, 3], [18, 3]], 6, '#4fb4f0'); g.fill('#fff', c => c.rect(6, -7, 14, 8)); g.fill('#9fe8d0', dot(13, -9, 7, 3)); }); } },
  blanket: { name: 'blanket', need: n => `${n} is a bit chilly after its bath. What do we need to keep it warm?`, clue: 'This is soft and warm, and you might have one on your bed.', hint: 'Look for something soft to snuggle under.', do_: 'Tuck in', job: 'Tap all round to tuck the blanket in.', done: 'Warm as toast!', draw(g) { g.fill('#ff8fb8', P('M-19 -12 L19 -12 L19 14 L-19 14Z')); g.top(c => { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); P('M-19 -3 L19 -3 M-19 6 L19 6 M-7 -12 L-7 14 M7 -12 L7 14')(c); c.stroke(); }); } },
  hammer: { name: 'hammer', draw(g) { g.line([[-12, 16], [6, -6]], 6, '#c98242'); g.at(8, -9, .7, () => g.fill('#8d86a8', c => c.roundRect(-14, -6, 28, 12, 3))); } }
};
/* true things about looking after animals, for children who can read. right answer first */
const ASK = [
  ['What do all animals need every day?', 'Food and water', ['Sweets and crisps', 'A new toy'], 'Think about what you could not do without.'], ['Why do we wash our hands after stroking animals?', 'To wash germs away', ['To make them cold', 'To make them soft'], 'They are too small to see.'],
  ['Who helps when an animal is poorly?', 'A vet', ['A baker', 'A pilot'], 'It is a doctor just for animals.'], ['A dog is panting on a hot day. What does it need?', 'Shade and water', ['A woolly jumper', 'A long run'], 'Panting helps a dog cool down.'], ['How should you stroke a new pet?', 'Gently and calmly', ['As fast as you can', 'While it is eating'], 'Loud, quick things can be scary.'], ['Why do many animals have thick fur in winter?', 'It keeps them warm', ['It makes them faster', 'It helps them see'], 'Think about why you wear a coat.']
];
const SPOTS = [[-15, -18], [15, -20], [0, -36], [-13, -50], [14, -48], [1, -12]];

export function petCare(place, pet, done) {
  const kid = store.kid, B = barnOf(kid), at = level(kid, 'science'), still = calm(), id = helpers(kid, place, 1)[0] || CREATURES.find(k => k.place === place).id, name = byId[id].name, needs = ['sponge', pick(['brush', 'plaster', 'blanket'])];
  let k = 0, slips = 0, over = false, phase = 'pick', spots = [], geo = { x: 0, y: 0, s: 1 }, sparks = [], happy = 0, hand = null, last = 0; const back = scenery((c, w, h) => { sky(c, w, h, place, .55); });
  const mark = (c, tool, s, n) => { c.save(); c.globalAlpha = Math.max(0, Math.min(1, s.a)); if (tool === 'sponge') ink(c, g => { g.fill('#7a4a2c', dot(0, 0, 9 + n % 3, 7 + n % 2)); g.fill('#7a4a2c', dot(7, 3, 5)); }, 1.4); if (tool === 'brush') { c.strokeStyle = '#55486b'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 26; i++) { const q = i * .7; c.lineTo(Math.cos(q) * (2 + i * .28), Math.sin(q * 1.2) * (2 + i * .25)); } c.stroke(); } if (tool === 'plaster') { c.scale(.6, .6); c.strokeStyle = '#d9776f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); P('M-7 -4 L5 4 M-4 -7 L8 1 M-8 1 L2 7')(c); c.stroke(); } if (tool === 'blanket') { c.strokeStyle = '#2f8fd0'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); P('M-6 -7 Q0 -11 0 -5 Q0 1 6 -3 M-6 3 Q0 -1 0 5 Q0 11 6 7')(c); c.stroke(); } c.restore(); if (tool === 'plaster' && s.a <= 0) { c.save(); c.scale(.5, .5); ink(c, g => CARE.plaster.draw(g)); c.restore(); } };
  const G = game('Pet care', place, (c, w, h, t, dt) => {
    back(c, w, h); const s = Math.min(w / 150, h / 112); geo = { x: w / 2, y: h * .9, s: s * 1.15 }; happy = Math.max(0, happy - dt);
    c.save(); c.translate(w / 2, h * .9); c.scale(s, s); shadow(c, 0, 2, 54); ink(c, g => { g.fill('#8fd6c8', c => c.roundRect(-50, -6, 100, 14, 7)); }); c.restore();
    const hop = happy && !still ? Math.abs(Math.sin(t * 9)) * 9 * s : 0; c.save(); c.translate(w / 2, h * .9 - 4 * s - hop); c.scale(geo.s, geo.s); petAt(c, id, 0, 0, 1, t); c.restore(); c.save(); c.translate(w / 2, h * .9 - 4 * s - hop); c.scale(geo.s, geo.s); if (needs[k] === 'blanket' && spots.length) { const f = spots.filter(q => q.a <= 0).length / spots.length; if (f) { c.save(); c.globalAlpha = Math.min(1, .35 + f * .65); c.translate(0, -13); c.scale(1.75, .95 * (.5 + f * .5)); ink(c, g => CARE.blanket.draw(g), 1.6); c.restore(); } } spots.forEach((q, n) => { c.save(); c.translate(q.x, q.y); mark(c, needs[k], q, n); c.restore(); }); c.restore();
    sparks = sparks.filter(p => (p.t += dt) < .9); for (const p of sparks) { const f = p.t / .9, tool = needs[k]; if (tool === 'sponge') { c.globalAlpha = 1 - f; ink(c, g => g.fill('#f2fcff', dot(p.x + p.a * f * 40, p.y - f * 50, p.r)), 1.4); c.globalAlpha = 1; } else { c.save(); c.translate(p.x + p.a * f * 40, p.y - f * 36); c.fillStyle = `rgba(255,232,120,${1 - f})`; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785, r = i % 2 ? 3 : 10; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); c.restore(); } }
    if (phase === 'rub' && hand) { c.save(); c.translate(hand[0], hand[1]); c.scale(s * .8, s * .8); ink(c, g => CARE[needs[k]].draw(g)); c.restore(); } if (happy) for (let i = 0; i < 4; i++) { const f = (t * .7 + i * .25) % 1; c.save(); c.translate(w / 2 + (i - 1.5) * 34 * s, h * .42 - f * 40 * s); c.scale(s * .5, s * .5); c.globalAlpha = 1 - f; ink(c, g => g.fill('#ff6f91', P('M0 17 C-24 2 -18 -17 -8 -15 C-3 -14 0 -9 0 -7 C0 -9 3 -14 8 -15 C18 -17 24 2 0 17Z'))); c.restore(); }
  }, () => done(over));
  const puff = (x, y) => { for (let i = 0; i < 4; i++) sparks.push({ x: x + rnd(20) - 10, y: y + rnd(16) - 8, a: Math.random() * 2 - 1, r: 5 + rnd(7), t: 0 }); if (sparks.length > 40) sparks.splice(0, 12); };
  const where = e => { const r = G.box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  /* rubbing. Each place needs a few rubs. There is a button too, for anyone who can't rub */
  const clean = (q, by) => { if (q.a <= 0) return; q.a -= by; const x = geo.x + q.x * geo.s, y = geo.y + q.y * geo.s; puff(x, y); const now = performance.now(); if (now - last > 130) { last = now; play(['plaster', 'blanket'].includes(needs[k]) ? 'pop' : 'scrub'); } if (spots.every(q => q.a <= 0)) better(); };
  const rub = e => { if (phase !== 'rub') return; const [x, y] = hand = where(e); if (e.type === 'pointermove' && !e.buttons && e.pointerType !== 'touch') return; for (const q of spots) if (Math.hypot(geo.x + q.x * geo.s - x, geo.y + q.y * geo.s - y) < 17 * geo.s) { clean(q, ['plaster', 'blanket'].includes(needs[k]) ? e.type === 'pointerdown' ? 1.1 : 0 : e.type === 'pointerdown' ? .3 : .12); if (phase !== 'rub') return; } };
  G.box.style.touchAction = 'none'; G.box.addEventListener('pointerdown', rub); G.box.addEventListener('pointermove', rub);
  function choose() {
    phase = 'pick'; const tool = needs[k], T = CARE[tool], hard = at >= 7, n = { plaster: 2, blanket: 4 }[tool] || SPOTS.length; spots = (tool === 'blanket' ? [[-26, -28], [26, -28], [-22, -8], [22, -8]] : SPOTS.slice(0, n)).map(([x, y]) => ({ x, y, a: 1 }));
    const all = shuffle([tool, ...shuffle(Object.keys(CARE).filter(x => x !== tool)).slice(0, at <= 4 ? 2 : 3)]), words = hard ? `${name} needs some help. ${T.clue} What is it?` : T.need(name);
    G.foot_(el('h2', 'askline', hard ? T.clue : 'What do we need?'), put(el('div', 'stones'), ...all.map(x => { const b = picture(c => ink(c, g => CARE[x].draw(g)), CARE[x].name, () => { if (x === tool) { play('right'); G.foot_(); G.nudge(null); say(`Yes, the ${T.name}! ${T.job}`); return G.soon(start, 500); } slips++; b.disabled = true; b.classList.add('gone'); play('nearly'); say(`Not the ${CARE[x].name}. ${T.hint}`); }); return b; }))); say(words); G.nudge(() => say(words));
  }
  function start() { const T = CARE[needs[k]]; phase = 'rub'; hand = [geo.x + 50 * geo.s, geo.y - 60 * geo.s]; G.tune('garden'); G.foot_(el('p', 'say', T.job), sym('go also', 'hand', T.do_, () => { const q = spots.find(q => q.a > 0); if (q) { hand = [geo.x + q.x * geo.s, geo.y + q.y * geo.s]; clean(q, 1.1); } })); G.nudge(() => say(T.job)); }
  function better() {
    phase = 'good'; happy = 2.2; G.nudge(null); G.foot_(); play('level'); say(`${CARE[needs[k]].done} ${name} feels much better.`); G.soon(() => { if (k === 0) return shake(); const q = at >= 6 && pick(ASK); q ? G.ask(q[0], q[1], q[2], q[3], first => { if (!first) slips++; finish(); }) : finish(); }, 2300);
  }
  function shake() {
    spots = []; const words = `Now ${name} is dripping wet! Let’s jump about to shake off the water.`, go = () => doExercise({ quick: 1, make() {}, id: 'dry', move: 'starJumps', place, name: 'Shake dry', problem: 'Shake off the water, just like a wet dog!', how: 'Every star jump shakes off more drops.', won: 'Warm and dry!', pic(c, d, t, cycle) { const on = cycle && !still; petAt(c, id, on ? Math.sin(t * 22) * 2.5 : 0, 0, 1.2, t); if (d < .95) for (let i = 0; i < 9; i++) { const q = on ? (t * 1.6 + i * .19) % 1 : .2 + i * .05, a = i * .7 - 2.8; c.fillStyle = `rgba(90,190,235,${(1 - q) * (1 - d * .7)})`; c.beginPath(); c.arc(Math.cos(a) * (24 + q * 46), -40 + Math.sin(a) * (20 + q * 40), 4.5, 0, 7); c.fill(); } } }, () => { k = 1; choose(); });
    G.foot_(sym('go', 'bolt', 'Shake dry', go)); say(words); G.nudge(() => say(words)); G.foot.querySelector('.go').focus({ preventScroll: true });
  }
  function finish() { over = true; phase = 'done'; happy = 9; const extra = learned(G, 'science', slips < 2); B.crates++; B.treats = Math.min(30, B.treats + 2); jobDone(kid, place, 'care'); save(); G.end(`${name} feels wonderful!`, { extra: [...extra, crateWon(1)], speak: `You took such good care of ${name}. Here is a crate for the farm shop.` }); }
  choose();
}

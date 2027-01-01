/* Gathering food: picking things into the basket, and fishing. Neither can be failed. */
import { el, put, sym, round, panel, stage, calm, shuffle, rnd } from './ui.js';
import { backdrop, explorer, standing, cheering, shadow, blob, ink, dot, INK } from './art.js';
import { FOODS, TOOLS, MOST, drawFood, drawTool } from './food.js';
import { guide, winnings, cheer } from './guide.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';
import { store, reward, save } from './store.js';
import { regionOf } from './world.js';

export const foodPic = (id, cls = 'food') => stage(cls, (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 46, w / 46); drawFood(c, id); }, true);
export const toolPic = id => stage('food', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 56, w / 56); drawTool(c, id); }, true);
const give = (f, n) => { const k = store.kid; k.food[f] = Math.min(MOST, (k.food[f] || 0) + n); k.did.food = (k.did.food || 0) + 1; if (f === 'fish') k.did.fish = (k.did.fish || 0) + n; return reward(f === 'fish' ? 10 : 8); };

/* finding the basket or the rod */
export function foundTool(id, done) {
  store.kid.tools[id] = 1; const p = panel('meet', () => p.close()), side = el('div', 'side'); p.setAttribute('aria-label', TOOLS[id].name); p.onclosed = () => { hush(); done(); };
  const pic = stage('scene', (c, w, h, t) => { backdrop(c, w, h, TOOLS[id].land || (id === 'rod' ? 'meadow' : 'hub'), .62); const s = Math.min(w / 90, h / 80); c.translate(w / 2, h * .6 + (calm() ? 0 : Math.sin(t * 2) * 5)); blob(c, 'rgba(255,240,150,.6)', 0, 0, 34 * s); c.scale(s, s); drawTool(c, id); });
  const talk = guide(p); put(p, put(el('div', 'split'), put(el('div', 'pic'), pic), side));
  put(side, talk, el('h2', 'goal', `You found the ${TOOLS[id].name}!`), winnings(reward(10)), sym('go', 'play', 'Carry on', () => p.close())); cheer(p, 'found'); say(TOOLS[id].got); side.querySelector('.go').focus({ preventScroll: true });
}

export function gather(spot, { done, lead }) {
  const kid = store.kid, f = spot.food, F = FOODS[f], p = panel(f === 'fish' ? 'meet' : 'meet forage', () => p.close()), side = el('div', 'side'); let picked = false;
  p.setAttribute('aria-label', F.title); p.onclosed = () => { hush(); alive = false; done(picked); }; let alive = true;
  const talk = guide(p), show = (...x) => side.replaceChildren(talk, ...x.filter(Boolean)), out = () => round('back', 'Back to the world', () => p.close(), 'corner');
  if (!kid.tools[F.tool]) {                                              // no basket or rod yet: say what's needed and offer to lead the way
    const pic = stage('scene', (c, w, h) => { backdrop(c, w, h, regionOf(spot.x, spot.y) || 'meadow', .62); const s = Math.min(w / 90, h / 70); c.translate(w / 2, h * .62); c.scale(s, s); drawFood(c, f); });
    put(p, put(el('div', 'split'), put(el('div', 'pic'), pic, out()), side)); show(el('h2', 'goal', F.title), put(el('div', 'need'), toolPic(F.tool), el('span', '', `You need the ${TOOLS[F.tool].name} first. ${TOOLS[F.tool].find}`)), sym('go', 'map', 'Show me the way', () => { p.close(); lead(F.tool); }));
    say(`You need the ${TOOLS[F.tool].name} first. ${TOOLS[F.tool].find}`, { caption: `This is where ${F.name} ${/s$/.test(F.name) && f !== 'moss' && !F.one || f === 'icefish' ? 'are' : 'is'} found!` }); return;
  }
  f === 'fish' ? fishing() : picking();

  function finish(n, line) { picked = true; const won = give(f, n); show(el('h2', 'goal', line), put(el('div', 'need'), foodPic(f), el('span', '', `That is enough to feed ${kid.food[f]} ${kid.food[f] === 1 ? 'pet' : 'pets'}.`)), winnings(won), sym('go', 'play', 'Carry on', () => p.close())); cheer(p, 'found'); side.querySelector('.go').focus({ preventScroll: true }); }

  /* ---- picking: find the right ones and count them into the basket ---- */
  function picking() {
    const goal = Math.min(9, Math.max(3, kid.age - 1)), box = el('div', 'pick'); let n = 0;
    const back = stage('scene', (c, w, h) => { backdrop(c, w, h, regionOf(spot.x, spot.y) || 'meadow', .2); if (f === 'berries') for (let i = 0; i < 26; i++) blob(c, ['#2f7f52', '#3f8f4d', '#4aa261'][i % 3], w * ((i * .37) % 1.05), h * (.16 + (i * .23) % .8), w * .13, w * .1); });
    /* the top corners are left empty for the back button and the count */
    const slots = shuffle(Array.from({ length: 16 }, (_, i) => i).filter(i => i !== 0 && i !== 3)).slice(0, goal + 4), kinds = shuffle([...Array(goal).fill(0), ...Array(4).fill(1)]);
    slots.forEach((s, i) => { const bad = kinds[i], b = el('button', 'item', null, () => {
      if (n >= goal || b.disabled) return; if (bad) { play('nearly'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); say(F.oops); return; }
      n++; b.disabled = true; b.classList.add('got'); play('rep'); count.textContent = `${n} of ${goal}`; say(String(n), { caption: n < goal ? `${n}! ${goal - n} more to find.` : `${n}! That is all of them.` });
      if (n === goal) setTimeout(() => alive && finish(3, `You picked ${goal} ${F.ask}!`), 900);
    }); b.setAttribute('aria-label', bad ? F.bad : F.ask); b.style.left = 13 + (s % 4) * 24.6 + (rnd(7) - 3) + '%'; b.style.top = 20 + Math.floor(s / 4) * 21 + (rnd(5) - 2) + '%'; b.append(stage('', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 46, w / 46); drawFood(c, f, bad); }, true)); box.append(b); });
    const count = el('div', 'tallyup', `0 of ${goal}`); put(p, put(el('div', 'split'), put(el('div', 'pic'), back, box, count, out()), side));
    show(el('h2', 'goal', `Pick ${goal} ${F.ask}`), put(el('div', 'need'), foodPic(f), el('span', '', `Look for ${F.pickThis}.`)), el('p', 'fine', f === 'berries' || f === 'acorns' ? 'Outside, always ask a grown-up before you pick or eat anything.' : 'Outside, ask a grown-up before you pick anything.'));
    say(`Pick ${goal} ${F.ask}. Look for ${F.pickThis}.`);
  }

  /* ---- fishing: cast, wait for the float to go under, pull, then wind it in ---- */
  function fishing() {
    let phase = 'ready', at = 0, clock = 0, bite = 3, wind = 0, size = 0; const slow = kid.age < 7 ? 3 : 2.1, turns = kid.age < 6 ? 4 : 6;
    const pic = stage('scene', (c, w, h, t) => {
      clock = t; backdrop(c, w, h, 'river', .3); c.fillStyle = '#4db9df'; c.fillRect(0, h * .42, w, h); c.fillStyle = '#3aa6d2'; c.fillRect(0, h * .66, w, h); c.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 12; i++) c.fillRect(w * ((i * .31 + (calm() ? 0 : t * .012)) % 1.1) - 20, h * (.47 + (i * .17) % .5), 34, 3);
      const s = Math.min(w / 200, h / 150), px = w * (w < 520 ? .33 : .24), py = h * .74; c.fillStyle = '#8a5a33'; c.fillRect(0, py - 4 * s, px + 34 * s, 16 * s); c.fillStyle = '#c98a4b'; c.fillRect(0, py - 6 * s, px + 34 * s, 10 * s);
      const under = phase === 'bite', nib = phase === 'wait' && (t - at) % 2.1 < .35 && t - at > .8, bx = w * .72 - (phase === 'reel' ? wind / turns * w * .3 : 0), by = h * .72 + (under ? 13 * s : nib ? 4 * s : calm() ? 0 : Math.sin(t * 2) * 2 * s), tip = [px + 48 * s, py - (phase === 'reel' || phase === 'done' ? 92 : 78) * s], hand = [px + 13 * s, py - 36 * s];
      if (phase === 'wait' || under) { c.fillStyle = 'rgba(20,60,110,.4)'; c.beginPath(); const fx = bx + (under ? 0 : 44 * s * Math.max(0, 1 - (t - at) / bite)); c.ellipse(fx, by + 24 * s, 22 * s, 8 * s, 0, 0, 7); c.fill(); }
      c.save(); c.translate(px, py - 5 * s); c.scale(s, s); shadow(c, 0, 0, 20); const pose = phase === 'done' ? cheering(t * .8 % 1) : { ...standing(calm() ? 0 : t * .4 % 1, 'side', 0, { wheels: kid.look.wheels }) }; if (phase !== 'done') pose.arms = [[[1, -46], [8, -38], [13, -32]], [[1, -46], [6, -36], [13, -30]]]; explorer(c, kid.look, kid.look.wheels && phase === 'done' ? standing(0, 'front', 0, { wheels: 1 }) : pose); c.restore();
      if (phase !== 'done') { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(...hand); c.quadraticCurveTo(px + 24 * s, py - 70 * s, ...tip); c.stroke(); c.strokeStyle = '#c98a4b'; c.lineWidth = 3.500 * s; c.stroke();
        if (phase !== 'ready') { c.strokeStyle = '#fff'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(...tip); c.quadraticCurveTo((tip[0] + bx) / 2, h * .5, bx, by - 8 * s); c.stroke(); if (!under) { c.save(); c.translate(bx, by); c.scale(s, s); ink(c, g => { g.fill('#fff', dot(0, 0, 8)); }); c.fillStyle = '#ef4b4b'; c.beginPath(); c.arc(0, 0, 8, Math.PI, 0); c.fill(); c.restore(); } c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.500 * s; for (const r of under ? [16, 27, 38] : [14]) { c.beginPath(); c.ellipse(bx, by + (under ? -6 : 5) * s, r * s, r * .35 * s, 0, 0, 7); c.stroke(); } } }
      else { c.save(); c.translate(w * .62, h * .5); c.scale(s * (2 + size * .25), s * (2 + size * .25)); c.rotate(calm() ? -.3 : -.3 + Math.sin(t * 8) * .1); drawFood(c, 'fish'); c.restore(); }
      if (phase === 'wait' && t - at > bite) { phase = 'bite'; at = t; play('go'); big.textContent = 'Now!'; pull.classList.add('hot'); say('Now! Pull!'); }
      else if (phase === 'bite' && t - at > slow) { again('It swam off. Never mind, another one is coming.'); }
    });
    const big = el('div', 'big'), pull = sym('go', 'hook', 'Cast the line', act); put(p, put(el('div', 'split'), put(el('div', 'pic'), pic, big, out()), side));
    const label = t => { pull.querySelector('span').textContent = t; }, wait = () => { phase = 'wait'; at = clock; bite = 2 + Math.random() * 3; big.textContent = ''; pull.classList.remove('hot'); label('Pull!'); };
    const again = t => { play('nearly'); wait(); say(t); };
    function act() {
      if (phase === 'ready') { play('scan'); wait(); say('Wait for the float to go right under the water. Then pull!'); }
      else if (phase === 'wait') again('Too soon! Wait until the float goes right under.');
      else if (phase === 'bite') { phase = 'reel'; wind = 0; size = rnd(4); big.textContent = ''; pull.classList.remove('hot'); label('Wind it in!'); play('right'); say('You have got one! Keep tapping to wind it in.'); }
      else if (phase === 'reel') { wind++; play('rep'); if (wind >= turns) { phase = 'done'; finish(1, ['You caught a little silver fish!', 'You caught a fish!', 'You caught a big fish!', 'You caught a whopper!'][size]); } }
    }
    show(el('h2', 'goal', 'Catch a fish'), put(el('ol', 'cues'), el('li', '', 'Cast your line into the river.'), el('li', '', 'Wait. Little wobbles don’t count.'), el('li', '', 'When the float goes right under, pull!')), pull, el('p', 'fine', 'By real water, always stay with a grown-up.'));
    say('Cast your line, then watch the float. When it goes right under, pull!'); pull.focus({ preventScroll: true });
  }
}

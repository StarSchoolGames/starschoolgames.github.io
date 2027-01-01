/* Making friends with a wild creature by answering questions. There is no way to lose:
   a wrong answer brings a clue, that answer goes away, and the child tries again. */
import { el, put, sym, round, panel, stage, calm, icon } from './ui.js';
import { backdrop, shadow } from './art.js';
import { byId, creature } from './creatures.js';
import { guide, winnings, cheer } from './guide.js';
import { nextQuestion, marked, SUBJECTS, levelIn } from './questions.js';
import { FOODS, drawFood } from './food.js';
import { foodPic } from './forage.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';
import { store, save, reward, addEnergy, PARTY } from './store.js';

/* A pet has to be fed first. If there is no food yet, Dr. Donj says what it likes and offers to lead the way. */
export function meet(w, { made, goHome, find }) {
  const kid = store.kid, k = byId[w.id], need = k.questions; let hearts = 0, hop = -9, clock = 0, happy = false, ate = -9;
  if (!kid.met[k.id]) { kid.met[k.id] = 1; save(); }
  const p = panel('meet', () => p.close()); p.setAttribute('aria-label', 'Make friends with ' + k.name); p.onclosed = hush;
  const pic = stage('scene', (c, W, H, t) => {
    clock = t; backdrop(c, W, H, k.place, .62); const s = Math.min(W / 130, H / 105), j = t - hop, y = !calm() && j < 1.2 ? Math.abs(Math.sin(j * 7.8)) * 16 * (1.2 - j) : 0;
    c.translate(W / 2, H * .87); c.scale(s, s); shadow(c, 0, 0, 24 - y * .4); c.translate(0, -y); creature(c, k.id, calm() ? 0 : t * (happy ? 1.8 : 1));
    const m = t - ate; if (m < 1.5) { c.save(); c.globalAlpha = Math.min(1, (1.5 - m) * 3); c.translate(28 - m * 12, -8 - m * 16); c.scale(.8 - m * .4, .8 - m * .4); drawFood(c, k.food); c.restore(); }
  });
  const row = el('div', 'hearts'), side = el('div', 'side'), talk = guide(p); row.setAttribute('role', 'img');
  const draw = () => { row.replaceChildren(...Array.from({ length: need }, (_, i) => { const h = icon('heart'); if (i < hearts) h.classList.add('full'); return h; })); row.setAttribute('aria-label', `${hearts} of ${need} hearts`); };
  put(p, put(el('div', 'split'), put(el('div', 'pic'), pic, row, round('back', 'Back to the map', () => p.close(), 'corner')), side)); draw();
  const show = (...x) => side.replaceChildren(talk, ...x.filter(Boolean));

  if (kid.party.length >= PARTY) {
    say(`Your backpack is full. Take your friends home first, then come back for ${k.name}.`);
    show(sym('go', 'home', 'Go to the Sanctuary', () => { p.close(); goHome(); }), sym('go also', 'back', 'Keep exploring', () => p.close())); return;
  }
  const f = [['Likes to eat', k.eats], ['Nature', k.temper]];
  const F = FOODS[k.food], have = kid.food[k.food] || 0;
  if (w.fed) { show(el('h2', 'goal', k.name), facts(f), sym('go', 'heart', 'Make friends', () => ask())); say(`${k.name} remembers you! Answer ${need} questions to make friends.`); }
  else if (have > 0) {
    show(el('h2', 'goal', k.name), put(el('div', 'need'), foodPic(k.food), el('span', '', `${k.name} loves ${F.name}, and you have some!`)), sym('go', 'heart', `Give ${F.name}`, () => {
      kid.food[k.food]--; w.fed = true; ate = clock; hop = clock + .5; play('home'); save(); side.querySelectorAll('button').forEach(b => { b.disabled = true; }); say(`Munch, munch! Now answer ${need} questions to make friends.`); setTimeout(() => p.isConnected && ask(), calm() ? 700 : 2300);
    })); say(`This is ${k.name}. It looks hungry! Would you like to share your ${F.name}?`);
  } else {
    show(el('h2', 'goal', k.name), put(el('div', 'need'), foodPic(k.food), el('span', '', `${k.name} is hungry. It likes ${F.name}, which you can find ${F.where}.`)), sym('go', 'map', `Help me find ${F.name}`, () => { p.close(); find(w); }), sym('go also', 'back', 'Not now', () => p.close()));
    say(`This is ${k.name}. It is too hungry to play. Can you find it some ${F.name}?`);
  }
  side.querySelector('.go').focus({ preventScroll: true });

  function ask() {
    const q = nextQuestion(kid); let first = true;
    const list = el('div', 'answers' + (q.choices.every(x => x.length < 9) ? ' short' : '')), hint = el('p', 'hint'); hint.hidden = true;
    const read = () => say(`${q.q.replace(/_+/g, 'something')} ${q.choices.join('. ')}`, { caption: null });
    q.choices.forEach(a => { const b = el('button', 'stone', a, () => {
      if (b.classList.contains('gone')) return;
      if (a === q.a) {
        list.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('yes'); b.prepend(icon('tick')); hearts++; draw(); hop = clock; play('right'); addEnergy(1); const up = marked(kid, q, first); if (up) { play('level'); hint.hidden = false; hint.classList.add('up'); hint.textContent = `${SUBJECTS[q.subject] || 'Your questions'}: level ${levelIn(kid, q.subject)}!`; say(`You have moved up to level ${levelIn(kid, q.subject)}! The questions will stretch you a bit more now.`); } else say(fresh('right')); save();
        setTimeout(() => p.isConnected && (hearts >= need ? friend() : next()), up ? 3400 : 1300);
      } else { first = false; b.classList.add('gone'); b.disabled = true; play('nearly'); const t = q.hint || 'Read what is left, then try again.'; hint.textContent = t; hint.hidden = false; const l = fresh('retry'); say(l + ' ' + t, { caption: l }); (list.querySelector('button:not(:disabled)')).focus({ preventScroll: true }); }
    }); list.append(b); });
    const pics = q.pic && el('div', 'qpic' + ([...q.pic].length > 6 ? ' many' : ''), q.pic);
    show(pics, put(el('div', 'ask'), el('h2', '', q.q), round('sound', 'Read it to me', read)), list, hint);
    talk.querySelector('.words').textContent = hearts ? 'One more to go. Take your time.' : 'Take your time.'; if (hearts && need - hearts > 1) talk.querySelector('.words').textContent = 'Keep going, they like you.'; read(); side.scrollTop = 0; list.firstChild.focus({ preventScroll: true });
  }
  const next = ask;
  function friend() {
    happy = true; hop = clock; const isNew = kid.met[k.id] !== 2; kid.met[k.id] = 2; kid.party.push(k.id); const won = reward(isNew ? 30 : 15); made(w);
    show(el('h2', 'goal', `${k.name} is your friend!`), winnings(won), facts([['Did you know?', k.fact]]), sym('go', 'play', 'Carry on', () => p.close())); cheer(p, 'friend'); side.querySelector('.go').focus({ preventScroll: true });
  }
}
export function facts(list) { const d = el('dl', 'facts'); for (const [a, b] of list) put(d, put(el('div'), el('dt', '', a), el('dd', '', b))); return d; }

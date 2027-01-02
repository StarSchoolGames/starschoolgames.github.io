/* A question from the sanctuary's own sets, used when making friends and when resting from exercise. No way to lose. */
import { el, put, round, icon } from './ui.js';
import { nextQuestion, marked, SUBJECTS, levelIn } from './questions.js';
import { say, fresh } from './voice.js';
import { play } from './sound.js';
import { store, save, addEnergy } from './store.js';

/* One question with its answers, clue and read-aloud button. right: what to do straight away. then: after a moment */
export function askOne({ p, side, talk, lead, right, then }) {
  const kid = store.kid, show = (...x) => side.replaceChildren(talk, ...x.filter(Boolean));
  const q = nextQuestion(kid); let first = true;
  const list = el('div', 'answers' + (q.choices.every(x => x.length < 9) ? ' short' : '')), hint = el('p', 'hint'); hint.hidden = true;
  const read = () => say(`${q.q.replace(/_+/g, 'something')} ${q.choices.join('. ')}`, { caption: null });
  q.choices.forEach(a => { const b = el('button', 'stone', a, () => {
    if (b.classList.contains('gone')) return;
    if (a === q.a) {
      list.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('yes'); b.prepend(icon('tick')); right && right(); play('right'); addEnergy(1); const up = marked(kid, q, first); if (up) { play('level'); hint.hidden = false; hint.classList.add('up'); hint.textContent = `${SUBJECTS[q.subject] || 'Your questions'}: level ${levelIn(kid, q.subject)}!`; say(`You have moved up to level ${levelIn(kid, q.subject)}! The questions will stretch you a bit more now.`); } else say(fresh('right')); save();
      setTimeout(() => p.isConnected && then(), up ? 3400 : 1300);
    } else { first = false; b.classList.add('gone'); b.disabled = true; play('nearly'); const t = q.hint || 'Read what is left, then try again.'; hint.textContent = t; hint.hidden = false; const l = fresh('retry'); say(l + ' ' + t, { caption: l }); (list.querySelector('button:not(:disabled)')).focus({ preventScroll: true }); }
  }); list.append(b); });
  const pics = q.pic && el('div', 'qpic' + ([...q.pic].length > 6 ? ' many' : ''), q.pic);
  show(pics, put(el('div', 'ask'), el('h2', '', q.q), round('sound', 'Read it to me', read)), list, hint);
  talk.querySelector('.words').textContent = lead || 'Take your time.'; read(); side.scrollTop = 0; list.firstChild.focus({ preventScroll: true });
}

/* The grown-ups' settings for one child: limits, how they move and how hard the questions are.
   The PIN is Star School's own, so there is only ever one. */
import { el, put, round, sym, panel } from './ui.js';
import { host } from './host.js';
import { store, save, startAgain } from './store.js';
import { TURN, LIMIT } from './rounds.js';
import { MOVES, safeLimit, target } from './scaling.js';
import { sound, play } from './sound.js';
import { SUBJECTS, stage } from './questions.js';
import { hush } from './voice.js';

/* Asks for the parents' PIN, then carries on. With no PIN, as in "Try it now", it goes straight through. */
export function gate(then, no = () => {}) {
  if (!host.hasPin()) return then();
  let typed = '', ok = false, busy = false; const p = panel('pin', () => p.close()); p.setAttribute('aria-label', 'Grown-ups only'); p.onclosed = () => { if (!ok) no(); };
  const dots = el('div', 'dots'), note = el('p', 'note'); note.setAttribute('role', 'alert'); const draw = () => { dots.replaceChildren(...[0, 1, 2, 3].map(i => el('i', i < typed.length ? 'on' : ''))); dots.setAttribute('aria-label', typed.length + ' of 4 numbers typed'); }; draw();
  const key = async n => { if (busy || typed.length > 3) return; typed += n; note.textContent = ''; draw(); play('tap'); if (typed.length < 4) return; busy = true; const says = await host.checkPin(typed); busy = false; typed = ''; if (says === true) { ok = true; p.close(); then(); } else { note.textContent = says; draw(); } };
  const keys = el('div', 'keys'); for (const n of '123456789') keys.append(el('button', '', n, () => key(n))); keys.append(el('button', 'small', 'Clear', () => { typed = ''; draw(); }), el('button', '', '0', () => key('0')));
  p.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) key(e.key); if (e.key === 'Backspace') { typed = typed.slice(0, -1); draw(); } });
  put(p, put(el('div', 'inner card'), put(el('header', 'top'), round('back', 'Back', () => p.close()), el('h1', '', 'Grown-ups only')), el('p', 'fine', 'Use the PIN for Star School’s parent settings.'), dots, note, keys)); keys.firstChild.focus({ preventScroll: true });
}

/* a row of choices where one is picked */
export function choice(label, options, now, change) {
  const g = el('fieldset', 'choice'), row = el('div', 'ways'); put(g, el('legend', '', label), row);
  const draw = () => row.replaceChildren(...options.map(([v, t]) => { const b = el('button', v === now ? 'on' : '', t, () => { now = v; change(v); draw(); play('tap'); row.children[options.findIndex(o => o[0] === v)].focus(); }); b.setAttribute('aria-pressed', v === now); return b; })); draw(); return g;
}
function slider(id, label, min, max, value, words, change) {
  const w = el('div', 'slider'), l = el('label', '', label), o = el('output', '', words(value)), i = el('input'); i.type = 'range'; i.id = id; i.min = min; i.max = max; i.value = value; l.htmlFor = id; i.oninput = () => { o.textContent = words(+i.value); change(+i.value); }; return put(w, l, o, i);
}
export function soundControls() {
  const box = el('div', 'sounds'); const m = choice('Voice and sounds', [[false, 'On'], [true, 'Off']], sound.muted, v => { sound.muted = v; host.setQuiet(v); if (v) hush(); });
  return put(box, m, slider('volume', 'Volume', 0, 10, Math.round(sound.volume * 10), v => v * 10 + '%', v => { sound.volume = v / 10; store.kid.volume = v / 10; save(); }));
}
export const WAY = [['full', 'Full'], ['gentle', 'Standing, low impact'], ['seated', 'Seated']];

/* closed: what to do when they go back */
export function grownups(closed) { host.settings ? area(closed) : gate(() => area(closed)); }
function area(closed) {
  const p = panel('grown', () => p.close()), k = store.kid, body = el('div', 'inner'); p.setAttribute('aria-label', 'Sanctuary settings'); p.onclosed = closed;
  put(p, put(el('header', 'top'), round('back', 'Back', () => p.close()), el('h1', '', `${k.name}’s sanctuary`)), body);
  const draw = () => {
    body.replaceChildren(choice('Way of moving', WAY, k.moves, v => { k.moves = v; save(); }), el('h3', '', 'The most to ask for in one go'), el('p', 'fine', `The game picks an amount for age ${k.age} and level ${k.level}. It will never go past these. The first six take turns, and it asks for at most ${LIMIT} exercises in an hour. After that it offers a dance or questions.`));
    const more = put(el('details', 'child'), el('summary', '', 'Dances, and exercises in the new lands')), old = TURN;
    for (const m in MOVES) { const top = safeLimit(m, k.age), unit = MOVES[m].unit === 'secs' ? ' seconds' : ''; (old.includes(m) ? body : more).append(slider(m, MOVES[m].name[0].toUpperCase() + MOVES[m].name.slice(1), 1, top, Math.min(top, k.caps[m] || top), v => `up to ${v}${unit}, asks for ${target(m, { ...k, caps: { ...k.caps, [m]: v } })} now`, v => { k.caps[m] = v; save(); })); }
    put(body, more, choice('Sanctuary questions', [[-1, 'Easier'], [0, 'For their age'], [1, 'Harder'], [2, 'Much harder']], k.nudge, v => { k.nudge = v; save(); draw(); }),
      el('p', 'fine', 'Getting questions for about ' + Object.keys(SUBJECTS).map(s => `age ${stage(k, s)} in ${SUBJECTS[s].toLowerCase()}`).join(', ') + '. Each subject moves up as they get more right first time, and eases off if it gets too hard. School has its own levels.'),
      el('p', 'fine', `So far: ${k.did.starJumps} star jumps, ${k.did.pressUps} press-ups, ${k.did.plank} seconds of plank. Times they have moved to clear the way or make something: ${k.did.moves || 0}. Questions right first time: ${k.did.right}.`));
    const again = el('button', 'quiet', 'Start the sanctuary again', () => { if (!again.sure) { again.sure = 1; again.textContent = `Tap again to clear all of ${k.name}’s pets, for good`; return; } startAgain(); host.settings ? p.close() : host.leave(); }); body.append(again);
  }; draw();
}

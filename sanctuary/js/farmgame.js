/* The frame every farm game sits in, and what the games share: how hard to make it, hints, and the ending.
   A game asks for one short exercise, keeps its question inside the job, and cannot be lost. */
import { el, put, round, sym, panel, stage, calm, shuffle, confetti } from './ui.js';
import { guide, winnings } from './guide.js';
import { store, save, reward, addEnergy } from './store.js';
import { stage as levelOf, marked, levelIn, SUBJECTS } from './questions.js';
import { backdrop } from './art.js';
import { creature, byId } from './creatures.js';
import { farmOf, barnOf, GIANT } from './farmland.js';
import { look } from './vehicles.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';
import { music, hushMusic } from './music.js';

/* draw(ctx, w, h, seconds, dt) paints the picture. left() is called when they go, finished or not */
export function game(name, place, draw, left) {
  const p = panel('farmgame', () => p.close()), box = el('div', 'field'), foot = el('div', 'foot'), talk = guide(p), kid = store.kid; let last = 0, live = true, idle = 0, nudge = null, later = new Set();
  p.setAttribute('aria-label', name); const was = p.onclosed; p.onclosed = () => { was && was(); live = false; later.forEach(clearTimeout); hush(); hushMusic(); left && left(); };
  const pic = stage('scene', (c, w, h, t) => { const dt = Math.min(.2, t - last > 0 ? t - last : .03); last = t; if (!p.inert && nudge && (idle += dt) > 9) { idle = 0; nudge(); } draw(c, w, h, t, p.inert ? 0 : dt); });
  put(p, put(el('header', 'gamebar'), round('back', 'Back to the farm', () => p.close()), talk), put(box, pic), foot); p.addEventListener('pointerdown', () => { idle = 0; }); p.addEventListener('keydown', () => { idle = 0; });
  let tune = null, note = null;
  const G = {
    /* music while they play, with a button to turn it off. Turning it off is remembered */
    tune(name) { tune = name; if (!note) { note = round('note', '', () => { kid.quietTunes = kid.quietTunes ? 0 : 1; save(); set(); }); p.querySelector('.gamebar').append(note); } const set = () => { const on = !kid.quietTunes; note.classList.toggle('off', !on); note.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on'); note.title = note.getAttribute('aria-label'); on ? music(tune) : hushMusic(); }; set(); },
    p, box, foot, kid, place, L: look(place, farmOf(kid, place).up.paint), live: () => live,
    /* do this in a moment, unless they have gone */
    soon(f, ms) { const id = setTimeout(() => { later.delete(id); live && f(); }, ms); later.add(id); return id; },
    /* what to do if nothing has been touched for a while */
    nudge(f) { nudge = f; idle = 0; },
    foot_(...x) { foot.replaceChildren(...x.filter(Boolean)); },
    /* a question about the job, with cream stones for answers. hint is said after a wrong one */
    ask(q, right, wrong, hint, then) {
      let first = true; nudge = () => say(q); const row = el('div', 'stones'); for (const a of shuffle([right, ...wrong])) { const b = el('button', 'stone', String(a), () => { if (b.disabled) return; if (a === right) { row.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('yes'); play('right'); nudge = null; say(fresh('right')); G.soon(() => then(first), 1300); } else { first = false; b.disabled = true; b.classList.add('gone'); play('nearly'); say(`${fresh('retry')} ${hint}`, { caption: hint }); } }); row.append(b); }
      G.foot_(el('h2', 'askline', q), row); say(q);
    },
    /* the end: what was won, and back to the farm */
    end(line, { extra, xp = 12, speak = '' } = {}) { nudge = null; const won = reward(xp); G.foot_(el('h2', 'askline', line), put(winnings(won), ...(extra || [])), sym('go', 'play', 'Carry on', () => p.close())); play('win'); confetti(p); const t = fresh('farm'); say(`${line} ${speak || t}`, { caption: t }); foot.querySelector('.go').focus({ preventScroll: true }); }
  };
  return G;
}
/* how hard: an age from 4 to 12, which climbs and eases off with this child's own answers */
export const level = (kid, subject = 'maths') => levelOf(kid, subject);
/* call once a game with how the learning part went. It counts like a question, and helps the crops grow */
export function learned(G, subject, first) { addEnergy(2); const up = marked(G.kid, { id: 'sum:farm', subject }, first); save(); return up ? [put(el('div', 'xp up'), el('b', '', `${SUBJECTS[subject]}: level ${levelIn(G.kid, subject)}!`))] : []; }
/* every job counts towards the giant vegetable */
export function jobDone(kid, place, what) { const F = farmOf(kid, place), B = barnOf(kid); F.g = Math.min(GIANT, (F.g || 0) + 1); B.did[what] = (B.did[what] || 0) + 1; save(); }
/* the scenery, painted once and kept, so each frame is quick */
export function scenery(paint) { let p, k = ''; return (c, w, h) => { const d = Math.min(1.5, devicePixelRatio || 1), key = w + 'x' + h; if (key !== k) { k = key; p = document.createElement('canvas'); p.width = w * d; p.height = h * d; const q = p.getContext('2d'); q.scale(d, d); paint(q, w, h); } c.drawImage(p, 0, 0, w, h); }; }
export const sky = (c, w, h, place, ground) => backdrop(c, w, h, place, ground);
/* up to n pets from this farm, the one following the child first */
export const helpers = (kid, place, n, first) => { const all = Object.keys(kid.pens).filter(id => kid.pens[id] && byId[id] && byId[id].place === place && id !== first); return [...(first ? [first] : []), ...shuffle(all)].slice(0, n); };
export const petAt = (c, id, x, y, s, t, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); creature(c, id, calm() ? 0 : t, { land: true, ...o }); c.restore(); };
/* a picture button for the tray at the bottom: a food, a tool or a spare part */
export const picture = (draw, label, on, cls = '') => { const b = put(el('button', 'stone pick ' + cls, null, on), stage('food', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 52, w / 52); draw(c); }, true), label && el('span', '', label)); if (label) b.setAttribute('aria-label', label); return b; };
/* three or four different whole numbers close to the right one */
export const nearby = (n, k) => { const s = new Set(); for (let d = 1; s.size < k && d < 40; d++) for (const x of shuffle([n - d, n + d])) if (x > 0 && s.size < k) s.add(x); return [...s]; };

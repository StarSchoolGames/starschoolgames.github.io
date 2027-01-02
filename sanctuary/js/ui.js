/* Small helpers for building screens. No framework, so there is nothing to install. */
export const $ = id => document.getElementById(id);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rnd = n => Math.floor(Math.random() * n);
export const pick = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/* el('button', 'go', 'Play', onClick) */
export function el(tag, cls, text, on) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;          // always text, never HTML, so a nickname can't break the page
  if (on) e.onclick = on;
  if (tag === 'button') e.type = 'button';
  return e;
}
export const put = (parent, ...kids) => { parent.append(...kids.filter(Boolean)); return parent; };

const ICON = {
  scan: '<circle cx="21" cy="21" r="12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M30 30L41 41" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M15 21h12M21 15v12" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  bag: '<path d="M12 20q0-10 12-10t12 10v18q0 4-4 4H16q-4 0-4-4z" fill="currentColor"/><path d="M18 10V7q0-3 6-3t6 3v3" fill="none" stroke="currentColor" stroke-width="4"/><path d="M17 27h14v8H17z" fill="#2b1e5b"/>',
  home: '<path d="M5 24L24 7l19 17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 23v18h26V23L24 12z" fill="currentColor"/><path d="M20 41V30h8v11z" fill="#2b1e5b"/>',
  gear: '<path d="M10 14h28M10 24h28M10 34h28" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><g fill="#2b1e5b" stroke="currentColor" stroke-width="4"><circle cx="30" cy="14" r="4"/><circle cx="17" cy="24" r="4"/><circle cx="32" cy="34" r="4"/></g>',
  back: '<path d="M28 10L14 24l14 14" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  sound: '<path d="M7 18h8l11-9v30l-11-9H7z" fill="currentColor"/><path d="M32 17q5 7 0 14M37 12q9 12 0 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  mute: '<path d="M7 18h8l11-9v30l-11-9H7z" fill="currentColor"/><path d="M32 19l10 10M42 19L32 29" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>',
  paw: '<ellipse cx="24" cy="32" rx="11" ry="9" fill="currentColor"/><circle cx="10" cy="22" r="5" fill="currentColor"/><circle cx="19" cy="13" r="5.5" fill="currentColor"/><circle cx="30" cy="13" r="5.5" fill="currentColor"/><circle cx="39" cy="22" r="5" fill="currentColor"/>',
  star: '<path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z" fill="currentColor"/>',
  heart: '<path d="M24 42C6 30 4 20 8 13q7-9 16 2 9-11 16-2 4 7-16 29z" fill="currentColor"/>',
  book: '<path d="M4 10q12-4 20 2 8-6 20-2v28q-12-4-20 2-8-6-20-2z" fill="currentColor"/><path d="M24 12v28" stroke="#2b1e5b" stroke-width="3"/>',
  map: '<path d="M4 12l13-5 14 5 13-5v29l-13 5-14-5-13 5z" fill="currentColor"/><path d="M17 7v29M31 12v29" stroke="#2b1e5b" stroke-width="3"/>',
  shield: '<path d="M24 4l17 6v13q0 14-17 21Q7 37 7 23V10z" fill="currentColor"/>',
  bolt: '<path d="M28 3L9 27h12l-3 18 21-26H26z" fill="currentColor"/>',
  leaf: '<path d="M8 40Q2 12 42 6q2 34-28 31z" fill="currentColor"/><path d="M9 41Q18 24 31 17" fill="none" stroke="#2b1e5b" stroke-width="3"/>',
  moon: '<path d="M31 5a20 20 0 1 0 12 28A17 17 0 0 1 31 5z" fill="currentColor"/>',
  hand: '<path d="M14 44Q6 34 5 27q2-4 6 0l3 4V12q0-4 3-4t3 4v-4q0-4 3.500-4T27 8v3q0-3 3-3t3 4v4q0-3 3-3t3 4v14q0 13-9 13z" fill="currentColor"/>',
  pause: '<path d="M13 8h8v32h-8zM27 8h8v32h-8z" fill="currentColor"/>',
  play: '<path d="M13 6l27 18-27 18z" fill="currentColor"/>',
  hook: '<path d="M30 5v22a11 11 0 1 1-22 0v-5l8 7" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="6" r="4.500" fill="currentColor"/>',
  bulb: '<path d="M24 4a15 15 0 0 0-8 27q2 2 2 5h12q0-3 2-5a15 15 0 0 0-8-27zM18 39h12v3q-6 5-12 0z" fill="currentColor"/>',
  balloon: '<path d="M24 4c10 0 16 7 16 15 0 7-7 12-10 16H18C15 31 8 26 8 19 8 11 14 4 24 4z" fill="currentColor"/><path d="M18 38h12v7H18z" fill="currentColor"/><path d="M24 5q-9 14-2 29M24 5q9 14 2 29" fill="none" stroke="#2b1e5b" stroke-width="2.5"/>',
  hammer: '<path d="M11 42L29 20" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M20 8h14l9 9-8 8-15-12z" fill="currentColor"/>',
  sprout: '<path d="M24 44V24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M24 27Q4 28 5 10q19 0 19 17zM24 22Q25 5 43 6q0 18-19 16z" fill="currentColor"/>',
  drop: '<path d="M24 4C31 15 39 22 39 31a15 15 0 0 1-30 0C9 22 17 15 24 4z" fill="currentColor"/><path d="M17 31q0 7 7 8" fill="none" stroke="#2b1e5b" stroke-width="3.5" stroke-linecap="round"/>',
  note: '<path d="M18 36V10l22-5v26" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><ellipse cx="12" cy="37" rx="7.5" ry="6" fill="currentColor"/><ellipse cx="34" cy="32" rx="7.5" ry="6" fill="currentColor"/>',
  turn: '<path d="M39 24a15 15 0 1 1-5-11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M26 15h14V2z" fill="currentColor"/>',
  spanner: '<path d="M42 12a11 11 0 0 1-14 13L14 42a5 5 0 0 1-8-7l16-15A11 11 0 0 1 35 6l-6 7 5 6z" fill="currentColor"/>',
  bowl: '<path d="M4 24h40q-1 17-13 18H17Q5 41 4 24z" fill="currentColor"/><circle cx="16" cy="15" r="6" fill="currentColor"/><circle cx="30" cy="14" r="7" fill="currentColor"/>',
  spade: '<path d="M24 20V8M17 7h14" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M12 20h24v10q0 9-12 15-12-6-12-15z" fill="currentColor"/>',
  wheel: '<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="6"/><path d="M8 21h32M24 24v16" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="23" r="5" fill="currentColor"/>',
  up: '<path d="M24 6l16 18H30v18H18V24H8z" fill="currentColor"/>',
  lock: '<path d="M10 21h28v22H10z" fill="currentColor"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="5"/>',
  tick: '<path d="M8 25l11 11L40 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
};
export function icon(name) {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[name]}</svg>`;
  return t.content.firstChild;
}
/* A button with a picture and words */
export const sym = (cls, pic, text, on) => put(el('button', 'sym ' + cls, null, on), icon(pic), el('span', '', text));
/* A round picture button, named for screen readers */
export function round(pic, label, on, cls = '') { const b = put(el('button', 'round ' + cls, null, on), icon(pic)); b.setAttribute('aria-label', label); b.title = label; return b; }

/* A canvas that fills its box and redraws itself. draw(ctx, width, height, seconds) */
export function stage(cls, draw, still) {
  const c = el('canvas', cls), x = c.getContext('2d');
  let on = true, first = 0, last = 0;
  const paint = t => {
    if (!on) return;
    if (c.isConnected && t - last > 24) {           // about 40 frames a second is plenty, and kinder to old tablets
      last = t; first = first || t;
      const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
      if (w && h) {
        if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); draw(x, w, h, (t - first) / 1000);
        if (still) return on = false;
      }
    } else if (first && !c.isConnected) return on = false;
    requestAnimationFrame(paint);
  };
  requestAnimationFrame(paint);
  c.again = () => { if (!on) { on = true; first = 0; requestAnimationFrame(paint); } };
  c.setAttribute('aria-hidden', 'true');
  return c;
}

/* Full-screen panels sit on top of the world. While one is open the world waits. */
const open = [];   // closing the last one puts the focus back on the map, so space doesn't press the same button again
export const busy = () => open.length > 0;
export function panel(cls, onEscape) {
  const p = el('section', 'panel ' + cls), before = document.activeElement;
  p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
  p.escape = onEscape;
  p.close = () => { const i = open.indexOf(p); if (i < 0) return; open.splice(i, 1); p.remove(); behind(); const map = !open.length && document.querySelector('.map'), to = map || before; if (to && to.isConnected) to.focus({ preventScroll: true }); p.onclosed && p.onclosed(); };
  document.body.append(p); open.push(p); behind();
  return p;
}
function behind() { const top = open.at(-1); for (const n of [$('app'), ...open]) n.inert = !!top && n !== top; }
export const closeAll = () => { while (open.length) open.at(-1).close(); };
addEventListener('keydown', e => { const top = open.at(-1); if (e.key === 'Escape' && top && top.escape) { e.preventDefault(); top.escape(); } });

export function confetti(from) {
  if (calm()) return;
  const box = el('div', 'confetti'), cols = ['#ffc93c', '#ff6f91', '#4cc9f0', '#7bd650', '#b388ff', '#ffffff'];
  for (let i = 0; i < 36; i++) {
    const s = el('i'); s.style.cssText = `left:${rnd(100)}%;background:${cols[i % 6]};animation-delay:${rnd(500)}ms;animation-duration:${1500 + rnd(1100)}ms;--r:${rnd(720) - 360}deg;--x:${rnd(120) - 60}px;border-radius:${i % 3 ? 3 : 50}px`;
    box.append(s);
  }
  (from || document.body).append(box); setTimeout(() => box.remove(), 3400);
}

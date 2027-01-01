/* Drawing: the child's explorer, the exercise poses and the painted backdrops.
   Everything is drawn by code, so there are no picture files. Feet are at 0,0 and up is minus. */
export const INK = '#33204d';
const TAU = Math.PI * 2;

/* Characters get one dark outline round the whole shape. Each picture is painted twice: a fatter dark
   copy, then the colours on top. g.top() is for details such as eyes, which need no outline. */
export function ink(c, paint, o = 2.2, col = INK) {
  c.lineJoin = c.lineCap = 'round';
  for (const pass of [0, 1]) paint({
    fill(color, path) { c.beginPath(); path(c); if (pass) { c.fillStyle = color; c.fill(); } else { c.strokeStyle = c.fillStyle = col; c.lineWidth = o * 2; c.stroke(); c.fill(); } },
    line(pts, w, color) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = pass ? color : col; c.lineWidth = pass ? w : w + o * 2; c.stroke(); },
    at(x, y, r, f) { c.save(); c.translate(x, y); c.rotate(r); f(); c.restore(); },
    top(f) { if (pass) { c.save(); f(c); c.restore(); } }
  });
}
export const dot = (x, y, r, s = r, a = 0) => c => { c.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)); c.ellipse(x, y, r, s, a, 0, TAU); };
export const blob = (c, color, x, y, r, s = r, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, s, a, 0, TAU); c.fill(); };
export const shadow = (c, x, y, r) => blob(c, 'rgba(38,24,70,.22)', x, y, r, r * .32);

/* ---------- the explorer ---------- */
export const LOOKS = {
  skin: ['#ffdcc2', '#f3bd93', '#d99a68', '#b87445', '#8a5230', '#5d3622'],
  hair: ['#2a1c1a', '#5b3420', '#a8622b', '#e2b04a', '#d4572e', '#7a53c7'],
  style: ['short', 'bob', 'long', 'curls', 'puffs', 'scarf'],
  outfit: ['dungarees', 'hoodie', 'dress', 'sports'],
  colour: [['#ff6f61', '#3d5a98'], ['#ffc22e', '#2f7f79'], ['#38b6e8', '#5b3f9e'], ['#66bd55', '#7a4a2b'], ['#f279b2', '#54479c'], ['#8d6be0', '#26436e']],
  badge: ['star', 'paw', 'leaf', 'moon', 'bolt', 'heart'],
  wheels: [false, true]
};
export const LOOK_NAMES = { skin: 'Skin', hair: 'Hair colour', style: 'Hair', outfit: 'Outfit', colour: 'Colours', badge: 'Badge', wheels: 'Gets about by' };
export const plainLook = () => ({ skin: 1, hair: 1, style: 0, outfit: 0, colour: 0, badge: 0, wheels: 0 });

/* Long hair hangs behind the shoulders, so from the front it is painted before the body */
function hairBehind(g, L) {
  const hair = LOOKS.hair[L.hair], st = LOOKS.style[L.style];
  if (st === 'bob') g.fill(hair, c => c.roundRect(-26, -20, 52, 40, [20, 20, 12, 12]));
  if (st === 'long') g.fill(hair, c => c.roundRect(-26, -22, 52, 60, [22, 22, 14, 14]));
}
function headFront(g, L, back) {
  const hair = LOOKS.hair[L.hair], skin = LOOKS.skin[L.skin], st = LOOKS.style[L.style], cloth = LOOKS.colour[L.colour][0];
  if (st === 'scarf') {
    g.fill(cloth, c => { c.moveTo(-24, -4); c.arc(0, -4, 24, Math.PI, 0); c.quadraticCurveTo(25, 14, 17, 25); c.quadraticCurveTo(0, 31, -17, 25); c.quadraticCurveTo(-25, 14, -24, -4); });
    if (!back) g.top(c => blob(c, skin, 0, 1, 17.5, 18));
  } else {
    if (back) hairBehind(g, L);
    if (st === 'puffs') { g.fill(hair, dot(-22, -19, 12)); g.fill(hair, dot(22, -19, 12)); }
    if (st === 'curls') for (let i = 0; i < 11; i++) { const a = Math.PI * (.86 + i * .128); g.fill(hair, dot(Math.cos(a) * 21, Math.sin(a) * 21 - 3, 9.5)); }
    g.fill(skin, dot(0, 0, 22, 21)); g.fill(skin, dot(-22, 3, 4)); g.fill(skin, dot(22, 3, 4));
    if (back) { g.fill(hair, dot(0, -2, 23, 21.5)); if (st === 'long') g.fill(hair, c => c.roundRect(-24, -6, 48, 42, 14)); }
    else g.top(c => {
      c.fillStyle = hair; c.beginPath(); c.moveTo(-23.5, 1); c.arc(0, -1, 23.5, Math.PI, 0);
      if (st === 'curls') { for (const x of [14, 5, -5, -14]) c.arc(x, -12, 6, 0, Math.PI); }
      else c.bezierCurveTo(21, -9, 12, -11, 5, -12), c.bezierCurveTo(-4, -5, -15, -7, -20, -8), c.quadraticCurveTo(-23, -4, -23.5, 1);
      c.fill();
    });
  }
  if (!back) g.top(c => {
    blob(c, INK, -8.5, 2, 3, 3.8); blob(c, INK, 8.5, 2, 3, 3.8); blob(c, '#fff', -7.5, .6, 1.1); blob(c, '#fff', 9.5, .6, 1.1);
    blob(c, 'rgba(255,90,90,.32)', -13.5, 8.5, 3.6, 2.4); blob(c, 'rgba(255,90,90,.32)', 13.5, 8.5, 3.6, 2.4);
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 6.5, 5, .25, Math.PI - .25); c.stroke();
  });
}
function headSide(g, L) {
  const hair = LOOKS.hair[L.hair], skin = LOOKS.skin[L.skin], st = LOOKS.style[L.style], cloth = LOOKS.colour[L.colour][0];
  const cap = (col, r) => g.top(c => { c.fillStyle = col; c.beginPath(); c.arc(0, -1, r, Math.PI * .62, Math.PI * 1.8); c.quadraticCurveTo(12, -12, 3, -11); c.quadraticCurveTo(2, 2, -7, 10); c.fill(); });
  if (st === 'scarf') { g.fill(cloth, dot(-2, -2, 24, 23)); g.fill(cloth, dot(-7, 14, 15, 14)); g.fill(skin, dot(9, 2, 14, 16)); g.top(c => { blob(c, cloth, -4, -1, 9, 21); }); }
  else {
    if (st === 'bob') g.fill(hair, dot(-11, 5, 15, 15)); if (st === 'long') g.fill(hair, c => c.roundRect(-26, -12, 24, 48, 12)); if (st === 'puffs') g.fill(hair, dot(-15, -20, 12));
    if (st === 'curls') for (let i = 0; i < 9; i++) { const a = Math.PI * (.68 + i * .135); g.fill(hair, dot(Math.cos(a) * 20, Math.sin(a) * 20 - 3, 9.5)); }
    g.fill(skin, dot(0, 0, 22, 21)); g.fill(skin, dot(22, 4, 3.5)); cap(hair, 23.5); g.top(c => blob(c, skin, -3, 4, 4, 5));
  }
  g.top(c => { blob(c, INK, 12, 1.500, 2.9, 3.8); blob(c, '#fff', 13, 0, 1.1); blob(c, 'rgba(255,90,90,.32)', 9, 9, 3.6, 2.4); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(14, 8, 4.5, .5, 2.2); c.stroke(); });
}
function badge(c, name, x, y) {
  blob(c, '#ffc93c', x, y, 4.6); c.fillStyle = INK; c.translate(x, y); c.beginPath();
  if (name === 'star') for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.5 : 3.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  else if (name === 'paw') { dot(0, 1, 2)(c); dot(-2.500, -1.5, .9)(c); dot(0, -2.3, .9)(c); dot(2.5, -1.5, .9)(c); }
  else if (name === 'leaf') { c.moveTo(-3, 3); c.quadraticCurveTo(-3, -3, 3, -3); c.quadraticCurveTo(3, 3, -3, 3); }
  else if (name === 'moon') { c.arc(0, 0, 3.2, .9, 5.4); c.quadraticCurveTo(-1, 0, 2, 2.500); }
  else if (name === 'bolt') { c.moveTo(1, -3.5); c.lineTo(-2.500, .6); c.lineTo(-.3, .6); c.lineTo(-1, 3.5); c.lineTo(2.5, -.6); c.lineTo(.3, -.6); }
  else { c.moveTo(0, 3); c.bezierCurveTo(-5, -1, -2, -4, 0, -1.5); c.bezierCurveTo(2, -4, 5, -1, 0, 3); }
  c.fill();
}
const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function wheels(g, side, under) {
  if (side) {
    if (under) { g.line([[-15, -52], [-13, -20], [14, -20]], 6, '#54479c'); g.line([[14, -20], [19, -5], [25, -5]], 4, '#8b83ad'); g.fill('#54506e', dot(17, -5, 5)); }
    else { g.top(c => { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(-5, -17, 17, 0, TAU); c.stroke(); c.strokeStyle = '#ffc93c'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#cfc8ea'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.moveTo(-5 - 14 * Math.cos(a), -17 - 14 * Math.sin(a)); c.lineTo(-5 + 14 * Math.cos(a), -17 + 14 * Math.sin(a)); } c.stroke(); blob(c, INK, -5, -17, 3); }); }
  } else if (under) { g.fill('#54479c', c => c.roundRect(-15, -50, 30, 32, 6)); g.fill('#ffc93c', dot(-20, -17, 4.5, 17)); g.fill('#ffc93c', dot(20, -17, 4.5, 17)); }
}
function seat(g, side) {
  if (side) { g.line([[-16, -50], [-14, -20], [14, -20]], 6, '#c98242'); g.line([[-14, -18], [-16, -1]], 5, '#a5642d'); g.line([[12, -18], [14, -1]], 5, '#a5642d'); }
  else { g.fill('#c98242', c => c.roundRect(-17, -54, 34, 34, 6)); g.line([[-15, -20], [-16, -1]], 5, '#a5642d'); g.line([[15, -20], [16, -1]], 5, '#a5642d'); g.fill('#dd9650', c => c.roundRect(-18, -23, 36, 7, 3)); }
}
/* p says where every joint is. Two of these make an animation. */
export function explorer(c, L, p) {
  const [main, second] = LOOKS.colour[L.colour], skin = LOOKS.skin[L.skin], fit = LOOKS.outfit[L.outfit], side = p.view === 'side', back = p.view === 'back';
  c.save(); if (p.flip) c.scale(-1, 1); if (p.y) c.translate(0, p.y);
  ink(c, g => {
    const arm = (a, far) => { const [s, e, h] = a, top = fit === 'hoodie' || fit === 'dungarees'; g.line([s, e, h], 7.5, skin); g.line([s, e], 9.5, main); if (fit === 'hoodie') g.line([e, mid(e, h, .7)], 9.5, main); g.fill(skin, dot(h[0], h[1], 4.6)); };
    const leg = l => { const [h, k, f] = l, dir = side ? 5 : Math.sign(f[0]) * 1.5; g.line([h, k, f], 9, fit === 'sports' || fit === 'dress' ? skin : second); g.line([h, fit === 'sports' ? mid(h, k, .9) : h], 11, fit === 'dress' ? main : second); const t = p.toe || [dir, 0]; g.line([f, [f[0] + t[0], f[1] + t[1]]], 9, fit === 'sports' ? '#ffffff' : '#7b3f2a'); };
    const [n, h] = [p.neck, p.hip];
    if (p.seat) L.wheels ? wheels(g, side, true) : seat(g, side);
    if (!side && !back) g.at(p.head[0], p.head[1], p.tilt || 0, () => hairBehind(g, L));
    if (side) { arm(p.arms[1], true); leg(p.legs[1]); } else { leg(p.legs[0]); leg(p.legs[1]); }
    if (fit === 'dress' && !p.flat) g.fill(main, c => { c.moveTo(n[0] - 8, n[1]); c.lineTo(n[0] + 8, n[1]); c.lineTo(h[0] + 18, h[1] + 8); c.quadraticCurveTo(h[0], h[1] + 12, h[0] - 18, h[1] + 8); });
    g.line([mid(n, h, .1), h], side ? 21 : 25, main);
    if (fit === 'dungarees') g.line([mid(n, h, .62), h], side ? 21 : 25, second);
    if (fit === 'sports') g.line([mid(n, h, .95), h], side ? 21 : 25, second);
    g.top(c => {
      if (back || p.flat) return;
      if (fit === 'dungarees' && !side) { c.fillStyle = second; c.beginPath(); c.roundRect(h[0] - 8, n[1] + 6, 16, 16, 3); c.fill(); }
      if (fit === 'hoodie' && !side) { c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.roundRect(h[0] - 8, h[1] - 5, 16, 9, 4); c.fill(); }
      if (fit === 'sports' && !side) { c.fillStyle = '#fff'; c.fillRect(h[0] - 12.5, h[1] - 9, 25, 3); }
      c.save(); badge(c, LOOKS.badge[L.badge], n[0] + (side ? 3 : 4.5), n[1] + 11); c.restore();
    });
    if (side) leg(p.legs[0]);
    if (p.seat && L.wheels && side) wheels(g, side, false);
    if (!p.armsOver) (side ? [p.arms[0]] : p.arms).forEach(a => arm(a));
    g.at(p.head[0], p.head[1], p.tilt || 0, () => side ? headSide(g, L) : headFront(g, L, back));
    if (p.armsOver) (side ? [p.arms[0]] : p.arms).forEach(a => arm(a));
  });
  c.restore();
}

/* ---------- poses ---------- */
export const wave = t => (1 - Math.cos(t * TAU)) / 2;                                        // 0 → 1 → 0 once per repeat
export const armAt = (s, a, len = 13) => { const [x, y] = [Math.sin(a), Math.cos(a)]; return [[s * 12, -46], [s * (12 + x * len), -46 + y * len], [s * (12 + x * len * 1.9), -46 + y * len * 1.9]]; };
export const upright = o => ({ view: 'front', neck: [0, -50], hip: [0, -27], head: [0, -73], legs: [[[-6, -24], [-7, -13], [-7, -2]], [[6, -24], [7, -13], [7, -2]]], arms: [armAt(-1, .35), armAt(1, .35)], ...o });

export function standing(t, view = 'front', walk = 0, L = {}) {
  const s = Math.sin(t * TAU), b = walk ? -Math.abs(s) * 2 : -wave(t) * .8;
  if (L.wheels) {
    const p = seated(view === 'side' ? 'side' : 'front'); p.view = view;
    if (walk) p.arms = view === 'side' ? [[[0, -44], [-8, -34], [-2 + s * 8, -27]], [[0, -44], [-6, -34], [2 - s * 8, -27]]] : [[[-12, -46], [-19, -37], [-20, -27 + s * 4]], [[12, -46], [19, -37], [20, -27 + s * 4]]];
    p.y = b * .4; return p;
  }
  if (view === 'side') { const k = walk ? s * 9 : 0; return upright({ view, y: b, legs: [[[0, -24], [k * .6 + 1, -13], [k, -2 - Math.max(0, -Math.cos(t * TAU)) * walk * 4]], [[0, -24], [-k * .6 + 1, -13], [-k, -2 - Math.max(0, Math.cos(t * TAU)) * walk * 4]]], arms: [[[0, -46], [-k * .7 - 1, -36], [-k * 1.1 + 2, -27]], [[0, -46], [k * .7 - 1, -36], [k * 1.1 + 2, -27]]] }); }
  const l = walk ? Math.max(0, s) * 6 : 0, r = walk ? Math.max(0, -s) * 6 : 0;
  return upright({ view, y: b, legs: [[[-6, -24], [-7, -13 - l * .5], [-7, -2 - l]], [[6, -24], [7, -13 - r * .5], [7, -2 - r]]], arms: [armAt(-1, .3 + (walk ? r * .04 : 0)), armAt(1, .3 + (walk ? l * .04 : 0))] });
}
export const cheering = t => upright({ y: -Math.abs(Math.sin(t * TAU)) * 9, arms: [armAt(-1, 2.6 + Math.sin(t * TAU * 2) * .2, 19), armAt(1, 2.6 - Math.sin(t * TAU * 2) * .2, 19)], armsOver: true });
export function seated(view) {
  return view === 'side'
    ? { view, seat: true, neck: [-3, -50], hip: [-4, -27], head: [0, -73], legs: [[[-3, -25], [15, -24], [17, -4]], [[-3, -25], [13, -24], [14, -4]]], arms: [[[-1, -45], [4, -35], [12, -29]], [[-1, -45], [4, -35], [12, -29]]] }
    : upright({ seat: true, legs: [[[-7, -22], [-9, -16], [-9, -2]], [[7, -22], [9, -16], [9, -2]]] });
}
/* Every exercise has a full, a gentle (standing) and a seated way to do it. t runs 0 to 1 for each repeat. */
export const EXERCISES = {
  starJumps: {
    full: { name: 'star jumps', say: 'star jumps', cues: ['Stand tall with your arms by your sides.', 'Jump your feet apart and swing your arms up high.', 'Jump back in. That is one.'],
      pose: t => { const o = wave(t), y = -Math.abs(Math.sin(t * TAU)) * 11, f = 6 + o * 17; return upright({ y, arms: [armAt(-1, .3 + o * 2.35, 13 + o * 6), armAt(1, .3 + o * 2.35, 13 + o * 6)], armsOver: o > .5, legs: [[[-6, -24], [-7 - o * 8, -13], [-f, -2]], [[6, -24], [7 + o * 8, -13], [f, -2]]] }); } },
    gentle: { name: 'star steps', say: 'star steps, with no jumping', cues: ['Stand tall with your arms by your sides.', 'Step one foot out and reach both arms up.', 'Step back in, then use the other foot next time.'],
      pose: (t, n = 0) => { const o = wave(t), L = n % 2 ? 0 : o, R = n % 2 ? o : 0; return upright({ arms: [armAt(-1, .3 + o * 2.35, 13 + o * 6), armAt(1, .3 + o * 2.35, 13 + o * 6)], armsOver: o > .5, legs: [[[-6, -24], [-7 - L * 8, -13], [-7 - L * 16, -2]], [[6, -24], [7 + R * 8, -13], [7 + R * 16, -2]]] }); } },
    seated: { name: 'seated stars', say: 'seated stars', cues: ['Sit tall with your arms by your sides.', 'Sweep your arms out and up like a star.', 'Bring them back down. That is one.'],
      pose: t => { const o = wave(t), p = seated('front'); return { ...p, arms: [armAt(-1, .3 + o * 2.35, 13 + o * 6), armAt(1, .3 + o * 2.35, 13 + o * 6)], armsOver: o > .5 }; } }
  },
  pressUps: {
    full: { name: 'press-ups', say: 'press ups', cues: ['Hands under your shoulders. Knees on the floor is fine.', 'Keep your body straight and bend your arms.', 'Push the floor away. That is one.'],
      pose: t => { const d = wave(t), s = [20, -31 + d * 16], f = [-46, -5], h = mid(f, s, .58); return { view: 'side', flat: true, neck: s, hip: h, head: [s[0] + 19, s[1] - 9], tilt: .35, toe: [2, 4], legs: [[h, mid(h, f), f], [h, mid(h, f), f]], arms: [[[s[0], s[1] + 2], [18 - d * 13, -15 - (1 - d) * 1], [24, -3]], [[s[0], s[1] + 2], [18 - d * 13, -15], [27, -3]]] }; } },
    gentle: { wall: 37, name: 'wall push-ups', say: 'wall push ups', cues: ['Stand an arm’s length from a wall, hands flat on it.', 'Bend your arms and lean in slowly.', 'Push the wall away. That is one.'],
      pose: t => { const d = wave(t), x = -8 + d * 14; return { view: 'side', neck: [x, -50], hip: [x * .5 - 9, -27], head: [x + 4, -73], tilt: d * .12, legs: [[[x * .5 - 9, -25], [-13, -13], [-18, -2]], [[x * .5 - 9, -25], [-15, -13], [-20, -2]]], arms: [[[x + 2, -46], [x + 13, -40 + d * 6], [33, -50]], [[x + 2, -46], [x + 13, -38 + d * 6], [33, -46]]] }; } },
    seated: { name: 'seated pushes', say: 'seated pushes', cues: ['Sit tall with your hands by your chest.', 'Push both hands forwards, slow and strong.', 'Pull them back in. That is one.'],
      pose: t => { const d = 1 - wave(t), p = seated('side'), x = 12 + d * 18; return { ...p, arms: [[[-1, -45], [2 + d * 11, -38 - d * 5], [x, -46]], [[-1, -45], [3 + d * 11, -40 - d * 5], [x + 2, -48]]] }; } }
  },
  plank: {
    full: { name: 'a plank', say: 'plank', cues: ['Lean on your forearms. Knees on the floor is fine.', 'Make your body long and straight.', 'Keep breathing and hold it there.'],
      pose: t => { const b = Math.sin(t * TAU) * .6, s = [18, -21 + b], f = [-47, -5], h = mid(f, s, .58); return { view: 'side', flat: true, neck: s, hip: h, head: [s[0] + 19, s[1] - 9], tilt: .2, toe: [2, 4], legs: [[h, mid(h, f), f], [h, mid(h, f), f]], arms: [[[s[0], s[1] + 2], [18, -5], [34, -4]], [[s[0], s[1] + 2], [20, -5], [36, -4]]] }; } },
    gentle: { wall: 34, name: 'a wall lean', say: 'wall lean', cues: ['Rest your forearms on a wall.', 'Step your feet back and make your body straight.', 'Keep breathing and hold it there.'],
      pose: t => { const x = 5 + Math.sin(t * TAU) * .5; return { view: 'side', neck: [x, -50], hip: [-7, -27], head: [x + 5, -73], tilt: .08, legs: [[[-7, -25], [-14, -13], [-20, -2]], [[-7, -25], [-16, -13], [-22, -2]]], arms: [[[x + 2, -46], [30, -44], [30, -60]], [[x + 2, -46], [30, -42], [30, -58]]] }; } },
    seated: { name: 'strong wings', say: 'strong wings', cues: ['Sit tall and squeeze your tummy.', 'Stretch your arms out wide like wings.', 'Keep breathing and hold them up.'],
      pose: t => { const a = 1.62 + Math.sin(t * TAU) * .04; return { ...seated('front'), arms: [armAt(-1, a, 15), armAt(1, a, 15)] }; } }
  }
};

/* ---------- painted backdrops ---------- */
export const PLACE = {
  hub: { sky: ['#8fe0f7', '#fff2c4'], far: '#a9d9a0', mid: '#7cc56f', near: '#5fae57', ground: '#8fd16a' },
  meadow: { sky: ['#7fd4f5', '#fdf3c0'], far: '#b5dc8c', mid: '#8ccc62', near: '#66b04c', ground: '#93d565' },
  river: { sky: ['#79d3f0', '#e2f7e0'], far: '#9fd8c5', mid: '#5cbcd6', near: '#3ba0c6', ground: '#e9d596' },
  lane: { sky: ['#a7e3c4', '#f7efae'], far: '#7fbf83', mid: '#4b9a63', near: '#2f7a54', ground: '#79b85a' },
  crags: { sky: ['#ffc9a3', '#ffe9bd'], far: '#d9a9a6', mid: '#b385a0', near: '#8b6a96', ground: '#d8b48c' }
};
const ridge = (c, w, y, a, n, col, base, k = 0) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, base); c.lineTo(0, y); for (let i = 0; i < n; i++) { const x = w / n; c.quadraticCurveTo(x * (i + .5), y + ((i + k) % 2 ? a : -a), x * (i + 1), y); } c.lineTo(w, base); c.fill(); };
/* Scenery for the new lands. lands.js fills this in */
export const DECO = {};
/* horizon: how far down the ground starts, 0 to 1 */
export function backdrop(c, w, h, place, horizon = .68) {
  const P = PLACE[place], y = h * horizon, u = Math.min(w, h) / 300, g = c.createLinearGradient(0, 0, 0, y);
  g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (DECO[place]) { c.save(); DECO[place](c, w, h, y, u); c.restore(); return; }
  blob(c, '#fffbe2', w * .82, y * .28, 20 * u); c.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, z, s] of [[.16, .2, 1], [.55, .12, .7]]) { c.beginPath(); for (const [a, b, r] of [[-20, 0, 12], [0, -6, 17], [20, 0, 12]]) dot(w * x + a * u * s, y * z + b * u * s + 14 * u, r * u * s)(c); c.fill(); }
  if (place === 'crags') for (const [col, k, d] of [[P.far, .62, 0], [P.mid, .4, .13]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 5; i++) { const x = w * (i / 5 + d - .1); c.lineTo(x, y); c.lineTo(x + w * .05, y - y * k * (i % 2 ? .75 : 1)); c.lineTo(x + w * .11, y - y * k * (i % 2 ? .68 : .92)); } c.lineTo(w, y); c.lineTo(w, h); c.fill(); }
  else { ridge(c, w, y - 34 * u, 34 * u, 3, P.far, h); ridge(c, w, y - 8 * u, 22 * u, 4, P.mid, h, 1); }
  c.fillStyle = P.ground; c.fillRect(0, y, w, h - y); ridge(c, w, y + 3 * u, 5 * u, 6, P.ground, h);
  if (place === 'lane' || place === 'meadow' || place === 'hub') for (const x of place === 'lane' ? [.02, .12, .24, .78, .9, 1] : [.03, .97]) { const r = (place === 'lane' ? 34 : 30) * u; blob(c, P.near, w * x, y - r * .5, r, r * .95); blob(c, P.mid, w * x - r * .25, y - r * .8, r * .6, r * .5); }
  if (place === 'river') { c.fillStyle = '#54b9dc'; c.fillRect(0, y - 14 * u, w, 26 * u); c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.roundRect(w * (i / 7 + .03), y - 6 * u + (i % 3) * 6 * u, 26 * u, 2.500 * u, 2 * u); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,.55)'; if (place === 'meadow' || place === 'hub') for (let i = 0; i < 12; i++) blob(c, i % 3 ? '#fff' : '#ffd84d', w * ((i * .37) % 1), y + (h - y) * (.2 + (i * .29) % .7), 3 * u);
  if (place === 'crags') for (let i = 0; i < 6; i++) blob(c, 'rgba(120,80,100,.25)', w * ((i * .37 + .1) % 1), y + (h - y) * (.25 + (i * .31) % .65), 12 * u, 4 * u);
}

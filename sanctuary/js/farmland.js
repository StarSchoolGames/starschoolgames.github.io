/* The farm a child can walk into: its map, its colours and everything standing in it. One map is shared by every land.
   world.js runs it like any other place. What the buttons do is in farmjobs.js. How fields work is in crops.js.
   kid.homes[place].farm = { p: [six fields], up: { what has been added }, g: how big the giant vegetable is }
   kid.farm = { crates, treats, did: { dig, water, pick, fed, giant }, mud: { found in the mud } } and is shared by all the farms. */
import { ink, dot, blob, shadow, INK } from './art.js';
import { P } from './pets.js';
import { landOf } from './lands.js';
import { drawCrop, stageOf, drawBarn, homeOf } from './farm.js';
import { look, drawDigger, drawTractor, drawDrop } from './vehicles.js';
import { COLS, squares, growth, needs, plant, sprite, drawVeg } from './crops.js';
import { PLACES } from './creatures.js';
import { energy } from './store.js';
import { RIDES, idle, mascot } from './rides.js';
import { byId } from './creatures.js';

const T = 48;
export const farmOf = (kid, place) => { const h = homeOf(kid, place); h.farm = h.farm || { p: [null, null, null, null, null, null], up: {}, g: 0 }; return h.farm; };
export const barnOf = kid => { const b = kid.farm = kid.farm || {}; b.crates = b.crates || 0; b.treats = b.treats || 0; b.did = b.did || {}; b.mud = b.mud || {}; return b; };
export const isFarm = (kid, place) => !!place && ((kid.homes[place] || {}).lv || 0) >= 2;
export const GIANT = 8;                                                // jobs until the giant vegetable can be pulled up
/* things to get at the farm shop, and how many crates each needs. Paint can be changed as often as they like */
export const SHOP = {
  paint: { name: 'Tractor paint', cost: 1, say: 'Choose a new colour for your machines.' },
  ducks: { name: 'Duck pond', cost: 2, say: 'Three ducks would love to live on your pond.' },
  slide: { cost: 3 }, windmill: { name: 'Windmill', cost: 4, say: 'A big windmill that turns in the wind.' }, bouncy: { cost: 4 }, roundabout: { cost: 5 },
  tree: { name: 'Treehouse', cost: 6, say: 'A treehouse with a ladder and a flag.' }, wheel: { cost: 8 }, coaster: { cost: 10 }
};

/* ---- colours for the four places near home. The other lands bring their own ---- */
const pathy = ['rgba(120,80,40,.22)', '#f3dca4', '#fbeac0'], water = ['#d9c07f', '#8fe0ee', '#4db9df', '#3aa6d2'];
const tree = p => c => { shadow(c, 0, 0, 30); ink(c, g => { g.line([[0, 0], [0, -30]], 14, '#7d4f33'); for (const [x, y, r] of [[-19, -46, 20], [19, -46, 20], [0, -68, 24], [0, -44, 22]]) g.fill(p[0], dot(x, y, r)); }); for (const [x, y, r] of [[-6, -72, 15], [-20, -50, 10], [14, -50, 9]]) blob(c, p[1], x, y, r, r * .8); };
const rock = c => { shadow(c, 0, 0, 30); ink(c, g => g.fill('#a07f97', P('M-30 2 L-26 -30 L-8 -52 L14 -46 L30 -20 L28 2Z'))); blob(c, '#c3a3b3', -6, -34, 12, 8, -.4); };
const green = tree(['#4ba355', '#79c765']), lime = tree(['#62b04a', '#97d264']), pink = tree(['#f290b3', '#ffc2d6']);
const HERE = {
  meadow: { wall: ['#2c6b42', '#3f8f4d', '#5bad58', '#86c96b'], flat: '#93d565', specks: ['#ffffff', '#ffdf5a', '#ff9ec4'], trees: [green, lime, pink] },
  river: { wall: ['#2c6b42', '#3f8f4d', '#5bad58', '#86c96b'], flat: '#b6dc7c', specks: ['#fff6d8', '#ffffff', '#8fd0f0'], trees: [green, lime, green] },
  lane: { wall: ['#1f5c43', '#2f7f52', '#4aa261', '#74c274'], flat: '#7dbb5e', specks: ['#ffd1e1', '#ffffff', '#b9a2ff'], trees: [green, green, pink] },
  crags: { wall: ['#7b5a78', '#a07f97', '#b592a6', '#d3bac6'], flat: '#dfbd95', specks: ['#f0d5b1', '#b99677', '#ffffff'], trees: [rock, lime, rock] }
};
const theme = place => ({ ...(landOf[place] || { path: pathy, pool: water, ...HERE[place] }), id: place });

/* ---- the map ---- measured in squares, like world.js */
export const FIELDS = [[17, 3.2], [22.6, 3.2], [17, 7.6], [22.6, 7.6], [17, 12], [22.6, 12]], FW = 4, FH = 3;
const SPOT = { gate: [15, 19.7], board: [11.6, 17.9], barn: [5.6, 5.3], pump: [8.9, 14.5], digger: [10, 12.3], tractor: [13, 12.3], giant: [11.8, 6.4], shop: [22.6, 17.9], slide: [30.6, 6.2], bouncy: [35.2, 6.2], roundabout: [30.6, 10.8], wheel: [35.4, 11.8], coaster: [32.8, 17.2], windmill: [9.6, 4.2], tree: [3.9, 18.9], pond: [5.1, 14.4] };
const CELLS = { board: [11, 17, 12, 17], barn: [4, 4, 6, 4], pump: [8, 14, 8, 14], digger: [9, 12, 10, 12], tractor: [12, 12, 13, 12], giant: [11, 5, 12, 6], shop: [21, 17, 23, 17], slide: [29, 5, 31, 5], bouncy: [34, 5, 36, 5], roundabout: [29, 10, 31, 10], wheel: [34, 11, 36, 11], coaster: [30, 16, 35, 16], windmill: [9, 3, 10, 3], tree: [3, 18, 4, 18] };
/* where to stand to play with the pond */
const BANK = { ducks: [5.1, 16] };
export const farmMap = place => ({
  id: 'farm:' + place, farm: place, land: theme(place), W: 40, H: 22, GROUND: [['farm', 2, 2, 37, 19]], GAPS: [], BLOCKS: [[2, 2, 2, 3], [37, 19, 37, 19], [2, 10, 2, 10]], OBSTACLES: [], PENS: [], SIGNS: [], SPOTS: [], FINDS: [], HOUSE: null,
  POOLS: [[SPOT.pond[0], SPOT.pond[1], 2.5, 1.7]], PATHS: [[[15, 20.2], [15, 3.6]], [[15, 9.5], [5.6, 9.5], [5.6, 6]], [[15, 15.1], [9, 15.1]], [[11.6, 18.5], [27.6, 18.5], [27.6, 6.8], [35.2, 6.8]], [[27.6, 11.8], [33.4, 11.8]]],
  STANDS: Object.keys(CELLS).concat('gate').map(id => ({ type: 'farm', id, x: SPOT[id][0], y: SPOT[id][1] + (id === 'gate' ? 0 : .5), cells: CELLS[id] || [0, 0, 0, 0] })).concat({ type: 'farm', id: 'ducks', x: BANK.ducks[0], y: BANK.ducks[1], cells: [0, 0, 0, 0] }),
  start: [13.5, 17.7], back: { x: 15, y: 18 }, gates: {}, names: [], home: place
});

/* ---- pictures. Feet at 0,0 ---- */
const soil = (c, x, y, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x + 1.5, y + 1.5, FW * T / COLS - 3, FH * T / 4 - 3, 9); c.fill(); };
const bed = (c, m) => { for (const [x, y] of squares(m)) { soil(c, x * FW * T / COLS, y * FH * T / 4 + 2, '#5b3420'); soil(c, x * FW * T / COLS, y * FH * T / 4, '#8a5636'); blob(c, '#a5683d', (x + .42) * FW * T / COLS, (y + .36) * FH * T / 4, 9, 4); } };
function board(c) { shadow(c, 0, 0, 40); ink(c, g => { for (const x of [-34, 34]) g.line([[x, 0], [x, -62]], 8, '#8a5a33'); g.fill('#c98a4b', c => c.roundRect(-46, -78, 92, 52, 5)); g.fill('#e2604f', P('M-54 -76 L0 -100 L54 -76Z')); g.top(c => { for (const [x, y, col, a] of [[-27, -54, '#fff0cf', -.06], [0, -51, '#ffe27a', .04], [27, -54, '#cfeeff', -.03]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-11, -14, 22, 28); c.fillStyle = 'rgba(51,32,77,.45)'; for (const k of [-4, 2, 8]) c.fillRect(-7, k, 14, 2.5); blob(c, '#ef4b4b', 0, -11, 3); c.restore(); } }); }); }
function pump(c) { shadow(c, 0, 0, 24); ink(c, g => { g.line([[0, -2], [0, -52]], 15, '#4f78b8'); g.line([[0, -52], [-26, -62], [-34, -40]], 6, '#55486b'); g.line([[6, -36], [22, -36], [22, -26]], 8, '#4f78b8'); g.fill('#ffc93c', dot(0, -58, 9, 7)); g.fill('#c98242', P('M12 -16 L34 -16 L31 2 L15 2Z')); g.top(c => blob(c, '#8fe0ee', 23, -16, 9, 3)); }); }
function stall(c) { shadow(c, 0, 0, 74); ink(c, g => { for (const x of [-62, 62]) g.line([[x, 0], [x, -70]], 7, '#8a5a33'); g.fill('#c98a4b', c => c.roundRect(-66, -34, 132, 34, 4)); [['#f04438', -44], ['#ffc93c', -16], ['#6cbf55', 14], ['#a82d72', 42]].forEach(([col, x]) => { g.fill('#e9c98a', c => c.roundRect(x - 13, -44, 27, 13, 2)); for (const d of [-6, 1, 8]) g.fill(col, dot(x + d, -46, 5)); }); ['#9a78e8', '#fff0cf', '#9a78e8', '#fff0cf', '#9a78e8', '#fff0cf'].forEach((col, i) => g.fill(col, c => { const x = -75 + i * 25; c.moveTo(x + 5, -94); c.lineTo(x + 25, -94); c.lineTo(x + 25, -66); c.arc(x + 12.5, -66, 12.5, 0, Math.PI); c.closePath(); })); }); }
function gate(c) { ink(c, g => { for (const x of [-52, 52]) g.line([[x, 6], [x, -66]], 11, '#8a5a33'); g.fill('#fff0cf', c => c.roundRect(-60, -94, 120, 30, 8)); for (const s of [-1, 1]) { g.at(s * 48, 0, s * .12, () => { for (const y of [-12, -26, -40]) g.line([[0, y], [s * -20, y + 6]], 5, '#d9a35f'); g.line([[s * -20, -2], [s * -20, -38]], 6, '#d9a35f'); }); } g.top(c => { c.fillStyle = INK; c.font = '400 21px "Titan One", sans-serif'; c.textAlign = 'center'; c.fillText('Farm', 0, -72); }); }); }
export function windmill(c, t = 0) { shadow(c, 0, 0, 36); ink(c, g => { g.fill('#fff0cf', P('M-27 0 L-17 -88 L17 -88 L27 0Z')); g.fill('#e2604f', P('M-22 -86 Q0 -118 22 -86Z')); g.fill('#a5683d', c => c.roundRect(-9, -26, 18, 26, [9, 9, 0, 0])); g.fill('#9fe4f5', dot(0, -54, 7)); g.at(0, -88, t * .9, () => { for (let i = 0; i < 4; i++) g.at(0, 0, i * 1.571, () => { g.line([[0, 0], [0, -48]], 4, '#8a5a33'); g.fill('#ffd84d', c => c.roundRect(1, -48, 14, 34, 2)); }); g.fill('#8a5a33', dot(0, 0, 5)); }); }); }
export function treehouse(c) { shadow(c, 0, 0, 46); ink(c, g => { g.line([[0, 0], [0, -62]], 22, '#7d4f33'); for (const [x, y, r] of [[-40, -76, 26], [40, -76, 26], [0, -124, 32], [-26, -106, 26], [28, -106, 26]]) g.fill('#4ba355', dot(x, y, r)); g.fill('#e9b877', c => c.roundRect(-34, -100, 68, 42, 4)); g.fill('#e2604f', P('M-42 -98 L0 -126 L42 -98Z')); g.fill('#5a3420', c => c.roundRect(-26, -90, 20, 32, 4)); g.fill('#9fe4f5', c => c.roundRect(6, -88, 18, 16, 3)); for (const x of [14, 28]) g.line([[x, -58], [x, 0]], 4, '#c98242'); for (let y = -50; y < 0; y += 11) g.line([[14, y], [28, y]], 4, '#c98242'); g.line([[0, -126], [0, -150]], 3, '#8a5a33'); g.fill('#ffc93c', P('M0 -150 L22 -142 L0 -134Z')); }); }
export const duck = (c, flip) => { c.save(); if (flip) c.scale(-1, 1); ink(c, g => { g.fill('#fff6d8', dot(0, -7, 15, 9)); g.fill('#fff6d8', dot(11, -19, 7.5)); g.fill('#ff9d3c', dot(20, -18, 5, 2.6)); g.top(c => { blob(c, '#ffe08a', -4, -8, 7, 4, .2); blob(c, INK, 13, -21, 1.6); }); }); c.restore(); };
/* the giant vegetable: a little bigger after every job */
const KIND = { meadow: 'pumpkin', river: 'cabbage', lane: 'beetroot', crags: 'potato', sea: 'mushroom', dino: 'plum', cloud: 'strawberry', lagoon: 'mango', snow: 'carrot', sav: 'melon', lava: 'chilli' };
export const giantOf = place => KIND[place];
export function giant(c, place, g) { const k = .8 + Math.min(1, g / GIANT) * 2.4; shadow(c, 0, 0, 18 * k); ink(c, q => q.fill('#7a4a2c', dot(0, 0, 20 + k * 11, 8 + k * 3))); sprite(c, 'giant:' + place + k.toFixed(1), 46 * k + 20, 46 * k + 20, 1.5, q => { q.translate(0, -19 * k); q.scale(k, k); drawVeg(q, KIND[place]); }); ink(c, q => { for (const s of [-1, 1]) q.fill('#6cbf55', dot(s * (12 + k * 8), -3, 12, 6, s * -.4)); }); }

/* ---- what is drawn each frame. s: { c, see, put, list, time, still, kid, scale } from world.js ---- */
export function drawFarm(place, { c, see, put, list, time, still, kid, scale }) {
  const F = farmOf(kid, place), L = look(place, F.up.paint), t = still ? 0 : time, home = homeOf(kid, place);
  const stand = (id, r, f, lift = 0) => { const [x, y] = SPOT[id]; if (see(x, y, r)) list.push([y + lift, () => put(x, y, f)]); };
  /* the whole-farm pieces are painted once, then copied */
  const pic = (key, w, h, f) => () => sprite(c, key, w, h, scale, f);
  stand('barn', 4, () => { c.scale(1.9, 1.9); pic('barn', 104, 104, drawBarn)(); }); stand('board', 3, pic('board', 130, 120, board)); stand('pump', 2, pic('pump', 100, 90, pump)); stand('shop', 3, pic('stall', 170, 120, stall)); stand('gate', 3, pic('gate' + fontReady(), 150, 120, gate), .6);
  stand('digger', 3, pic('digger' + place + F.up.paint, 190, 130, q => { q.translate(-14, 0); shadow(q, 0, 0, 44); drawDigger(q, L, { arm: .35 }); })); stand('tractor', 3, pic('tractor' + place + F.up.paint, 150, 120, q => { shadow(q, 0, 0, 50); drawTractor(q, L); }));
  stand('giant', 3, () => { if (F.g >= GIANT && !still) c.rotate(Math.sin(time * 3) * .04); giant(c, place, F.g); });
  /* the things to play on, each with a pet or two already having fun. An empty spot has a sign saying what could go there */
  const mine = Object.keys(kid.pens).filter(id => kid.pens[id] && byId[id] && byId[id].place === place);
  Object.keys(RIDES).forEach((id, n) => { if (!F.up[id]) return stand(id, 3, pic('sign:' + place + id, 110, 110, q => sign(q, place, id)));
    const pets = [...new Set([mine[(n * 2) % mine.length], mine[(n * 2 + 1) % mine.length]])].filter(Boolean); stand(id, id === 'coaster' ? 5 : 4, () => idle(c, id, place, pets, time, scale)); });
  if (F.up.windmill) stand('windmill', 3, () => windmill(c, t)); if (F.up.tree) stand('tree', 4, pic('treehouse', 150, 170, treehouse));
  if (F.up.ducks) for (let i = 0; i < 3; i++) { const a = t * .25 + i * 2.1, x = SPOT.pond[0] + Math.cos(a) * 1.3, y = SPOT.pond[1] + .1 + Math.sin(a) * .7; if (see(x, y, 1)) list.push([y - 3, () => put(x, y, () => { const k = 1 - i * .12; c.scale(k, k); duck(c, Math.sin(a) > 0); })]); }
  home.plots.forEach((p, i) => { const x = i < 3 ? 2.9 + i * .85 : 7.2 + (i - 3) * .85, y = 7.6; if (p && see(x, y, 1)) list.push([y, () => put(x, y, () => { c.scale(.62, .62); const g = stageOf(kid, p); sprite(c, `c:${p.f}:${g}`, 76, 86, 1, q => drawCrop(q, p.f, g)); })]); });
  FIELDS.forEach(([X, Y], i) => {
    if (!see(X + 2, Y + 1.5, 4)) return; const q = F.p[i], need = needs(kid, q), mid = (f, up = 1.5) => list.push([Y + FH + .3, () => put(X + FW / 2, Y + up, f)]);
    if (!q) { list.push([0, () => put(X, Y, () => { c.fillStyle = 'rgba(255,255,255,.2)'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3.5; c.setLineDash([12, 10]); c.beginPath(); c.roundRect(6, 6, FW * T - 12, FH * T - 12, 16); c.fill(); c.stroke(); c.setLineDash([]); })]); return mid(() => bubble(c, t, i, c => { c.scale(.3, .3); c.translate(-14, 38); drawDigger(c, L, { arm: .3 }); })); }
    list.push([.1, () => put(X, Y, () => { c.translate(FW * T / 2, FH * T); sprite(c, 'bed' + q.m, FW * T + 8, FH * T + 16, scale, k => { k.translate(-FW * T / 2, -FH * T); bed(k, q.m); }); })]);
    if (q.f != null) { const g = growth(kid, q); for (const [x, y] of squares(q.m)) { const px = X + (x + .5) * FW / COLS, py = Y + (y + .82) * FH / 4; list.push([py, () => put(px, py, () => { const sway = g > 1 && !still ? Math.sin(time * 1.6 + x + y) * .05 : 0; c.scale(.72, .72); if (sway) c.rotate(sway); plant(c, q.f, g, scale); })]); } if (need === 'water') mid(() => bubble(c, t, i, c => { c.scale(1.3, 1.3); drawDrop(c, L); })); if (need === 'pick') mid(() => bubble(c, t, i, c => { c.scale(.9, .9); drawVeg(c, q.f); }), .9); }
    else mid(() => bubble(c, t, i, c => ink(c, g => { for (const [x, y] of [[-7, 3], [7, 3], [0, -6]]) g.fill('#f3dca4', dot(x, y, 4, 5.5, .4)); })));
  });
}
function sign(c, place, id) { shadow(c, 0, 0, 30); ink(c, g => { g.line([[0, 0], [0, -36]], 8, '#8a5a33'); g.fill('#c98a4b', x => x.roundRect(-40, -84, 80, 52, 9)); }); c.save(); c.translate(0, -37); c.scale(.24, .24); idle(c, id, place, [], 0, 1); c.restore(); mascot(c, place, 30, -80, .6); }
const fontReady = () => +(document.fonts ? document.fonts.check('400 21px "Titan One"') : 1);
const bubble = (c, t, i, f) => { c.translate(0, Math.sin(t * 2.4 + i) * 3); ink(c, g => { g.fill('#fff', dot(0, -2, 23, 20)); g.fill('#fff', dot(-4, 24, 4)); }, 1.8); c.save(); f(c); c.restore(); };
/* an open gate beside a pen in the ordinary world, to show there is a farm to walk into */
export const farmSign = (c, scale) => sprite(c, 'farmsign' + fontReady(), 150, 120, scale, gate);
/* where the paw prints go for each thing on the farm */
export const spotOf = id => id.startsWith('field') ? (([x, y]) => ({ x: x + FW / 2, y: y + FH / 2, reach: 2.6 }))(FIELDS[+id.slice(5)]) : { x: SPOT[id][0], y: SPOT[id][1] + .5, reach: 1.6 };
export const farmName = place => `${PLACES[place]} farm`;

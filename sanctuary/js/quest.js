/* Works out what to do next, so nobody gets lost. It looks at what the child wants (or picks a pet for them) and
   works backwards: to make friends you need food, to get food you need a tool, and to get there you may need to clear the way. */
import { store, isClear, PARTY } from './store.js';
import { OBSTACLES, SPOTS, FINDS, STANDS, here, gatesTo } from './world.js';
import { tickets } from './store.js';
import { byId, CREATURES, PLACES } from './creatures.js';
import { FOODS, TOOLS } from './food.js';

let want = null, auto = null;                                            // want: chosen on the map. auto: chosen by the game
export const seek = w => { want = w; };
export const arrived = () => { if (want && want.spot) want = null; };       // got to the place picked on the map
export const reset = () => { want = auto = null; };
export const isWanted = t => want && (want.w === t || want.food && want.food === t.food && t.type === 'spot');
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const met = id => store.kid.met[id] ? byId[id].name : 'the mystery pet';

function way(world, t, goal) {                                           // is something blocking the way there?
  if (world.reachable(t.x, t.y)) return { ...goal, x: t.x, y: t.y };
  const need = gatesTo(t.x, t.y), o = OBSTACLES.find(o => need.includes(o.id) && !isClear(o.id));
  if (!o) return { ...goal, x: t.x, y: t.y };
  return { pic: 'bolt', x: o.at[0], y: o.at[1], reach: 1.8, text: o.verb, hint: `${goal.text}? First you need to ${o.verb.toLowerCase()}. ${o.how}` };
}
function getFood(world, f) {
  const kid = store.kid, F = FOODS[f];
  if (!kid.tools[F.tool]) { const t = FINDS.find(x => x.id === F.tool); if (!t) return fly(`The ${TOOLS[F.tool].name} is in the first world. ${TOOLS[F.tool].find}`, 'Fly back for the ' + TOOLS[F.tool].name); return way(world, t, { tool: F.tool, text: `Find the ${TOOLS[F.tool].name}`, hint: `You need the ${TOOLS[F.tool].name} to get ${F.name}. ${TOOLS[F.tool].find} Follow the paw prints.` }); }
  const all = SPOTS.filter(s => s.food === f), open = all.filter(s => world.reachable(s.x, s.y)), up = open.filter(world.ready), s = (up.length ? up : open.length ? open : all).slice().sort((a, b) => far(a, world.me) - far(b, world.me))[0];
  return way(world, s, { food: f, text: f === 'fish' ? 'Catch a fish' : `Pick some ${F.name}`, hint: `You can find ${F.name} ${F.where}. Follow the paw prints.` });
}
function feed(world, w) {
  const f = byId[w.id].food; if (w.fed || store.kid.food[f] > 0) return way(world, w, { creature: w.id, text: `${w.fed ? 'Visit' : 'Feed'} ${met(w.id)}`, hint: `Take the ${FOODS[f].name} to ${met(w.id)} in the ${PLACES[byId[w.id].place]}. Follow the paw prints.` });
  const g = getFood(world, f); return g.food || g.tool ? { ...g, hint: `${store.kid.met[w.id] ? met(w.id) : 'A hungry pet'} would like ${FOODS[f].name}. ${g.hint}` } : g;
}
const fly = (hint, text) => { const b = STANDS.find(s => s.id === 'balloon'); return { pic: 'map', x: b.x, y: b.y + .4, reach: 1.6, text, hint }; };
const goHome = why => ({ pic: 'home', ...here().back, reach: 1.7, text: 'Take your friends home', hint: why });

export function next(world) {
  const kid = store.kid; if (!kid) return null;
  if (want && want.w && !world.wild.includes(want.w)) want = null;
  if (want && want.food && kid.food[want.food] > 0) want = null;
  if (want && want.spot && !want.spot.keep && far(want.spot, world.me) < (want.spot.reach || 1.8)) want = null;
  if (kid.party.length >= PARTY) return goHome('Your backpack is full. Take your friends home to the Sanctuary.');
  if (want) return want.w ? feed(world, want.w) : want.food ? getFood(world, want.food) : way(world, want.spot, { pic: 'map', text: want.spot.text, hint: 'Follow the paw prints.' });
  if (!auto || !world.wild.includes(auto) || !world.reachable(auto.x, auto.y) || kid.met[auto.id] === 2) {
    const open = world.wild.filter(w => world.reachable(w.x, w.y) && kid.met[w.id] !== 2), cost = w => far(w, world.me) + (w.fed || kid.food[byId[w.id].food] > 0 ? -30 : 0) + (kid.tools[FOODS[byId[w.id].food].tool] ? 0 : byId[w.id].food === 'clover' ? 5 : 20);
    auto = open.sort((a, b) => cost(a) - cost(b))[0] || null;
  }
  if (auto) return feed(world, auto);
  const o = OBSTACLES.find(o => !isClear(o.id) && (o.after || []).every(isClear) && CREATURES.some(k => (k.zone || k.place) === (o.zone || o.place) && kid.met[k.id] !== 2)); if (o) return { pic: 'bolt', x: o.at[0], y: o.at[1], reach: 1.8, text: o.verb, hint: `There are new pets to meet in the ${PLACES[o.place]}. ${o.how}` };
  if (kid.party.length) return goHome('You have met everyone you can reach. Take your friends home.');
  if (tickets(kid) > 0) return fly('You have a balloon ticket! Let’s fly to a new land. Follow the paw prints.', 'Fly to a new land');
  if (Object.keys(kid.lands).some(l => l !== here().id && CREATURES.some(k => k.place === l && kid.met[k.id] !== 2))) return fly('You have met everyone here. There are more friends to find in the other lands.', 'Fly to another land');
  const w = world.wild.filter(w => world.reachable(w.x, w.y))[0]; return w ? feed(world, w) : null;
}

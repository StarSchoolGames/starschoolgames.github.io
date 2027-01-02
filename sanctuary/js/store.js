/* Everything the sanctuary remembers about one child. Star School keeps it, inside that child's own profile. */
import { today } from './ui.js';
import { xpFor } from './scaling.js';
import { host } from './host.js';

export const PARTY = 6;
export const store = { kid: null };
export const newKid = () => ({
  made: 0, look: null, moves: 'full',     // made: has chosen a look. moves: 'full', 'gentle' or 'seated'
  nudge: 0, caps: {}, xp: 0, level: 1,    // nudge: questions easier (-1) or harder (+1, +2)
  party: [], pens: {}, tools: {}, food: {}, skill: {}, met: {}, badges: {}, cleared: {}, zones: {}, lands: {}, toys: {}, homes: {},   // lands: where the balloon may go. toys: made, not placed yet. homes: see farm.js
 
  did: { starJumps: 0, pressUps: 0, plank: 0, right: 0 }, asked: [], tricky: [], volume: .7
});
export function openKid() { const was = host.read(); store.kid = Object.assign(newKid(), was && typeof was === 'object' ? JSON.parse(JSON.stringify(was)) : {}, { name: host.kid.name, age: host.kid.age }); }
/* Call after anything changes. The name and age stay in Star School, so they are not kept twice */
export function save() { const { name, age, ...mine } = store.kid; mine.tricky = mine.tricky.slice(-30); host.write(mine); }
export function startAgain() { const { name, age, moves, caps, nudge } = store.kid; store.kid = Object.assign(newKid(), { name, age, moves, caps, nudge }); save(); }

/* ---- rewards ---- */
export const BADGES = [
  ['mover', 'First move', 'bolt', 'Clear an obstacle by moving', k => k.did.starJumps + k.did.pressUps + k.did.plank + (k.did.moves || 0) > 0],
  ['friend', 'First friend', 'heart', 'Make friends with a creature', k => friends(k) > 0],
  ['keeper', 'Sanctuary keeper', 'home', 'Settle a creature into its habitat', k => settled(k) > 0],
  ['jumper', 'Star jumper', 'star', 'Do 40 star jumps', k => k.did.starJumps >= 40],
  ['strong', 'Boulder lifter', 'shield', 'Do 30 press-ups', k => k.did.pressUps >= 30],
  ['steady', 'Steady as a log', 'tick', 'Hold planks for 90 seconds', k => k.did.plank >= 90],
  ['explorer', 'Explorer', 'map', 'Visit all four places', k => ['meadow', 'river', 'lane', 'crags'].every(z => k.zones[z])],
  ['thinker', 'Deep thinker', 'book', 'Answer 25 questions', k => k.did.right >= 25],
  ['four', 'Kind to many', 'paw', 'Befriend 5 kinds of creature', k => kinds(k) >= 5],
  ['all', 'Friend to all', 'leaf', 'Befriend 18 kinds', k => kinds(k) >= 18],
  ['picker', 'Food finder', 'leaf', 'Gather food 10 times', k => (k.did.food || 0) >= 10],
  ['angler', 'Patient angler', 'hook', 'Catch 5 fish', k => (k.did.fish || 0) >= 5],
  ['climber', 'Climbing brain', 'bolt', 'Level up a subject', k => Object.values(k.skill || {}).some(x => x.best > 0)],
  ['traveller', 'Balloon traveller', 'map', 'Visit 3 new lands', k => Object.keys(k.lands).length >= 3],
  ['dragons', 'Dragon tamer', 'bolt', 'Befriend all 5 dragons', k => ['emberwing', 'mossywing', 'glittergulp', 'puddledrake', 'snorekel'].every(x => k.met[x] === 2)],
  ['maker', 'Toy maker', 'star', 'Make 3 toys', k => (k.did.toys || 0) >= 3],
  ['farmer', 'Green fingers', 'leaf', 'Harvest 3 crops', k => (k.did.crops || 0) >= 3],
  ['digger', 'Big digger', 'hammer', 'Dig 5 patches on your farms', k => farmDid(k, 'dig') >= 5],
  ['rain', 'Rainbow maker', 'leaf', 'Water 5 rows of plants', k => farmDid(k, 'water') >= 5],
  ['driver', 'Tractor driver', 'star', 'Bring in 5 harvests', k => farmDid(k, 'pick') >= 5],
  ['mud', 'Mud detective', 'scan', 'Find 6 things in the mud', k => Object.keys((k.farm || {}).mud || {}).length >= 6],
  ['giant', 'Giant grower', 'heart', 'Pull up a giant vegetable', k => farmDid(k, 'giant') >= 1],
  ['fixer', 'Fix-it hero', 'spanner', 'Mend 3 machines', k => farmDid(k, 'fix') >= 3],
  ['chef', 'Dinner time', 'bowl', 'Feed the animals 3 times', k => farmDid(k, 'feast') >= 3],
  ['carer', 'Kind carer', 'heart', 'Look after 3 pets', k => farmDid(k, 'care') >= 3],
  ['shaker', 'Wiggle champion', 'note', 'Shake a fruit tree 3 times', k => farmDid(k, 'shake') >= 3],
  ['diver', 'Pond explorer', 'drop', 'Find 7 things in the pond', k => Object.keys((k.farm || {}).pond || {}).length >= 7],
  ['everyone', 'Friend to the whole world', 'heart', 'Befriend all 51 kinds', k => kinds(k) >= 51]
];
const farmDid = (k, x) => ((k.farm || {}).did || {})[x] || 0;
export const settled = k => Object.values(k.pens).reduce((n, x) => n + x, 0);
/* One balloon ticket for every 3 kinds of friend. The child chooses where to spend it */
export const PER = 3;
export const tickets = k => Math.floor(kinds(k) / PER) - Object.keys(k.lands).length;
/* Things done since the start: moving counts 2, a right answer 1. This is what makes crops grow */
export const energy = k => k.did.grow || 0;
export const addEnergy = n => { store.kid.did.grow = energy(store.kid) + n; };
export const friends = k => k.party.length + settled(k);
export const kinds = k => Object.values(k.met).filter(x => x === 2).length;    // met: 1 = seen, 2 = friend

/* Adds XP and returns what was won, so the screen can celebrate it */
export function reward(xp) {
  const k = store.kid, won = { xp, levels: 0, badges: [] };
  k.xp += xp; while (k.xp >= xpFor(k.level)) { k.xp -= xpFor(k.level); k.level++; won.levels++; }
  for (const b of BADGES) if (!k.badges[b[0]] && b[4](k)) { k.badges[b[0]] = today(); won.badges.push(b); }
  save(); return won;
}
/* Obstacles grow back each day, so there is always something new to move for */
export const isClear = id => store.kid && store.kid.cleared[id] === today();

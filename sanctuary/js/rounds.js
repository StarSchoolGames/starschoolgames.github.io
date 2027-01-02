/* Keeping tired legs happy. Six exercises take turns, and a child is asked for at most 5 in any 60 minutes.
   After that, doExercise offers a dance or two questions instead. Dances don't count.
   kid.rounds = { n: whose turn it is, at: [when each recent one was done], d: which dance is next } */
export const TURN = ['starJumps', 'pressUps', 'kicks', 'plank', 'squats', 'chair'], LIMIT = 5, HOUR = 60 * 60 * 1000;
export const DANCES = ['rainDance', 'wiggle'];
/* exercises that belong to the story of one place, like walking past a crab. They stay as they are, and count as one of the 5 */
export const STORY = ['crab', 'bear', 'swims', 'windmills', 'sways', 'breaths'];
const of = kid => { const r = kid.rounds = kid.rounds || { n: 0, at: [], d: 0 }; r.at = r.at || []; return r; };
const recent = kid => { const r = of(kid), now = Date.now(); return r.at = r.at.filter(t => t <= now && now - t < HOUR); };
export const roundsLeft = kid => Math.max(0, LIMIT - recent(kid).length);
export const turnFor = (kid, move) => STORY.includes(move) || DANCES.includes(move) ? move : TURN[(of(kid).n || 0) % TURN.length];
export function roundDone(kid, move) { if (DANCES.includes(move)) return; recent(kid).push(Date.now()); if (TURN.includes(move)) of(kid).n = (TURN.indexOf(move) + 1) % TURN.length; }
export const nextDance = kid => { const r = of(kid); r.d = ((r.d || 0) + 1) % DANCES.length; return DANCES[r.d]; };

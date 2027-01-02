/* How much exercise to ask for. Everything about difficulty lives here, so it is easy to change.
   target = a start for the child's age + a little more for each level, never past the safe limit for
   that age, and never past the limit a grown-up has set. */
/* The six that take turns (rounds.js) go by age: at least the first number, and up to the second as the child levels up.
   Holds are in seconds, at twice the number. */
const BANDS = [[5, [5, 7]], [10, [8, 10]], [99, [10, 15]]];
const band = (m, age) => { const [lo, hi] = BANDS.find(b => age < b[0])[1], k = m.unit === 'secs' ? 2 : 1; return [lo * k, hi * k]; };
export const MOVES = {
  starJumps: { unit: 'reps', byAge: 1, pace: [1.7, 1.35], name: 'star jumps' },
  pressUps:  { unit: 'reps', byAge: 1, pace: [3, 2.5],    name: 'press-ups' },
  kicks:     { unit: 'reps', byAge: 1, pace: [2.2, 2],    name: 'high kicks' },
  plank:     { unit: 'secs', byAge: 1, pace: [1, 1],      name: 'plank' },
  squats:    { unit: 'reps', byAge: 1, pace: [2.6, 2.3],  name: 'squats' },
  chair:     { unit: 'secs', byAge: 1, pace: [1, 1],      name: 'chair hold' },
  /* the ones that belong to a place, and the dances */
  //            at age 5   at age 12   extra per level   most at 5, most at 12
  windmills: { unit: 'reps', from: 5, to: 12, grow: .5, top5: 12, top12: 24, pace: [2, 1.6],   name: 'windmill arms' },
  sways:     { unit: 'reps', from: 3, to: 8,  grow: .4, top5: 8,  top12: 16, pace: [3.8, 3.2], name: 'reed sways' },
  bear:      { unit: 'secs', from: 8, to: 18, grow: .8, top5: 18, top12: 40, pace: [1, 1], beat: 1.3, name: 'bear crawl' },
  swims:     { unit: 'reps', from: 6, to: 14, grow: .6, top5: 14, top12: 30, pace: [1.8, 1.4], name: 'swimming strokes' },
  crab:      { unit: 'secs', from: 6, to: 15, grow: .7, top5: 15, top12: 30, pace: [1, 1], beat: 1.2, name: 'crab walk' },
  breaths:   { unit: 'reps', from: 3, to: 5,  grow: .1, top5: 4,  top12: 7,  pace: [6, 7],     name: 'dragon breaths' },
  /* the farm */
  rainDance: { unit: 'secs', from: 16, to: 32, grow: .6, top5: 24, top12: 48, pace: [1, 1], beat: 1, name: 'rain dance' },
  wiggle:    { unit: 'secs', from: 16, to: 32, grow: .6, top5: 24, top12: 48, pace: [1, 1], beat: 1, name: 'wiggle dance' },
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const between = (a, b, age) => a + (b - a) * (clamp(age, 5, 12) - 5) / 7;

export const safeLimit = (move, age) => MOVES[move].byAge ? band(MOVES[move], age)[1] : Math.round(between(MOVES[move].top5, MOVES[move].top12, age));
export function target(move, { age, level = 1, caps = {} }) {
  const m = MOVES[move], b = m.byAge && band(m, age), want = b ? Math.min(b[1], b[0] + (level - 1) * (b[1] - b[0]) / 8) : between(m.from, m.to, age) + (level - 1) * m.grow;
  const cap = Math.min(safeLimit(move, age), caps[move] || Infinity);
  return clamp(Math.round(want), 1, cap);
}
/* seconds for one repeat: younger children get longer */
export const pace = (move, age) => between(...MOVES[move].pace, age);

/* XP needed to go from this level to the next */
export const xpFor = level => 60 + 40 * (level - 1);

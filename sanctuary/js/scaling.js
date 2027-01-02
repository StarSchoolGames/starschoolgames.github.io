/* How much exercise to ask for. Everything about difficulty lives here, so it is easy to change.
   target = a start for the child's age + a little more for each level, never past the safe limit for
   that age, and never past the limit a grown-up has set. */
export const MOVES = {
  //            at age 5   at age 12   extra per level   most at 5, most at 12
  starJumps: { unit: 'reps', from: 5, to: 12, grow: .7, top5: 12, top12: 30, pace: [1.7, 1.35], name: 'star jumps' },
  pressUps:  { unit: 'reps', from: 2, to: 10, grow: .5, top5: 6,  top12: 20, pace: [3.2, 2.5], name: 'press-ups' },
  plank:     { unit: 'secs', from: 8, to: 22, grow: 1,  top5: 20, top12: 60, pace: [1, 1],     name: 'plank' },
  hops:      { unit: 'reps', from: 6, to: 14, grow: .6, top5: 14, top12: 30, pace: [1, .85],   name: 'bunny hops' },
  windmills: { unit: 'reps', from: 5, to: 12, grow: .5, top5: 12, top12: 24, pace: [2, 1.6],   name: 'windmill arms' },
  sways:     { unit: 'reps', from: 3, to: 8,  grow: .4, top5: 8,  top12: 16, pace: [3.8, 3.2], name: 'reed sways' },
  fastFeet:  { unit: 'secs', from: 8, to: 20, grow: 1,  top5: 20, top12: 45, pace: [1, 1], beat: .6, name: 'fast feet' },
  bear:      { unit: 'secs', from: 8, to: 18, grow: .8, top5: 18, top12: 40, pace: [1, 1], beat: 1.3, name: 'bear crawl' },
  chair:     { unit: 'secs', from: 8, to: 20, grow: .8, top5: 18, top12: 45, pace: [1, 1],     name: 'chair hold' },
  squats:    { unit: 'reps', from: 4, to: 10, grow: .5, top5: 10, top12: 24, pace: [2.8, 2.3], name: 'elephant squats' },
  stomps:    { unit: 'reps', from: 5, to: 12, grow: .5, top5: 12, top12: 24, pace: [1.5, 1.2], name: 'dinosaur stomps' },
  lunges:    { unit: 'reps', from: 3, to: 8,  grow: .4, top5: 8,  top12: 16, pace: [3.4, 2.8], name: 'giant steps' },
  swims:     { unit: 'reps', from: 6, to: 14, grow: .6, top5: 14, top12: 30, pace: [1.8, 1.4], name: 'swimming strokes' },
  crab:      { unit: 'secs', from: 6, to: 15, grow: .7, top5: 15, top12: 30, pace: [1, 1], beat: 1.2, name: 'crab walk' },
  leaps:     { unit: 'reps', from: 4, to: 10, grow: .5, top5: 10, top12: 22, pace: [2, 1.7],   name: 'lava leaps' },
  breaths:   { unit: 'reps', from: 3, to: 5,  grow: .1, top5: 4,  top12: 7,  pace: [6, 7],     name: 'dragon breaths' },
  /* the farm */
  pumps:     { unit: 'reps', from: 5, to: 12, grow: .5, top5: 12, top12: 24, pace: [2.2, 1.8], name: 'big pumps' },
  rainDance: { unit: 'secs', from: 16, to: 32, grow: .6, top5: 24, top12: 48, pace: [1, 1], beat: 1, name: 'rain dance' },
  wiggle:    { unit: 'secs', from: 16, to: 32, grow: .6, top5: 24, top12: 48, pace: [1, 1], beat: 1, name: 'wiggle dance' },
  bounces:   { unit: 'reps', from: 6, to: 14, grow: .6, top5: 14, top12: 30, pace: [1.2, 1],  name: 'tractor bounces' }
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const between = (a, b, age) => a + (b - a) * (clamp(age, 5, 12) - 5) / 7;

export const safeLimit = (move, age) => Math.round(between(MOVES[move].top5, MOVES[move].top12, age));
export function target(move, { age, level = 1, caps = {} }) {
  const m = MOVES[move], want = between(m.from, m.to, age) + (level - 1) * m.grow;
  const cap = Math.min(safeLimit(move, age), caps[move] || Infinity);
  return clamp(Math.round(want), 1, cap);
}
/* seconds for one repeat: younger children get longer */
export const pace = (move, age) => between(...MOVES[move].pace, age);

/* XP needed to go from this level to the next */
export const xpFor = level => 60 + 40 * (level - 1);

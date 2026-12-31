/* How much exercise to ask for. Everything about difficulty lives here, so it is easy to change.
   target = a start for the child's age + a little more for each level, never past the safe limit for
   that age, and never past the limit a grown-up has set. */
export const MOVES = {
  //            at age 5   at age 12   extra per level   most at 5, most at 12
  starJumps: { unit: 'reps', from: 5, to: 12, grow: .7, top5: 12, top12: 30, pace: [1.7, 1.35], name: 'star jumps' },
  pressUps:  { unit: 'reps', from: 2, to: 10, grow: .5, top5: 6,  top12: 20, pace: [3.2, 2.5], name: 'press-ups' },
  plank:     { unit: 'secs', from: 8, to: 22, grow: 1,  top5: 20, top12: 60, pace: [1, 1],     name: 'plank' }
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

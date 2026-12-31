/* The question bank. Reads every set listed in questions/index.json.

   A set can hold questions in either of two shapes, or both:

   1. "questions": [{ "q": "…", "a": "right answer", "w": ["wrong", "wrong"], "ages": [5, 7], "hint": "…", "pic": "🌍" }]
   2. "lines": [{ "ages": [7, 9], "text": ["🌍|Question?|Right answer|Wrong,Wrong"] }]
      This is exactly how Star School's own BANK lists are written, so they can be pasted straight in.

   hint and pic are optional. A question with mistakes in it is skipped and named in the browser console. */
import { rnd, pick, shuffle } from './ui.js';

const bank = [];
export async function loadQuestions() {
  let list = []; try { list = (await (await fetch('questions/index.json' + location.search)).json()).sets; } catch (e) { console.warn('questions/index.json did not load', e); }
  await Promise.all(list.map(async file => {
    try { add(await (await fetch('questions/' + file + location.search)).json(), file); } catch (e) { console.warn('Question set skipped: ' + file, e); }
  }));
  return bank.length;
}
function add(set, file) {
  const all = [...(set.questions || [])];
  for (const group of set.lines || []) for (const line of group.text) { const [pic, q, a, w = ''] = line.split('|'); all.push({ pic, q, a, w: w.split(','), ages: group.ages }); }
  all.forEach((x, i) => {
    const ok = x.q && x.a != null && Array.isArray(x.w) && x.w.filter(Boolean).length && Array.isArray(x.ages) && x.ages.length === 2 && !x.w.map(String).includes(String(x.a));
    if (!ok) return console.warn(`Skipped question ${i + 1} in ${file}`, x);
    bank.push({ id: (set.id || file) + ':' + x.q, subject: set.subject || 'mixed', pic: x.pic || '', q: x.q, a: String(x.a), w: x.w.filter(Boolean).map(String), hint: x.hint || '', ages: x.ages });
  });
}

/* ---------- how hard ----------
   A stage is an age: 4 to 12. Each subject has its own. A child starts at their real age (moved by the grown-ups'
   easier/harder setting), climbs after getting several right first time, and quietly steps back if it gets too hard. */
export const SUBJECTS = { literacy: 'Reading and spelling', maths: 'Maths', science: 'Science' };
const UP = 6, DOWN = -4, MOST = 3,   // six more right than wrong to climb; at most three years above their age
  clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const skillOf = (kid, s) => { kid.skill = kid.skill || {}; return kid.skill[s] || (kid.skill[s] = { off: 0, best: 0, run: 0 }); };
export const stage = (kid, s) => clamp(kid.age + (kid.nudge || 0) + skillOf(kid, s).off, 4, 12);
export const levelIn = (kid, s) => 1 + skillOf(kid, s).best;               // never goes down, so nobody sees themselves slip
export const pips = (kid, s) => stage(kid, s) >= 12 || skillOf(kid, s).off >= MOST ? UP : Math.max(0, skillOf(kid, s).run);
export const PIPS = UP;

const near = (a, gap = 3, lo = 0) => { const s = new Set(); let n = 0; while (s.size < 2 && n++ < 80) { const x = a + rnd(gap * 2 + 1) - gap; if (x >= lo && x !== a) s.add(x); } return [...s].map(String); };
/* the wrong answers must differ from the right one and from each other */
const apart = (a, wrong) => { const s = new Set(wrong.map(String)); s.delete(String(a)); for (let i = 1; s.size < 2; i++) if (typeof a === 'number' && !s.has(String(a + i))) s.add(String(a + i)); else if (typeof a !== 'number') break; return [...s]; };
const from = (a, b) => a + rnd(b - a + 1);
const sum = (q, a, hint, wrong, pic = '') => ({ id: 'sum:' + q + pic, subject: 'maths', pic, q, a: String(a), w: Array.isArray(wrong) ? apart(a, wrong) : near(a, wrong || 3), hint });

/* Sums made fresh each time, so maths never runs out. Each stage follows roughly what England's schools have covered by that age:
   4 to 5 Reception, 6 Year 1, 7 Year 2, 8 Year 3, 9 Year 4, 10 Year 5, 11 Year 6, 12 Year 7. */
const times = (list, top = 12) => () => { const t = pick(list), n = from(2, top); return sum(`What is ${n} × ${t}?`, n * t, `${n - 1} × ${t} is ${(n - 1) * t}. Now add one more ${t}.`, [n * t + t, n * t - t]); };
const share = (list, top = 12) => () => { const t = pick(list), n = from(2, top); return sum(`What is ${n * t} ÷ ${t}?`, n, `How many ${t}s make ${n * t}?`, 2); };
const SUMS = {
  4: [() => { const n = from(1, 5), e = pick(['🍎', '🐞', '🌼', '🐟']); return sum('How many can you count?', n, 'Touch each one as you count it.', near(n, 2, 1), e.repeat(n)); },
    () => { const n = from(1, 4); return sum(`What number comes after ${n}?`, n + 1, 'Count from 1 and see what comes next.', [n, n + 2]); }],
  5: [() => { const n = from(4, 10), e = pick(['🍓', '🐝', '🌰', '🦆']); return sum('How many can you count?', n, 'Touch each one as you count it.', near(n, 2, 1), e.repeat(n)); },
    () => { const a = from(1, 5), b = from(1, 4), e = pick(['🍎', '🐞', '🐟']); return sum(`${a} and ${b} more. How many altogether?`, a + b, 'Count them all.', near(a + b, 2, 1), e.repeat(a) + ' ' + e.repeat(b)); },
    () => { const n = from(2, 10); return sum(`What is one less than ${n}?`, n - 1, `Count back one from ${n}.`, [n + 1, n]); }],
  6: [() => { const a = from(2, 10), b = from(1, 9); return sum(`What is ${a} + ${b}?`, a + b, `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)} more.`, 2); },
    () => { const a = from(6, 20), b = from(1, 5); return sum(`What is ${a} − ${b}?`, a - b, `Start at ${a} and count back ${b}.`, 2); },
    () => { const a = from(1, 9); return sum(`${a} + ? = 10. What is missing?`, 10 - a, `Hold up 10 fingers and fold down ${a}.`, 2); },
    () => { const n = from(1, 6) * 2; return sum(`What is half of ${n}?`, n / 2, `Share ${n} between two people.`, 2); }],
  7: [times([2, 5, 10], 10), () => { const a = from(11, 60), b = from(3, 9); return sum(`What is ${a} + ${b}?`, a + b, `Start at ${a} and count on ${b}.`, 3); },
    () => { const a = from(21, 60), b = from(3, 9); return sum(`What is ${a} − ${b}?`, a - b, `Start at ${a} and count back ${b}.`, 3); },
    () => { const a = from(2, 7) * 10, b = from(1, 9 - a / 10) * 10; return sum(`What is ${a} + ${b}?`, a + b, `Think of ${a / 10} + ${b / 10}, but in tens.`, [a + b + 10, a + b - 10]); }],
  8: [times([3, 4, 8]), share([2, 3, 4, 5], 10), () => { const a = from(120, 480), b = pick([100, 200, 30, 50]); return sum(`What is ${a} + ${b}?`, a + b, b >= 100 ? 'Only the hundreds change.' : 'Add the tens first.', [a + b + 10, a + b - 100]); },
    () => { const a = from(40, 95), b = from(12, 38); return sum(`What is ${a} − ${b}?`, a - b, `Take away ${Math.floor(b / 10) * 10} first, then ${b % 10}.`, [a - b + 10, a - b - 1]); }],
  9: [times([6, 7, 8, 9, 11, 12]), share([3, 4, 6, 7, 8, 9]), () => { const n = from(101, 989), r = Math.round(n / 10) * 10; return sum(`What is ${n} rounded to the nearest 10?`, r, 'Look at the last digit. 5 or more goes up.', [r + 10, r - 10]); },
    () => { const a = from(3, 9), b = from(2, 8); return sum(`A rectangle is ${a} squares long and ${b} squares wide. How many squares is its area?`, a * b, 'Area is length times width.', a + a + b + b === a * b ? [a * b + a, a * b - 1] : [2 * (a + b), a * b + a]); }],
  10: [() => { const p = pick([10, 25, 50]), n = from(2, 12) * 20; return sum(`What is ${p}% of ${n}?`, n * p / 100, { 10: 'Divide by 10.', 25: 'Halve it, then halve it again.', 50: 'That is the same as half.' }[p], 6); },
    () => { const a = from(3, 9), b = from(12, 39); return sum(`What is ${b} × ${a}?`, a * b, `Do ${Math.floor(b / 10) * 10} × ${a}, then ${b % 10} × ${a}, and add them.`, [a * b + a, a * b - 10]); },
    () => { const [t, d] = pick([[2, 3], [3, 4], [2, 5], [3, 5]]), m = from(2, 9); return sum(`What is ${t}/${d} of ${d * m}?`, t * m, `Find 1/${d} first, then times it by ${t}.`, 4); },
    () => { const a = from(2, 12); return sum(`What is ${a} squared?`, a * a, `Squared means ${a} × ${a}.`, [a * 2 === a * a ? a * a + 3 : a * 2, a * a + a]); }],
  11: [() => { const a = from(2, 12), b = from(2, 9), c = from(2, 9); return sum(`What is ${a} + ${b} × ${c}?`, a + b * c, 'Do the times before the add.', [(a + b) * c, a + b * c + c]); },
    () => { const p = pick([5, 15, 20, 30, 75]), n = from(2, 9) * 20; return sum(`What is ${p}% of ${n}?`, n * p / 100, `10% is ${n / 10}. Build it from there.`, 6); },
    () => { const x = from(2, 12), b = from(2, 15); return sum(`? × 4 + ${b} = ${x * 4 + b}. What is missing?`, x, `Take away ${b} first, then divide by 4.`, 3); },
    () => { const a = from(35, 80), b = from(30, 70); return sum(`Two angles in a triangle are ${a}° and ${b}°. What is the third?`, 180 - a - b, 'All three add up to 180.', [190 - a - b, 170 - a - b]); }],
  12: [() => { const a = from(2, 9), b = from(a + 1, 15); return sum(`What is ${a} − ${b}?`, String(a - b).replace('-', '−'), 'You go past zero, so the answer is negative.', [b - a, '−' + (b - a + 1)]); },
    () => { const x = from(2, 12), m = from(2, 6), c = from(1, 12); return sum(`${m}x + ${c} = ${m * x + c}. What is x?`, x, `Take away ${c}, then divide by ${m}.`, 3); },
    () => { const m = from(2, 5), x = from(2, 9), c = from(1, Math.min(9, m * x - 1)); return sum(`If n = ${x}, what is ${m}n − ${c}?`, m * x - c, `${m}n means ${m} × n.`, [m * x + c, m * x - c + m]); },
    () => { const p = pick([10, 20, 25]), n = from(2, 9) * 20; return sum(`A £${n} coat has ${p}% off. What does it cost now?`, '£' + (n - n * p / 100), `Find ${p}% of ${n}, then take it away.`, ['£' + (n * p / 100 === n - n * p / 100 ? n : n * p / 100), '£' + (n - n * p / 100 + 5)]); }]
};

/* First words, from Star School's own lists: match the word to the picture, hear the first sound, fill the gap */
const list = s => s.split(' ').map(x => { const w = x.match(/^[a-z]+/)[0]; return [w, x.slice(w.length)]; });
const W3 = list('cat🐱 dog🐶 sun🌞 hat🎩 pig🐷 bus🚌 bed🛏️ fox🦊 hen🐔 bat🦇 bee🐝 egg🥚 bug🐛 cow🐮 owl🦉 pen🖊️ box📦 car🚗 key🔑 map🗺️ log🪵 van🚐 pie🥧 web🕸️ leg🦵 cup☕');
const W4 = list('fish🐟 frog🐸 star⭐ duck🦆 tree🌳 ship🚢 cake🎂 moon🌙 book📖 milk🥛 ball⚽ lion🦁 kite🪁 hand✋ sock🧦 ring💍 leaf🍃 boat⛵ bear🐻 worm🪱 crab🦀 corn🌽 door🚪 snow❄️ rain🌧️ bell🔔 gift🎁');
const W5 = list('tiger🐯 zebra🦓 snake🐍 horse🐴 sheep🐑 mouse🐭 apple🍎 train🚂 house🏠 cloud☁️ bread🍞 whale🐳 lemon🍋 robot🤖 clock🕰️ chair🪑 snail🐌 heart❤️ spoon🥄 crown👑 truck🚚 ghost👻 queen👸 shell🐚');
const word = (kind, w, pic, q, a, wrong, hint) => ({ id: `word:${kind}:${w}`, subject: 'literacy', pic, q, a, w: wrong, hint });
const reads = L => () => { const [w, e] = pick(L), same = shuffle(L.filter(x => x[0] !== w)); same.sort((a, b) => (b[0][0] === w[0]) - (a[0][0] === w[0])); return word('read', w, e, 'Which word matches the picture?', w, same.slice(0, 2).map(x => x[0]), `It starts with ${w[0]} and ends with ${w.at(-1)}.`); };
const starts = L => () => { const [w, e] = pick(L); return word('start', w, e, `Which letter does ${w} start with?`, w[0], shuffle([...'abcdfghlmnprstw'].filter(l => l !== w[0])).slice(0, 2), `Say it slowly: ${w}. Listen to the very first sound.`); };
const gaps = L => () => { const [w, e] = pick(L), v = [...w].findIndex((l, i) => i && 'aeiou'.includes(l)); if (v < 1) return reads(L)(); return word('gap', w, e, `Which letter is missing? ${w.slice(0, v)}_${w.slice(v + 1)}`, w[v], shuffle([...'aeiou'].filter(l => l !== w[v])).slice(0, 2), `The word is ${w}. Say it slowly.`); };
const WORDS = { 4: [starts(W3), starts(W3), reads(W3)], 5: [reads(W3), gaps(W3), starts(W4)], 6: [reads(W4), gaps(W4)], 7: [gaps(W5)] };

/* The next question for this child. Takes the subjects in turn, keeps away from ones just asked,
   and brings back a tricky one now and then. */
let turn = rnd(3);
export function nextQuestion(kid) {
  const every = [...new Set([...Object.keys(SUBJECTS), ...bank.map(x => x.subject)])];
  const subject = every[turn++ % every.length], at = stage(kid, subject), fits = bank.filter(x => x.subject === subject && x.ages[0] <= at && at <= x.ages[1]);
  const again = kid.tricky.length && Math.random() < .3 && fits.find(x => kid.tricky.includes(x.id) && !kid.asked.slice(-6).includes(x.id));
  const made = subject === 'maths' ? SUMS[at] : subject === 'literacy' ? WORDS[at] : null;
  let q = again;
  if (!q && made && (!fits.length || Math.random() < (subject === 'maths' ? .75 : at < 7 ? .6 : .2))) { let n = 0; do q = pick(made)(); while (kid.asked.slice(-12).includes(q.id) && ++n < 8); }
  if (!q) { const unused = fits.filter(x => !kid.asked.includes(x.id)); q = fits.length ? pick(unused.length ? unused : fits) : pick(SUMS[stage(kid, 'maths')])(); }
  kid.asked.push(q.id); if (kid.asked.length > 160) kid.asked.splice(0, 60);
  return { ...q, choices: shuffle([q.a, ...shuffle(q.w).slice(0, at <= 5 ? 2 : 3)]) };
}
/* Call when a question has been answered. first: right on the first try. Returns true when the subject has just levelled up. */
export function marked(kid, q, first) {
  const own = /^(sum|word):/.test(q.id); kid.tricky = kid.tricky.filter(x => x !== q.id);
  if (first) kid.did.right++; else if (!own) kid.tricky.push(q.id);
  const k = skillOf(kid, q.subject), at = stage(kid, q.subject); k.run += first ? 1 : -1;
  if (k.run >= UP) { if (at >= 12 || k.off >= MOST) { k.run = UP; return false; } k.off++; k.run = 0; if (k.off > k.best) { k.best = k.off; return true; } }
  else if (k.run <= DOWN) { k.run = 0; if (at > 4 && k.off > -2) k.off--; }
  return false;
}

/* The creatures. All original. Each has a small true fact about a real animal, so the scanner teaches too.
   To add one: add an entry here with a draw function. Feet at 0,0, about 60 units tall, facing right. */
import { ink, dot, blob, INK } from './art.js';
import { LANDS, LANDPETS } from './lands.js';
const face = (g, x1, x2, y, r = 4.2, mouth = [(x1 + x2) / 2, y + 7]) => g.top(c => {
  for (const x of [x1, x2]) { blob(c, INK, x, y, r, r * 1.25); blob(c, '#fff', x + r * .3, y - r * .45, r * .38); }
  blob(c, 'rgba(255,95,110,.38)', x1 - r * 1.7, y + r * 1.8, r, r * .65); blob(c, 'rgba(255,95,110,.38)', x2 + r * 1.7, y + r * 1.8, r, r * .65);
  if (mouth) { c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(mouth[0], mouth[1], 3.2, .2, Math.PI - .2); c.stroke(); }
});

export const CREATURES = [
  { id: 'dandelo', name: 'Dandelo', place: 'meadow', temper: 'Proud but gentle', food: 'clover', eats: 'Clover and warm sunshine', about: 'Its mane is made of dandelion fluff. When it sneezes, new flowers grow.', fact: 'One real dandelion head can hold more than 100 seeds.', questions: 2,
    draw(g, t) {
      g.line([[-14, -14], [-28, -16], [-32, -28]], 5, '#f2a93b'); g.fill('#fff6d8', dot(-33, -32, 7));
      g.line([[-9, -10], [-9, -3]], 9, '#f2a93b'); g.line([[9, -10], [9, -3]], 9, '#f2a93b'); g.fill('#f7b84a', dot(0, -15, 16, 12));
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + Math.sin(t * 1.5) * .06; g.fill(i % 2 ? '#fffdf0' : '#ffeeb0', dot(2 + Math.cos(a) * 20, -37 + Math.sin(a) * 19, 8)); }
      g.fill('#f7b84a', dot(2, -37, 18, 16.5)); face(g, -5, 10, -38); g.top(c => { blob(c, '#8a4b20', 2.5, -33, 2.6, 1.8); });
    } },
  { id: 'bumbaroo', name: 'Bumbaroo', place: 'meadow', temper: 'Bouncy and helpful', food: 'berries', eats: 'Berries and nectar', about: 'It hops from flower to flower with a pocket full of pollen.', fact: 'Real bumblebees beat their wings around 200 times every second.', questions: 2,
    draw(g, t) {
      const f = Math.sin(t * 22) * .25; g.at(-12, -34, -.5 + f, () => g.fill('#d8f4ff', dot(-9, 0, 12, 6.5))); g.line([[-10, -10], [-26, -5], [-34, -10]], 7, '#ffcf3f');
      g.line([[-4, -5], [10, -3]], 8, '#8a5a2b'); g.fill('#ffcf3f', dot(0, -18, 15, 17));
      g.top(c => { c.beginPath(); dot(0, -18, 15, 17)(c); c.clip(); c.fillStyle = '#5b3a24'; c.fillRect(-16, -26, 32, 5); c.fillRect(-16, -15, 32, 5); blob(c, '#fff0b8', 7, -11, 8, 7); });
      g.fill('#ffcf3f', dot(-4, -59, 5, 13, -.2)); g.fill('#ffcf3f', dot(11, -59, 5, 13, .25)); g.fill('#ffcf3f', dot(4, -42, 15, 13)); g.top(c => { blob(c, '#ffb0a0', -4, -59, 2.4, 8, -.2); blob(c, '#ffb0a0', 11, -59, 2.4, 8, .25); blob(c, '#8a5a2b', 7, -38, 2.4, 1.7); }); face(g, -1, 12, -43, 3.7, [6.5, -36]);
    } },
  { id: 'rippletot', name: 'Rippletot', place: 'river', temper: 'Playful', food: 'fish', eats: 'Fresh river fish', about: 'The swirl on its tummy spins when it is happy.', fact: 'Real sea otters often hold paws while they sleep, so they don’t drift apart.', questions: 2,
    draw(g, t) {
      g.line([[-6, -8], [-24, -5], [-36, -12 + Math.sin(t * 3) * 3]], 10, '#8b5b3e'); g.line([[-7, -6], [-7, -3]], 10, '#8b5b3e'); g.line([[9, -6], [9, -3]], 10, '#8b5b3e');
      g.fill('#a66e4b', dot(1, -20, 16, 19)); g.top(c => { blob(c, '#f6dfbd', 3, -17, 11, 14); c.strokeStyle = '#3fa9d6'; c.lineWidth = 2.8; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .3 + t, r = i * .2; c.lineTo(3 + Math.cos(a) * r, -16 + Math.sin(a) * r); } c.stroke(); });
      g.fill('#a66e4b', dot(-10, -57, 5)); g.fill('#a66e4b', dot(15, -57, 5)); g.fill('#a66e4b', dot(3, -46, 17, 14)); g.top(c => { blob(c, '#f6dfbd', 4, -40, 9, 6.5); blob(c, INK, 4, -43, 3, 2); c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(-7, -40); c.lineTo(-15, -41); c.moveTo(-7, -38); c.lineTo(-14, -36); c.moveTo(15, -40); c.lineTo(23, -41); c.moveTo(15, -38); c.lineTo(22, -36); c.stroke(); }); face(g, -5, 13, -48, 3.8, [4, -39]);
    } },
  { id: 'paddlepad', name: 'Paddlepad', place: 'river', temper: 'Shy and curious', food: 'acorns', eats: 'Acorns and duckweed', about: 'It wears a lily pad to keep the sun off its head.', fact: 'Real mallard ducks swallow acorns whole.', questions: 2,
    draw(g, t) {
      g.line([[-5, -6], [-4, -2], [3, -2]], 5, '#ff8f3a'); g.line([[7, -6], [8, -2], [15, -2]], 5, '#ff8f3a'); g.fill('#4fb8c9', c => { c.moveTo(-14, -20); c.lineTo(-28, -27); c.lineTo(-20, -10); });
      g.fill('#63cddb', dot(0, -17, 18, 13)); g.at(-5, -18, Math.sin(t * 4) * .12, () => g.fill('#3a9fb3', dot(0, 0, 10, 7))); g.fill('#ffa23f', dot(23, -34, 8, 4)); g.fill('#63cddb', dot(8, -36, 15, 14));
      g.fill('#5fb14f', c => { c.ellipse(5, -50, 20, 6.5, -.08, 0, 6.283); }); g.top(c => { c.strokeStyle = '#8ed67a'; c.lineWidth = 1.6; c.beginPath(); for (const x of [-9, -2, 6, 14, 20]) { c.moveTo(5, -50); c.lineTo(x, x % 2 ? -53 : -47); } c.stroke(); });
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.fill('#ff9cc2', dot(-3 + Math.cos(a) * 4.5, -56 + Math.sin(a) * 3.500, 3.5)); } g.top(c => blob(c, '#ffe066', -3, -56, 2.8)); face(g, 5, 16, -37, 3.500, null);
    } },
  { id: 'berrihog', name: 'Berrihog', place: 'lane', temper: 'Careful and kind', food: 'berries', eats: 'Fallen berries and beetles', about: 'Its back is covered in blackberries. It shares them with anyone who asks nicely.', fact: 'A real grown-up hedgehog has more than 5,000 spines.', questions: 2,
    draw(g, t) {
      g.line([[-9, -5], [-9, -2]], 8, '#c98d62'); g.line([[12, -5], [12, -2]], 8, '#c98d62');
      const B = [[-22, -12], [-20, -24], [-12, -34], [0, -39], [11, -36], [-12, -14], [-9, -25], [2, -28], [-1, -15]]; B.forEach(([x, y], i) => g.fill(i % 2 ? '#6b3fa0' : '#8250bd', dot(x, y, 8.5)));
      g.top(c => B.forEach(([x, y]) => blob(c, 'rgba(255,255,255,.35)', x - 2.500, y - 3, 2.4))); g.fill('#f2cfa4', c => { c.moveTo(4, -33); c.quadraticCurveTo(22, -34, 24, -20); c.quadraticCurveTo(36, -18, 34, -13); c.quadraticCurveTo(26, -2, 8, -4); c.quadraticCurveTo(-4, -14, 4, -33); });
      g.fill('#6cbb4f', dot(-6, -46, 8, 4, -.4)); g.fill('#6cbb4f', dot(6, -46, 8, 4, .4)); g.top(c => blob(c, INK, 34, -15, 3.4, 3)); face(g, 11, 22, -20, 3.600, [21, -11]);
    } },
  { id: 'glimmoth', name: 'Glimmoth', place: 'lane', temper: 'Dreamy', food: 'clover', eats: 'Clover nectar and moonlight', about: 'It lights the lane at night so nobody gets lost.', fact: 'Many real moths help flowers by carrying pollen in the dark.', questions: 3, floats: 14,
    draw(g, t) {
      const f = Math.sin(t * 6) * .22; for (const s of [-1, 1]) { g.at(s * 7, -26, s * (f - .1), () => g.fill('#b99cf2', dot(s * 19, -9, 20, 15, s * -.5))); g.at(s * 6, -20, s * f, () => g.fill('#8f73d9', dot(s * 13, 8, 12, 9, s * .6))); }
      g.top(c => { for (const s of [-1, 1]) { blob(c, '#ffe98a', s * 27, -37, 6); blob(c, '#fff8d6', s * 27, -37, 3); } }); g.line([[-4, -44], [-10, -58]], 2.500, '#5b4690'); g.line([[4, -44], [10, -58]], 2.5, '#5b4690'); g.fill('#ffe98a', dot(-10, -59, 4)); g.fill('#ffe98a', dot(10, -59, 4));
      g.fill('#efe6ff', dot(0, -15, 9, 12)); g.fill('#f7f0ff', dot(0, -34, 14, 12.5)); face(g, -5.5, 5.5, -34, 3.900);
    } },
  { id: 'cobblepup', name: 'Cobblepup', place: 'crags', temper: 'Loyal and steady', food: 'moss', eats: 'Moss biscuits', about: 'It looks like a pile of stones until it wags its tail.', fact: 'A real dog’s nose print is one of a kind, like your fingerprint.', questions: 2,
    draw(g, t) {
      g.line([[-16, -18], [-26, -28 + Math.sin(t * 9) * 4]], 8, '#8995ad'); for (const x of [-11, 10]) g.fill('#7b87a1', c => c.roundRect(x - 6, -12, 12, 12, 4)); g.fill('#98a5bd', c => { c.moveTo(-18, -10); c.lineTo(-20, -24); c.lineTo(-10, -32); c.lineTo(12, -31); c.lineTo(18, -18); c.lineTo(15, -8); });
      g.top(c => { blob(c, '#7bbf5a', -8, -30, 11, 4.5); blob(c, '#93d472', -10, -31, 6, 2.5); }); g.fill('#7b87a1', c => { c.moveTo(-8, -52); c.lineTo(-15, -48); c.lineTo(-13, -32); c.lineTo(-5, -38); }); g.fill('#aab6cc', c => { c.moveTo(-8, -50); c.lineTo(4, -57); c.lineTo(20, -53); c.lineTo(27, -40); c.lineTo(20, -28); c.lineTo(0, -28); c.lineTo(-8, -38); }); g.fill('#7b87a1', c => { c.moveTo(19, -54); c.lineTo(29, -50); c.lineTo(30, -36); c.lineTo(24, -39); });
      g.top(c => { blob(c, '#d3dbe9', 11, -34, 8, 5.500); blob(c, INK, 12, -37, 3.4, 2.4); c.strokeStyle = 'rgba(51,32,77,.3)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, -18); c.lineTo(-5, -15); c.lineTo(-3, -10); c.stroke(); }); face(g, 3, 19, -43, 3.800, [12, -33]);
    } },
  { id: 'echolet', name: 'Echolet', place: 'crags', temper: 'Chatty', food: 'berries', eats: 'Berries and night midges', about: 'It repeats the last word you say, very quietly.', fact: 'Real bats find their way in the dark by listening to echoes.', questions: 3, floats: 18,
    draw(g, t) {
      const f = Math.sin(t * 8) * .3; for (const s of [-1, 1]) g.at(s * 9, -26, s * f, () => g.fill('#6d4a8f', c => { c.moveTo(0, -6); c.quadraticCurveTo(s * 22, -24, s * 34, -10); c.quadraticCurveTo(s * 27, -8, s * 26, 2); c.quadraticCurveTo(s * 18, -2, s * 14, 7); c.quadraticCurveTo(s * 8, 1, 0, 8); }));
      g.fill('#8a62ad', dot(0, -17, 11, 13)); for (const s of [-1, 1]) g.fill('#8a62ad', dot(s * 13, -50, 8, 15, s * .45)); g.top(c => { for (const s of [-1, 1]) blob(c, '#ffb3c7', s * 13, -50, 4.4, 10, s * .45); }); g.fill('#9b73be', dot(0, -34, 15, 13)); g.top(c => { blob(c, '#d9bdf0', 0, -13, 7, 8); blob(c, '#ff9ab5', 0, -31, 2.4, 1.8); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-3.5, -26); c.lineTo(-1.5, -26); c.lineTo(-2.5, -22.5); c.moveTo(1.5, -26); c.lineTo(3.5, -26); c.lineTo(2.5, -22.5); c.fill(); }); face(g, -6, 6, -35, 4, [0, -28]);
    } },
  { id: 'fleecloud', name: 'Fleecloud', place: 'meadow', temper: 'Sleepy and soft', food: 'clover', eats: 'Clover, all day long', about: 'Its wool is so light that it bounces when the wind blows.', fact: 'A real sheep’s wool never stops growing, so farmers shear it every year.', questions: 2,
    draw(g, t) {
      for (const x of [-12, -4, 7, 14]) g.line([[x, -10], [x, -3]], 6, '#5a4a63');
      const b = Math.sin(t * 2) * .8; for (const [x, y, r] of [[-20, -20, 9], [-12, -30, 11], [2, -34, 12], [15, -28, 10], [19, -17, 9], [6, -12, 10], [-10, -12, 10], [0, -22, 15]]) g.fill('#ffffff', dot(x, y + b * .4, r));
      g.top(c => { for (const [x, y] of [[-12, -24], [0, -16], [-4, -32]]) { c.strokeStyle = '#cfe3f7'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 5, 3.4, 6); c.stroke(); } });
      g.fill('#5a4a63', dot(4, -38, 7, 3.6, -.4)); g.fill('#5a4a63', dot(31, -38, 7, 3.6, .4)); g.fill('#75617f', dot(18, -34, 12, 12.5)); g.fill('#ffffff', dot(18, -46, 9, 6)); face(g, 13, 24, -35, 3.4, [18.5, -29]);
    } },
  { id: 'dotterpin', name: 'Dotterpin', place: 'meadow', temper: 'Cheerful and busy', food: 'berries', eats: 'Berries and dewdrops', about: 'It counts its own spots every morning, just to check.', fact: 'One real ladybird can eat about 50 greenfly in a day.', questions: 2,
    draw(g, t) {
      for (const [a, b] of [[-16, -22], [-3, -4], [10, 14]]) g.line([[a, -9], [b, -2]], 4, '#3a2a46'); g.line([[20, -36], [18, -50]], 2.5, '#3a2a46'); g.line([[27, -34], [33, -48]], 2.5, '#3a2a46'); g.fill('#ffc93c', dot(18, -52, 3.6)); g.fill('#ffc93c', dot(34, -50, 3.6));
      g.fill('#ef4b4b', c => { c.moveTo(-30, -8); c.bezierCurveTo(-32, -46, 14, -50, 17, -8); c.closePath(); }); g.top(c => { c.strokeStyle = '#8e2030'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-6, -38); c.quadraticCurveTo(-10, -22, -7, -8); c.stroke(); for (const [x, y, r] of [[-18, -23, 5], [-17, -12, 3.6], [3, -27, 5], [5, -14, 4.4], [-10, -33, 3.4]]) blob(c, '#3a2a46', x, y, r); blob(c, 'rgba(255,255,255,.45)', -15, -33, 5, 3, -.6); });
      g.fill('#4b3759', dot(23, -23, 13, 13.5)); g.top(c => { blob(c, '#fff4dc', 23, -20, 10, 9.5); }); face(g, 19, 28, -23, 3.3, [23.5, -17]);
    } },
  { id: 'bubblop', name: 'Bubblop', place: 'river', temper: 'Giggly', food: 'fish', eats: 'Tiny silver fish', about: 'It blows a bubble when it laughs, then hides inside it.', fact: 'Real frogs drink through their skin instead of their mouths.', questions: 2,
    draw(g, t) {
      const p = 7 + Math.max(0, Math.sin(t * 2)) * 4; g.fill('#4fa84a', dot(-17, -9, 11, 8, -.4)); g.fill('#4fa84a', dot(19, -9, 11, 8, .4)); for (const s of [-1, 1]) g.line([[s * 15 + 1, -4], [s * 25 + 1, -2]], 5, '#ffb23f');
      g.fill('#6fcb5b', dot(1, -19, 20, 17)); g.fill('#6fcb5b', dot(-10, -38, 9)); g.fill('#6fcb5b', dot(12, -38, 9)); g.top(c => { blob(c, '#d9f4b4', 1, -12, 13, 9); for (const x of [-10, 12]) { blob(c, '#fff', x, -39, 6.4); blob(c, INK, x + .6, -38.5, 3.8, 4.4); blob(c, '#fff', x + 1.8, -40.5, 1.4); } blob(c, 'rgba(255,95,110,.4)', -13, -23, 4, 2.6); blob(c, 'rgba(255,95,110,.4)', 15, -23, 4, 2.6); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(1, -28, 9, .4, Math.PI - .4); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.fillStyle = 'rgba(190,240,255,.55)'; c.beginPath(); c.arc(28, -34, p, 0, 7); c.fill(); c.stroke(); blob(c, '#fff', 25, -38, 2.2); });
    } },
  { id: 'fernshell', name: 'Fernshell', place: 'river', temper: 'Patient and wise', food: 'berries', eats: 'Berries that roll down the bank', about: 'A whole garden grows on its shell. Butterflies visit every spring.', fact: 'A real turtle can’t climb out of its shell, because the shell is part of its skeleton.', questions: 2,
    draw(g, t) {
      const n = Math.sin(t * 1.5) * 1.5; g.fill('#8fb866', dot(-17, -5, 7, 5)); g.fill('#8fb866', dot(9, -5, 7, 5)); g.fill('#8fb866', c => { c.moveTo(-26, -10); c.lineTo(-37, -7); c.lineTo(-26, -5); });
      g.line([[14, -14], [24, -22 + n]], 11, '#8fb866'); g.fill('#a0ca76', dot(27, -29 + n, 12.500, 11.500)); g.fill('#9a6b3e', c => { c.moveTo(-28, -9); c.bezierCurveTo(-28, -46, 18, -46, 18, -9); c.closePath(); }); g.top(c => { c.strokeStyle = '#7a5130'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-14, -34); c.lineTo(-10, -20); c.lineTo(3, -20); c.lineTo(7, -33); c.moveTo(-10, -20); c.lineTo(-18, -10); c.moveTo(3, -20); c.lineTo(9, -10); c.stroke(); blob(c, '#6fb552', -5, -36, 17, 5); });
      for (const [x, y, a] of [[-16, -42, -.9], [-6, -48, -.3], [4, -46, .4], [11, -39, 1]]) g.fill('#58a84f', dot(x, y, 4, 9, a)); g.fill('#ff8fb8', dot(-1, -44, 4)); g.top(c => blob(c, '#ffe066', -1, -44, 1.700)); face(g, 24, 33, -31 + n, 3.1, [29, -25 + n]);
    } },
  { id: 'amberfox', name: 'Amberfox', place: 'lane', temper: 'Clever and curious', food: 'berries', eats: 'Blackberries, picked one at a time', about: 'Its tail looks like a pile of autumn leaves, so it hides by standing still.', fact: 'Real foxes love blackberries, and eat lots of them in autumn.', questions: 2,
    draw(g, t) {
      const w = Math.sin(t * 2.4) * .12; g.at(-13, -12, w, () => { for (const [x, y, a, col] of [[-8, -6, -.9, '#c9502b'], [-15, -12, -.6, '#e2782f'], [-20, -22, -.2, '#f0a03a'], [-13, -24, -.5, '#d9622c'], [-22, -32, .1, '#f6c04d']]) g.fill(col, dot(x, y, 7, 12, a)); });
      for (const x of [-8, 1, 9]) g.line([[x, -10], [x, -3]], 7, '#4b3038'); g.fill('#e8782f', dot(1, -17, 15, 12)); g.top(c => blob(c, '#fff0dc', 7, -14, 8, 8)); g.fill('#e8782f', c => { c.moveTo(-5, -45); c.lineTo(-6, -63); c.lineTo(8, -51); }); g.fill('#e8782f', c => { c.moveTo(13, -51); c.lineTo(26, -63); c.lineTo(26, -44); }); g.fill('#f08a3c', c => { c.moveTo(-9, -41); c.quadraticCurveTo(-2, -55, 10, -54); c.quadraticCurveTo(23, -55, 29, -41); c.quadraticCurveTo(22, -27, 10, -25); c.quadraticCurveTo(-2, -27, -9, -41); });
      g.top(c => { c.fillStyle = '#fff0dc'; c.beginPath(); c.moveTo(-8, -40); c.quadraticCurveTo(4, -40, 10, -32); c.quadraticCurveTo(16, -40, 28, -40); c.quadraticCurveTo(22, -28, 10, -25); c.quadraticCurveTo(-2, -28, -8, -40); c.fill(); blob(c, INK, 10, -31, 3, 2.3); c.fillStyle = '#4b3038'; c.beginPath(); c.moveTo(-3, -50); c.lineTo(-3.5, -57); c.lineTo(2, -52); c.moveTo(18, -52); c.lineTo(23.500, -57); c.lineTo(23, -49); c.fill(); }); face(g, 3, 18, -42, 3.4, null);
    } },
  { id: 'snoozowl', name: 'Snoozowl', place: 'lane', temper: 'Drowsy until teatime', food: 'fish', eats: 'Fish, if someone else catches it', about: 'It wears its nightcap all day and only takes it off at midnight.', fact: 'Most real owls can turn their heads almost all the way round.', questions: 3,
    draw(g, t) {
      const shut = t % 5 > 3.4; g.line([[-6, -4], [-8, -1]], 5, '#ffb23f'); g.line([[7, -4], [9, -1]], 5, '#ffb23f'); g.fill('#a37a55', dot(0, -24, 19, 22)); g.fill('#80593c', dot(-17, -21, 7, 14, .15)); g.fill('#80593c', dot(18, -21, 7, 14, -.15));
      g.top(c => { blob(c, '#f3dfba', 1, -15, 11, 12); c.strokeStyle = '#c79e70'; c.lineWidth = 2; c.beginPath(); for (const [x, y] of [[-4, -17], [5, -17], [0, -11], [-6, -9], [7, -9]]) { c.moveTo(x - 3, y); c.quadraticCurveTo(x, y + 4, x + 3, y); } c.stroke(); for (const x of [-8, 9]) { blob(c, '#fbeccb', x, -33, 10); if (shut) { c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.arc(x, -34, 4.5, .3, 2.85); c.stroke(); } else { blob(c, INK, x, -33, 4.6, 5.4); blob(c, '#fff', x + 1.4, -35.4, 1.7); } } c.fillStyle = '#ffb23f'; c.beginPath(); c.moveTo(-3, -29); c.lineTo(4, -29); c.lineTo(.5, -22); c.fill(); });
      g.fill('#5b6fd0', c => { c.moveTo(-17, -42); c.quadraticCurveTo(-8, -64, 14, -62); c.quadraticCurveTo(26, -60, 27, -48); c.quadraticCurveTo(20, -54, 14, -51); c.quadraticCurveTo(18, -46, 18, -41); c.quadraticCurveTo(0, -48, -17, -42); }); g.fill('#fff', dot(27, -46, 4.5)); g.top(c => { blob(c, '#ffe066', -2, -52, 2.4); blob(c, '#ffe066', 8, -56, 2); });
    } },
  { id: 'acornap', name: 'Acornap', place: 'lane', temper: 'Cuddly and slow', food: 'acorns', eats: 'Acorns, saved for later', about: 'It sleeps in an acorn cup and snores like a tiny whistle.', fact: 'Real dormice sleep through the winter, for up to seven months.', questions: 2,
    draw(g, t) {
      g.line([[-10, -8], [-24, -6], [-32, -16], [-28, -27]], 7, '#d99a55'); g.line([[-6, -4], [-4, -2]], 7, '#f0c48c'); g.line([[9, -4], [11, -2]], 7, '#f0c48c'); g.fill('#e8ad66', dot(2, -17, 16, 16)); g.top(c => blob(c, '#fbe6c4', 4, -13, 10, 10.5)); g.fill('#e8ad66', dot(-9, -44, 8)); g.fill('#e8ad66', dot(17, -44, 8)); g.top(c => { blob(c, '#ffb9a8', -9, -43, 4.4); blob(c, '#ffb9a8', 17, -43, 4.4); }); g.fill('#f0b973', dot(4, -36, 16.500, 13.5));
      g.fill('#8a5a33', c => { c.moveTo(-10, -45); c.quadraticCurveTo(-8, -59, 4, -59); c.quadraticCurveTo(16, -59, 18, -45); c.quadraticCurveTo(4, -51, -10, -45); }); g.line([[4, -59], [6, -65]], 3.500, '#8a5a33'); g.top(c => { c.strokeStyle = '#b98450'; c.lineWidth = 1.600; c.beginPath(); for (const x of [-4, 3, 10]) { c.moveTo(x - 3, -50); c.lineTo(x + 3, -56); c.moveTo(x + 3, -50); c.lineTo(x - 3, -56); } c.stroke(); blob(c, '#8a4b3a', 5, -33, 2.2, 1.6); }); face(g, -2, 12, -37, 3.6, [5, -31]);
      g.fill('#b9773a', dot(9, -13, 5, 6)); g.fill('#7a4d2a', dot(9, -18, 6, 3));
    } },
  { id: 'gemgoat', name: 'Gemgoat', place: 'crags', temper: 'Brave and bouncy', food: 'moss', eats: 'Moss from the highest ledge', about: 'Its horns glow brighter the higher it climbs.', fact: 'Real goats have pupils shaped like letterboxes, which help them see all around.', questions: 3,
    draw(g, t) {
      for (const x of [-14, -6, 6, 13]) { g.line([[x, -14], [x, -4]], 6, '#e6ddea'); g.line([[x, -4], [x, -2]], 7, '#6a5680'); } g.line([[-19, -26], [-26, -32]], 6, '#fff'); g.fill('#f7f1f7', dot(-2, -22, 20, 12.500));
      g.fill('#7fe3f0', c => { c.moveTo(8, -48); c.lineTo(0, -60); c.lineTo(-10, -62); c.lineTo(-3, -52); c.lineTo(4, -42); }); g.fill('#5fc6e0', c => { c.moveTo(17, -50); c.lineTo(15, -64); c.lineTo(5, -70); c.lineTo(9, -58); c.lineTo(11, -48); }); g.top(c => { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(4, -50); c.lineTo(-3, -58); c.lineTo(-6, -59); c.lineTo(1, -50); c.fill(); });
      g.fill('#e6ddea', dot(0, -40, 7, 3.500, .5)); g.fill('#f7f1f7', c => { c.moveTo(4, -44); c.quadraticCurveTo(12, -54, 23, -47); c.quadraticCurveTo(31, -40, 31, -31); c.quadraticCurveTo(28, -25, 20, -27); c.quadraticCurveTo(8, -28, 4, -44); }); g.fill('#e6ddea', c => { c.moveTo(18, -27); c.lineTo(20, -16); c.lineTo(26, -27); }); g.top(c => { blob(c, '#8d6f8f', 29, -34, 1.6); }); face(g, 13, 22, -39, 3.2, [26, -31]);
    } },
  { id: 'luminewt', name: 'Luminewt', place: 'crags', temper: 'Quiet and gentle', food: 'moss', eats: 'Cave moss, nibbled in the dark', about: 'The spots on its back light up to show others the way out of a cave.', fact: 'If a real newt loses a leg, it can grow a new one.', questions: 3,
    draw(g, t) {
      const s = Math.sin(t * 2.500) * 3, glow = .65 + Math.sin(t * 3) * .35; g.line([[-8, -11], [-22, -9 + s * .4], [-33, -15 + s], [-38, -25 + s]], 9, '#2f6f8f'); for (const x of [-10, 12]) { g.line([[x, -9], [x - 5, -3]], 6, '#2f6f8f'); g.line([[x + 4, -9], [x + 9, -3]], 6, '#2f6f8f'); }
      g.fill('#3a86a8', dot(1, -15, 18, 10)); g.fill('#ff9fd0', dot(9, -34, 7, 3, -.6)); g.fill('#ff9fd0', dot(34, -34, 7, 3, .6)); g.fill('#3a86a8', dot(21, -26, 14.500, 13)); g.top(c => { blob(c, '#ffd48a', 6, -9, 12, 4); for (const [x, y, r] of [[-10, -19, 3.6], [0, -21, 4], [-22, -11 + s * .5, 3], [-32, -16 + s, 2.6], [21, -36, 3.4]]) { blob(c, `rgba(190,255,220,${glow * .5})`, x, y, r * 1.900); blob(c, '#c8ffe0', x, y, r); } }); face(g, 16, 28, -26, 3.700, [22, -19]);
    } },
  { id: 'pebbear', name: 'Pebbear', place: 'crags', temper: 'Shy, then very huggy', food: 'fish', eats: 'Fish, and honey for pudding', about: 'It collects round pebbles and gives its favourite to a friend.', fact: 'Real brown bears can catch leaping fish in their mouths.', questions: 2,
    draw(g, t) {
      g.fill('#8a5f4a', dot(-9, -5, 8, 5)); g.fill('#8a5f4a', dot(12, -5, 8, 5)); g.fill('#9c6d55', dot(1, -20, 19, 18)); g.top(c => blob(c, '#dcb795', 2, -15, 12, 11.500)); g.fill('#9c6d55', dot(-12, -57, 7)); g.fill('#9c6d55', dot(16, -57, 7)); g.top(c => { blob(c, '#e9a996', -12, -56, 3.600); blob(c, '#e9a996', 16, -56, 3.600); }); g.fill('#a97a61', dot(2, -45, 18.5, 16)); g.top(c => { blob(c, '#ecd0b0', 3, -38, 9, 7); blob(c, INK, 3, -42, 3.600, 2.500); });
      face(g, -6, 12, -47, 3.600, [3, -37]); g.line([[-15, -26], [-3, -14]], 8, '#8a5f4a'); g.line([[18, -26], [8, -14]], 8, '#8a5f4a'); g.fill('#b7c0d4', dot(3, -13, 7.500, 6)); g.top(c => blob(c, '#e2e7f2', 1, -15, 3, 2));
    } },
  ...LANDPETS                                                             // the new lands, from lands.js and pets.js
];
export const byId = Object.fromEntries(CREATURES.map(x => [x.id, x]));
export const PLACES = { meadow: 'Meadow', river: 'Riverbank', lane: 'Hedgerow Lane', crags: 'Rocky Crags', hub: 'Sanctuary', ...Object.fromEntries(LANDS.map(l => [l.id, l.name])) };

/* dark: a shadow shape, for creatures not met yet. land: flyers sit on the ground */
export function creature(c, id, t = 0, { flip, dark, land } = {}) {
  const k = byId[id], b = Math.sin(t * 3); c.save();
  if (k.floats) c.translate(0, land ? -4 : -k.floats + b * 3); else c.scale(1 - b * .015, 1 + b * .02);
  if (flip) c.scale(-1, 1);
  if (dark) { const p = document.createElement('canvas'), S = 4; p.width = p.height = 140 * S; const q = p.getContext('2d'); q.scale(S, S); q.translate(70, 115); ink(q, g => k.draw(g, 0)); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = dark; q.fillRect(0, 0, 560, 560); c.drawImage(p, -70, -115, 140, 140); }
  else ink(c, g => k.draw(g, t));
  c.restore();
}

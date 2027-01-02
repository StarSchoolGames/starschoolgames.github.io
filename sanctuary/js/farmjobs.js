/* What there is to do on a farm: the job board, and what happens at each thing you walk up to.
   jobs() works out what the farm needs. Nothing is ever lost by staying away, and there are always three to choose from. */
import { el, put, round, sym, icon, panel, stage as canvas, calm, pick } from './ui.js';
import { ink, dot, shadow } from './art.js';
import { creature, byId, CREATURES } from './creatures.js';
import { guide, winnings, cheer } from './guide.js';
import { store, save, reward } from './store.js';
import { farmOf, barnOf, farmName, spotOf, SHOP, GIANT, giant, giantOf, windmill, treehouse } from './farmland.js';
import { needs, growth, choices, drawVeg, drawPlant, many, squares, VEG } from './crops.js';
import { look, LOOK, PAINTS, drawDigger, drawTractor, drawCan } from './vehicles.js';
import { bigDigger } from './digger.js';
import { wateringTime } from './watering.js';
import { tractorHarvest, drawCrate } from './harvest.js';
import { haveAGo } from './rideplay.js';
import { orchard } from './orchard.js';
import { fruitTree } from './fruit.js';
import { fixIt } from './fixit.js';
import { feedingTime } from './feeding.js';
import { petCare } from './petcare.js';
import { POND, drawPond } from './pondswim.js';
import { RIDES, rideName, idle } from './rides.js';
import { MUD, drawMud } from './mud.js';
import { jobDone } from './farmgame.js';
import { doExercise } from './exercise.js';
import { homeView, living } from './homes.js';
import { say, hush, fresh } from './voice.js';
import { play } from './sound.js';

const small = (id, place) => { const n = rideName(id, place); return ['ducks', 'windmill', 'tree', 'crow'].includes(id) ? n.toLowerCase() : n; };
const first = (F, kid, n) => F.p.findIndex(q => needs(kid, q) === n), cap = s => s[0].toUpperCase() + s.slice(1);
export function jobs(kid, place) {
  const F = farmOf(kid, place), B = barnOf(kid), L = look(place, F.up.paint), list = [], at = n => first(F, kid, n), add = (id, to, title, hint, draw, icon) => list.push({ id, to, title, hint, draw, icon });
  const ripe = at('pick'), dry = at('water'), bare = at('plant'), grass = at('dig'), young = at('help'), deal = Object.entries(SHOP).find(([k, s]) => k !== 'paint' && !F.up[k] && B.crates >= s.cost), Q = i => F.p[i];
  const dig = (c, t) => { c.translate(-12, 0); c.scale(.72, .72); drawDigger(c, L, { kid, arm: .5 + Math.sin(t * 2) * .4 }); }, drive = (c, t) => { c.scale(.82, .82); drawTractor(c, L, { kid, roll: t * 3 }); }, can = (c, t) => { c.translate(-4, -8); c.scale(.95, .95); drawCan(c, L, { tilt: .08 + Math.sin(t * 2) * .12 }); }, crop = (i, g) => c => { for (const [x, y] of [[-26, -8], [26, -8], [0, 2]]) { c.save(); c.translate(x, y); drawPlant(c, Q(i).f, g); c.restore(); } };
  if (F.g >= GIANT) add('pull', 'giant', `Pull up the giant ${one(place)}`, `The giant ${one(place)} is ready! It will take the whole farm to pull it up.`, c => { c.scale(.75, .75); giant(c, place, GIANT); }, 'bolt');
  if (ripe >= 0) add('pick', 'field' + ripe, `Harvest the ${many(Q(ripe).f)}`, `The ${many(Q(ripe).f)} are ripe! Let’s bring them in with the tractor.`, drive, 'wheel');
  if (dry >= 0) add('water', 'field' + dry, 'Water the seeds', 'The seeds are thirsty. They need a drink before they can grow.', can, 'drop');
  if (bare >= 0) add('plant', 'field' + bare, 'Plant some seeds', 'This soil is ready. What shall we plant?', c => { ink(c, g => { g.fill('#8a5636', dot(0, -6, 48, 14)); for (const [x, y] of [[-24, -28], [0, -44], [24, -30], [-8, -10], [14, -12]]) g.fill('#f3dca4', dot(x, y, 6, 8, .3)); }); }, 'sprout');
  if (deal) add('shop', 'shop', `Get the ${small(deal[0], place)}`, `You have enough crates for the ${small(deal[0], place)}. Let’s go to the farm shop.`, c => wares(c, deal[0], L, place), 'star');
  if (grass >= 0) add('dig', 'field' + grass, 'Dig a new patch', 'There is room for another patch. Climb into the digger!', dig, 'spade');
  if (young >= 0) add('help', 'field' + young, 'Help the plants grow', 'The plants are growing. Give them some sunshine with big star jumps.', crop(young, 2), 'up');
  if (B.treats > 0 && living(kid, place).length) add('feed', 'pet', 'Give a pet a treat', 'The pets would love something from the field. Walk up to one and feed it.', (c, t) => { c.scale(1.05, 1.05); creature(c, living(kid, place)[0], calm() ? 0 : t, { land: true }); }, 'heart');
  if (grass < 0) add('treasure', 'digger', 'Dig for treasure', 'I wonder what else is under the mud. Climb into the digger!', dig, 'spade');
  const pal = living(kid, place)[0], bare_ = (F.t || [null, null, null]).indexOf(null), tree = (F.t || []).findIndex(Boolean), T = tree >= 0 ? F.t[tree] : 'apple';
  add('fix', 'shed', `Mend the ${(B.did.fix || 0) % 2 ? 'digger' : 'tractor'}`, `Oh no, the ${(B.did.fix || 0) % 2 ? 'digger' : 'tractor'} has broken down! Let’s mend it in the fix-it shed.`, (c, t) => { c.scale(.8, .8); drawTractor(c, L); for (let q = 0; q < 3; q++) { const f = (t * .5 + q / 3) % 1; c.globalAlpha = .6 * (1 - f); c.fillStyle = '#55486b'; c.beginPath(); c.arc(28 + Math.sin(q * 3) * 5, -60 - f * 36, 7 + f * 10, 0, 7); c.fill(); } c.globalAlpha = 1; }, 'spanner');
  if (pal) { add('feast', 'trough', 'Feed the animals', 'The animals are hungry! Let’s make their dinners at the trough.', (c, t) => { c.save(); c.translate(-24, 0); creature(c, pal, calm() ? 0 : t, { land: true }); c.restore(); ink(c, g => { g.fill('#ff8f2e', dot(20, -24, 9)); g.fill('#6cbf55', dot(36, -26, 9)); g.fill('#ff6f91', c => { c.moveTo(4, -22); c.lineTo(54, -22); c.lineTo(44, 0); c.lineTo(14, 0); c.closePath(); }); }); }, 'bowl');
    add('care', 'care', 'Look after a pet', `${byId[pal].name} needs some looking after. Let’s go to the pet care hut.`, (c, t) => { creature(c, pal, calm() ? 0 : t, { land: true }); ink(c, g => { for (const [x, y, q] of [[-14, -18, 8], [12, -30, 7], [16, -12, 6]]) g.fill('#7a4a2c', dot(x, y, q)); }); }, 'heart'); }
  if (tree >= 0) add('shake', 'tree' + (F.t[(B.did.shake || 0) % 3] ? (B.did.shake || 0) % 3 : tree), 'Shake the fruit tree', 'The fruit is ready, but it is stuck up high. Let’s do a wiggle dance to shake it down!', (c, t) => { c.scale(.72, .72); fruitTree(c, T, { lean: calm() ? 0 : Math.sin(t * 7) * .12 }); }, 'note');
  if (bare_ >= 0) add('tree', 'tree' + bare_, 'Plant a fruit tree', 'There is room for a fruit tree. Which fruit shall we grow?', c => { c.scale(.72, .72); fruitTree(c, ['orange', 'cherry', 'pear'][bare_]); }, 'sprout');
  add('beds', 'pump', 'Water the flowers', 'The flower bed would love a drink.', can, 'drop'); add('lorry', 'tractor', 'Drive the tractor', 'Some vegetables fell off a lorry. Let’s pick them up with the tractor.', drive, 'wheel');
  return list;
}
const one = place => { const g = giantOf(place); return VEG[g] ? VEG[g].one : { plum: 'plum', mango: 'mango', melon: 'melon', chilli: 'chilli' }[g]; };
/* three different things to do. First comes whatever the fields need next, then the kinds of job they have done least, so everything gets a turn */
const NEXT = ['pull', 'pick', 'water', 'plant', 'help', 'dig'], KIND = { beds: 'water', lorry: 'pick', treasure: 'dig', feed: 'fed', pull: 'giant' };
const three = (list, did) => { const kind = j => KIND[j.id] || j.id, due = list.find(j => NEXT.includes(j.id)), rest = list.filter(j => j !== due && j.id !== 'shop' && !NEXT.includes(j.id)).map((j, i) => [j, (did[kind(j)] || 0) + (j.id === 'feed' ? .5 : 0), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]), seen = new Set(), out = []; for (const j of [due, ...rest].filter(Boolean)) if (!seen.has(kind(j))) { seen.add(kind(j)); out.push(j); } return out.slice(0, 3); };
function wares(c, id, L, place) {
  if (RIDES[id]) { const s = { coaster: .39, train: .44, ship: .5, wheel: .47, cups: .5, swings: .55, pool: .54, rocket: .58, crow: .78 }[id] || .6; c.scale(s, s); idle(c, id, place, [], 0, 1, 1); }
  if (id === 'paint') { c.scale(.8, .8); drawTractor(c, L); } if (id === 'windmill') { c.scale(.66, .66); windmill(c, .4); } if (id === 'tree') { c.scale(.58, .58); treehouse(c); }
  if (id === 'ducks') { ink(c, g => { g.fill('#4db9df', dot(0, -12, 50, 20)); }); for (const [x, y, s] of [[-20, -14, 1], [18, -20, .8]]) { c.save(); c.translate(x, y); c.scale(s, s); ink(c, g => { g.fill('#fff6d8', dot(0, -7, 15, 9)); g.fill('#fff6d8', dot(11, -19, 7.5)); g.fill('#ff9d3c', dot(20, -18, 5, 2.6)); g.top(c => { c.fillStyle = '#33204d'; c.beginPath(); c.arc(13, -21, 1.7, 0, 7); c.fill(); }); }); c.restore(); } }
}

/* the world: what main.js gives us. world, refresh(), think(), leave(), choose(job) */
export function farmActions(place, W) {
  const kid = store.kid, F = farmOf(kid, place), B = barnOf(kid); let wish = null;
  const back = (speak = true) => { W.refresh(); W.think(); if (speak && current()) say(current().hint); }, pet = () => (w => w && w.id)(W.world().pet());
  const list = () => jobs(kid, place), current = () => { const l = list(); return wish && l.find(j => j.id === wish) || l[0]; };
  const after = ok => { if (ok) wish = null; back(ok); };
  const dig = i => bigDigger(place, i, pet(), after), water = i => wateringTime(place, i, pet(), after), drive = i => tractorHarvest(place, i, pet(), after);
  const title = (p, words, back_ = 'Back to the farm') => put(el('header', 'top'), round('back', back_, () => p.close()), el('h1', '', words));
  const open = (cls, label) => { const p = panel(cls, () => p.close()), talk = guide(p), was = p.onclosed; p.setAttribute('aria-label', label); p.onclosed = () => { was && was(); hush(); W.refresh(); W.think(); }; return [p, talk]; };
  const scene = (draw, still) => canvas('scene', (c, w, h, t) => { const s = Math.min(w / 132, h / 116); c.translate(w / 2, h * .9); c.scale(s, s); draw(c, calm() ? 0 : t); }, still);

  /* ---- planting: choose, and the seeds go in ---- */
  function seeds(i) {
    const q = F.p[i], [p, talk] = open('seeds', 'Choose what to plant'), loved = new Set(CREATURES.filter(k => k.place === place).map(k => k.food));
    put(p, title(p, 'What shall we plant?'), put(el('div', 'inner'), talk, put(el('div', 'grid plots'), ...choices(kid, place, loved).map(f => put(el('button', 'tile toy', null, () => { q.f = f; q.s = 1; q.at = 0; q.b = 0; save(); play('home'); p.close(); wish = null; W.refresh(); W.think(); say(`In go ${squares(q.m).length} seeds. Now they need some water.`); }), canvas('food', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 56, w / 56); drawVeg(c, f); }, true), el('b', '', many(f)), loved.has(f) && el('small', '', 'Pets here love it')))))); say('What shall we plant? Tap the one you like.'); p.querySelector('.tile').focus({ preventScroll: true });
  }
  /* ---- looking after: star jumps are the sunshine ---- */
  const help = i => { const q = F.p[i]; doExercise({ quick: 1, id: 'grow', move: 'starJumps', place, name: 'Help the plants grow', problem: 'Plants love sunshine. Let’s be big bright stars!', how: 'Every star jump gives them more sunshine.', won: 'Look how tall they are!', pic: (c, d, t, cycle) => { const u = cycle ? (1 - Math.cos(cycle * 6.283)) / 2 : 0; [-34, 0, 34].forEach((x, n) => { c.save(); c.translate(x, n % 2 * -8); c.scale(1.1 - u * .06, (.75 + d * .35) * (1 + u * .14)); drawPlant(c, q.f, d > .6 ? 3 : d > .2 ? 2 : 1); c.restore(); }); }, make() { q.b = (q.b || 0) + 2; } }, () => { jobDone(kid, place, 'help'); after(true); }); };

  function field(i) { const n = needs(kid, F.p[i]); n === 'dig' ? dig(i) : n === 'plant' ? seeds(i) : n === 'water' ? water(i) : n === 'help' ? help(i) : drive(i); }
  const PLAY = Object.keys(SHOP).filter(k => k !== 'paint');
  const goOn = id => { if (F.up[id]) return haveAGo(place, id, pet(), () => back(false)); const need = SHOP[id].cost - B.crates; if (need <= 0) return shop(); play('tap'); say(`This spot is for the ${rideName(id, place)}. You need ${need} more ${need === 1 ? 'crate' : 'crates'} for it.`); };
  function farm(id) {
    if (PLAY.includes(id)) return goOn(id);
    if (id.startsWith('tree') && id !== 'tree') return orchard(place, +id[4], pet(), after); if (id === 'shed') return fixIt(place, pet(), after); if (id === 'trough') return feedingTime(place, pet(), after); if (id === 'care') return petCare(place, pet(), after);
    if (id === 'gate') return W.leave(); if (id === 'board') return board(); if (id === 'barn') return homeView(place, () => { W.refresh(); W.think(); }, true); if (id === 'shop') return shop(); if (id === 'giant') return F.g >= GIANT ? pull() : say(`The giant ${one(place)} grows a little after every job. ${GIANT - F.g} more ${GIANT - F.g === 1 ? 'job' : 'jobs'} and it will be ready to pull up.`);
    const go = (n, f) => { const i = first(F, kid, n); f(i >= 0 ? i : null); }; if (id === 'digger') go('dig', dig); if (id === 'pump') go('water', water); if (id === 'tractor') go('pick', drive);
  }
  /* ---- pets: a treat makes a friend who follows you, and rides along on the jobs ---- */
  function treat(w) {
    const name = byId[w.id].name; if (w.follow) { play('boing'); return say(`${name} loves helping you on the farm.`); } W.world().wild.forEach(x => { x.follow = false; }); w.follow = true; play('pop');
    if (B.treats > 0) { B.treats--; B.did.fed = (B.did.fed || 0) + 1; wish = null; save(); W.think(); play('level'); say(`Munch, munch! ${name} loved that. Now it wants to follow you and help.`); } else say(`${name} wants to come with you! Bring in a harvest and you will have treats to share.`);
  }

  /* ---- the job board ---- */
  function board() {
    const [p, talk] = open('jobboard', 'Job board'), row = el('div', 'jobs trio');
    for (const j of three(list(), B.did)) { const b = put(el('button', 'job', null, () => { wish = j.id; play('go'); p.close(); W.think(); say(j.id === 'feed' ? j.hint : `${j.hint} Follow the paw prints.`); }), scene(j.draw), el('b', '', j.title)); row.append(b); }
    put(p, title(p, 'Job board'), put(el('div', 'inner wide'), talk, row, put(el('div', 'pair'), sym('go also', 'scan', 'My finds', museum), list().some(j => j.id === 'shop') && sym('go also', 'star', 'Spend my crates', () => { p.close(); shop(); }))));
    say(pick(['Which job would you like to do?', 'The farm needs a helper. Pick a job.', 'Three jobs today. You choose.'])); row.firstChild.focus({ preventScroll: true });
  }
  function museum() {
    const [p, talk] = open('museum', 'My finds'), n = Object.keys(B.mud).length, all = Object.keys(MUD);
    const tiles = (set, have, draw, none) => put(el('div', 'grid plots'), ...Object.keys(set).map(id => put(el('button', 'tile find' + (have[id] ? '' : ' none'), null, () => { play('tap'); say(have[id] ? `${set[id].name}. ${set[id].fact}` : none); }), canvas('food', (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 50, w / 50); draw(c, id, !have[id]); }, true), el('b', '', have[id] ? set[id].name : 'Still hiding')))), pond = B.pond || {};
    put(p, title(p, 'My finds', 'Back'), put(el('div', 'inner wide'), talk, el('h2', '', 'In the mud'), tiles(MUD, B.mud, drawMud, 'This one is still hiding. Keep digging!'), el('h2', '', 'In the pond'), tiles(POND, pond, drawPond, 'This one is still hiding. Go for a swim in the duck pond!')));
    const m = Object.keys(pond).length; if (m) say(`You have found ${n} things in the mud and ${m} in the pond. Tap one to hear about it.`); else
    say(n ? `You have found ${n} of ${all.length}. Tap one to hear about it.` : 'Nothing yet! Take the digger out and see what you can find.'); p.querySelector('.tile').focus({ preventScroll: true });
  }
  /* ---- the farm shop: crates of vegetables are what you pay with, and you count them out ---- */
  function shop() {
    const [p, talk] = open('farmshop', 'Farm shop'), body = el('div', 'inner wide'); put(p, title(p, 'Farm shop'), body); const crates = n => `${n} ${n === 1 ? 'crate' : 'crates'}`;
    function draw() {
      body.replaceChildren(talk, put(el('div', 'purse'), ...Array.from({ length: Math.min(12, B.crates) }, () => crate()), el('b', '', B.crates ? `You have ${crates(B.crates)}` : 'No crates yet. Bring in a harvest to fill one.')), put(el('div', 'jobs four'), ...Object.entries(SHOP).map(([id, S]) => { const got = id !== 'paint' && F.up[id], can = B.crates >= S.cost, name = id === 'paint' ? S.name : rideName(id, place); return put(el('button', 'job' + (got ? ' got' : can ? '' : ' shut'), null, () => { if (got) { play('tap'); return say(`You already have the ${name}. Walk over and have a go!`); } if (!can) { play('nearly'); return say(`The ${name} needs ${crates(S.cost)}. You have ${B.crates}, so you need ${S.cost - B.crates} more.`); } id === 'paint' ? paint() : pay(id); }), scene(c => wares(c, id, look(place, F.up.paint), place), true), el('b', '', name), put(el('small'), got && icon('tick'), got ? 'On your farm' : crates(S.cost))); })));
    }
    const crate = () => canvas('food', (c, w, h) => { c.translate(w / 2, h * .9); c.scale(w / 62, w / 62); drawCrate(c, 'carrot'); }, true);
    function pay(id, then, words) {
      const S = SHOP[id]; let n = 0; const count = el('h2', 'askline', `0 of ${S.cost}`), pile = el('div', 'purse'), desk = el('div', 'purse desk'); talk.remove();
      for (let i = 0; i < Math.min(10, B.crates); i++) { const b = put(el('button', 'pay', null, () => { if (n >= S.cost) return; n++; desk.append(crate()); b.remove(); count.textContent = `${n} of ${S.cost}`; play('tip'); say(String(n)); if (n === S.cost) setTimeout(() => { if (!p.isConnected) return; B.crates -= S.cost; then ? then() : F.up[id] = 1; save(); p.close(); const won = cheer(document.body, 'farm'); say(`${words || `It’s yours! The ${rideName(id, place)} is on your farm. Walk over and have a go.`} ${won}`); }, 900); }), crate()); b.setAttribute('aria-label', 'Put a crate on the counter'); pile.append(b); }
      body.replaceChildren(talk, el('h2', '', `Put ${crates(S.cost)} on the counter`), desk, count, pile); say(`Put ${crates(S.cost)} on the counter. Tap them one at a time.`); pile.firstChild.focus({ preventScroll: true });
    }
    function paint() { body.replaceChildren(talk, el('h2', '', 'Pick a colour'), put(el('div', 'jobs'), ...PAINTS.map(([name], i) => put(el('button', 'job', null, () => pay('paint', () => { F.up.paint = i; }, `Your machines are ${name.toLowerCase()} now.`)), scene(c => wares(c, 'paint', look(place, i), place), true), el('b', '', name))))); say('What colour would you like?'); }
    draw(); say(B.crates ? 'Welcome to the farm shop! What would you like?' : 'Welcome to the farm shop! Fill some crates with the tractor, then come back.'); body.querySelector('.job').focus({ preventScroll: true });
  }
  /* ---- the giant vegetable: everyone pulls ---- */
  function pull() {
    const who = [...new Set(living(kid, place))].slice(0, 2), name = one(place); doExercise({ quick: 1, id: 'pull', move: 'squats', place, name: 'Giant vegetable', problem: `Heave! The giant ${name} is stuck. Everybody pull!`, how: 'Every squat pulls it up a bit more.', won: `Pop! Out came the giant ${name}!`, pic: (c, d, t, cycle) => { const u = cycle ? (1 - Math.cos(cycle * 6.283)) / 2 : 0; c.save(); c.beginPath(); c.rect(-90, -150, 180, 152); c.clip(); c.translate(20, 34 - d * 34 - u * 5); c.rotate(u * .06); c.scale(.95, .95); giant(c, place, GIANT); c.restore(); ink(c, g => g.fill('#7a4a2c', dot(20, 4, 48, 9))); who.forEach((id, i) => { c.save(); c.translate(-24 - i * 26 + u * 5, 6 + i * 3); c.scale(.62, .62); creature(c, id, t, { land: true }); c.restore(); }); }, make() { F.g = 0; B.crates += 3; B.treats = Math.min(30, B.treats + 10); } }, () => { jobDone(kid, place, 'giant'); F.g = 0; save(); wish = null; back(false); say(`The giant ${name} filled 3 whole crates! A new one is already growing.`); });
  }

  const LABEL = { gate: ['back', 'Leave the farm'], board: ['book', 'Look at the jobs'], barn: ['home', 'Go in the barn'], shop: ['star', 'Farm shop'], giant: ['sprout', () => F.g >= GIANT ? 'Pull it up!' : `Giant ${one(place)}`], digger: ['spade', 'Drive the digger'], pump: ['drop', 'Use the pump'], shed: ['spanner', 'Fix-it shed'], trough: ['bowl', 'Feed the animals'], care: ['heart', 'Pet care hut'], tractor: ['wheel', 'Drive the tractor'] }, FIELD = { dig: ['spade', 'Dig here'], plant: ['sprout', 'Plant seeds'], water: ['drop', 'Water them'], help: ['up', 'Help them grow'], pick: ['leaf', 'Harvest!'] };
  return { field, farm, pet: treat, board,
    label: t => { if (t.type === 'farm' && PLAY.includes(t.id)) return ['star', F.up[t.id] ? `Play: ${rideName(t.id, place)}` : 'What goes here?']; if (t.type === 'pet') return ['heart', t.follow ? byId[t.id].name : B.treats > 0 ? 'Give a treat' : 'Say hello']; if (/^tree\d/.test(t.id)) { const f = (F.t || [])[+t.id[4]]; return f ? ['note', `Shake the ${f} tree`] : ['sprout', 'Plant a fruit tree']; } const l = t.type === 'field' ? FIELD[needs(kid, F.p[t.i])] : LABEL[t.id]; return [l[0], typeof l[1] === 'function' ? l[1]() : l[1]]; },
    /* what to do next, in the same form as quest.js */
    next() { const j = current(); let to = null; if (j.to === 'pet') { const me = W.world().me, w = W.world().wild.filter(w => !w.follow).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; if (w) to = { x: w.x, y: w.y, reach: 1.4 }; } return { pic: j.icon, ...(to || spotOf(j.to === 'pet' ? 'board' : j.to)), text: j.title, hint: j.hint }; },
    hello: () => `Welcome to your ${farmName(place)}! ${current().hint}`
  };
}

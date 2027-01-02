/* The teacher's voice. Uses the device's own speech, and always shows the words too.
   Nothing ever waits for the voice, so the game works the same without one. */
import { shuffle } from './ui.js';
import { sound } from './sound.js';

const synth = window.speechSynthesis;
/* Browsers don't say which voices are female, so known ones are looked for by name, British first.
   Only voices on the device itself are chosen: online ones send the words away. */
const FEMALE = [/sonia|libby|maisie/i, /susan/i, /hazel/i, /serena|kate|stephanie|martha/i, /\b(amy|emma)\b/i, /en-gb-x-(gba|gbc|gbg|fis)/i, /female/i];
function teacher() {
  const near = synth.getVoices().filter(v => v.localService && /^en[-_]gb/i.test(v.lang));
  for (const f of FEMALE) { const v = near.find(v => f.test(v.name + ' ' + v.voiceURI)); if (v) return v; }
}
if (synth) { try { synth.getVoices(); synth.onvoiceschanged = () => {}; } catch (e) {} }

/* Captions go to whichever box is on top: the bubble in the world, or the one inside a panel. */
const boxes = [];
export function captionsIn(box) { boxes.push(box); return () => { const i = boxes.indexOf(box); if (i >= 0) boxes.splice(i, 1); }; }
export function say(text, { quietly = false, caption = text } = {}) {
  const box = boxes.at(-1);
  if (box && caption) { box.textContent = caption; box.parentNode.classList.add('talking'); clearTimeout(box.fade); if (box.dataset.fade) box.fade = setTimeout(() => box.parentNode.classList.remove('talking'), 2200 + caption.length * 50); }
  if (quietly || !synth || sound.muted || !sound.volume) return;
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text), v = teacher();
    u.lang = 'en-GB'; if (v) u.voice = v;
    u.rate = .88; u.pitch = 1.08; u.volume = sound.volume; synth.speak(u);
  } catch (e) { /* captions are already showing */ }
}
export const hush = () => { try { synth && synth.cancel(); } catch (e) {} };

/* Praise the trying and the thinking, not being clever. Nothing repeats until the list has been used up. */
const LINES = {
  halfway: ['Halfway there!', 'You are over halfway.', 'Half done, keep breathing.', 'That is half of them already.'],
  moving: ['Lovely and steady.', 'Keep going, I can see you trying.', 'Nice and controlled.', 'Big breaths.', 'You are sticking with it.', 'Strong work.', 'That is the way.', 'Your muscles are waking up.'],
  nearly: ['Almost there!', 'Just a few more.', 'The last little bit.', 'So close now.'],
  done: ['You kept going right to the end!', 'That took real effort. Well done.', 'You moved it! Your body did that.', 'Look what your hard work did.', 'You stuck with it, and it worked.', 'What a strong effort.'],
  found: ['Careful looking paid off.', 'You found just what we needed.', 'A hungry pet will love this.', 'You were so patient.', 'What a good helper you are.', 'You took your time and it worked.'],
  right: ['Yes, good thinking.', 'That is it.', 'You worked that out.', 'Spot on.', 'Yes! You read that carefully.', 'Correct. Nice and careful.', 'You remembered.', 'Yes, that makes sense.', 'Good thinking there.'],
  retry: ['Not that one. Here is a clue.', 'Good try. Have a look at this clue.', 'Nearly. This might help.', 'Let us think about it together.', 'That is a tricky one. Try this clue.'],
  friend: ['You have made a new friend!', 'They trust you now.', 'They want to come with you!', 'What a gentle new friend.'],
  made: ['You made that with your own hard work.', 'The pets are going to love this.', 'Look what you built!', 'What a busy workshop.'],
  grew: ['You grew that yourself.', 'Fresh from your own garden.', 'All that moving and thinking helped it grow.', 'The pets will be so pleased.'],
  farm: ['What a helpful farmer you are.', 'The farm looks better already.', 'You got that job done yourself.', 'Good farm work. Look what has changed.', 'You stuck at it, just like a real farmer.', 'The pets were watching you work.'],
  ride: ['That was fun to watch.', 'You watched so carefully.', 'Good waiting, and good timing.', 'You took your time, and it worked.', 'Your friends loved that.', 'What sharp eyes you have.'],
  grown: ['Look at it perk up!', 'That is just right.', 'Ahh, lovely.', 'It is smiling at you.', 'You counted that carefully.'],
  home: ['They love it here.', 'Safe and cosy.', 'What a happy new home.', 'They are settling in already.']
};
const left = {};
export const fresh = name => { if (!left[name] || !left[name].length) left[name] = shuffle(LINES[name]); return left[name].pop(); };

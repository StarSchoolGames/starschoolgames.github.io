# Star School

Free learning games for ages 3 to 12, played mostly on Amazon Fire tablets. School is `index.html` (styles, questions and code), with `firebase.js` for accounts and `config.js` for its settings. The pet sanctuary is its own small game in `sanctuary/`. After a child taps their name, `doors(k)` offers the two. There is no build step: serve the folder and open it.

## Design rules

Every new or changed screen follows these. The level screen (`levels`), subject screen (`hub`), sign-in page (`login`) and question page (`play`) are the reference.

### The idea: the dig

- A screen is a slice through the child's world. The theme's scenery stands at the top and the content sits in full-width layers of ground beneath it.
- The ground suits the theme: dig down through rock (dino), dive through water (ocean), burrow through earth (meadow), climb the rainbow (rainbow). On the rainbow level screen, level 1 is at the bottom.
- Holes and tunnels join things up. A dark round hole is something to open. Yellow is where you are now, or the main thing to tap.
- The rope at the side has 25 knots, one for each star, and ends at the silhouette of the next sticker. It is always true to the real count. A sticker comes every 25 stars from any game, never "at the end of a level".
- Never put content on white cards, and never use an emoji as an icon. Draw icons as simple SVG in `ICO`. Emojis are only for stickers and the picture a child has chosen.

### Colour

- Theme colours live in `DIG`: `sky`, `rock` (eight layers, top to bottom), `hole`, `pit`. Take layer colours from `rock()`, do not invent new ones.
- Pages with no child chosen yet use the `NIGHT` purples and all four companions.
- Yellow `--lamp` (#ffc93c) with dark text #2b1c05 is for the current level and the one main button on a screen. A second button is purple (`go also`).
- Text on a layer is white. Large headings need a contrast of at least 3 to 1, everything else 4.5 to 1.

### Text

- Titan One (`--chunky`) for headings, names, numbers and buttons. Andika (`--body`) for sentences, because its letters look the way children are taught to write them.
- On a tablet: names and headings 23px or more, sentences 19px or more, and nothing below 16px. Phones may go slightly smaller.
- Plain, short British English in sentence case. A child who cannot read yet should still know what to tap from the picture, number and colour.

### Buttons

- At least 76px tall for main buttons and 120px for game holes. Back is 60px. Nothing a child taps is under 54px.
- Make the whole layer or hole tappable, not just its words.
- Something locked stays tappable, and says how to open it in words and out loud.
- Every button has a clear label for screen readers and a visible focus outline.

### Movement (Fire tablets are slow)

- Animate only `transform` and `opacity`. Never animate blur, shadows, filters, gradients or sizes.
- One moving thing at a time, and only to show what changed. Looping hints stop after a few beats.
- No scroll-linked effects and no redrawing a whole picture on every frame.
- Always respect `calm()` (reduced motion): show the finished state straight away.

### Layout

- Build with the shared parts: `digFrame` (header, scrolling view, rope), `band` (a layer), `row` and `pit` (holes), `landing` and `layer` (pages before play).
- Every other page starts with `show()`, then `ground(k)` for the child's own layers behind it (night layers if left out), then `topline` or `topbar` for the bar with the round back button.
- On those pages, `.card` is a dark hollow in the ground for the question or form, and the answers are cream stones (`--stone` #fff0cf with dark text) or, when they are one or two letters long, dark round holes. The drawing page itself is the only thing that is white, because it is paper.
- `app.className="layers"` stacks full-width `band`s (parents, drawing, record, take turns). `"at-play"` puts the question on the left and answers on the right when a tablet is on its side.
- Buttons with a picture use `sym(class, picture, words, tap)`. Star counts use `tally(n)`, stars just won use `award(n)`, and progress through a round uses `track(k, at, n)`.
- Scroll up and down only. Set `redo` so the screen lays itself out again when the tablet is turned.
- Check at 600 x 960 and 962 x 560 (Fire 7 and HD 8), 800 x 1232 (HD 10) and 360 x 740 (phone), in all four themes.

### Voice

- All speech goes through `say()`. It picks a female British voice that is on the device and never chooses an online one, because that would send words away.
- What it says back comes from `PRAISE`, through `praise()` or `fresh()`, never `pick()`, so nothing repeats until the rest of the list has been used. Praise the thinking and the trying, not being clever. Keep each line short.
- Arabic, Russian, Hindi and Kurdish (`ku` Kurmanji, `ckb` Sorani) words play from `audio/`, one clip for each word, named after the English. A new or changed word in `TONGUES` needs its clip made again. The Kurdish voice is free for non-commercial use only. All are credited in `privacy.html`.
- Arabic and Sorani run right to left. Add a new one like them to `RTL`.

### Dr. Donj

- She is a small rainbow dragon in a white lab coat and yellow glasses, and teaches one short lesson for each subject. Everything is in `donj.js`: the lessons, her picture, the player and her sticker book. How a lesson is written is explained at the top of that file.
- A lesson takes about 30 seconds to hear, has one idea, two questions, and sentences of 12 words or fewer. Bright orange is only for the thing being taught. Pictures must be true as well as words.
- Finishing a whole lesson wins that subject's sticker, once, kept in `data[k].donj`. There is no skip. Her stickers are separate from stars and albums.
- Her voice is recorded, one file for each lesson in `donj/`, looked up by the exact words. Change any words and that lesson must be recorded again, or the line shows as text. Donj is one syllable, with "o" as in dog and a hard J. She never says a child's name.

### Pet sanctuary

- It runs in a frame, opened by `pets(k)`, and talks to this page only through `window.PETS` (explained in `sanctuary/js/host.js`). It has no sign-in, children or PIN of its own.
- A child's pets, food and exercise totals are kept in `data[k].pets`, saved with their stars. The whole of `data[k]` must stay under 100,000 letters, which is the limit in the database rules. "Reset scores" keeps the pets.
- It has its own levels for questions, starting from the child's age (`sanctuary/js/questions.js`). Exercise amounts are in `sanctuary/js/scaling.js`, and never go past a safe limit for the age or the parent's own limit.
- Nothing checks an exercise: no camera, ever. The child says when it is done, and a grown-up can mark it done with the PIN. Every exercise has a standing and a seated way that count the same.
- To make friends with a pet a child must feed it, so every food needs a spot they can reach. `quest.js` works out the next step, the hint and the paw prints. Anything new that blocks the way must be added there.
- New lands are in `sanctuary/js/lands.js` (map, colours, food, who lives where), with their creatures in `pets.js` and their exercises and obstacles in `moves.js`. The balloon (`travel.js`) gives one ticket for every 3 kinds of friend, and the child chooses where to spend it. Everything a land needs, except the basket, must be found in that land.
- Homes grow from pen to garden to farm (`farm.js`, `homes.js`). Crops and toys come from moving and answering, never from waiting or paying. Toys come from the workshop (`toys.js`).
- A home that has become a farm can be walked into. `farmland.js` has the one map every land shares, with its pictures. `crops.js` has what grows and how a field is remembered. `vehicles.js` dresses the machines for each land. `farmjobs.js` has the job board, shop, pets and giant vegetable.
- `rides.js` draws the things to play on (slide, bouncy castle, roundabout, Ferris wheel, roller coaster), dressed per land with its `DRESS` line, and `rideplay.js` is having a go on them. They are free to play once bought. Each is a tiny game of up to a minute with one goal (`1 of 5`) and an end, and something to work out at the child's level: sums, spelling, sounds, reading, patterns or direction. What to look for comes from `tasks.js`, and `X.learn` counts it like any other question. None may be only about pressing at the right time.
- No ride may reward pressing fast. Use `press()` and `spots()`, which rest after each press and for longer if they are mashed, and `goal(n)`, which can't be passed. Before a release, mash every ride with a robot: it should win next to nothing.
- `funfair.js` has more of them, drawn the same way. Nothing in the shop costs more than 6 crates, and everything bought must be something a child can play with. Counts on them are shown (`.chip`), not spoken.
- The duck pond opens the submarine (`submarine.js`), which plays like the tractor: steer, collect what the card asks for, and power the engine with an exercise halfway. It takes science, maths and reading in turn. The pond is for swimming too (`pondswim.js`). Finds are kept in `kid.farm.pond`, and it always reminds children to swim with a grown-up.
- `orchard.js` is three fruit trees a farm (`farm.t`), with pictures in `fruit.js`. `fixit.js`, `feeding.js` and `petcare.js` are the other jobs. Each gives a crate. The job board puts what the fields need first, then whatever has been done least.
- Music is `music.js`, made by the browser, and every tune is our own. Games start it with `G.tune()`, which adds the button to turn it off. It stops by itself when a game closes.
- A dance is an exercise with `steps` in `moves.js`. Each move lasts 4 seconds, is taught first, and is called out to the music.
- Exercises take turns: star jumps, press-ups, high kicks, plank, squats, chair hold (`rounds.js`). How many goes by age in `scaling.js`: 5 to 7 under 5, 8 to 10 from 5 to 9, 10 to 15 from 10 up, and holds are twice that in seconds. Use `move: 'turn'` and words that suit any of them. At most 5 in any 60 minutes, then `doExercise` offers a dance or two questions instead. A few that belong to one place's story (crab, bear, swimming) stay, and count as one of the 5. Children had sore legs from too many squats, so keep this limit.
- There are no arm stretch exercises: the children found them dull. Don't bring `reaches` back.
- When a child taps to count (drops on a plant, food in a bowl), show the number and keep the voice quiet.
- The farm games are `digger.js`, `watering.js` and `harvest.js`. They share `farmgame.js`. In each one the question is the job, there is one short exercise (`quick: 1` in `doExercise`), and nothing can be lost. How hard it is comes from `level()`, and `learned()` counts it like any other question.
- A field is kept as five small values, so all eleven farms together stay under 5,000 letters. Keep it that way. The six old planting spots in `kid.homes[place].plots` are separate, and are reached through the barn.
- A plant needs watering once, and that grows it fully, ready to harvest. It must never wilt, and no job may ever be locked behind waiting.
- Painted pieces that don't change go through `sprite()`, which paints them once.
- Dr. Donj's picture there is `sanctuary/donj.svg`, copied from `donj.js`. Her words use the device's voice, not her recorded one. A new file in `sanctuary/js` must be added to the list in `sanctuary/index.html`, or it can be out of date after a release.
- The world is a canvas that moves, so the rule about not redrawing a whole picture does not apply there. Keep what is drawn each frame small.

### Drawing and music

- Colouring goes on its own canvas under the lines, so it can never cover them. A big shape gets a colouring stop (third item of a step in `ART`) before anything is drawn on top of it. Open shapes need a hidden wall (fourth item) so the fill tool does not leak.
- Never change the order of the first five drawing levels, because saved progress counts through them. Extra sets go after `LADDER`, with the level that opens them.
- Finished drawings live in IndexedDB on the device (`shelfAdd`, `gallery`), never in Firebase. Removing a child or an account clears them.
- The line to trace always has a white halo, so it shows on any colour. Next, Rubber and Undo sit beside the page, so nothing needs scrolling to reach them.
- Tunes always play at their real speed. Younger children get fewer notes to tap, never a slower tune. Only use tunes that are out of copyright.

## Things to keep right

- Children's data is private. Never add names, emails or anything identifying to stats, and keep `privacy.html` true.
- `localhost` uses the live database. Test with "Try it now", which saves nothing.
- Full screen can only start from a tap. A button that opens a pop-up window needs `data-popup`, or going full screen will use up the tap and block it.
- For a release, change the version in four places together: the top of `RELEASES`, `version.json`, and `?v=` on all three script tags.
- `mockups/` holds design sketches only. The game never uses it.

# Star School

Free learning games for ages 3 to 12, played mostly on Amazon Fire tablets. The whole game is `index.html` (styles, questions and code), with `firebase.js` for accounts and `config.js` for its settings. There is no build step: serve the folder and open it.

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
- For a release, change the version in four places together: the top of `RELEASES`, `version.json`, and `?v=` on both script tags.
- `mockups/` holds design sketches only. The game never uses it.

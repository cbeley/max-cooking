# Architecture: how MAX COOKING grows
Performance, loading and budgets: see "Performance and loading" below (2026-12-17).
Status: **steps 0 and 1 of MAX-034 are done (2026-12-13): `js/` is now `src/` and `index.html` is built. Steps 2 to 4 (formatting, splitting) are paused, because the client wants features now; new code goes into new, small modules.** Until the move is finished `DESIGN.md` is the contract.

## The decision
**Plain JavaScript ES modules under `src/`, in layers that a script enforces, with content in packs that are found automatically. Vite turns it all into one ordinary HTML file.** No framework, no TypeScript, no runtime dependencies.

Why:
- The game is a canvas, a simulation and a lot of content. A UI framework or game engine would replace code that already works and solve problems we do not have.
- JSDoc types give editor help and can be checked later with `tsc --checkJs`, without converting any files. TypeScript would add a conversion to a migration that is already large.
- What slows us down now is size and hidden coupling. Formatted normally (120 columns), the 22 files are about **27,500 lines**, not 6,500: `people.js` is 3,500, `ui.js` 2,450 and `sim.js` 2,000. World ids are written into 13 of the 22 files, so a sixth world would mean editing most of them.

## Double click must always work
Browsers refuse to load module files from `file://` (checked in our Chromium: blocked by CORS). So once the source is modules:
- `app.html` is the development page, used by `npm run dev`.
- **`index.html` in the root becomes the built game**: one file, one classic script, still opened by double click with no install.
- Only the integrator commits `index.html`. It is rebuilt **inside the merge commit** (`git merge --no-ff --no-commit`, build, add, commit), so main is never out of step with itself, and only **once per batch** of merges, because each rebuild adds about 700 KB of changed text to history. Workers never commit it, so it never conflicts.
- **On a branch, `index.html` is out of date.** Workers build and test `dist/max-cooking.html`, never the root `index.html`; every check and tool that opens the game takes the built file in `dist/`. Only the check on main compares `index.html` with a fresh build.
- The build is not minified during the migration, so error reports and diffs stay readable.

A small trial proved the mechanism: modules plus automatically found packs, bundled by Vite into one inline classic script, running from `file://`; the same modules also loaded in Node without a browser.

## Performance and loading (MAX-117, MAX-127, 2026-12-17)
All numbers come from Chromium in the container, which has **no GPU**: canvas raster runs in software, where covered area and stretched images cost far more than on a Mac. Use them to compare runs and to rank costs, not as Mac milliseconds. Tools: `node tools/perf.mjs` (frame times), `--ablate` (what each part costs, raster included), `--start` (bytes and start-up), `--mem` (heap and canvas memory over a long run), `--cold` (sprite cache hitches). On a real machine, open the game with `?perf=1` for a live readout.

### What was slow, and what changed
| Measure | Before | After |
|---|---|---|
| Canvas in a 2560x1600 window at pixel ratio 2 (5K full screen) | 5120x2880, 14.7 MP | 3200x1800, 5.8 MP |
| Same window, busy MAX MODE (boss, 2 players, 4 fires, Taco Time), time between frames | 133-150 ms | 33 ms, 16.7 ms with the governor |
| MacBook full screen (1728x1117 at 2), busy MAX MODE, whole frame | 53 ms (3456x1944) | 23.4 ms at 3200x1800; 15.4 ms at 2240x1260, where the governor settles here |
| MAX MODE screen overlay | 15.8 ms | 7.7 ms |

- **The cause was pixels, not drawing by code.** The canvas followed the window, and every cached picture (backdrop layers up to 2.25x, floors 2x, sprites up to 512 px) was stretched every frame above that. Live characters cost under 1 ms each (chefs 0.7, the boss 2.4 at 3200x1800); the cost was full-screen layers, the MAX MODE overlay, particles and glows, all proportional to area.
- **`src/app/view.js`** caps the backing scale at 2x the logical 1600x900 and runs a **governor**: when frames miss for 2 s it first draws every second frame on 120 Hz screens, then lowers the resolution in steps (x0.85, 0.72, 0.6, never below 1x); after 30 smooth seconds it tries one step back once. It is off under automation, so tools see a fixed size. `?res=N` fixes the scale, `?res=auto` forces the governor. **Every canvas the game makes takes its size from `MAX.view.scale(css)`**; the duel does now too.
- What is left in a busy MAX MODE frame at 3200x1800 here: overlay 7.7 ms (of which the overlay blend is 3.5), particles 5.9, fire and MAX glows 2.7, HUD 3.5, backdrop 2.4, boss 2.4, stations 2.3. Each scales with area, so only fewer pixels cut it without changing the look, and the governor does that.
- Not measured: a real Mac, the 120 Hz half-rate path, Safari and Firefox. The client's `?perf=1` readout in MAX MODE settles whether the governor ever steps in there.

### Art drawn by code: decision per kind
| Kind | Today | Decision |
|---|---|---|
| Food, dishes, icons, station bodies, floors, backdrops | drawn once into a cache at the screen's resolution, then copied | keep. First use of a screen costs one hitch of about 50 ms here (`--cold`), then nothing |
| Characters, bosses, portraits in scenes | drawn live every frame, under 1 to 2.5 ms each here | keep live: the stretch and squash is the joke. Pre-render still parts only if a character is measured over 2 ms |
| Effects (particles, glows, MAX overlay) | live, area-bound | live, but stay inside the budget below. No image is stretched more than 2x with smoothing |
| Build-time sprite atlases | none | **no**: they add megabytes to the file, lose sharpness on big screens and save nothing measurable, since the caches already fill in one frame |

### Bytes and start-up
- The built page is 3.3 MB, **1.69 MB gzipped**. 71% of the gzipped bytes are the recorded instruments (`src/audio/samples.js`: one 64 kbit/s MP3 as base64, 1.66 MB; already over the 1.5 MB in `DESIGN.md`). Compressed audio does not shrink further: a separate binary file would save about 5% over gzip.
- From `file://` or a fast connection the first frame appears after **about 150 ms**. At 1.6 Mbit/s with 150 ms latency the screen stayed **blank for 8.8 s**; since MAX-131 the samples are a second inline script after the game, so the title is drawn after **2.7 s** there, the title song starts on synthesised stand-ins (matched in loudness) and the recorded band takes over on a bar line when it arrives (`node tools/audio-slow-start.mjs`).
- Memory: JS heap 132 MB at the title, of which 91 MB were synthesised instrument loops built for every instrument whether a song used them or not. Since MAX-130 only the sounds the current and next songs can ask for are built: 22 MB at the title before the first press, 32 MB playing, at most 40 MB anywhere; heap after GC 104 -> 66-69 MB. Canvas bitmaps about 140 MB at 3200x1800, bounded. A 15-minute endless run shows no leak (heap flat at 105 MB from minute 5).

### Decision: one file stays the way to play
**The single `index.html` stays the main build, for double click and for GitHub Pages alike. No split web build now.** At 1.7 MB it loads in under 2 s on any ordinary connection, and splitting would add a second build and a second thing to test for a gain that only very slow connections feel. Do these instead:
1. **Code first, instruments after** (MAX-131): put the samples in a second inline script *after* the game's script, so the title appears once the code has arrived (about 0.5 MB gzipped, 2.6 s instead of 8.8 s at 1.6 Mbit/s), and the synthesised instruments play until the recordings arrive. That fallback exists already. Needs `music.js` to accept samples that arrive late, and one change in the build.
2. **Revisit the split** when the page passes **4 MB gzipped** or the embedded audio passes 3 MB. Then: a web build that loads each world's music and art as separate files on demand, and this one file kept as the download.

### What loads when
| When | What |
|---|---|
| Page load | all code and data (about 1.6 MB raw), the samples as text |
| Right after | samples arrive (second script) and are decoded; synthesised loops for the title, then the map and the next world, built in 5 ms slices. Moving the map cursor re-plans |
| A screen or world is first shown | its backdrop layers (2 worlds kept), floor, and the sprites it draws; one hitch of about 50 ms here |
| A mode starts | it builds its own state and canvas; nothing is preloaded for it |

### Budgets
Measured with `node tools/perf.mjs --ablate --dpr 2 --w 1728 --h 1117` (MacBook full screen, 3200x1800, busy MAX MODE) in this container. A change that breaks a budget needs a reason in its commit.
| Part | Budget here | Today |
|---|---|---|
| Whole busy frame | 25 ms | 23.4 |
| MAX overlay, flashes, combo heat | 8 ms | 7.7 |
| Particles | 6 ms | 5.9 |
| One live character, boss or portrait | 2.5 ms | up to 2.4 |
| HUD | 4 ms | about 3.5 |
| Backdrop plus floor | 4 ms | 3.4 |
| Bytes: whole page, gzipped | 2.5 MB | 1.69 |
| Bytes: one live character's code | 40 KB raw (Encora, the star: 120) | 19-32 KB; Encora 111 |
| Bytes: one world (packs, art, songs) | 250 KB raw | not yet split by world |
| JS heap at the title | 60 MB after MAX-130 | 66-69 after GC (recordings 26, synth 22-32) |
| Canvas memory | 200 MB | 140 |

On a Mac the target is simpler: **the governor never steps in during MAX MODE at full screen**, checked with `?perf=1`.

### How new things plug in without touching the engine
- **Mini-games and other modes** follow the duel (`src/modes/one-more-second/`): a folder under `src/modes/<name>/`, an `index.js` that registers `MAX.modes.<name> = { start(options) }`; `start` makes its own canvas sized with `MAX.view.scale`, runs its own loop, and calls `done(result)` and `leave()`; one import line in `src/app/main.js`. Rules in a file that needs no browser, so they can be tested in Node. A mode never reaches into `MAX.game`; it gets what it needs in `options` and gives back a result.
- **An overworld** is a mode of the same kind: it reads progress from the save and starts shifts, the story or other modes through the same calls the menus use.
- **Branching story** is content: scenes as data under `src/content/` (see `src/content/story.js`) played by the one scene player (`src/ui/vn.js`). A choice is a step that names the next scene; the save records the flags. No scene needs code.
- **More cast**: one folder per character under `src/art/cast/<name>/` registering a live drawing, as the twelve do today, inside the per-character budget. A new character costs bytes, not frame time, until it is on screen.

## The game as a phone app (MAX-196)

`src/ui/fullscreen.js` owns it; `app.html` carries the page rules; `boot.js` measures the room (`#safe`, the window minus the notch and the home bar).
- **FULL SCREEN button** on the title, pause and Settings (top left; top right is TODAY'S SPECIAL). The Fullscreen API with the webkit prefix, started by the tap itself. On Android it then locks to landscape. Where the browser has no element full screen the button never does nothing: iPhone Safari says "iPhone: tap Share -> Add to Home Screen for full screen", a browser with no way at all says so. Hidden once the game runs from the home screen.
- **Page as an app**: viewport with no zoom and `viewport-fit=cover`, `overscroll-behavior: none`, no text selection or long-press menu, the body fixed. A phone held upright gets a "turn your phone sideways" cover (PLAY ANYWAY goes past it) and a running shift is paused behind it.
- **Add to Home Screen**: the one-file build has no files to point at, so the manifest (display fullscreen, orientation landscape) and the icons (drawn from the game's chef) are made at start-up and linked as blob and data URLs, plus the apple-mobile-web-app tags.
- `node tools/phone.mjs [--shot DIR]` checks all of it on iPhone and Pixel profiles in WebKit and Chromium.
- **Only a real phone can show**: the notch and home-bar insets (`env(safe-area-inset-*)` cannot be faked), the Android orientation lock, Chrome's install prompt taking a blob manifest, Add to Home Screen opening full screen on iOS and Android, and whether the status bar stays black on iOS.

## Layers
```
src/
  core/      events, seeded random, maths, save store. Knows nothing about cooking
  content/   what exists in the game: packs (below), and the registry that finds them
  sim/       the rules: chefs, stations, cooking, orders, bosses. No drawing, no sound, no browser
  art/       drawing kit: outlines, blobs, sprite cache
  render/    draws the state of the game: kitchen, chefs, effects
  audio/     sound effects, music engine, music director
  ui/        menus, HUD, story scenes
  app/       boot, main loop, input devices, bot, test handle. Wires everything together
```
A file may import from its own layer and from these only:

| Layer | May import |
|---|---|
| `core` | nothing |
| `content` data | `core` |
| `content` looks (`*.art.js`) | `core`, `art` |
| `content` music (`*.music.js`) | `core` |
| `art` | `core` |
| `sim` | `core`, `content` data |
| `render` | `core`, `content`, `art`, `sim` |
| `audio` | `core`, `content`, `sim` |
| `ui` | `core`, `content`, `art`, `sim`, `render`, `audio` |
| `app` | everything |

`content` has two registries so that the sim never loads drawing code: `content/data.js` and `content/looks.js` (art and music).

**The rule is enforced by `tools/check-layers.mjs`** (about 60 lines, no dependency, part of `npm run check`). It reads the import lines and fails on:
1. an import the table does not allow, or a circular import;
2. `window`, `document`, `localStorage`, `performance`, `Date` or `Math.random` in `core`, `content` data or `sim` (the save store receives its storage from `app`);
3. a file over its size limit.

Other rules:
- The sim changes state and emits events. Render, audio and UI read state and listen. They never write to it.
- Gameplay randomness uses the shift's seeded generator. Cosmetic randomness uses another one, so a visual change cannot alter a run.

Couplings that break these rules today and must be fixed:
- `sim.js` picks customers from the list of *drawings* (`MAX.art.customer`). Headless tests have no drawings and use a fallback list, so they do not play quite the same game as the browser.
- `sim.js` calls `MAX.fx.text` directly. It should emit an event.
- `sim.js` tests for `'orbit'` by name in five places. These become numbers in the world's pack.

## Content packs
**To add content, create a file. Never edit the engine, an index or a list.** `import.meta.glob` finds packs at build time.

```
src/content/
  worlds/orbit/      world.js  kitchens.js  world.art.js  world.music.js  boss.js  boss.art.js
  dishes/smash.js    dishes/smash.art.js
  ingredients/  customers/  characters/  upgrades/  events/  scenes/      same pattern
```
A pack exports one plain object:
```js
// src/content/dishes/smash.js
/** @type {import('../types.js').Dish} */
export default {
  id: 'smash', order: 10, name: 'Smash Burger', world: 'diner', tier: 1,
  parts: ['bun.raw', 'beef.grill'], price: 60, time: 60, blurb: '...', fact: '...',
};
```
| Kind | Data | Behaviour, if any |
|---|---|---|
| World | name, order, physics numbers, gimmick, kitchens, star goals | `gimmick` hooks |
| Dish, ingredient | recipe, states, price, text | none |
| Customer, character | name, lines, how often they appear | optional `onEnter`, `onServe` |
| Meme event | when it may happen, duration, text | `start`, `tick`, `end` |
| Upgrade | text, rarity, limit | `apply(mods)` |
| Story scene | a list of steps: who, mood, line, choice | none; one scene player runs them all |
| Boss | appetite, taunts | a list of attacks |

- **Hooks receive what they need** (`tick(game, api, dt)`), where `api` is a small, documented set of sim actions. A pack never imports the sim. If a pack needs something new, add it to the `api` once and every later pack can use it.
- **Ids are permanent.** They are used in saves. Rename the `name`, never the `id`.
- **`order` is required** and lists are sorted by `order`, then `id`. The seeded generator picks from these lists by position, so file order must not matter.
- **Every pack is validated** by one schema test per kind: required fields, references that exist, drawing present, reachable crates. New content gets its tests for free. `validate-data`, `check-levels` and `check-upgrades` become these tests.
- A missing drawing falls back to a placeholder in development and fails `npm run check`.

## Saves
Today: one `localStorage` entry, `max-cooking-save`, with `v: 1` and an empty table of migrations. Keep the idea and fix two weaknesses:
- Progress is stored by **position** (`"0-1"`). A world inserted in the middle would move everyone's stars. Version 2 stores ids (`"diner.1"`).
- A save from a newer version, or one with a missing migration, loads as an empty save and is then **overwritten** by the next write.

Rules:
1. Any change of shape raises the version by one and adds one pure function, `migrate[n]`, from version n to n+1. Released migrations are never edited.
2. Every released version leaves an example save in `tests/fixtures/saves/`. A test loads each one and checks that stars, crowns and settings survive.
3. Before migrating, copy the old save to `max-cooking-save.bak`. If a save cannot be read or is newer than the game, play without writing and tell the player.
4. Ids the game does not know are kept and ignored, so removed content cannot break a save.
5. Offer "copy my save" and "paste a save" in settings. Browsers may tie `file://` storage to the file's location, so a save may not follow the player to a newly downloaded file. Not tested yet, Safari in particular.

## Testing
| Level | Runs in | Covers |
|---|---|---|
| Unit: `tests/unit`, Vitest | Node | `core`, `sim`, save migrations, hooks |
| Content, Vitest | Node | every pack against its schema; every kitchen can be completed |
| Golden runs | browser | the bot on fixed seeds: same scores, same events |
| Golden pictures | browser | 18 chosen moments, compared pixel by pixel |
| End to end: `tests/e2e`, Playwright | browser, `file://` | the built file: menus, a shift, music at 48 kHz, no errors |
| Balance: `tools/playtest.mjs` | browser | win rates against the targets in `DESIGN.md`; a report, not a pass or fail |

Most new tests should be in the first two rows. A bug fix comes with a test at the lowest level that can show the bug.

## Size, format and lint
- **Formatter and linter: Biome**, one development dependency, 120 columns, single quotes, 2 spaces. `npm run format` fixes; `npm run check` verifies. Dense one-line code is not a style we keep: it hides size and causes merge conflicts.
- **Size, counted after formatting:** aim for under 300 lines, hard limit 500. Content tables and single drawings may reach 800. Functions: aim for under 60 lines.
- Files that are too long today go on a list with their current length. They may shrink but not grow, and leave the list when they fit.
- Split by subject, not by line count: `sim/cooking.js`, `sim/throwing.js`, `sim/fire.js`, `sim/orders.js`, `sim/chef.js`; one file per menu screen; one file per character.
- Types: JSDoc on everything a layer exports. Pack shapes live in `content/types.js`. Consider `tsc --checkJs` for `core`, `sim` and `content` after step 6.

## Migration (MAX-034)
**Method: move everything first, unchanged, then convert piece by piece.** Our files already run as modules imported for their side effects, because each one only attaches to `window.MAX`. This was tried outside the repository: all 22 files, unmodified, bundled into one classic script gave the same bot results in all 30 shifts as the current game, and music at 48 kHz. So `window.MAX` stays as a bridge until the last reader is gone, and the game is playable after every commit.

| Step | What happens | Agents |
|---|---|---|
| **0. Baseline** | Merge all open `js/` work. Build `tools/golden.mjs` (below) and record the baseline | 1 |
| **1. Flip** | `git mv` each file to its layer, contents unchanged. `src/app/main.js` imports them in today's order. `app.html`, the new build, the built `index.html`, and one loader for the Node tools, which today load `js/*.js` by path | 1, **nobody else edits game code** |
| **2. Format** | One commit with Biome and nothing else, listed in `.git-blame-ignore-revs`. Add `check-layers` with a list of today's violations that may only shrink | 1, **nobody else edits game code** |
| **3. Core and registry** | Real modules for events, random, maths, saves and the two registries, still also attached to `window.MAX` | 1 |
| **4. Convert and split** | Each agent converts its own folder: `import`/`export` instead of `MAX.x`, and split files over the limit. New exports stay on the bridge for those not converted yet | **5 in parallel**: sim · render and effects · UI · audio · art |
| **5. Example world** | Turn the diner into packs: world, kitchens, dishes, ingredients, boss. Review the pattern before copying it | 1 |
| **6. Packs** | The other worlds, then customers, upgrades and events | **up to 5 in parallel**: one per world, then one per kind |
| **7. Remove the bridge** | Delete `window.MAX` except a small documented test handle in `src/app/`. Empty the list of violations. Update `DESIGN.md` | 1 |
| **8. Behaviour fixes** | Customer choice from content, separate cosmetic randomness, save version 2. These *do* change results, so each is its own commit with a new baseline | 1 or 2 |

- Besides these, the integrator merges throughout. **Peak: 5 workers and the integrator.**
- **The freeze is long: most feature and content work stops from step 0 until step 5 is done.** Steps 0 to 3 run in order and block all game code work, so do them in one sitting. Step 4 then occupies nearly every code folder, and new content waits for step 5 so that it is written once, as a pack. Plan anything the client should see before step 0 or after step 5. Story, research and design documents can continue throughout.
- **Cut-off (set by the manager): branches already open are finished and merged; no new `js/` work starts before MAX-034.**
- Within step 4 each agent hands over **batches of related files**, not single files and not everything at the end. Every commit in a batch passes the quick comparison; the integrator repeats it at the merge.
- **Way back:** the integrator tags main before step 1 (`migration-0`) and after every step (`migration-1`, `migration-2`, ...), once the full comparison passes. If a step goes wrong, we return to the last tag's state with revert commits, never by rewriting main.
- Branches open during step 1 survive only if git follows the rename, and step 2 breaks them in any case. That is why step 0 merges everything first.

### Proving that behaviour is unchanged
Every commit in steps 1 to 7 must give **identical** results to the baseline, using `tools/golden.mjs` (quick per commit, full per step, see below):
1. **Same runs.** The bot plays all 15 shifts on fixed seeds; compare the complete results. Already possible: two runs of `node tools/playtest.mjs --runs 2 --json` (30 shifts) gave identical output. `golden.mjs` adds a hash of the event stream, so it also shows *where* a run first differs, and covers 2 players, all three difficulties and endless.
2. **Same pictures.** The 18 moments in `tools/playshot.mjs`, compared byte by byte. As the tool stands, all 18 differ between two runs, because of random particles, the clock and the live frame loop. With `Math.random` seeded, `performance.now` fixed and `requestAnimationFrame` switched off before the page loads, all 18 were **identical** across two runs. A fixed clock hides animation, so add a few pictures at other clock times.
3. **Same sound, roughly.** `MAX.music.renderOffline` for each track, comparing loudness, plus `tools/audio-e2e.mjs` at 44.1, 48 and 96 kHz. Not bit for bit.
4. `npm run check`, which opens the built file from `file://`.

**Two versions.** The full comparison is too slow for every commit, so `golden.mjs` has:
- `--quick`: a few shifts, one 2-player run and a handful of pictures. Target: under 2 minutes. The worker runs it on every commit, the integrator at every merge.
- `--full`: all 15 shifts, 2 players, three difficulties, endless, all pictures and the sound comparison. Run at the end of every step, together with `node tools/e2e.mjs`.

The 2 minutes is a target, not a measurement: step 0 times both versions and adjusts what `--quick` covers.

Make the baseline from the commit before step 1, on the same machine and browser as the comparison. Pictures from different machines will not match, so do not commit them.

If a result differs, the commit is wrong: fix it or drop it. Never update the baseline in steps 1 to 7.

## Risks
| Risk | What we do |
|---|---|
| The freeze in steps 1 to 3 blocks many agents | Prepare the move and the golden tool beforehand, then do the three steps in one sitting |
| Load order matters today (`boss.js` needs `sim.js`; art files need `core.js`) | Step 1 keeps the exact order; step 4 makes it explicit through imports |
| List order changes the random picks | `order` is required, and the golden runs catch a mistake |
| Someone edits the built `index.html` | A comment on its first line, and the check on main |
| Safari behaves differently from our Chromium | Low priority for the client, who has opened the game in Safari and says it seems to work. That was a quick look, not a test; repeat it after step 1. The container cannot run Safari |
| `import.meta.glob` ties us to Vite | It is used in two files only, the registries. Replaceable by a generated list |

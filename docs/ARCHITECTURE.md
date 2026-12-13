# Architecture: how MAX COOKING grows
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

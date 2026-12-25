# Saves
One localStorage entry, `max-cooking-save`, written by `src/core/save.js`. It carries `version` (shape of the data) and `epoch` (game design generation).
Nobody should ever have to open dev tools: old, damaged or newer saves fix themselves on load.

## Raise the VERSION when the shape of a fresh save changes
A field is added, removed, renamed or changes type. Then, in the same commit:
1. `VERSION` + 1 in `src/core/save.js`, and a pure `MIGRATE[old] = (save) => newSave` (set what is new, move what moved; never edit a released one).
2. Record the new shape in `SHAPES` in `tests/unit/save.test.js`. That test fails when a fresh save changes without a bump.
3. Add a test for the migration (see "migrating step by step" there). Every value still gets checked by `clean()`.

## Raise the EPOCH when old progress no longer makes sense
Levels renumbered, stars or scores mean something else, a big rebalance. Everybody starts clean; no migration is written.
Settings and valid endless scores are kept, and the title says "New recipe! We reset your progress. Your settings are safe."

## What a load does
- new version: older build opens it. The text moves to `max-cooking-save.bak`, the game starts fresh. When the newer build opens again, the backup comes back.
- older version: each `MIGRATE[n]` runs in turn, the old text is copied to `.bak` first. A missing or failing step is a reset.
- other epoch, unreadable text: copied to `.bak`, fresh start. If the backup cannot be written for a newer save, nothing is written at all.
- Keys of other modules are kept; every known value is checked and falls back to its default.

## The second copy (MAX-107)
Chromium sometimes forgets the last localStorage write of a page opened from a file (double-click play). In the container, a page that saved and quit at once lost it in 6 of 20 browser restarts from `file://`, never over http, and IndexedDB lost nothing in the same runs. So `src/core/save-copy.js` keeps a second copy of every write in IndexedDB. Each write stamps the same time in both places (`max-cooking-save.at` and the copy). At start, a copy newer than localStorage is adopted, checked like any load (`MAX.save.adopt`), and the page reloads once so everything reads it. The title then shows SAVE RESCUED!. Not checked on a real Mac, Safari or Firefox.

## A save file (MAX-157)
Settings has EXPORT SAVE (downloads `max-cooking-save-YYYY-MM-DD.json`) and IMPORT SAVE (a file picker). An imported file is checked like any load with `MAX.save.adopt(text, true)`: the old save is set aside in the backup first, an older format is migrated, and garbage, another epoch or a newer version is refused ("NOT A SAVE FILE"). Then the page reloads. Both buttons are off when Settings is opened from the pause menu.

## Do not
Read or write `localStorage` anywhere else. Use `MAX.save.get/set/commit` (new fields need a default in `defaults()`).

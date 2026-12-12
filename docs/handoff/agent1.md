# Handoff: Agent 1 (engine, js/engine/*)
State: boots with no console errors (title screen). Nothing half-edited. Nothing committed.

## Done
- `mods.js` event bus, tunables, `MAX.blankGame()` (documents all shapes). `levels.js` 15 kitchens, endless layout, boss HP, star table.
- `sim.js` movement, targeting, hands, throw/catch, chop rhythm, cooking, fire, customers, serving, combo, MAX MODE, difficulty, all-MAX, double dare, golden taco, `plan()` / `MAX.nextStep`.
- `boss.js` five attack sets, hazards, gimmicks, `bossLosses`. `render.js` world, gauges, bubbles, hazards, taco. `input.js`, `main.js`.

## Last real results
- `node tools/check-levels.mjs`: all 15 kitchens and 5 endless variants OK.
- `node tools/sim-test.mjs`: 47 passed, **1 FAILED** ("tap with no station drops; food is recoverable": item still in hand after a tap). NOT diagnosed: could be test placement or a real bug in `sim.js:stepChef` / `dropItem`.
- `node tools/playtest.mjs --runs 20` (Agent 7's average bot, solo, cook): no soft-locks; 200/200 normal shifts 1+ star, 175/200 with 3 stars; bosses 67/100 overall.
- Same with `--players 2 --runs 10`: no soft-locks, bosses 46/50.
- `node tools/tune.mjs` prints my weaker planner bot's scores (`--players --greed --react --runs`).

## Remaining, in priority order
1. Star goals are too low: the bot gets 3 stars almost everywhere. Retune `levels.js:STARS` (solo and duo); idea: 25% / 55% / 100% of the average bot score. Never retuned after the spawn and combo changes.
2. Diagnose the failing drop test.
3. Boss win rates: targets 90/80/70/60/50%. A 40-run check gave 92/78/68/60/55, but the spawn, planner and collision code changed since. Re-run with 40 runs.
4. Novice/chill and expert/max targets: not measured by me.
5. Arrows: the engine no longer draws hints or sets `game.hint`. ui.js must draw `MAX.nextStep(i)` when `game.guide` is true; when I last looked, ui.js still read `g.hint`.
6. Frame time was never measured, nor was game time = real time (by design: fixed 1/60 steps, at most 0.1 s per frame, scaled by `fx.timeScale`).

## Not tested / not looked at
- Real keyboard play, gamepads, pause on blur: no test and no human play. Game feel is untested by a person.
- Screenshots reviewed: only 1-1, 1-2, 2-3 and 3-3, all before later render edits. NOT viewed since: chef ghost behind appliances (`render.js:hidden`), overhead carried items, smaller gauge near chefs, taco, dare badge, blackout, hazards, worlds 4 and 5, counter end caps (`so.l/so.r`).
- Endless beyond wave 2; upgrades beyond the 5 mods in sim-test (Agent 7 has check-upgrades.mjs).

## Deviations from DESIGN.md
- `game.combo` is the multiplier, `game.streak` the serves in a row; the `combo` event is `{n: streak, mult}`.
- `burnt` ignites at once; burning stations refuse items. Bare hands put fires out slowly.
- Boss orders are `customers` with `boss:true`. Losing a boss gives 0 stars.
- A menu only allows chop/cook steps that its own recipes need.
- `startShift` also takes `seed`, `bossLosses`, `difficulty`. A second arrival comes 1.5x faster when only one order is open (not on chill).
- Extra events: deny, stun, singe, newrecipe, wave, combosave, boss_warn, boss_legend, gimmick_warn, pause, resume.
- Extra API: `MAX.sim`, `MAX.nextStep`, `MAX.DIFFICULTY`, `MAX.LEVELS`, `MAX.WORLDS`, `MAX.pause/resume/quitToTitle`, `MAX.manual` (tests drive time).

## Known issues
- Boss HUD overlapped the boss and its bubbles; Agent 7 said it was moving the HUD. Not re-checked.
- I told Agent 7 the 2P soft-lock was only bot.js. The main cause was mine: a comment had swallowed code in `sim.js:chefPairs`. Fixed, 0 locks since.
- Belts push a chef while chopping or waiting beside them (intended, may annoy).

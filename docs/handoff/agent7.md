# Agent 7 handoff: js/ui/* (fx, ui, upgrades + save, bot) and its tools
State: all files parse; `tools/screens.mjs` and `tools/playshot.mjs` ran at 1280x720 with no console errors. Nothing is backed out.

## Done
- fx.js: pooled particles, callouts, shake, hit-stop, slow-mo, MAX overlay, all-MAX / dare / taco effects. Reduced-motion and shake settings damp it.
- ui.js: title, players + difficulty picker, map, how-to, cookbook (facts locked until an all-MAX serve), draft, results, endless + table, pause, settings, HUD, countdown, one-time tips, attract mode after 25 s idle on the title.
- Boss HUD (last edit): taunt bubble beside the head, appetite bar at y 205-238, tickets at the outer edges, larger cooker icons. I viewed only 4-3 and the players screen after this edit.
- upgrades.js: 38 upgrades, versioned save (`MAX.save`), progression (`MAX.progress`), crowns, `bossLosses` sent to startShift and reset on a win; results screen shows "Appetite -N% next time".
- bot.js: novice / average / expert profiles. Average is the same solo bot as in earlier tables.
- Tools: playtest, upgrade-ab, check-upgrades, screens, playshot (all .mjs; usage is in each header).

## Half-done
- bot.js:toss / PROFILES.expert: the expert looks broken. It served 0 dishes in all ten 1-1 runs. Not traced; suspect the throw code.
- ui.js:stepArrow / hints (uses MAX.nextStep, game.guide) and ui.js:tacoBar / fx taco events: rendered without errors, screenshots not viewed.
- upgrades.js: slowlow, skates, triple and skyhigh were rebalanced AFTER the A/B below. Not re-measured.

## Remaining, in priority order
1. Fix the expert bot, then re-measure expert on max. The expert numbers below say nothing about the game yet.
2. Boss wins are below target in places (see table); novice on chill misses its 70% boss target.
3. Re-run average 1P and 2P (10+ seeds); add `--draft` for the upgrades question.
4. View the rest of the 1280x720 shots, including arrows, taco and the other four bosses (hat clipping at the top edge).
5. Play through the menus with real input (see Untested).

## Playtest, 1 player, 10 seeds per shift, no upgrades
Commands: `node tools/playtest.mjs --runs 10`, then the same with `--skill novice --difficulty chill` and `--skill expert --difficulty max`.
Engine: Agent 1 was editing levels.js and sim.js around the same minutes (finished 23:45), so the exact version is uncertain. Solo boss HP read from levels.js just before and after: 71/56/62/94/64 for worlds 1-5.
| | average, cook | novice, chill | expert, max (bot suspect) |
|---|---|---|---|
| normal shifts with 1+ star | 100/100 | 100/100 | 81/100 |
| normal shifts with 3 stars | 86/100 | 19/100 | 58/100 |
| boss wins, worlds 1-5 (of 10) | 8,5,7,7,4 = 31/50 | 2,6,8,6,8 = 30/50 | 4,0,2,2,0 = 8/50 |
| soft-locks | 0 | 0 | 0 |
Boss targets, average on cook: 90/80/70/60/50%. World 2 is furthest off (50%). Novice does worst on 1-3 (2/10).
Average score per shift, 1-1 to 5-3: 3251 6624 3851 / 4745 3648 2419 / 3908 5428 2887 / 5742 4186 5091 / 4185 3953 1779.
Average 5-2 after Agent 1's rework: 6.3 serves and 1+ star in 10/10 (was 3.4 serves).

## Findings
- Drafted upgrades 0/25 vs 3/25 without: measured on the old boss HP (112-140) and not re-run, so still open. 0 vs 3 of 25 is within noise.
- One-at-a-time A/B (`node tools/upgrade-ab.mjs --seeds 12`, average bot, baseline 40/60 boss wins, before the rebalance): most upgrades helped or showed no effect.
  Worst: slowlow -16% score (+-6 standard error), skates -15% (+-7) and 29/60 boss wins, knifeshow -12% (+-5, unexplained; left as is), triple -5% (+-4).
  With 38 upgrades compared, some of the smaller gaps will be chance. slowlow cause (from the code): a wider GOOD window also delays PERFECT.
  Throw, burnt-food and combo-insurance upgrades read about 0 because the average bot never uses them; they are unproven, not useless.
- 2P soft-lock: a bot fault, not the sim. Both chefs avoided each other and oscillated or stood nose to nose (my trace of seed 1155, Agent 1's of 1617). Now only the higher id yields, and Agent 1 made chef collisions soft. 2P has NOT been re-run since that fix.

## Known bugs / risks
- Text on the CHILL and MAX difficulty cards is small at 1280x720.
- The HUD was only seen with Linux fallback fonts; Arial Black on a Mac is wider. Text shrinks to fit, but check it.

## Untested
Real keyboard, mouse and gamepad navigation; save and reload; endless name entry; pause/resume by key; attract mode start and exit; reduced motion; audio from the UI; 60 fps on a laptop; endless playtest (`--endless`).

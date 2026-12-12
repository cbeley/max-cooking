# MAX COOKING: handoff (paused 2026-12-11 to save tokens)
**To resume, tell Claude:** "Read HANDOFF.md and keep cooking."

Play: double-click `index.html`. Design and contracts: `DESIGN.md`. Per-agent notes: `docs/handoff/agent*.md`.
Nothing has been committed to git; all work is in the working tree.

## What the client wants
The most amazing, MAX-fun cooking game. Runs on their Mac and in this Linux container. Great tunes. Enjoyable for both expert and terrible players. Taco time. They asked for 7 agents directed by a manager, then an 8th for music, and said to spawn more if needed. They are watching token use.

## Team and ownership
| Agent | Owns | State at pause |
|---|---|---|
| Manager | index.html, DESIGN.md, js/art/core.js, tools/shot.mjs, tools/sheet.html | this file |
| 1 engine | js/engine/* | running game; was on boss rebalance, then difficulty, Taco Time, visibility fixes |
| 2 menu, jokes | js/data/* | done, approved |
| 3, 4 ingredients | js/art/foodA.js, foodB.js | done, approved |
| 5 dishes | js/art/dishes.js | done, approved |
| 6 characters, stations, scenery, SFX | js/art/{stations,people,scenery}.js, js/audio/audio.js | art approved; was on golden taco + SFX, anger tint |
| 7 UI, FX, upgrades, bot | js/ui/*, tools/playtest.mjs | working; was on balance follow-ups and HUD fixes |
| 8 music | js/audio/music.js, jukebox page | music.js and tools/music-player.html exist but the manager has not run or checked them; see agent8.md |
Old agents may not be reachable in a new session. If so, continue inline or with fresh agents using these notes; far fewer than 8 are needed now.

## Seen working by the manager
Title screen; the bot playing in all five worlds (2 bots, 1280x720) with real art, tickets, fire, boss taunts. The manager has not played a shift to completion by hand, heard any audio, or tested on a Mac.

## Remaining work, in order (check agent notes for what already landed)
1. Boss balance. First measurement: bot won 3 of 25 solo boss fights. Decision: solo HP about 75/85/90/95/100, duo cut by the same share, tuned to average-bot win rates of about 90/80/70/60/50% for worlds 1-5. Fail-forward: -10% boss appetite per consecutive loss, max 30% (`startShift({bossLosses})`).
2. Boss taunt bubble covers the serving pass; appetite bar too small; some boss heads clipped at the top.
3. Music finished and wired in; jukebox page for the client to judge by ear.
4. Chefs hidden behind tall cookers (ghost silhouette or fade); customers fill from the pass outward; counter end caps (`so.l/so.r` in render.js drawStation).
5. Difficulty modes CHILL/COOK/MAX, next-step arrows, novice/average/expert bots and targets (spec at the end of DESIGN.md).
6. TACO TIME (same place).
7. Upgrades: drafted runs won 0 of 25 boss fights vs 3 of 25 without; find out why. 2P soft-lock in 1-2, seed 1155. 5-2 too slow solo.
8. Double Dare and all-MAX plate bonus; cookbook facts unlock.
9. Final QA: full 1P and 2P playtest tables, performance in ms per frame, every screen at 1280x720 and 1600x900, real input from title to a finished shift, then the client plays it on their Mac.

## Test setup in this container
Chromium, node and npm were installed with apt; playwright-core sits in a scratch folder that may be wiped. If `tools/shot.mjs` cannot find it: `npm i playwright-core` in any folder outside the repo and set `PW_DIR` to that folder.
`node tools/shot.mjs "index.html?bot=1" out.png --wait 5000` · `node tools/validate-data.mjs` · `node tools/playtest.mjs --runs 5`

## Update at usage limit
- Agents 6 and 7 stopped cleanly; notes in docs/handoff. If agent1.md or agent8.md is missing, that agent was cut off: inspect js/engine/* or js/audio/music.js directly.
- Agent 7 reports: average bot on COOK wins 31/50 boss fights (targets average 70%); expert bot is broken; 2P not re-run since the soft-lock fix.
- Agent 6 reports: one unexplained 15.4 ms/frame reading in volcano (others 4-6 ms), re-measure. No audio has been listened to.

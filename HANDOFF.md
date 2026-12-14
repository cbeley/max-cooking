# MAX COOKING: start here
**Bring everyone back:** type `/cook` in Claude Code in this folder, or run `./cook` in a terminal.
**See what is happening:** `tracker/BOARD.md` (or `tracker/board.html` in a browser).
**Play:** double-click `index.html`. **Listen:** `tools/music-player.html`.

How we work: `docs/STUDIO.md`. Contracts: `DESIGN.md`. The crew: `.claude/agents/`. Sprint 1 notes: `docs/handoff/`.

## Where we stopped (2026-12-13, evening, tank RED, resets about 20:17)
Branches below live only in local worktrees under `.claude/worktrees/`. Never `cd` into them.

| Work | Branch | Next step |
|---|---|---|
| 0. GitHub's check is red (MAX-111) | main | One audio test fails only on GitHub. See the issue |
| 1. Final Encora and the duel (MAX-095) | `worktree-agent-ad9dbf7b095c4d788` ab02c77 | In review: the integrator merges it next |
| 2. Story as a visual novel (MAX-094) | `worktree-agent-a5aad2f9f59758d75` | Merge after Encora, once it is in review. Then run `tools/e2e.mjs`, which was not run on the music merge |
| Goddess band art (MAX-070) | `worktree-agent-aeaeae8ad06ee23d9` | Redo in the final Encora's style |

**Goal of the next session:** one build with arrows, saves, splash, story and Encora, live on the website. Then friendships (MAX-082), memes (MAX-042, 043), Encora in the kitchen (MAX-089), first-minute fixes (MAX-057, 060), choose your chef (MAX-085).
**Decisions made for the client:** Encora is pitch C's look with pitch A's motion; CHILL is the default; the code reorganisation is paused after step 1; the README waits for the next milestone (MAX-097).
**Access:** GitHub pushes work at the moment, and the client approved all network requests.

## Status log (newest first)
- 2026-12-13 (night): Merged the music (MAX-096): new title song and diner track, played by recorded CC0 instruments inside the one file (now 2.1 MB), checked offline. `npm run check` all pass; `tools/e2e.mjs` not run on this merge, fuel RED.
- 2026-12-13 (night): Merged arrows that never vanish and CHILL that cannot be lost (MAX-090, 091; also MAX-053, 066), versioned saves and the press-to-cook splash (MAX-092, 093). Settings has switches for help arrows and boss chatter. `npm run check` all pass, `tools/e2e.mjs` 31 of 31 with new real-click steps. Found: Chromium sometimes forgets saves of a double-clicked `file://` page, with or without our code (MAX-107); the website looks safe.
- 2026-12-13 (evening): Client: arrows vanished and they lost; wants story, easy fun, instant music, safe saves, no babysitting. Fuel gauge built. Arrows, easy mode, saves and splash finished; story and final Encora playable on branches.
- 2026-12-13: Merged step 1 of the code move (MAX-034): `js/` is now `src/`, `index.html` is built by `node tools/build.mjs --release` (integrator only), and the title screen shows the build time and id. Quick golden comparison identical, `npm run check` all pass. Steps 2 to 4 paused. MAX-028, 049, 050, 056, 062, 084 and 086 folded into MAX-091, 092 and 094.
- 2026-12-13: Tests, goddess band scripts and remixed music merged. Client rejected the portrait style; three animated Encora pitches started, A and C playable. Code move started. Pushed to GitHub.
- 2026-12-13: Merged on the `integration` branch (worktree `.claude/worktrees/integration`), waiting for main to be fast-forwarded to it: the automated test suite (MAX-035; it replaces `tools/sim-test.mjs`, and `tools/golden.mjs` compares whole games), The Five Courses scripts (MAX-069, data only) and the music and sound mix (MAX-023; measured, but nobody has listened to it yet). All checks green, including all 24 real-input steps. Two filed bugs are marked as known in the tests: MAX-049 and MAX-087. The `before-modules` tag is not placed yet.
- 2026-12-12: Merged: engine fixes, star goals and boss balance (MAX-013, 014, 015, 052, 065); browser fixes and faster backdrops (MAX-021, 022); friendship stories, data only (MAX-046, `docs/story/regulars.md`); Bandit the fox and the glamour pass (MAX-077, 078); MIT license, README and pictures (MAX-037, 067, 068). **No known failing checks: `npm run check` must be fully green from now on.** README pictures come from `node tools/media.mjs`. Audio (MAX-023) and tests (MAX-035) followed on 2026-12-13.
- 2026-12-12: Merged: meme cast art, 12 characters not yet in shifts (MAX-041); expert bot fix (MAX-016) and upgrade measurements (MAX-017); boss HUD, arrows, star events, save guard (MAX-018, 020, 051, 054, 055); story portraits for all 17 characters (MAX-047); GitHub's main with the Pages workflow and README. The dialogue overlay is in (`index.html?scene=demo`) but not wired into the campaign (MAX-028). Known failures: MAX-013 in `npm run check`, MAX-052 in `tools/e2e.mjs`.
- 2026-12-12: Client decisions recorded in `docs/STUDIO.md`: free and MIT licensed, no raccoons, no online co-op, updated character rule. The repository is public.
- 2026-12-12: Merged the real-input test (MAX-019, `tools/e2e.mjs`, about 3.5 minutes, run before releases and at each migration step) and the first-minute critique (MAX-031, `docs/research/critique.md`). Architecture plan amended. Cut-off: open branches get finished, no new `js/` work before MAX-034.
- 2026-12-12: Merged the build system (MAX-032) and architecture plan (MAX-033, `docs/ARCHITECTURE.md`). `npm run check` runs everything; `npm run build` writes `dist/max-cooking.html`, the whole game in one file (not tracked by git, so rebuild it after merges). Not yet opened in Safari or on a real Mac.
- 2026-12-12: Merged the story (MAX-027): `docs/story/bible.md`, script in `js/data/story.js`, checked by `tools/validate-story.mjs`. Nothing shows it in the game until MAX-028.
- 2026-12-12: Merged meme research (MAX-025, `docs/research/memes.md`) and the first part of the build and test setup (MAX-032: `package.json`, Vitest, Playwright).
- 2026-12-12: Merged the board page (MAX-030, `tracker/board.html`), market research (MAX-024) and character research (MAX-026). Hand-over changed: workers mark issues `review` and the manager pings the integrator (see `docs/STUDIO.md`). Known failing check: MAX-013.
- 2026-12-12: Client reported silent music on their Mac. Cause: reverb buffer rate did not match 48 kHz. Fixed and tested in Chromium at 44.1/48/96 kHz; client has not confirmed yet. Set up git, tracker, crew docs and `/cook`. Sprint 2 started: stabilise the game, plus market, meme and character research, then storyline and meme content.
- 2026-12-11: Sprint 1. Whole game built: engine, 15 kitchens, 5 bosses, art, UI, audio.

# MAX COOKING: start here
**Bring everyone back:** type `/cook` in Claude Code in this folder, or run `./cook` in a terminal.
**See what is happening:** `tracker/BOARD.md` (or `tracker/board.html` in a browser).
**Play:** double-click `index.html`. **Listen:** `tools/music-player.html`.

How we work: `docs/STUDIO.md`. Contracts: `DESIGN.md`. The crew: `.claude/agents/`. Sprint 1 notes: `docs/handoff/`.

## Where we stopped (2026-12-13) and what to do next
Everything finished is on `main`, all checks green, pushed to GitHub. Work in progress sits in local worktrees under `.claude/worktrees/` (not pushed). Read a worker's notes before touching its branch, and do not delete a worktree until its work is merged.

| Work | Branch | Next step |
|---|---|---|
| **Encora bake-off (MAX-088), top priority** | A: `worktree-agent-aeb1f1e38ffedf052` (finished) | Client picks. See `docs/pitches/<a,b,c>/` on each branch |
| | B: `worktree-agent-a180165ccae006f1b` at 2879c90 (playable, unfinished) | Prove or fix the frame rate (about 260 ms a frame without a GPU), tune the duel, make a GIF; `docs/pitches/b/NOTES.md` |
| | C: `worktree-agent-a07ea3b3d1e75542f` at 1450a2b (playable, revised) | The Hindu-looking imagery is gone; move the missing forehead chip away from mid-brow so it cannot read as a third eye, and re-measure level 5; `docs/pitches/c/NOTES.md` |
| Code move to ES modules (MAX-034) | merged | Step 1 is on main: `js/` is now `src/`, `index.html` is built. Steps 2 to 4 are paused, because the client wants features now. Notes: `docs/handoff/code-move.md` |
| Goddess band art (MAX-070) | `worktree-agent-aeaeae8ad06ee23d9` | Paused until a style wins the bake-off |

**Then, in order:** "One More Second" duel with Encora as a mode and in the kitchen (MAX-089), story scenes in the campaign (MAX-028, 086), friendships (MAX-082), meme customers (MAX-042, 043), first-minute fixes (MAX-056, 057, 060, 061), choose your chef (MAX-085), gentler offer of CHILL after boss losses (MAX-084).

**What the client wants right now:** one amazing, reactive, unhinged, attractive character face to face with the player, as in the hit "Drunken Goddess Reflux" (a real game; learn from it, never copy it). They called our static portraits boring. Manager's suggestion to them: combine A's animation and pupil-reading duel with a prettier Encora.

**Waiting for the client:** pick an Encora; listen to the new music (map, orbit and boss themes have only been measured); set GitHub Settings > Pages > Source to "GitHub Actions".

**Lessons for the manager:** never `cd` into a worktree, because the session moves there and drags every agent you message along; use absolute paths. Workers hand over through the tracker, not by messaging the integrator. GitHub access is granted only now and then, so push when you have it: `git push https://github.com/cbeley/max-cooking.git main`, after scanning for secrets and personal info.

## Status log (newest first)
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

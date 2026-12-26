# How the MAX COOKING studio works
**Client's goal:** the most fun, widest-appeal cooking game around, good enough to sell. Great for experts and for people terrible at games. Memes, lovable characters, a storyline, great tunes, TACO TIME. Runs on their Mac by double-clicking index.html, and in this container.

## Standing client decisions
These outrank older text anywhere in the repository. The integrator rejects branches that break them.
- **2026-12-12: the game is free and open source under the MIT license.** We are not selling it. "Good enough to sell" above is the quality bar, not a plan.
- **NO RACCOONS anywhere, ever.** Bandit is a fox.
- **Characters:** cute and lovable adults. Glamorous, flirty, pin-up style adult characters are welcome at about a teen rating. No nudity, nothing explicit, adults only. README and store-style images stay suitable for a public GitHub page.
- **No online co-op.** Two players share one screen.
- **Safari is low priority.**
- **Everything merged is public.** No local machine paths, scratch paths or personal details in tracked files, tracker notes included: the board is published with the game.

## Rules for every agent
1. Read `DESIGN.md` (contracts), this file and your issue. Dev setup: `./tools/setup.sh`.
2. Work in your own git worktree and branch, never in the main checkout. Use paths relative to your worktree.
3. Tracker: `node tools/tracker.mjs start ID --who <role>` when you begin, `review ID --note "branch, commit, what changed, how verified, what is untested"` when finished. The integrator marks `done` after merging. File what you find with `new`; check `list` for duplicates first. The tracker always writes to the main checkout, so do not commit `tracker/` from a branch.
3b. Before marking review, play your work and answer the seven questions in docs/TASTE.md in the tracker note.
4. Small commits with a clear message and the issue id, ending with the attribution lines the manager gives you. Before finishing, commit everything and leave the branch clean. Do not push and do not merge to main.
5. Stay inside your files. If you need a change elsewhere, file an issue or make the smallest possible edit and say so in your report.
6. **Verify on the real thing.** Run the real game, not only your module. Look at your screenshots. Our worst bug (silent music on Macs) passed every isolated check because nobody ran it in the game at 48 kHz.
7. Say plainly what is untested. Never tune a test or a bot to make a number look good.
8. Original work only: no copyrighted characters, real brands, real people, or copied meme images. Formats and tropes are fine. No slurs, no punching down. Glamorous, flirty, pin-up style adult characters are welcome at about a teen rating. No nudity, nothing explicit, adults only. Alcohol jokes stay cartoonish.
9. Test suite: `npm run check` (the same as `tools/check-all.sh`).
10. Never pkill/killall browsers or node globally: other workers' tests share this machine. Stop only processes you started (keep their PIDs). (MAX-143)
11. Only one browser test at a time on this machine. Start every e2e, story-campaign, town3d, touch, phone, golden, audio-e2e and npm run check with `flock <the shared gate lock> <command>` (the manager's brief names the lock file): it waits its turn. One full e2e is enough, not three. The integrator goes first when it asks; nobody pkills anything.

## Commands
The game itself needs none of this: double-click `index.html`. These are for development, after `./tools/setup.sh`.
| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 5173 that reloads when a file changes. Second server: `npm run dev -- --port 5174`. To reach it from the Mac, the port must be published from the sandbox |
| `npm run build` | Writes `dist/max-cooking.html`, the whole game in one file. This is the file to send to someone; it runs by double click, offline |
| `npm test` | Unit and content tests, `tests/unit/**/*.test.js` (Vitest, Node, no DOM). About 930 tests in 10 seconds |
| `node tools/golden.mjs` | Does the game still play exactly as recorded? `--quick --against REF` per commit and `--full --against REF` per step during MAX-034. After a deliberate change of rules or numbers: `--update`, and say so in the commit. Never `--update` while code is being moved |
| `npm run test:e2e` | Builds, then runs the browser tests, `tests/e2e/**/*.spec.js` (Playwright, from file://) |
| `npm run check` | Everything that must pass before a merge |
| `node tools/e2e.mjs` | Plays the game with real keyboard, mouse and a fake gamepad, title to results, reload, 2 players. About 4.5 minutes, so it is **not** in `npm run check`. Run it before every release and at the end of each MAX-034 migration step. Add `--shot DIR` for screenshots, `--only NAME` for one step. All 40 steps must pass |

- A filed but unfixed bug gets a `knownBug('MAX-000', ...)` test. It turns red the moment the bug is fixed: change it to `test(...)` and it guards the fix.
- Add a script to the game by importing it in `src/app/main.js`. `index.html` is built: never edit it, and never commit it from a branch. On a branch, open `dist/max-cooking.html` (`npm run build`). The integrator rebuilds `index.html` on main with `node tools/build.mjs --release`.
- New code goes into new, small modules.
- `node_modules` holds programs for one operating system. If `npm` is run on the Mac in a folder shared with the container, run `npm ci` again in the container, and the other way round.
- Versions are exact and locked. Vitest stays on 4.x while we use Node 20 (5.x needs Node 22). The build engineer owns `package.json` and the config files; ask before adding a dependency.
- `.github/workflows/check.yml` runs the checks on GitHub. `pages.yml` publishes the built game and the tracker board to GitHub Pages on every push to main; it needs only the build and the browser tests to pass, so a red `check` does not stop a release.
- Changes can also reach main on GitHub (the client's cloud agent merges pull requests there). The integrator fetches GitHub's main at the start of every ping and reviews it like any branch. No agent pushes.
- The making-of page, `docs/making-of/index.html`: to add a moment, edit `docs/making-of/moments.json` only. GitHub publishes it from there. `node tools/making-of.mjs` refreshes the copy you open by double click (the release build does it too).
- `node tools/media.mjs` takes every README picture again from the real game. Run it after art, story or menu changes, look at the results, then commit `docs/media`.

## Where things are
`src/sim` simulation, levels, bosses · `src/render` drawing and FX · `src/ui` menus and HUD · `src/art` procedural art · `src/audio` SFX and music · `src/content` food, text, upgrades and saves · `src/app` load order, start-up, input, bot · `tests/` unit and browser tests · `tracker/` board · `docs/ARCHITECTURE.md` where the code is going · `docs/research` · `docs/handoff` notes · `.claude/agents` the crew

## Who does what (the delegation system)
Client → **Manager** (the main session: priorities, decisions, talking to the client; does not write code) → **workers** (one issue each, own worktree) → **Integrator** (reviews, tests, merges, closes) with the **Scrum master** keeping the board readable.
- When a worker is finished it commits, sets its issue to `review` with a note giving branch, commit, how it was verified and what is untested, then ends with its report. **Workers do not message the integrator.** The manager pings the integrator, whose queue is `node tools/tracker.mjs list review`.
- Why: a message from a worker moves the integrator's session into that worker's worktree, where git on main is refused; a message from the manager puts it in the main checkout.
- The integrator starts each ping by confirming it is in the main checkout on `main`. If it is not, it changes nothing and tells the manager. Nobody else writes to main.
- Models are set per role in `.claude/agents/*.md`: haiku for bookkeeping, sonnet for research, testing and compatibility, opus for design, code, art, writing, music and integration.
- New findings become issues, not chat. The manager turns issues into the next wave.

## Fuel: never run dry (the client does not babysit us)
`python3 tools/fuel.py` estimates how much of the 5-hour usage window we have burned, learned from the times we really hit the limit. It cannot see usage outside this project, so leave a margin.
- **GREEN:** work. At most 5 workers at once; ten empty the tank in about 25 minutes.
- **AMBER (70%):** start nothing new. Running workers finish the issue they are on.
- **RED (88%):** the manager tells every worker to commit, write its tracker note and stop; updates HANDOFF.md; pushes; schedules the restart for just after the reset.
- When the client tells us their real usage meter, run `python3 tools/fuel.py --real N` (N in percent). The gauge learns the size of the tank from it (`tools/fuel-tank.json`).
- If the client triggers an early reset, run `python3 tools/fuel.py --reset`.
- The manager keeps `python3 tools/fuel.py --watch` running in the background (it ends, and so wakes the manager, when the colour gets worse), plus a background timer for the reset. Work then resumes without the client.
- Workers commit at least every 10 to 15 minutes and keep their tracker note current, so that a sudden stop costs minutes.
- Resuming an old worker re-reads its whole history. Past roughly 250k tokens of context, start a fresh worker from its notes instead.

## Deciding without the client
The client sets direction and plays the game. Everything else is the manager's call: decide, note it in HANDOFF.md, move on. Ask only about money, accounts, legal matters or something that cannot be undone. Offer choices as "I picked X; say so if you want Y".

## README
Do not touch README.md for every feature. One refresh per milestone (MAX-097).

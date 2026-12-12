# How the MAX COOKING studio works
**Client's goal:** the most fun, widest-appeal cooking game around, good enough to sell. Great for experts and for people terrible at games. Memes, lovable characters, a storyline, great tunes, TACO TIME. Runs on their Mac by double-clicking index.html, and in this container.

## Rules for every agent
1. Read `DESIGN.md` (contracts), this file and your issue. Dev setup: `./tools/setup.sh`.
2. Work in your own git worktree and branch, never in the main checkout. Use paths relative to your worktree.
3. Tracker: `node tools/tracker.mjs start ID --who <role>` when you begin, `review ID --note "branch, commit, what changed, how verified, what is untested"` when finished. The integrator marks `done` after merging. File what you find with `new`; check `list` for duplicates first. The tracker always writes to the main checkout, so do not commit `tracker/` from a branch.
4. Small commits with a clear message and the issue id, ending with the attribution lines the manager gives you. Before finishing, commit everything and leave the branch clean. Do not push and do not merge to main.
5. Stay inside your files. If you need a change elsewhere, file an issue or make the smallest possible edit and say so in your report.
6. **Verify on the real thing.** Run the real game, not only your module. Look at your screenshots. Our worst bug (silent music on Macs) passed every isolated check because nobody ran it in the game at 48 kHz.
7. Say plainly what is untested. Never tune a test or a bot to make a number look good.
8. Original work only: no copyrighted characters, real brands, real people, or copied meme images. Formats and tropes are fine. No slurs, no punching down, no sexual content; alcohol jokes stay cartoonish.
9. Test suite: `tools/check-all.sh`.

## Where things are
`js/engine` sim · `js/ui` menus, HUD, FX, upgrades, bot · `js/art` procedural art · `js/audio` SFX and music · `js/data` food and text · `tracker/` board · `docs/research` · `docs/handoff` notes · `.claude/agents` the crew

## Who does what (the delegation system)
Client → **Manager** (the main session: priorities, decisions, talking to the client; does not write code) → **workers** (one issue each, own worktree) → **Integrator** (reviews, tests, merges, closes) with the **Scrum master** keeping the board readable.
- When a worker is finished it commits, sets its issue to `review` with a note giving branch, commit, how it was verified and what is untested, then ends with its report. **Workers do not message the integrator.** The manager pings the integrator, whose queue is `node tools/tracker.mjs list review`.
- Why: a message from a worker moves the integrator's session into that worker's worktree, where git on main is refused; a message from the manager puts it in the main checkout.
- The integrator starts each ping by confirming it is in the main checkout on `main`. If it is not, it changes nothing and tells the manager. Nobody else writes to main.
- Models are set per role in `.claude/agents/*.md`: haiku for bookkeeping, sonnet for research, testing and compatibility, opus for design, code, art, writing, music and integration.
- New findings become issues, not chat. The manager turns issues into the next wave.

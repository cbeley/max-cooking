# MAX-094 handoff: the story in the game
**What it is:** `src/ui/vn.js` is the stage, `src/ui/story.js` decides which scene plays when, `src/content/story.js` holds the words. `docs/story/bible.md` says how it plays. The save keeps `story: { seen, met }` (`src/core/save.js`).

**The stage**
- The background is a poster: the world's room printed in the colour of the speaker's mood. Encora's mood colours are repeated in `MOOD` in vn.js; keep them equal to `src/art/encora/palette.js`.
- Everybody except a speaking Encora goes through `paint()`: shadow, dimming and rim light in that same colour. Listeners are painted ten times a second.
- Never turn Encora (slow clipping), and keep pictures on whole pixels: stretched ones cost about ten times as much.
- Encora wears the stage dress from `boss-1-down` (on her line) and in `1-2-post` and `endless`, and the apron from her line in `4-1-post` to the ending.

**Tools**
- `node tools/story-campaign.mjs --shot DIR`: the whole campaign, every scene once and in order (about 9 minutes).
- `node tools/first-minutes.mjs DIR`: a stranger's first minutes with real keys, one picture a second.
- `node tools/story-shots.mjs DIR --w 1600 --h 900 --wide 1.2`: scenes with wide fonts. `node tools/story-perf.mjs`: frame times.

What is still open is in the tracker (epic story) and in the MAX-094 note.

**State when work paused (2026-12-14, branch worktree-agent-a56baa04395aaf770; not in review yet)**
Story, final Encora, her duel and main are merged here. New: ONE MORE SECOND on the title and one dare on the map after 1-2 (`src/ui/dare.js`, words in `S.dare`).
- **Passed on the final game code (b8103ef):** `node tools/story-campaign.mjs` (39 scenes, once, in order, with the dare). Passed just before its last small change (which button is chosen after the duel): `npm test` (1019).
- **`node tools/e2e.mjs`:** the last complete run had 32 of 33 steps. The failure was the new duel step, which expected the duel button to stay chosen. Fixed; that step then passed alone and in a second run, which was stopped during its last step (the story), before its summary.
- **Audio:** the one old failure was the first-press limit (MAX-111). With the same PulseAudio sink running, the old test measures 383 ms and main's version 90 ms; `node tools/audio-e2e.mjs --rates 48000` passed after the merge, before the duel was wired in.
- **Looked at:** opening, Brenda's scenes, ending and group picture, stage and apron looks in scenes (MAX-105), title, dare and duel; title and dare also with wide fonts.
- **Next command:** `npm run check` (not run on this branch yet), then `node tools/e2e.mjs` for one complete run. If both pass, mark MAX-094, 095, 105 and 106 `review`.
- **Not tested:** a real gamepad, the duel's sound by ear and its loudness against the map music, a Mac, gamepad inside scenes, barks in boss shifts (MAX-101). Frame time with Encora is still open (MAX-102, MAX-103).
- **After that:** step 2, the kitchen corner on branch max-089-encora-corner-wip. Not started.

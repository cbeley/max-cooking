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

**State when work paused (not in review yet)**
- Passed on the final game code: the campaign test (39 scenes, once, in order), `node tools/e2e.mjs` (25 of 25 steps, gamepad in menus and shifts included), unit and browser tests, all content checks. The opening was replayed with real keys: PLAY to the goal card in 18 seconds, to the kitchen in 22.
- **Left:** `npm run check` still ends in FAILURES, only because of `node tools/audio-e2e.mjs --rates 48000`. It had 18 failures because its Enter presses landed in the opening scene; with the story marked as seen (the last change, in the tool only) 1 is left. Its output:
```
FAIL (1)
^^ FAILED
```
  Run that tool alone on a quiet machine, find out whether it is load or a real fault, then run `npm run check` and mark MAX-094 `review`.
- Not tested: gamepad inside scenes, typing sounds by ear, the ending's group picture by eye, barks in boss shifts (MAX-101), a Mac.
- Frame time with Encora: median 6.5 to 10.6 ms at 1280x720 on a busy machine, so the 8 ms target is not proven (MAX-102). The cast's art still differs from hers (MAX-100).

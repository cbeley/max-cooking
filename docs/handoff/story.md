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

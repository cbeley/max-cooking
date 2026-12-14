# MAX-094 handoff: the story in the game
Branch `worktree-agent-a108cf50ee41becc8`. Not ready for review: the tests below have not passed yet.

**Works (seen in screenshots at 1280x720)**
- `src/ui/vn.js` the stage, `src/ui/story.js` the director; `ui.js` has only hooks and `ui.kit`. How it plays: `docs/story/bible.md`.
- Fresh save: PLAY, rewritten intro, goal card, shift 1-1, no menus. There is no `0-0-pre` any more. `0-1-post` and `0-2-post` changed to match.
- Scenes after a cleared shift, log, skip, goal line on the map, STORY screen, chat switch in SETTINGS, kind line after a loss.
- `node tools/validate-story.mjs` passes. Progress is saved in `story: { seen, met }`; one line was added to `fresh()` in `src/content/upgrades.js`.

**Not verified**
- `tools/e2e.mjs --only story` (real keys) got through 1-1 and 1-2 with their scenes; stopped during the 1-3 boss, so no PASS.
- The other e2e steps were changed for the new opening and have not been run. `tools/story-campaign.mjs` (all 39 scenes, once, in order) has never been run.
- `npm run check`, `npm test`, 1600x900, wide Mac fonts, gamepad in scenes, the ending's group picture, the `endless` scene, knob pick-up card, barks during real play and in boss shifts, frame rate, typing sounds by ear.
- Last commit (bigger Minnie, biscuit and plate; no speed lines in night scenes) and the moved STORY button, goal card and loss bark have not been looked at.

**Next steps**
1. `npm test`, then `node tools/story-campaign.mjs --shot DIR`; fix, and look at the pictures.
2. `node tools/e2e.mjs --shot DIR` (all steps; long, the story step plays three shifts in real time).
3. `node tools/story-shots.mjs DIR --w 1600 --h 900`, and again with `--wide 1.2`. One scene: `dist/max-cooking.html?scene=boss-1-in`.
4. Merge main (others edit ui.js, the save code and boot.js), run `npm run check`, then mark `review`.
5. Check the new Encora when she lands: her portrait needs to fit 420x520, and `eye` in `ACT` (vn.js) frames her face.

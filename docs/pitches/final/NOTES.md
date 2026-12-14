# Encora, final (MAX-095): state when work paused
Sheet: `sheet.jpg`. Test bench: `index.html` through `shot.mjs` (stills) and `strip.mjs` (sequences; `strip.mjs perf` for timing).
## Works
- `src/art/encora/`: MAX.art.encora.create() / update / draw. 8 story moods, 28 extra faces, sauce 0 to 5, looks `apron` and `stage`, pokes and pulls.
- Resting face: 5 passes, best one kept. No lines, no blue skin, no forehead chip: the chip is now on her shoulder.
- `MAX.art.portrait.encora`, `live: true`. Acted mood changes. Seen in real scenes with ui.scene at 1280x720. The old drawing is gone from portraits.js.
- `src/modes/one-more-second/`: duel with A's rules, `start({ sauce, nerve, seed, done, leave })`, `?mode=oms`. Looked at 12 scripted moments, driven by code.
- Unit tests: 927 pass.
## Measured (1280x720, software canvas, pixels included, median / 95%, noisy machine)
- Story: 5.2 / 9.3 ms, so just OVER the 5 ms budget. Tipsy 5.3 / 6.0. Script alone is about 1 ms.
- Duel, whole frame: 6.0 / 9.2 at sauce 0, 5.9 / 6.5 at sauce 2, 10.7 / 11.5 at sauce 5, so sauce 5 is OVER the 10 ms budget.
## Missing
- The GIF, the full `npm run check`, the root index.html rebuild, unit tests for the duel rules.
- Not tested: real mouse, key and pad play of the duel, a duel played to its end (done callback), sound by ear, a Mac, Safari.
## Next
1. Time: cache the halo, trim the afterimage and the sauce 5 halves (each still clips).
2. Duel: MAX!!!, SHE HELD and ON FIRE run off the screen edges; the flames hide her face; `innocent` came up too often with seed 5.
3. Faces: `innocent` and `scandal` eyes touch over the nose; check `mindblown` and `soot` hair.
4. Story scenes must pass `look` to the portrait (the scene code does not yet).

# Encora, final (MAX-095)
Look: `sheet.jpg`, `encora.gif`. Remake them: `python3 docs/pitches/final/sheet.py`, `gif.mjs` plus ffmpeg. Other tools here: `shot.mjs` (stills), `strip.mjs` (sequences), `duel.mjs` (moments of the duel), `play.mjs` (real duels in the built game), `perf.mjs` (timing).
## What there is
- `src/art/encora/`: MAX.art.encora.create() / update / draw. 8 story moods, 34 extra faces, sauce 0 to 5, looks `apron` and `stage`, pokes and pulls, and idle turns (`{ type: 'bit', name: 'slow' | 'toss' | 'watch' | 'goose' }`).
- `src/modes/one-more-second/`: the duel, `start({ sauce, nerve, seed, done, leave })`, `?mode=oms`. Big pupils = wait, tiny pupils = pull, in every round. Rounds 1 to 3 are gentle; after two losses running she gets cocky and burns herself. Pulling a raw egg is refused and costs nothing.
## Measured (1280x720, software canvas, pixels included, median / 95%, busy machine)
- Story, all moods: 4.1 / 5.3 ms. Stage 4.8 / 6.0. Apron 3.7 / 4.8.
- Duel, whole frame: 6.9 / 9.7 at sauce 0, 6.6 / 8.8 at sauce 2, 9.5 / 13.3 at sauce 5. So the medians are inside the budgets (5 and 10 ms), but the slowest frames are not.
- Duels in the built game, four browsers at once: 16.7 ms a frame, median and 95%.
## Not tested
A human player, sound by ear, a Mac, Safari, a real gamepad.

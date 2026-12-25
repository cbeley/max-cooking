# Seasons

Two timed events, gated by `src/core/season.js`. Nothing in the simulation reads the date. Golden runs pass `?xmas=0`, which turns both off.

## MAX CHRISTMAS (20 December to 2 January)
Santa hats on every live portrait, snow, festive barks, and the holiday scene with Encora and the goose. Words: `src/content/xmas.js`.
Force it with `?xmas=1`, or `?xmas=again` to replay the scene.

## MAX NEW YEAR (31 December to 2 January)
The last three days of the season turn into a countdown party. Christmas hands over, and the two never mix:
- **Hats.** Every hat goes through `santaHat()`, which draws the party hat from 31 December. Only one hat is ever drawn.
- **Sky.** Confetti and fireworks replace the snow on the title, the 2D street and PAPER TOWN. The snowbank stays.
- **Barks.** Resolutions replace the festive barks, they are not added on top. Every resolution is about food, and every one is broken within a shift. No drinking jokes, no clinking glasses.
- **Scene.** The title sticker reads HAPPY MAX YEAR! and opens the resolutions scene. It is seen separately from the goose scene.
- **COUNTDOWN SHIFT.** On these days TODAY'S SPECIAL keeps its kitchen and specials but gets this name. The crowd shouts the last ten seconds. The last dish served in those ten seconds is the midnight dish, and it pays its points again at zero. In STORY difficulty there is no clock, so the third dish is the midnight dish.
- **Trophy.** Midnight Dish: "Resolution for next year: exactly that, again."
- **Music.** The sleigh bells rest from 31 December.

Force it with `?newyear=1` on any date. `?newyear=0` keeps plain Christmas. Words: `src/content/newyear.js`. Rules: `src/sim/countdown.js`.

### The cast's resolutions, in short
- Max: one more second, every time. Even toast. Especially toast.
- Rosa: fewer fires. Nobody laugh.
- Encora: be MORE. Same as last year. It went well.
- Bandit: stop stealing fries, starting after these fries.
- The Baron: nap less, from tomorrow.

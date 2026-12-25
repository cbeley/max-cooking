# The walk-ins, happenings and trophies (MAX-029)

Second meme wave. The rule from `docs/research/memes.md` still holds: **a funny person or situation first, the reference second.** Every line must land for somebody who has never seen the meme.

## The walk-ins
The sixteen everyday customers used to be silent. Now each has a name, a want and a flaw, and now and then says a line in a small bubble with a pink name tab. Words: `MAX.WALKINS` in `src/content/flavor.js`.

| Drawing | Name | Wants | Flaw |
|---|---|---|---|
| grandma | Nana Biscotti | to feed *you* | cannot let anybody else cook |
| robot | Unit B-0B | crispy food, with no mouth | keeps asking if you are a robot |
| alien | Zib, on a gap year | lunch before the leader | reviews whole planets |
| punk | Spike, very polite | it LOUD | has a headache |
| astronaut | Commander Crumb | anything but space paste | ground control voice |
| knight | Sir Chompsalot | glory, medium | asks for the kids menu |
| cat | Mr Whiskers, a customer | the fish | is not *that* cat (Counter Cat) |
| wizard | Merrilwyn the Fairly Wise | magic dinner | cannot boil an egg |
| critic | Mona Grumbleton | to be impressed | will not admit it |
| yeti | Big Steve | everything hot | is always cold |
| pirate | Captain Barnacle Bev | treasure, snack-shaped | pays in chocolate coins |
| vampire | Count Snackula | no garlic, no sunlight | broods for centuries |
| octopus | Inky Ingrid | one of everything | cutlery for eight |
| cactus | Prickly Pete | no hugs, lots of water | would hug you if he could |
| frog | Lily Padsworth | hopping hot food | puns |
| ghost | Boo-dith | the smell | cannot eat |

How often: 45% of arrivals, 25% of good serves, 50% of MAX serves, 60% of walk-outs; never in the first 6 seconds, never two bubbles at once, at least 7 seconds apart. 30% of the time they use the old shared lists (`FLAVOR.orders`, `happy`, `max`, `angry`, `burnt`), which were written long ago and had never been shown in the game until now.

## Happenings
At most one a shift, only in a shift without a TWIST! card, never on 1-1 or a boss. They only give. Words: `MAX.HAPPEN_LINES`. Rules: `src/sim/happenings.js`.
- **Birthday at the pass.** One waiting customer is 40. Again. They get more patience and a `B-DAY +50%` pill; serving them pays half as much again, and the room sings.
- **The Pigeon Inspector.** Inspector Coo, in a tiny cap with a clipboard, struts along the front of the dining side for 14 seconds. Every serve: `COO! (APPROVED)` and a little MAX meter.
- **Free samples.** Six seconds of patience for everybody waiting. `This toothpick has changed my life.`

Both walk-ins and happenings wake up with the TWIST! switch (`startShift({ twists })`), which only the real game passes, so replays and golden runs are unchanged.

## Upgrade card jokes
One quip per draftable upgrade, in pink under its rules: `MAX.QUIPS`. The rules say what it does; the quip says how it feels. (`Roller Skates: Brakes included. Dignity sold separately.`)

## Trophies
36 of them (Midnight Dish joined with MAX NEW YEAR), on a shelf reached from the title (TROPHIES, beside the stars, once the story has begun). Words: `src/content/trophies.js`; rules and the shelf: `src/ui/trophies.js`. Saved as `trophies` (save version 6).
- Every trophy shows its plain rule even before it is earned; the joke is the reward.
- They celebrate the player, mistakes included: **Bread Head** (wear the Bread Hat of Shame): *Honestly? It suits you.*
- Toasts wait until the shift is over. Nothing ever covers the cooking.
- Progress already in an old save (bosses beaten, stars, dishes served) is handed out quietly the first time the new version starts.

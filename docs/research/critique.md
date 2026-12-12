# First 60 seconds: fresh-eyes critique (MAX-031)

Method: real mouse and keyboard in headless Chromium at 1600x900, screenshots every 4 s of (a) a player who does nothing for 60 s, (b) a driver that follows the on-screen arrow like a careful beginner, plus the title, players, map, How To Play, pause, results and draft screens. Audio was not heard; nothing here judges sound. Screenshots were generated with `node tools/e2e.mjs --shot DIR --timeline 4`.

Verdict: the art, UI polish and juice are far above the usual prototype. The weakness is the opening: three menu screens before any action, ten quiet seconds after GO, and a first minute with nothing at stake.

## Ranked by impact

1. **Menus eat the hook (MAX-056).** Title, then Players + Difficulty, then Map, then a ~4 s READY: about 8 s and three clicks before the first action, with a 3-way difficulty choice made before the player knows what a chef does. A viewer of a 10 s clip sees only menus. Fresh save: PLAY should drop straight into 1-1.
2. **Dead first 10 seconds (MAX-057).** GO, then ~3 s of nothing, then one small customer drifts in. The first beef-to-grill trip has no payoff beat louder than a tiny steam puff. Nothing is clip-worthy until the first serve at ~15 s ("+110" and a green ring, which is good).
3. **The very first button press is a trap (MAX-053).** The chef spawns facing an extinguisher; the reticle sits on it; the hint says SPACE GRAB BEEF; Space grabs the extinguisher. Reproduced. Worst possible first impression for the terrible-at-games player.
4. **The central idea is taught badly (MAX-054, MAX-060).** "The later you pull, the more it scores" is the game, but it lives on a screen nobody opens. In play the bubble says PULL IT! at GOOD while a toast says wait for PERFECT. Cookers show no quality bands. A beginner will always pull at GOOD and never discover greed.
5. **Nothing is at stake in minute one (MAX-061).** Idle for 60 s on "The real deal": 3 customers waiting, 0 lost, score 0, no warning. Flip side for the skilled player: a chill run scored 2155 and "GOD OF MAX", 3 stars, 10 dishes, on the first shift. Skilled players get no challenge, bad players get no consequence, and ranks are spent on day one.
6. **Cast is shrunk and hidden (MAX-058).** The lovable customers (octopus in a top hat, astronaut, cactus, punk) are ~90 px, clipped by the awning teeth, and 400 px from their tickets. Linking ticket to customer relies on a tiny icon bubble. This is the personality, and it is hard to see.
7. **Empty floor (MAX-059).** In 1-1 the bottom 45% is bare tiles. Skilled player: trips dominate, nothing to master. Viewer: nothing to look at.
8. **No named host, no goal (MAX-062).** Who is Max, why cook? Two nameless chefs on the title; no line of dialogue in the first minute.
9. **Smaller things.** Results headline "TWO CHEFS, ONE KITCHEN, ZERO APOLOGIES" on a solo run (MAX-055). Pause button is a ~60 px square under a plant (MAX-063). The map shows four huge padlocks and a difficulty button before the player has done anything; the first node is a plain "1" with no highlight beyond focus. Gamepad Start pauses but never resumes (MAX-052).

## As three players

**Terrible at games.** Gets: big friendly buttons, the hint bubble (SPACE GRAB BEEF with arrow) is excellent, forgiving patience, "chill" exists. Loses: Space-grabs-extinguisher on press one, two different advices at the grill, no idea why POINTS go up (greed). Will finish the first shift (the arrow carries them) and never understand why others score 10x. Needs: auto-chill for the first run, a ring on the cooker, a 'good job' beat at the first serve that names what they did.

**Skilled.** Gets: instant response, clean controls, 2-player on one keyboard works (e2e verified). Loses: 1-1 has no decisions: two recipes, one grill pair, one fryer pair, wide empty room, zero pressure; 3 stars are trivially available (MAX-014). Dash is introduced at ~20 s but there is nothing to dash across. Needs: a reason to take risks in shift 1 (greed windows tied to bonus, combo, visible rival score).

**Bored viewer of a 10 s clip.** Sees: a polished but quiet title, then a quiet kitchen. The best frame in the first minute is the serve ring at ~15 s and the x2/x3 combo badge by ~35 s. Needs: a loud, instantly readable event inside the first 3 s (ORDER UP bell, customer pop, flame lick) and a visible goal. MAX-036 (clip capture) will only capture the quiet part unless MAX-057 lands.

## Delightful, push further

- The hint bubble with keycap plus verb (SPACE GRAB BEEF, WAIT FOR IT, SET IT DOWN) is the best onboarding device in the game. Use it for every new mechanic, and make it the one source of truth.
- The "+110", green ring, combo badge (x2 IN A ROW, x3 starburst) read instantly. More of this at the first serve.
- Characters have real silhouettes (cactus, octopus, astronaut, punk). Give them more screen area (MAX-058).
- Title screen: logo, floating food and the two chefs are strong. Menu buttons wobble and bounce nicely.
- The newspaper results and the upgrade draft cards are charming and readable at a glance; the draft is a strong reason to keep playing.
- Fully playable by keyboard, mouse or gamepad on every menu (e2e verified).

## Test results behind this (tools/e2e.mjs)

21 of 22 real-input steps pass; the one failure is the gamepad Start resume bug above. Untested: true OS-level window blur (a synthetic blur event is used; headless cannot defocus), real hardware pads, Safari/Firefox, audio output, bosses and shifts after 1-2, endless mode, 2P serving dishes together.

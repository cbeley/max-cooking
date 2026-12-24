# FIVE STOVE STREET, the overworld (MAX-126)
Client, 2026-12-16: *"an over-world... go to the big world to get to the mini world, maybe chat up some people on the way to the next level."* And story mode must *"not drag"*.

## What it is
The map screen is one street on one screen: the five kitchens in a row (diner, noodle house, taqueria, Nonna's house under the volcano, a rocket). In front of each kitchen, two plates on the pavement are shifts 1 and 2; the front door is the boss. Max walks the pavement, the street and the park below it. Code: `src/ui/overworld/`: `walk.js` where things are and how Max moves (no drawing, no DOM); `index.js` the street's state, people, actions and input (no drawing); `street.js` draws it in 2D from `MAX.overworld.model`; `art.js` the pictures. A 3D renderer (MAX-142) replaces only the drawing: set `MAX.overworld.renderer = (c, model) => ...`, read the model, and call its actions (`goNext`, `goStop`, `goPerson`, `go`, `act`). It replaces `SCREENS.map`, so everything other files hang on the map (the goal strip, the friends counter, the music) still works.

## Fast players: one key
- **ENTER / SPACE / pad A** anywhere: Max runs to the next shift by himself and it starts. The run never takes more than 0.85 s, whatever the distance; ENTER again skips the rest of it. If Max is only walking to a spot somebody clicked, ENTER still means the next shift (MAX-152). From the results, the next shift is two presses away, as before.
- On a plate (walked there by hand): ENTER cooks that shift. A locked plate wobbles and says what to clear first.
- Coming back from a shift, Max stands *beside* the plate he played, never on it, so ENTER always means "next".
- **Tab** or the LIST button: the old card list, for anybody who would rather pick from a list. **Esc / pad B**: title.

## Slow players: walk about
- Arrows / WASD / stick / D-pad walk. Mouse: click the ground to walk there, a plate to go and cook it, a person to go and talk. A click is what was under the press: a passer-by who walks under the pointer before the release does not eat it.
- Help is always on: a bouncing arrow over the next plate (or over the friend who is in the way), a signpost in the park pointing at the next shift (a click on it is the auto-walk), and a key prompt over Max's head that says what ENTER will do. Nobody who stands still stands in front of the signpost, and it is drawn by depth, so strollers pass behind it.

## People in the street
Any file can add people: `MAX.overworld.people.push(() => person | [persons] | null)`, person `{ id, who, x, y, block, say, badge, fn, lines, shade }`.
- **In the way** (`block: true`, at `MAX.overworld.inTheWay()`): the dare (Encora, between 1-2 and the first boss) and the mini-games (Brenda after 2-1, Nonna after her boss). They used to pop up on the map; now the auto-walk bumps into them and their screen opens. Somebody who walks round them by hand skips them, which is fine: none of it is needed to finish the story.
- **In the park** (`MAX.overworld.inThePark(k)`): a friend with a full heart (pink heart badge) or somebody new (two eyes in a crate); walking into them opens the same word screen as the FRIENDS counter. The friends who will sit at the counter for the next shift hang about too and say one of their chat lines when bumped.
- Passers-by (the kitchen's customers) stroll the park and say something silly when bumped. Everybody pops out of a produce crate.
- Left alone for five seconds, Max flips a pancake. Higher each time. In 2-player the second chef tags along behind.

## Rules
No sim change. Bots and the attract mode never meet anybody (the people functions check `silent()`). Reduced motion stops the bobbing, puffs and speed lines.

## THE BIG TOWN: the street in 3D (MAX-142)
`src/ui/overworld3d/` draws the same street as a 3D town when the browser has WebGL. Nothing about the rules changes: the same model, people, keys and auto-walk, so ENTER still reaches the next shift in about a second, and every ask and knock stands where it did.
- **Tech.** A hand-rolled WebGL 1 renderer (`gl.js`: one shader, flat-colour meshes, textured quads, a few matrices). No library: the whole thing adds about 43 KB to the one-file build. The 3D picture is drawn into its own canvas at 0.8 of the screen's resolution, then copied onto the game canvas. The 2D HUD, speech bubbles, the help arrow and the key prompt are drawn on top at the projected positions.
- **The look.** The kitchens are their 2D fronts (`art.js` `kitchen`) as pop-up-book cutouts with boxes behind them for depth. Two rows of houses, the volcano and the rocket stand behind, and a park with trees runs in front. Everybody is a flat cutout with a white die-cut rim and a cardboard edge: the chefs, the friends in their crates, the strollers. A standee spins over when it turns round or is talked to. Props lie flat and spring up as Max comes near. Ones between him and the camera fold down out of the way. Boss doors fold open like a pop-up book when he is close, and wide when he hops in.
- **Camera.** It sits behind and above Max at a tilt, lags behind him, pulls back and leans while he runs, and dives at the door he hops into. It swoops in from the sky when the street opens (a smaller swoop back from a shift). With reduced motion there is no swoop, lean or spin.
- **Districts.** Each kitchen's block has its own pavement colour, kerb and props, plus one silly thing to walk into: a milkshake, a noodle cat, a piñata, Nonna's sauce pot and a tiny rocket (`props.js` `POKE`). They are ordinary overworld people with `lines`, added only while the 3D town draws.
- **Fallback.** No WebGL, a failed shader, a lost context (three tries), or `?ow=2d` in the URL all give the 2D street. Headless tests always get the 2D street.
- **Settings > Town: 3D / 2D (MAX-146).** Saved as `settings.town` (`'3d'`, `'2d'`, or unset). The row shows only where the 3D town can draw at all (`MAX.overworld.can3d()`), so a browser without WebGL sees the same Settings as before.
- **Too slow? It folds flat.** While the town is unset (nobody picked), `slow.js` watches the time between frames: smoothed over 40 ms (under 25 a second) for about 3 s in a row, and the town folds to 2D for good (`settings.town = '2d'`). Max says so once, in a bubble: the computer was huffing and puffing, and Settings, then Town brings 3D back. Somebody who picks 3D in Settings keeps it, slow or not. Stalls (a screen change, a hidden tab) and the first half second after one do not count. In WebKit's software GL in the container, with other tests running, the town drew 23 frames a second and folded; the 2D street drew 35.
- **Mouse and tests.** Plates and people get click areas at their projected positions, and a ground click is unprojected onto the street. `MAX.overworld.screenOf(x, y, h)` gives the screen point of a street point (identity in 2D), and `MAX.overworld.groundOf(sx, sy)` goes the other way. `tools/e2e.mjs` clicks through `screenOf`, so it works on either renderer. `MAX.overworld.three` is true while the 3D town draws.

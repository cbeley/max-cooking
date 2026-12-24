# FIVE STOVE STREET, the overworld (MAX-126)
Client, 2026-12-16: *"an over-world... go to the big world to get to the mini world, maybe chat up some people on the way to the next level."* And story mode must *"not drag"*.

## What it is
The map screen is one street on one screen: the five kitchens in a row (diner, noodle house, taqueria, Nonna's house under the volcano, a rocket). In front of each kitchen, two plates on the pavement are shifts 1 and 2; the front door is the boss. Max walks the pavement, the street and the park below it. Code: `src/ui/overworld/`: `walk.js` where things are and how Max moves (no drawing, no DOM); `index.js` the street's state, people, actions and input (no drawing); `street.js` draws it in 2D from `MAX.overworld.model`; `art.js` the pictures. A 3D renderer (MAX-142) replaces only the drawing: set `MAX.overworld.renderer = (c, model) => ...`, read the model, and call its actions (`goNext`, `goStop`, `goPerson`, `go`, `act`). It replaces `SCREENS.map`, so everything other files hang on the map (the goal strip, the friends counter, the music) still works.

## Fast players: one key
- **ENTER / SPACE / pad A** anywhere: Max runs to the next shift by himself and it starts. The run never takes more than 0.85 s, whatever the distance; ENTER again skips the rest of it. From the results, the next shift is two presses away, as before.
- On a plate (walked there by hand): ENTER cooks that shift. A locked plate wobbles and says what to clear first.
- Coming back from a shift, Max stands *beside* the plate he played, never on it, so ENTER always means "next".
- **Tab** or the LIST button: the old card list, for anybody who would rather pick from a list. **Esc / pad B**: title.

## Slow players: walk about
- Arrows / WASD / stick / D-pad walk. Mouse: click the ground to walk there, a plate to go and cook it, a person to go and talk.
- Help is always on: a bouncing arrow over the next plate (or over the friend who is in the way), a signpost in the park pointing at the next shift (a click on it is the auto-walk), and a key prompt over Max's head that says what ENTER will do.

## People in the street
Any file can add people: `MAX.overworld.people.push(() => person | [persons] | null)`, person `{ id, who, x, y, block, say, badge, fn, lines, shade }`.
- **In the way** (`block: true`, at `MAX.overworld.inTheWay()`): the dare (Encora, between 1-2 and the first boss) and the mini-games (Brenda after 2-1, Nonna after her boss). They used to pop up on the map; now the auto-walk bumps into them and their screen opens. Somebody who walks round them by hand skips them, which is fine: none of it is needed to finish the story.
- **In the park** (`MAX.overworld.inThePark(k)`): a friend with a full heart (pink heart badge) or somebody new (two eyes in a crate); walking into them opens the same word screen as the FRIENDS counter. The friends who will sit at the counter for the next shift hang about too and say one of their chat lines when bumped.
- Passers-by (the kitchen's customers) stroll the park and say something silly when bumped. Everybody pops out of a produce crate.
- Left alone for five seconds, Max flips a pancake. Higher each time. In 2-player the second chef tags along behind.

## Rules
No sim change. Bots and the attract mode never meet anybody (the people functions check `silent()`). Reduced motion stops the bobbing, puffs and speed lines.

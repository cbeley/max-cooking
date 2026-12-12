# Agent 6 handoff: stations, people, scenery, audio
State: all four files pass `node --check`; all five contact sheets and index.html load with no console errors. Nothing is half-done or backed out.

## Done
- `js/art/stations.js`: 13 types x 5 world skins, cached statics, live flames/bubbles/steam. `A.blaze(c,t,scale)` is the fire overlay, `A.extinguisher(c)` the prop.
- `js/art/people.js`: 4 chefs, 16 customers, 5 bosses, `A.goldenTaco(c,{t})`. Green customers and the robot keep their base colour when angry (`hot()`).
- `js/art/scenery.js`: 5 floors, 5 backdrops + `title`, 52 icon names. Keeps about two worlds of cached layers.
- `js/audio/audio.js`: buses, compressor + soft clip, mute/volume, 63 SFX, 6 loops (5 cookers + fire), event wiring, forwards to `MAX.music`. No music in it.

## IDs
- Stations: counter board crate pan pot grill fryer oven plates pass trash extinguisher belt (`MAX.art.stationTypes`)
- Station options: `o.l`/`o.r === false` draws an end cap on that side; `o.empty`/`o.taken` empties the extinguisher stand.
- Chefs 0-3: Max, Rosa, Baron, Bandit (`MAX.art.chefNames`, `chefColors`). Held item is expected at y=-114.
- Customers (`MAX.art.customerIds`): grandma robot alien punk astronaut knight cat wizard critic yeti pirate vampire octopus cactus frog ghost
- Bosses, floors, backdrops: diner neon inferno volcano orbit; backdrop also `title`
- Icons: star starEmpty heart clock fire=flame coin knife dash plate lock pan pot grill fryer oven chopped throw=throwArm extinguisher music sound mute crown skull snail magnet boot clover bolt=lightning hand trophy chopboard belt robotArm shield book gear play pause gamepad keyboard water thermo max combo boss home
- UI SFX: ui_move ui_ok ui_back whoosh card star count ready go stamp cheer. Full list: `MAX.audio.names()`. Unknown names are ignored.

## Measured (headless Chromium in the sandbox, 1600x900, boss shifts, 2 players)
- Full `MAX.draw()`: diner 4.1 ms, neon 5.9, inferno 6.0, orbit 4.9, volcano 15.4.
- Volcano is unexplained: every layer was slower in that run (floor 2.2 ms vs 0.3-0.6), and its art alone measured like the others earlier (backdrop 0.9 ms, stations 1.1). Possibly machine noise; not re-run.
- Earlier runs gave 15-20 ms in all worlds, but FX were never updated there. I assume leftover particles; not proven.
- Audio, rendered offline one sound at a time: none silent, all peaks below 0.95. A 9-sound stack peaked at 0.86.

## Remaining, in priority order
1. Re-measure volcano frame time, ideally on a real Mac.
2. Listen to the SFX and balance them against the music.
3. Check the end caps in game: render.js line 65 now sets `so.l`/`so.r`, but I have not looked at the result.
4. Optional: `people.js: A.chef` chop pose in side view covers part of the face.

## Known issues
- Screen shake showed stale pixels at the canvas edge. `scenery.js: A.backdrop` now fills 70px of bleed; not re-checked in game.
- At `so.*` undefined, counter runs have no side outline (by design).
- The boss is clipped to y<262 by the engine, so the orbit boss's top hat is cut off at the top of the screen.

## Not verified
- Nobody has listened to any sound: audio is only measured (peak, RMS). Loops following real cookers, panning and the taco event sounds in play are untested.
- Seen only on contact sheets or test renders: goldenTaco, station fire (`blaze`) not viewed at all, dash lines after their last fix, boss hurt/low-hp poses, most angry customers, mid-mood (impatient) and eating faces not viewed at all.
- Seen by me in game stills: diner, neon, volcano, orbit. Inferno only on sheets (the manager reports approving all five live).
- Not tested in Safari or Firefox, or at other pixel ratios.

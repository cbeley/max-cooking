# MAX COOKING — design bible & contracts
**Pitch:** Arcade kitchen chaos (Overcooked energy) where greed is the mechanic. Food goes GOOD → PERFECT → **MAX!!!** → ON FIRE.
The later you pull it, the more you score. Everything is loud, juicy, fast, funny. Solo or 2P local co-op.

## Hard rules
- Must run by double-clicking `index.html` (file://) on a Mac, offline. So the built `index.html` is **one file with one classic script: no fetch(), no CDN, no separate asset files.** Source files in `src/` are ES modules. All art is procedural Canvas 2D; audio is WebAudio synthesis plus a small pack of CC0 instrument recordings embedded as text (`src/audio/samples.js`, under 2 MB for now, see `docs/CREDITS.md`; MAX-131 and MAX-130 make them load later and cost less).
- One global: `window.MAX`. Every file is an IIFE in strict mode attaching to it. Load order is in `src/app/main.js`; `index.html` is built from it.
- **Only edit files you own.** Need a change elsewhere? Message the owner/manager (SendMessage). Never `git commit`.
- 60fps on a laptop. No per-frame allocation storms, no `shadowBlur`/`filter` in per-frame drawing (fine inside cached sprites).
- No real brands or copyrighted characters.

## World
Logical canvas 1600x900 (letterboxed, DPR aware). Origin top-left.
- y 0–130: HUD strip (order tickets). y 130–260: dining side: customers stand behind the pass.
- Kitchen grid: 16 cols × 8 rows of 80px tiles, origin (160, 260). Margins left/right are scenery + meters.
- 3/4 top-down: things are drawn anchored at their feet/footprint and y-sorted; sprites may overhang upward.

## Campaign: 5 worlds × 3 shifts (3rd = boss), plus Endless
| # | id | name | vibe | gimmick |
|---|---|---|---|---|
|1|diner|Max's Diner|chrome, checkerboard, sunset|none (teaches)|
|2|neon|Neon Noodle Alley|rain, neon, night|`conveyor` belts move items and chefs|
|3|inferno|Taqueria Inferno|desert, papel picado, lava cracks|`flare`: cookers randomly surge to double speed|
|4|volcano|Nonna's Volcano|marble, vines, volcano|`quake`: shakes slide loose items around|
|5|orbit|Orbital Bistro|space station, starfield|`lowgrav`: floaty movement, huge throws|
Shifts ~120–150s. 1–3 stars by score. Between shifts choose 1 of 3 upgrades (roguelite drafting).

## Core loop
Grab ingredient from crate → (chop) → (cook) → plate → serve at pass before patience runs out.
- **GRAB** takes/places/combines; holding then releasing GRAB while carrying **throws** (charge for range). Thrown food lands in free stations, onto plates, or on the floor; another chef can catch. Throwing a finished plate through the pass = TRICK SHOT bonus.
- **ACTION** chops (mash/hold; rhythm hits give crits) and extinguishes fires when holding the extinguisher.
- **DASH** quick burst; bumps the other chef.
- **MAX** (meter full): ~8s MAX MODE: chops are instant, cookers fast and cap at MAX without burning, score x2, screen goes nuts.
- Cook progress `p`: <1 raw/cooking; 1–1.35 `good`; 1.35–1.6 `perfect`; 1.6–1.78 `max`; beyond = `burnt` + fire that spreads. Upgrades may widen the windows.
- Combo: consecutive correct serves without a lost customer/wrong dish raises multiplier x1..x5+.
- Bosses: giant customer with an appetite bar; dishes deal damage by quality; it attacks the kitchen with telegraphed moves.

Controls — P1: WASD, Space grab/throw, E action, LShift dash, Q MAX. P2: arrows, Enter grab, `/` action, RShift dash, `.` MAX. Solo: both sets control P1. Gamepads: A grab, X action, B dash, Y MAX. Esc/P pause, M mute.

## Data contract (Agent 2 owns `src/content/food.js`, `src/content/flavor.js`)
State = steps joined by dots: `'raw'`, `'chopped'`, `'grill'`, `'chopped.pan'`. Steps: `chopped` (board), and cookers `pan`,`pot`,`grill`,`fryer`,`oven`. Max one cook step, always last.
```js
MAX.INGREDIENTS = { beef:{ id, name, color:'#hex', states:['raw','grill', ...] /* every legal state, only ones recipes need + path to them */,
                    artist:'A'|'B', look:'one line art direction incl. how each state looks' }, ... }   // 24 total, 12 per artist
MAX.RECIPES = { smash:{ id, name, world:'diner', tier:1..3, parts:['bun.raw','beef.grill'] /* 2–5, unique */, price:40..200,
                 time:45..90 /* patience secs */, look:'art direction for the plated dish', blurb:'funny one-liner', fact:'real researched fact' }, ... }
                 // 5 per world =25 (tier1 x2, tier2 x2, tier3 x1) + 1 boss `legendary:true` per world = 30
MAX.FLAVOR = { orders:[], happy:[], max:[], angry:[], burnt:[], tips:[], bosses:{diner:{name,title,intro,taunts:[],defeat}, ...}, newspaper:[], ranks:[] }
```
Each world uses ≤8 ingredients so its crates fit. No two recipes may share an identical part set.

## Art contract (`src/art/core.js` is the manager's; read it)
Draw functions are called with ctx translated to the anchor. Register with:
```js
MAX.art.food.<ing>  = (ctx, state, o) => {}   // centred at 0,0 in a 100×100 box, transparent bg, no plate
MAX.art.dish.<rec>  = (ctx, o) => {}          // centred at 0,0 in a 120×120 box, INCLUDING plate/bowl/tray
MAX.art.station.<type> = (ctx, o) => {}       // 80×80 footprint centred at 0,0; may overhang up to y=-90. o:{t,world,p,active,fire,ing}
MAX.art.chef(ctx, o)                          // feet at 0,0, ~110 tall. o:{t,id:0..3,dir:'up'|'down'|'left'|'right',walk:phase,carry:bool,act:0..1,dash:bool,max:bool,sad:bool}
MAX.art.customer.<id>(ctx, o)                 // feet at 0,0, ~120 tall. o:{t,mood:0..1 (1 happy),eat:0..1,angry:bool}
MAX.art.boss.<world>(ctx, o)                  // base at 0,0, ~240 tall × 320 wide. o:{t,hp:0..1,attack:0..1,hurt:0..1,eat:0..1}
MAX.art.floor(ctx, world)  /* 1280×640 at 0,0, cached */   MAX.art.backdrop(ctx, world, t) /* full 1600×900 behind all, incl. dining side */
MAX.art.icon.<name>(ctx)                      // 64×64 centred
```
Style: chunky "sticker" look: thick dark-plum outline `MAX.art.OUT` (~4px at 100 box), saturated flats, one soft shade + one hard highlight, light from top-left. Must read at 48px. Helpers in core.js.
Engine calls only the wrappers `MAX.drawFood/drawDish/drawStation/...`, which cache and fall back safely if art is missing.

Station types: `crate` (o.ing shown on it), `counter`, `board`, `pan`, `pot`, `grill`, `fryer`, `oven`, `plates`, `pass`, `trash`, `extinguisher`, `belt` (o.dir).

## Engine API (Agent 1 owns `src/sim/*`, `src/render/render.js`, `src/app/{input,boot}.js`)
```js
MAX.game = { mode:'title'|'play'|'pause'|'results'|..., shift, world, chefs[], stations[], items[], customers[], boss, score, combo, meter /*0..1*/, maxT, timeLeft, players }
MAX.startShift({world:0..4, shift:0..2, players:1|2, endless:bool, upgrades:[ids]}); MAX.update(dt); MAX.render(ctx);   // update must work headless with fixed dt
MAX.input = { p:[{x,y,grab,action,dash,max}, ...], override:null|fn }    // bot plugs into override
MAX.on(evt, fn) / MAX.emit(evt, data)
```
Events: `grab drop throw catch chop chopdone cookstart cookstage{stage,x,y} pull{q,x,y} burnt fire extinguish plate serve{q,score,combo,trick,x,y} wrong customer_in customer_lost combo{n} combobreak maxready maxstart maxend boss_in boss_hit boss_attack{kind} boss_defeat boss_hungry{n} reorder{n} difficulty gimmick{kind} tick{left} shiftstart shiftend{stars,score,stats} step dash bump`
All positional events carry logical x,y. FX, UI and audio react **only** to events and read-only `MAX.game`.

## FX/UI (Agent 7 owns `src/ui/*`, `src/render/fx.js`, `src/content/upgrades.js`, `src/app/bot.js`), Audio (Agent 6 owns `src/audio/*`)
```js
MAX.fx = { update(dt), drawUnder(ctx), drawOver(ctx), shake(n), hitstop(sec), burst(kind,x,y,o), text(str,x,y,o), timeScale }
MAX.ui = { update(dt), draw(ctx), show(screen, data), onPointer(type,x,y), onKey(code) }  // screens: title, world map, how-to, recipe cookbook, upgrade draft, results, pause, settings
MAX.UPGRADES = { id:{id,name,desc,icon,rarity,max, apply(mods)} }   // mutates `mods` (engine defines defaults in src/sim/mods.js, Agent 7 may ask for more)
MAX.save = { get(k), set(k,v) }  // localStorage guarded
MAX.audio = { unlock(), sfx(name,o), music(track|null), setIntensity(0..1), setMax(bool), mute(bool), volume(kind,v) }
MAX.bot  // src/app/bot.js: plays via MAX.input.override; attract mode on title + `?bot=1`; used for QA
```

## Testing
`node tools/shot.mjs <page> <out.png> [--w 1600 --h 900 --wait 800 --eval "js"]` screenshots through headless Chromium and prints console errors (exit 1 on any). `tools/sheet.html?set=food-A|food-B|dish|station|people|floor|icon` renders contact sheets. LOOK at your screenshots with Read, critique, and iterate.

## Audio split (supersedes the audio notes above)
- **Agent 6, `src/audio/audio.js`**: AudioContext, buses (`sfx`, `music` → master compressor → out), volumes/mute, unlock, all SFX and cooker loops, and the public `MAX.audio` object. It holds **no music**: `music/setIntensity/setMax` forward to `MAX.music` if present. On unlock it calls `MAX.music.init(audioCtx, musicBusNode)`.
- **Agent 8, `src/audio/music.js`**: `MAX.music = { init(ctx, dest), play(track|null), setIntensity(0..1), setMax(bool), stinger(name), beat, bpm, renderOffline(track, seconds, o) }`, all safe no-ops before init. `beat` is the running beat position as heard now (float).
- Tracks: `title`, `map`, `diner`, `neon`, `inferno`, `volcano`, `orbit`, `boss` (o.world flavours it), `results`.
- Agent 8 also owns the **music director** in music.js: it listens to `MAX.on` events and `MAX.game` and decides track, intensity, MAX MODE, stingers, filters and ducking by itself. UI and engine do not need to call it, except that UI calls `MAX.audio.music('title'|'map'|'results')` for its screens.
- Visuals may read `MAX.music.beat` so things bob in time; guard for absence.

## For everyone: difficulty (client: "people amazing at games, people terrible at games, they gotta enjoy this HARD")
`startShift({difficulty:'story'|'chill'|'cook'|'max'})`, default `chill` (a new save offers `story` first), mirrored at `MAX.game.difficulty`. Shown and changeable on the title, the map, the pause menu, the settings and the results; stars and unlocks are shared by all modes. Never called easy, never shaming.
| | story "Here for the story" (MAX-116) | chill "Just vibes" | cook "The real deal" | max "Bring pain" |
|---|---|---|---|---|
| losing | **impossible**, as chill | **impossible**: a finished shift is worth at least 1 star, customers sigh and order again, bosses have no clock and endless closes when you close it | possible | possible |
| patience | x2.6 | x1.7 | x1; in normal shifts of world 1 x0.55 more, easing to none by world 5 (MAX-061) | x0.8, and the same world-1 rush as cook |
| seconds at GOOD / PERFECT / MAX | x0.7 / x0.7 / x9: very slow burning | x0.7 / x0.7 / x4.5: MAX comes sooner and waits for you | x1 | x0.85 |
| fire | as chill | never spreads, dies out by itself | normal | spreads faster |
| boss appetite | x0.45, no legendary dish; hungrier from 25 s on, every 10 s, +35% a bite: fed in about a minute | x0.6; from 60 s on it gets hungrier every 25 s and each bite counts 25% more | x1 | x1.25 |
| being hit | you keep what you carry | you keep what you carry | you drop it | you drop it |
| score | x1 | x1 | x1 | x1.5, and a 3-star clear earns a crown for that shift |
| star goals (MAX-083) | three dishes | the level's | the level's | 1st as the level; 2nd x1.5; 3rd x1.5 x what an expert MAX run scores there (`MAX3` in sim.js); 2nd and 3rd +3% per upgrade carried, at most +30% |
| warnings | none | none | a customer at half patience says so, once | as cook |
| shift | 60 s (bosses: until fed), at most 2 orders at once, tier 1-2 dishes only, recipes unlock in proportion; meter fills x2 and MAX MODE fires by itself; arrows always on | as the level | as the level | as the level |

These stack with upgrades. `MAX.setDifficulty(id)` changes a running shift, but only to an easier mode; a harder one waits for the next shift (so a crown cannot be had by switching late). Losing on cook or max offers RETRY and TAKE IT EASIER (chill at once; a boss stays as full as it was).

**Help arrows** (`MAX.nextStep(i)` in `src/sim/guide.js`) are on at full strength in every mode, shift, boss and endless until the player turns off `settings.arrows`. One next thing per chef, in plain words, never somewhere that cannot be reached. `tests/unit/arrows.test.js` has a lost player who does only what the arrow says, up to 1.5 s late, and must finish the campaign.

**Targets (solo, no upgrades), measured with three bot skill profiles:** novice on chill never fails anything. Average on cook: the boss targets already set. Expert (pulls at MAX, uses dash, throws and MAX MODE) on max: wins but is stretched, 3 stars in fewer than half of shifts.

## TACO TIME
Once per normal shift (from 1-2 on), at a random moment in the middle half, a **golden taco** flies across the kitchen for ~7s on a wobbling path. Touch it, or hit it with a throw, and it is TACO TIME: 10s of x2 score (stacks with MAX MODE), taco confetti, mariachi-flavoured musical takeover. Missing it costs nothing. Not during bosses or the last 15s.
`MAX.game.taco = null | {x,y,life}`, `MAX.game.tacoTime = secondsLeft`. Events: `taco_in{x,y}`, `taco_catch{x,y}`, `taco_miss`, `taco_end`. Art: `MAX.art.goldenTaco(ctx,{t})`, ~80px, centred.

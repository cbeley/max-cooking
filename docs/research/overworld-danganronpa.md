# Overworld research: how Danganronpa presents exploration, and an original version for MAX COOKING
Researched 2026-12-24. Client ask: "a cool Danganronpa style overworld ... 3D rendering with nice 2D style sprites in the crazy quirky way that Danganronpa does."

**Rules for this document.** It studies *techniques* (flat cutouts in 3D, pop-up sets, a crosshair that pokes things, a cheeky mascot, loud text). It copies no character, art, UI layout, name or asset. Everything in section 5 is original to MAX COOKING.

**Evidence labels.** [E] = stated by a source I read. [S] = stated only in a search-result excerpt of a page I could not open (see "Source limits"). [O] = my opinion or inference. Nothing here comes from watching footage: YouTube and the fan wiki were not available, so visual details are only as good as the written reviews. Treat [O] items as hypotheses for the artist and UI engineer to test.

## 0. Source limits (read first)
- The fetcher returned HTTP 403 for almost every review site. For those I only have the quotes inside web-search excerpts, marked [S].
- **Blocked or refused, not read:** danganronpa.fandom.com and youtube.com (blocked by the sandbox as the brief said; I did not retry them); twinfinite.net, hardcoregaming101.net, rpgfan.com, siliconera.com, destructoid.com, strategywiki.org, godisageek.com, animenewsnetwork.com, kotaku.com, wegotthiscovered.com, spike-chunsoft.com, giantbomb.com, nintendolife.com, gizmodo.com, cgmagonline.com, tcrf.net, threejs.org (all 403 on fetch). Readable: en.wikipedia.org, gamedeveloper.com, pcgamer.com (headline only), store.steampowered.com.
- **Retry after the client approved the network (2026-12-24):** danganronpa.fandom.com still failed (HTTP 402 through the fetcher, 403 through curl). youtube.com answers, but only as a script-driven page: a search gave video titles and chapter names, no descriptions, no transcripts and no way to see frames, so it added no evidence about the look. twinfinite.net and hardcoregaming101.net still return 403 (curl on hardcoregaming101 gave a redirect and no readable body). So the [S] excerpts above stay unverified. A person watching a gameplay video is the only way to settle section 2's open questions.
- **Not confirmed anywhere I could read:** "2D side-scrolling hallway sections" in the first game or V3. What I found: Goodbye Despair (2) uses a side-scrolling island map (below). I found nothing describing side-scrolling hallways in V3. Do not build on that premise without footage.

## 1. Camera and movement
**Free roam ("School Life").**
- First-person exploration of the school, more areas opening as the story advances. A crosshair is moved in a room to start conversations or inspect the environment; inspecting certain objects yields Monokuma Coins, spent at a capsule machine for presents. [E] https://en.wikipedia.org/wiki/Danganronpa:_Trigger_Happy_Havoc
- Rooms: one review says corridors are a classic first-person dungeon-crawl walk, but on entering a room the game switches to a fixed camera showing a panoramic view that can be tilted. [S] https://destructoid.com/?p=166620 (via search excerpt, "Review: Danganronpa: Trigger Happy Havoc")
- V3: BGR says free-roam segments are all first person, and you talk to someone by walking up and pressing a button; GameGrin calls the investigation sections "more restricted (and slightly hand-holdy)". [S] https://www.bgr.com/entertainment/danganronpa-v3-killing-harmony-review/ , https://gamegrin.com/reviews/danganronpa-v3-killing-harmony-review
- Two modes of the same loop: *Daily Life* (dating-sim style chat, bond with classmates, Free Time with gifts) and *Deadly Life* (a crime scene is found, you search for evidence; evidence and testimony are stored in the e-Handbook, which also saves). [E] Wikipedia THH link above.
- Freedom is deliberately small: corridors and fixed-camera rooms, locked doors that open with the story. [O, inferred from the above]

**Map and travel.**
- Map lets you jump between floors at will, unless a story scene is in a hallway; the same review praises the investigation for "no pixel hunting or needless backtracking". [S] https://strategywiki.org (THH pages; search excerpt). The map cannot be opened during class trials. [S] https://tcrf.net/Danganronpa:_Trigger_Happy_Havoc
- Goodbye Despair (2): island resort, "five separate, smaller islands" joined by a hub; one review describes walking as side-scrolling around a circular path; ferry between islands; a fast-travel option on the map exists. [S] https://www.godisageek.com/2014/09/danganronpa-2-goodbye-despair-review , https://magicgameworld.com/?p=13150 . Fast travel is limited to map squares, not anywhere. [S] https://twinfinite.net/guides/danganronpa-1-2-reload-fast-travel-how-to/ (excerpt about the 1.2 Reload release).
- The 2012 side-scrolling map travel was widely disliked: Spike Chunsoft's 2026 remaster (Danganronpa 2x2) adds a 3D world map you can run across freely or instantly travel from, viewable in first person. [S] https://www.spike-chunsoft.com/?p=9980 , https://gizmodo.com/danganronpa-2x2-slayhem-release-date-2000781253 ("universally hated" is Gizmodo's wording as relayed by search); PC Gamer, 5 July 2026, confirms the 3D map and delay to 2027, no detail. [E headline] https://www.pcgamer.com/games/visual-novel/danganronpa-2x2-remaster-will-include-a-slayhem-alternate-story-mode-with-20-percent-more-content-and-a-3d-world-map-but-its-been-delayed-to-2027/
- **Lesson for us [O]:** even the source's own makers replaced the slow, indirect map with "run free OR jump straight there". We already ship that (one-key auto-walk). Keep it.

## 2. The 2D-in-3D look
- The series' technique is called "2.5D Motion Graphics": 2D character and item art blended into a 3D explorable environment; pop-art, bright, pink blood contrasting dark content; designs meant to be distinct. [E] Wikipedia THH link.
- "Cardboard cutout characters allow the camera to move around in three dimensions while keeping the same 2D character portraits, eliminating the need for potentially janky polygonal models"; rooms are "assembled from scratch every time you enter them, walls folded in like paper and furniture plopped in like doll toys". [S] https://www.hardcoregaming101.net/danganronpa/amp/ (quoted by search).
- "Character models look like paper cut-outs placed on a 3D backdrop." [S] https://godisageek.com/2014/02/danganronpa-trigger-happy-havoc-review/
- Sprites stay completely flat and do not animate even when you walk right past them, "a little off-putting at first". [S] https://superjumpmagazine.com/danganronpa-decadence-dying-to-survive-school and a review noting "they don't animate at all". The environments were called "nothing special" by one critic. [S] https://giantbomb.com/wiki/Games/Danganronpa_Trigger_Happy_Havoc
- Executions "translate the preexisting pop-up style to a more detailed manner"; the later spin-off Ultra Despair Girls kept cardboard visuals only for executions and cutscenes. [S] https://www.rpgsite.net/review/4506-danganronpa-another-episode-ultra-despair-girls-review
- Palette and tone: the "psycho pop" brief (gruesome horror with pop flair), fluorescent pink blood; Kodaka said pop art was deliberate, otherwise it would be "a normal game" among horror games, and gave the series its own category. [E] https://www.gamedeveloper.com/design/murder-school-crafting-i-danganronpa-i-to-surprise-players (13 March 2015); hide (X Japan) cited as influence on pink blood. [E] Wikipedia THH. Siliconera relays him wanting the design "completely opposite" to a ghastly accident. [S] https://www.siliconera.com/dangan-rompa-interview-discuses-character-design-and-battle-royale/
- Open questions I could not source (hence [O]): exact billboard maths, lighting (my guess: flat-lit sets, no real shadows), texture roughness, typography. Look at screenshots before the artist copies a recipe, and then do our own.

## 3. What makes it feel crazy and quirky
- **The mascot is the quirk engine.** Monokuma is gamemaster, announces rules and motives, interrupts to taunt, and presents the executions as spectacle. Design brief was contradiction (half white/half black, cute vs cruel). [E] https://en.wikipedia.org/wiki/Monokuma . Kodaka: Monokuma became "an author-expression vehicle", lines written as "what the player would say". [E] gamedeveloper link above. Role only: a cheerful voice that breaks the fourth wall and keeps tone loud.
- **Tone contrast** is the whole joke: pop surface, grim substance. We only need the first half. [O]
- **Music:** composer Masafumi Takada; mostly electronic with jazz, avant-garde jazz, rock, trip hop, chiptune; he says "Exploration music should burn itself into your brain" while trial music "emphasizes rhythms, with voice samples to build the hype"; every character theme gets a distinct hook; setting-specific moods (claustrophobic for game 1, tropical for 2, more jazz for V3). [E] https://en.wikipedia.org/wiki/Music_of_the_Danganronpa_series . Takeaway [O]: catchy exploration loop, one hook per character.
- **Screen-filling text, camera swoops, cut-ins, zooms:** I found no sourced analysis of these. Reviewers do describe trials as shooting-themed with red crosshairs on statements and mixed with the cutout art. [S] https://www.cgmagonline.com/2015/02/03/danganronpas-cartoon-drama-problem/ Everything below in the proposal about them is [O], built from general pop-art motion-graphics practice, not a Danganronpa recipe.

## 4. Pacing: how it avoids dragging, and where it does
- Fixed-camera rooms and small hotspot lists keep inspection quick; no pixel hunting claimed. [S] strategywiki excerpt above.
- Where it drags, critics say so: Free Time is "unnecessary filler" (Twinfinite), the wander/open-doors loop "defines the experience" (Kotaku), most play is "examining items and talking to classmates" with a "hideously drawn out" running time (RPGSite), flow "weaker and more diluted" (Game Informer). [S] https://twinfinite.net/ps4/danganronpa-v3-killing-harmony-review , https://kotaku.com/danganronpa-v3-killing-harmony-the-kotaku-review-1818658841 , https://rpgsite.net/review/6084-danganronpa-v3-killing-harmony-review , https://gameinformer.com/games/danganronpa_v3_killing_harmony/b/playstation4/archive/2017/09/19/danganronpa-v3-killing-harmony-review-game-informer
- **For our client who hates dragging [O]:** copy the look, not the loop. Our overworld must stay optional, short, and skippable. Social chats should be one tap, jokes should be instant, nothing should block ENTER.

## 5. Proposal: "FIVE STOVE STREET: PAPER TOWN" (original)
**One-line pitch.** The street becomes a paper-standee diorama you walk through in first person (or the existing third-person Max cam, switchable), with poke-the-world jokes and "find the missing ingredient" micro-cases, narrated by our own loud mascot. ENTER still means "next shift" at any moment.

**Our look, not theirs.** Warm diner chrome and sunset colours, not hot pink and black: tomato red, mustard, mint, teal, cream, plum outlines (matches DESIGN.md "sticker" look). Flat cutout people with a white die-cut rim and a cardboard edge (already in the 3D town). Halftone dots and tape-and-staples, like a cookbook scrapbook, instead of horror pop. Our "blood" equivalent is ketchup: a bright, harmless splat colour used for hits and wows. No bears with a half-black face; the mascot is below.

**Camera and movement.**
- Default stays the current chase camera (MAX-142). Add a "FIRST-PERSON" toggle (Settings > Town, or a key): eye height at Max, mouse look limited to about 60 degrees left/right so it is not a shooter, arrows/WASD walk, click-to-walk still works.
- Rooms as standees: a kitchen is entered by walking into its door; the door folds open, the camera dollies through and the room "unfolds" (walls swing up from flat over about 0.4 s). Leaving folds it back. Total transition under 0.7 s, skippable by any key.
- Hallway sections: a straight 2D-ish run (diner counter to back door) drawn in 3D with fixed side camera, so the player gets the "scrolling strip" feel in places where free roam would only add walking. Optional; short.

**Examine cursor ("the poke").** A fork-shaped cursor over the 3D view. Hover highlights props with a wobble; click pokes. Each poke returns a joke line, a sound and a tiny animation; about 1 in 6 drops a coin-sized bonus (taco coins feed the existing friends/cosmetics, not the sim). Cap the jokes at one line each so it never drags. Keyboard/pad: a reticle in the screen centre; A/ENTER hold-less poke, nearest highlighted prop first (autocomplete aim for people who dislike aiming).

**Find-the-ingredient moments ("MISSING SPICE").** Before a boss or at the story's turns, a short 20-45 s optional case: the mascot says what is missing, and 3-6 pokeable props contain the clue. Rewards: a pop-up card, a stamp, a free upgrade reroll or similar small perk. Skip button always visible; the auto-walk and ENTER still launch the next shift immediately and mark the case "unsolved, no penalty". No effect on the sim or stars, like the existing optional mini-games.

**Mascot interjections.** Our own original character from existing cast: **Encora** (goddess) drops in from above with a pop-up banner to announce shifts, react to pokes, and heckle slow players kindly. Role only like the source: loud announcer, fourth-wall jokes, rule-breaker. Voice via existing text-and-SFX, not new assets. Never longer than 2 s.

**Typography and SFX words.** Big comic-style sound-effect words ("SIZZLE!", "KA-CHUNK!") that spring up out of the street at poke points and fly toward the camera, heavy plum outline, tilted, halftone shadow; drawn as billboard textures from the same procedural text drawer used by `MAX.fx.text`. Reduced motion: static and shorter.

**Transitions between areas.** "Pop-up book" fold/unfold, curtain-peel, a quick whip-pan with a paper-whoosh. The existing swoop (MAX-142) becomes the "open book" intro.

**Cut-ins and zooms.** One dramatic zoom per important beat (door to a boss, a friend with a full heart): a 0.5 s dolly with a speed-line burst and a held cutout portrait, never during walking input, always interrupted by any key.

**Music.** One catchy exploration loop per district with a distinct hook per friend, as Takada's approach suggests [E link above]; one jazzy vamp for investigation moments. Works through `MAX.music` track selection; the director already switches on `MAX.audio.music('map')`.

**Hooks into the codebase (existing, from docs/overworld.md).**
- `MAX.overworld.renderer = (c, model) => ...` already replaces drawing; `src/ui/overworld3d/` keeps the model, people, keys and auto-walk. All new features sit in new small modules there: e.g. `fp.js` (first-person camera), `poke.js` (cursor, prop table), `cases.js` (find-the-ingredient), `typo.js` (SFX words), `mascot.js`.
- Pokeable props are ordinary overworld people (`MAX.overworld.people.push(...)` with `lines`), as the district props (`props.js` `POKE`) already are. Cases use `block: false` entries so the existing auto-walk does not bump into them.
- Click areas via `MAX.overworld.screenOf` / `groundOf`; bots and attract mode must still skip all of it (`silent()` check) and headless tests still get 2D.
- Keep `ENTER` / `SPACE` / pad A: next shift, in at most 0.85 s, even from first-person, even in a case, even mid-transition (cancel the transition).
- The slow-frame fallback in `slow.js` stays: first-person and fancy transitions turn off before the whole town folds to 2D (add a step "simple transitions" first).

**What we deliberately do not take.** Their characters, designs, UI shapes, names, executions-as-spectacle, murder framing, black/white bear. Our mascot stays Encora/Max.

## 6. Tech notes (hand-written WebGL, one file, no big libraries)
- **Flat cutouts:** a textured quad. For a standee that rotates only around the vertical axis (cylindrical billboard), build the model matrix with the camera's yaw and keep Y up; this is what keeps a cutout upright when the camera tilts. Spherical (fully camera-facing) billboards fit particles and SFX words. Sources on the basics: a billboard is a textured plane that always faces the camera (https://blenderartists.org/t/2d-billboard-sprites-in-a-3d-environment/571938) and Paper Mario is listed as a user of the technique (https://giantbomb.com/wiki/Concepts/Billboarding), so a spin on talk is a normal trick. [S] I could not read the three.js manual page; the shader-side math is standard, so the engineer should check it themselves.
- **We already have it:** `gl.js` has one shader, flat meshes, textured quads (docs/overworld.md, about 43 KB for the whole 3D town), drawn at 0.8 resolution into a separate canvas. Adding first-person is a camera change, not a renderer change.
- **Pop-up folds** are cheap: a hinge per wall panel; animate the rotation angle with an overshoot spring. No skinning needed.
- **Poke highlight:** render a second pass of the hovered prop in a flat bright colour, or just scale 1.06 and draw an outline quad behind (no stencil needed). Picking: the same ray-from-click `groundOf` gives the street plane; for props use circle/box tests in screen space around `screenOf` points. [O]
- **Text and SFX words:** draw once into an offscreen Canvas 2D, upload as a texture, reuse (game rule: no `shadowBlur`/`filter` per frame, fine in cached sprites per DESIGN.md).
- **Perf on a MacBook:** the scene is a few hundred flat quads and a handful of textures, far below what WebGL on Apple GPUs can draw [O]; the only cost risk is fill-rate from big overdraw and many tinted alpha quads, so keep standees tight-cropped, at most about 40 visible, and keep the 0.8 resolution scale plus the existing 25 fps auto-fold. In the container, software GL ran 23 fps (docs/overworld.md), so anything new must cost nothing there or sit behind the same fold. Nothing in this document is measured.
- **Reduced motion:** no swoops, folds or speed lines; text pops without flight.
- **Safari** is low priority per STUDIO.md; no WebGL2-only features anyway.

## 7. Ranked recommendations
1. **Add the "poke" cursor and jokes on district props** (S effort, biggest quirk per line of code; reuses `POKE`/people). This is the clearest taste of "examine" without new tech.
2. **Pop-up transition when entering a kitchen/door** (M): fold-open walls and a short dolly, always skippable, never longer than 0.7 s; ENTER still goes to the next shift at once.
3. **Encora as announcer/heckler** (S/M, writer + UI): short banner pop-ups on shift start, big pokes, and slow-walking. One liners, never blocking.
4. **SFX word pop-ups from pokes and arrivals** (S, artist/UI): comic words in our palette.
5. **Optional first-person camera toggle** (M): default stays the chase camera since it is easier for clumsy players; first person is a setting. Limit look range.
6. **MISSING SPICE find-the-ingredient mini-cases** (M/L, writer + UI): 3 per world, 20-45 s, skippable, reward cosmetic only.
7. **One district exploration loop with per-friend hooks** (audio) and a small jazz vamp for cases (M).
8. **Screenshot homework before art is locked** (S): someone with video access (the client) should collect 8-10 public screenshots only for our *feel*, and we write our own palette and shapes.
Do NOT do: a map that makes people walk long; mandatory cases; side-scrolling hallways everywhere (the original makers replaced theirs in the 2026 remaster).

## 8. What is unverified
- Whether V3 or the first game has side-scrolling hallway sections (not found).
- How the games do lighting, billboard facing, camera cuts, and text effects (no technical source readable).
- Anything about the 2x2 world map beyond its existence (unreleased; the sources are announcements).
- Every [S] item is a search-excerpt quote of a page I could not open.

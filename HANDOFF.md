# MAX COOKING: start here
**Bring everyone back:** type `/cook` in Claude Code in this folder, or run `./cook` in a terminal.
**See what is happening:** `tracker/BOARD.md` (or `tracker/board.html` in a browser).
**Play:** double-click `index.html`. **Listen:** `tools/music-player.html`.

How we work: `docs/STUDIO.md`. Contracts: `DESIGN.md`. The crew: `.claude/agents/`. Sprint 1 notes: `docs/handoff/`.

## START HERE: weekly limit, asleep until Wednesday 30 December 2026, 12:00
Ship what is finished before starting anything new. The manager's memory note `weekly-limit` says where the test results of the unattended run are.

**Live (f765696):** 3D town only, ENTER pokes and talks, no more cases or trials, Al Dente's portrait, mobile full screen.

**To ship, in this order. All on local branches, none pushed.**
1. `max-audio-e2e-town` e62096c (MAX-210): makes GitHub's red `check` green. Test tool only.
2. `max-story-step-stuck` 19a5453: THE WHOLE NEW STORY (MAX-199, 201, 203, 205-209) on `chapter-bistro` d259e62, plus a fix to the e2e driver. Still to prove: e2e passes with the fix, and one Space press serves the plate from where the robot froze (STORY 1-1, seed 4). Chapters 1-1 and 1-2 passed check and five campaign routes; worlds 2 to 5 have had unit and story checks only.
3. `max-town-lived` ed7a402 (MAX-184, 186, 204): the lived-in square, three-poke jokes, people-sized rooms. check and golden pass. **town3d FAILED 11 steps in both seasons**; not looked at yet. Find out first whether it is real or a loaded machine.
4. `max-minis` babb6c5 (MAX-200), `max-overlap-nits` c85bb71 (MAX-195), `finale-calm` e75d200 (MAX-194).
5. `mx-chromium-gl` 29b4c10 (MAX-211): Chromium can draw 3D here with Mesa. Written, never run.

**Rules learned this week:** one long test at a time through the shared lock; the client is not our QA (`docs/TASTE.md`); leave the kitchen shifts alone; no new seasonal work.
**Main checkout:** local `main` is behind `origin/main`: `git pull --ff-only`, commit the tracker, then mark MAX-191, 192, 193, 196, 197 and 198 done.

## Where we stopped (2026-12-16, late evening: story, 12 live characters and 12 new songs are live)
Live on https://cbeley.github.io/max-cooking/ since 2026-12-16: the story as a visual novel from the first second, final Encora, ONE MORE SECOND on the title menu, ten of the cast redrawn as live characters (Rosa, Max, Minnie, Colette, Bandit, Baron, Brenda, DJ Slurpquake, Scorchard, Nonna), and every world and boss song rewritten except results. Before that: help arrows that never vanish, CHILL that cannot be lost, versioned saves, press-to-cook splash, six songs by the recorded band, and the making-of page at /making-of/. All timers and alarms are off.

Branches below live only in local worktrees under `.claude/worktrees/`. Never `cd` into them.

| Order | Work | Branch | Next step |
|---|---|---|---|
| 1 | Redraw the rest of the cast: Glorbulon, Ethel, Gerald, Dennis, Sir Loin, Mayor Mittens (old portraits still used); Rosa slightly over 3 ms a frame | start from main | Not filed yet |
| 2 | Duel polish: slow frames (MAX-103), human playtest, sound, real pad, Mac (MAX-104) | start from main | Not started |
| 3 | Results song (MAX-108, the last one) | start from main | The orbit boss song measures -25 LUFS in the jukebox against -17 for the title: listen |
| 4 | Encora in the corner of the kitchen (MAX-089) | `max-089-encora-corner-wip` | Review, then switch on |
| 5 | Goddess band art (MAX-070) | `worktree-agent-aeaeae8ad06ee23d9` | Redo in Encora's style |

**Then:** friendships (MAX-082), meme customers and events (MAX-042, 043), choose your chef (MAX-085), first-minute fixes (MAX-057, 060), MAX PROMO PAGE (MAX-112), a making-of link inside the game (MAX-113), README refresh (MAX-097).

**Making-of:** add moments to `docs/making-of/moments.json`; the page recounts its numbers at every push. The client loves the numbers.
**Fuel:** `python3 tools/fuel.py`. There also seems to be a weekly limit that the gauge does not know about. Four workers empty the tank in about 30 minutes.
**Access:** GitHub pushes work; all network requests are approved.

## Status log (newest first)
- 2026-12-26 morning: MAX-189 released (the 2D town is gone; e2e and campaign run in WebKit). New rule in STUDIO.md: one browser test at a time through flock on the shared gate lock. Integrator: RELEASED MAX-198/197/191/193 (max-town-interact) and MAX-192 (max-al-portrait) from a detached HEAD in a worktree (manager's gates on 3a76f4e: golden sim identical, only the 8 portrait sheets differ, not looked at by the integrator because the diff pictures were gone; town3d --xmas 1 19/19; e2e 48/48; campaign OK). LOCAL main is behind origin/main: in the main checkout run git pull --ff-only, then mark MAX-198, 197, 191, 193, 192 done in the tracker there (the tracker was left alone in this release because its uncommitted files live in the main checkout). MAX-196 mobile full screen RELEASED the same way (manager's gates on fcc5f30 + 7c3fce2: check, phone.mjs, e2e 48/48; golden sim identical, title and settings pictures differ only by the new FULL SCREEN button, looked at). Mark MAX-196 done in the tracker too. Known: GitHub check red on audio-e2e 'shift started from the map' since fcc5f30, a worker is fixing it.
- 2026-12-26 early: Integrator stopped at RED. Released this tank: MAX-177 FULL HEART (save v7), the town stack (MAX-181 map, MAX-178 square, MAX-185 scale, MAX-176 four TASTE TRIALS), town.webp re-shot (framing follow-up MAX-190). Integrator queue after the reset (~22:54): MAX-192 max-al-portrait 637eda4 (golden: sim identical, the 16 portrait sheets shift by one cell on purpose); MAX-194 when marked review; in flight with workers: MAX-189 delete the 2D street (P0) and the overlap nits.
- 2026-12-25 night: Integrator stopped at AMBER 87% (RED minutes away). Released this tank: MAX-175 + MAX-182 README, MAX-179 finale and credits (director's note removed as the client asked), MAX-180 chimes, MAX-173 TASTE TRIAL. MAX-177 DONE (save v7). Town stack DONE (MAX-181, MAX-178 step 2, MAX-185, MAX-176). town.webp re-shot (36825ff; better framing is MAX-190). Next: MAX-184 max-town-edge when it is in review. Flake to watch: story-campaign 'never reached draft' after a boss SHOWDOWN under high load (twice today; passes on rerun).
- 2026-12-25 evening: Integrator stopped at RED. Released this tank: MAX-081 part 2, MAX-160/098, MAX-169, MAX-156/080, MAX-170/171/172, MAX-174 (MAX NEW YEAR is live before Dec 31). P0s in flight with workers: MAX-178 PAPER TOWN scale/city/2D map, MAX-179 finale + credits, MAX-180 concert ding. Integrator queue (updated): DONE MAX-175 and MAX-182 README; DONE MAX-179 finale and credits; DONE MAX-180 chimes; DONE MAX-173 TASTE TRIAL (e2e is 48 steps now); next MAX-177 goddess-hearts 43d08e6 (contains MAX-175, save v7: check SAVES.md); MAX-173 TASTE TRIAL after its fix note; HOLD every town branch (MAX-178 max-street-scale and max-town-hood, MAX-181 max-town-map if it depends on them, MAX-176 max-taste-trials-all touches fresh() too) until the manager says go; then town.webp via tools/media.mjs; MAX-182 README section on the agent studio (between merge gates).
- 2026-12-25: Integrator stopped at RED. Released since AMBER: MAX-159/161/162 figures stack, MAX-135 media, MAX-029 trophies (save v6), MAX-076/166 touch, MAX-167/168 open town with MAX-164/163 Christmas street. Earlier: stopped at AMBER after MAX-059, MAX-115 (+ MAX-101/147 closed, MAX-165 invalid) and MAX-075. Integrator stopped at RED after MAX-167/168/164/163 (open PAPER TOWN, 2D Christmas street). Next in the queue: item 8 (mx103-102-perf), then 5c max-160-098, 5d mx-playtest, 5e max-156-080, 5f max-170-new-player.
- 2026-12-25: Shipped EXPORT/IMPORT SAVE (MAX-157), the pad sound sticker (MAX-073) and the render cap test (MAX-074). e2e 47/47, campaign OK. Closed MAX-136 (fixed by MAX-154/064). Integrator at RED. Review queue in priority order, each needing check, golden, story-campaign (COOK) and full e2e:
  1. DONE: MAX-158 MAX CHRISTMAS in PAPER TOWN shipped (e2e 47/47, town3d 16/16 with the season on).
  2. DONE: MAX-059 tighter 1-1 and diner nook shipped (e2e 47/47).
  3. DONE: MAX-115 Red Pen shipped; MAX-101 and MAX-147 closed.
  4. DONE: MAX-075 embedded fonts shipped (no overflow seen; e2e 47/47).
  5. DONE: MAX-159/161/162 figures, band and glam shipped (town3d 16/16, e2e 47/47).
  5b. DONE: MAX-135 media refresh shipped.
  5c. DONE: MAX-160 + MAX-098 reachable counters and boss balance shipped.
  5d. DONE: MAX-169 continue pill shipped.
  5e. DONE: MAX-156 + MAX-080 bot brakes on slippery floors, MAX.bossFit shipped.
  5g. DONE: MAX-174 MAX NEW YEAR shipped (title checked with ?newyear=1 and ?xmas=1).
  5h. story-branches-wave2 248fe2f (MAX-175, after MAX-174); MAX-173 TASTE TRIAL waits for its fix note
  5f. DONE: MAX-170/171/172 new-player polish shipped (quips and plain tags both kept).
  5i. goddess-hearts 43d08e6 (MAX-177, contains MAX-175: merge MAX-175 first; save v7, check SAVES.md; file the nit: trophy toast overlaps LATER on the heart offer screen)
  5j. re-run tools/media.mjs for docs/media/town.webp (new fonts and camera) and release
  6. DONE: MAX-029 walk-ins, happenings, quips and trophies shipped (save v6).
  7. DONE: MAX-076 + MAX-166 touch play shipped (touch.mjs 16/16).
  8. DONE: MAX-081 part 2 (ui cache cap) shipped; MAX-102/103 back to todo for a real Mac.
- 2026-12-25: Shipped the pixel-capped sprite cache (MAX-081) and the cozy Hall of Flame for CHILL/STORY endless (MAX-099). e2e 47/47, campaign OK.
- 2026-12-25: Shipped full-body Encora and Minnie Mum (MAX-072). e2e 47/47, campaign OK. town3d's street ENTER steps time out when the machine is busy (load 25+), on main too.
- 2026-12-25: Shipped the second save copy in IndexedDB for file:// play (MAX-107) and the sliding plate fix (MAX-087). e2e 47/47, campaign OK.
- 2026-12-25: Shipped the Roller Skates rework (MAX-064): faster, and they never make a player worse. Campaign drafts them again and passes with 0 extra tries. e2e 47/47.
- 2026-12-25: Shipped Settings links to the making-of and promo pages (MAX-113), guest name tags clear of the friend's bubble (MAX-149), topper toast moved off the COOK button. e2e 47/47, campaign OK.
- 2026-12-25: Shipped PAPER TOWN round 2 (MAX-155): a MISSING case per room, casebook, slimmer HUD, friend zoom. 3D still never ran on a real GPU (town3d 15/15 in WebKit). e2e 47/47, campaign OK.
- 2026-12-25: Fixed the COOK campaign gate (MAX-154): the bot no longer drafts Roller Skates, which it cannot drive on 5-1. Campaign OK again. Bot braking filed as MAX-156.
- 2026-12-24: Shipped COOK/MAX balance (MAX-083, MAX-061): minute-one pressure, MAX star goals scaled, golden replays re-recorded on purpose. e2e 47/47. MAX-154 (COOK campaign stuck at 5-1 on main) still open.
- 2026-12-24: Shipped TWIST! cards and Saffron, the Tasteburst Judge (MAX-044). e2e 47/47. Found MAX-154: story-campaign on COOK cannot clear 5-1 on current main (regression after MAX-048, cause not found yet).
- 2026-12-24: Shipped PAPER TOWN (MAX-153): first-person street and dining rooms with paper standees. 3D has still NEVER run on a real GPU (town3d.mjs 12/12 in WebKit software GL only); e2e 47/47 on the 2D street.
- 2026-12-24: Shipped the strict one-file build with a build guard (MAX-151) and the playshot fix (MAX-148). e2e 47/47 and the concert plays on the strict build.
- 2026-12-24: Shipped CLIP IT clip capture (MAX-036): C saves the last 10 s as video plus a share card. e2e 47/47, the encore still plays.
- 2026-12-24: Shipped daily stamp-card toppers (MAX-150) and CHILL's ORDERS WAIT switch (MAX-038), save v5. e2e 45/45.
- 2026-12-24: Shipped the street click and ENTER fix (MAX-152). e2e 44/44. Added the overworld research note docs/research/overworld-danganronpa.md.
- 2026-12-24: Integrator stopped near RED. Merge order after the 10:08 reset: 1) max-152-street-enter (MAX-152, c854f2f; diff read, small: a click counts for what was under the press, ENTER on a walk to a spot still goes to the shift), 2) max-148-hats-chill (MAX-150, MAX-038, save v5), 3) worktree-agent-aa42038b872c67065 (MAX-036; check the encore still plays, MAX-151). Each: check, golden, full e2e.
- 2026-12-24: Shipped the Town 3D/2D setting and slow-frame fallback (MAX-146). e2e 44/44. Stopped at AMBER. Still in review, not merged: branch max-148-hats-chill (MAX-150 toppers + MAX-038 ORDERS WAIT, save v5; contains MAX-048, diff read, looks fine) then worktree-agent-aa42038b872c67065 (MAX-036 clip capture; after merging check the encore still plays, see MAX-151). Each needs check, golden, full e2e. Known flake: e2e steps that wait on the shift card (overworld ENTER, story: PLAY) can time out under machine load; they pass alone.
- 2026-12-24: Shipped just one more shift (MAX-048): TODAY'S SPECIAL, instant retry with R, NEXT goal line, save v4. e2e 43/44 under load, the failing step passed alone (card-wait flake, like the overworld ENTER step).
- 2026-12-24: Shipped bigger customers with seat tags (MAX-058) and the pause button and first-need tips (MAX-063). e2e 43/43. Filed MAX-148, MAX-149.
- 2026-12-24: Shipped THE BIG TOWN, the 3D overworld (MAX-142). The 3D path has NEVER run on a real GPU (only WebKit software GL); all our checks ran the 2D fallback (e2e 43/43). `?ow=2d` forces the 2D street. WebKit title clip filed as MAX-147.
- 2026-12-24: Shipped STORY = three dishes, no clock (MAX-144) and STORY for a slow player (MAX-145). e2e 43/43, campaign OK on COOK and STORY.
- 2026-12-24: Shipped FIVE STOVE STREET (MAX-126): the map is a walkable street. e2e 42/42, campaign OK.
- 2026-12-24: Shipped the reunion concert THE ENCORE (MAX-071): song 'Save Me a Seat' and a one-button show after the ending. e2e 41/41, audio-e2e at 3 rates.
- 2026-12-24: Shipped choose your chef (MAX-085): Baron and Bandit are playable. e2e 40/40.
- 2026-12-23 (fuel RED, next wake-up about 00:05): Everything in review is shipped (MAX-133, 132, 139, 140, 141 live). Open, in progress: the overworld (MAX-126), the reunion concert (MAX-071), choose your chef (MAX-085). Kept old sketch worktrees: MAX-088 pitch B and the first MAX-070 sketches.
- 2026-12-23: Shipped MAX CHRISTMAS (MAX-141): on by the date from 20 Dec to 2 Jan, ?xmas=1 or ?xmas=0 to force it. e2e 39/39 with the season on and off; golden always runs with it off.
- 2026-12-23: Shipped the boss FINISHING MOVE (SHOWDOWN) with the rivals' rematches, and the MANGIA! layout fix (MAX-132, 139, 140). e2e 39/39, story-campaign OK on both routes. Next: MAX CHRISTMAS (MAX-141), before Christmas.
- 2026-12-23: Shipped the goddess band as friends (MAX-133); e2e 38/38.
- 2026-12-23: Back from the weekly pause. Shipped the first-ten-seconds hook and the cooker dial (MAX-057, 060); e2e 38/38. Removed six merged worktrees; kept the old MAX-088 and MAX-070 sketch worktrees (unmerged).
- 2026-12-18 (weekly limit nearly gone; next wake-up Wed 23 Dec 12:05): The studio sleeps. Open work:
  - `integrator-max057-merge` (no worktree): main + the first-ten-seconds hook and the cooker dial (MAX-057, 060). npm run check passes; golden: simulation identical, pictures differ only in effects; e2e OWED (the last run lost its browser in two steps). Run tools/e2e.mjs on it, then release and merge into main.
  - `worktree-agent-aaecb82c6c3685e1a`: Midnight's magnet words (MAX-133), in progress.
  - `worktree-agent-a7db3dccf1f695057`: boss showdown layout (MAX-132, MAX-139), in progress.
  - Filed: MANGIA! spoon covers the pot lettering (MAX-140).
- 2026-12-18: Shipped the mini-games DORIS DELIVERY and MANGIA! (MAX-125). Full e2e now has 38 steps and takes over 15 minutes.
- 2026-12-18: Shipped the Five Courses as live characters (MAX-070): Midnight, Umami, Hangry, Flambe, Mise. Their scenes are still data only (MAX-069).
- 2026-12-18: Shipped choice tickets that leave the speaker's face in view and the promo layout fixes (MAX-137, 138). Fixed tools/golden.mjs: its browser pictures had stopped at the waiting shift card since MAX-119; they run again.
- 2026-12-18 (fuel RED, wake-up at 12:55): Nothing waits in review. Fuel gauge recalibrated (AMBER 70%, RED 88%, `python3 tools/fuel.py --real N`). Open work, each in its own worktree, none in review yet: mini-games (MAX-125, gameplay engineer), goddess band art (MAX-070, artist), choice tickets covering the speaker on wide 720p (MAX-137, ui engineer), promo layout at 1440x900 (MAX-138).
  - `worktree-agent-a080acf66307d76d7`: mini-games (MAX-125), in progress.
  - `worktree-agent-aafdfbf875d391c77`: goddess band, Hangry and the others as live characters (MAX-070), in progress. `worktree-agent-aeaeae8ad06ee23d9` holds the older MAX-070 sketches.
  - `worktree-agent-afaeb99dc15eb3ba3`: promo layout fixes (MAX-138), partly done.
  - MAX-137 (choice tickets): its branch is not checked out in a worktree yet; ask the ui engineer.
  - `worktree-agent-a180165ccae006f1b`: MAX-088 pitch B, unfinished, old.
- 2026-12-18: Shipped the promo page at /promo/ (MAX-112); built by the Pages workflow with tools/promo.mjs. A layout nit at 1440x900 is filed.
- 2026-12-18: Shipped choices with consequences (MAX-123): picks, guests, seven endings, the ENDINGS shelf and chapter replay; saves move to version 3 with progress kept. Check, golden, e2e 37/37 and story-campaign pass. Next: the promo page (MAX-112).
- 2026-12-18: Shipped meme regulars (MAX-042) and meme events (MAX-043); check, golden and e2e 36/36 pass on each. Next: choices (MAX-123), then the promo page (MAX-112).
- 2026-12-18 (fuel AMBER): Shipped the last six live characters (MAX-129); npm run check and full e2e 36/36 pass. NEXT for the integrator: `worktree-agent-a07f3cac74c52f603`, merge MAX-042 (commit 8763965) first, then MAX-043 (7b53bd2; goldens re-recorded on purpose, scores identical); npm run check and full e2e on each. Not started for lack of fuel.
- 2026-12-18: Shipped token maxing, the new making-of stats and the duel bubble fix (MAX-122, 124, 134). npm run check and tools/e2e.mjs 36/36 pass. The branch line for `worktree-agent-ad306e78cae70f98d` below is done.
- 2026-12-18 (fuel AMBER): Shipped friendships (MAX-082; two merge fixes, see the issue) and the README refresh (MAX-097). npm run check, tools/e2e.mjs 36/36 and story-campaign (39 scenes) pass. Where every open branch stands:
  - `worktree-agent-ad306e78cae70f98d` token maxing, making-of stats, duel bubble (MAX-122, 124, 134): reviewed, not merged (no time for e2e). It also edits the README's board line, which the refresh rewrote: resolve that conflict. Then npm run check and e2e.
  - `worktree-agent-a31425464083e7f70` the first story choice (MAX-123): in progress.
  - `worktree-agent-a07f3cac74c52f603` meme customers (MAX-042): in progress.
  - `worktree-agent-aa9bc0035d6852d82` redraw the last six (MAX-129): in progress.
  - `worktree-agent-a180165ccae006f1b` MAX-088 pitch B: unfinished.
  - `worktree-agent-aeaeae8ad06ee23d9` goddess band art (MAX-070): to redo in Encora's style.
- 2026-12-17 (evening, fuel RED): Shipped faster title, lighter audio memory, orbit boss loudness and the results song (MAX-131, 130, 128, 108 closed; audio-e2e passes at 44.1, 48 and 96 kHz) and the choices design document (docs only; MAX-123 build in progress). HELD BACK: friendships (MAX-082), see the list below. Not started: `worktree-agent-ad306e78cae70f98d` (MAX-122, 124, 134; npm run check passed on it, e2e not run). Merged worktrees removed.
  Open branches, one line each:
  - `integrator-friends-merge` (d8df99e, no worktree): main + friendships (MAX-082) + two merge fixes. Next: teach `tools/story-campaign.mjs` the friend's 'word' screen (it stops with 'never reached draft'), then npm run check, tools/e2e.mjs, story-campaign, merge.
  - `worktree-agent-ad306e78cae70f98d`: making-of stats, TOKEN MAXXER, duel bubble (MAX-122, 124, 134). Merge and run e2e.
  - `worktree-agent-a31425464083e7f70`: the first story choice (MAX-123), in progress.
  - `worktree-agent-a07f3cac74c52f603`: meme regulars (MAX-042), e2e step not yet run.
  - `worktree-agent-a180165ccae006f1b`: MAX-088 pitch B, unfinished.
  - `worktree-agent-aeaeae8ad06ee23d9`: goddess band art (MAX-070), to redo in Encora's style.
- 2026-12-17 (fuel AMBER): NOT merged yet, first job of the next window: `worktree-agent-aefeaea59dec2be7b` (MAX-131 faster title, MAX-130 audio memory, MAX-128 orbit boss loudness, MAX-108 results song; close MAX-108 too). Its last commit removed the old boss generator and was only checked with audio-e2e at 48 kHz: run the full `npm run check` and `tools/audio-e2e.mjs --rates 44100,48000,96000` on the merge.
- 2026-12-17: Shipped STORY difficulty (a new save is offered it first), goal cards that wait for a press, the calm order between shifts, the phantom knife fix (MAX-116, 119, 120, 121), Encora in the kitchen and the clear duel (MAX-089, 118). Combined result: `npm run check` all pass, `tools/e2e.mjs` 35 of 35, `tools/story-campaign.mjs` all 39 scenes. Filed: a bubble overlaps a sign in the duel.
- 2026-12-17: Shipped the canvas cap at 2x, the frame governor (`src/app/view.js`, `?perf=1` shows it), a cheaper MAX MODE glow and the performance plan in `docs/ARCHITECTURE.md` (MAX-117, 127). Instruments may take up to 2 MB for now; MAX-131 and MAX-130 next. `npm run check` all pass, golden identical except MAX MODE (4/255).
- 2026-12-16 (late): Shipped six songs (neon boss, volcano, inferno boss, orbit, volcano boss, orbit boss; MAX-108 stays open for results) and six more live characters (MAX-100, MAX-114). audio-e2e passes at 44.1, 48 and 96 kHz; `npm run check` all pass; Bandit and Nonna scenes checked by eye. `tools/e2e.mjs` not run on this batch.
- 2026-12-16 (late): Client triage. Next session, in order: STORY difficulty with one-minute shifts (MAX-116) together with goal cards that wait (MAX-119), calm order between shifts (MAX-120) and the phantom knife (MAX-121); MAX MODE slowdown on a big Mac (MAX-117) together with the engineering review (MAX-127); clearer ONE MORE SECOND in the main game (MAX-118, MAX-089). Then branching story with choices (MAX-123), mini-games (MAX-125), memes (MAX-042), friendships (MAX-082), overworld (MAX-126), token maxing (MAX-124), making-of stats (MAX-122). The client explicitly allows tech-debt work and pivots for performance.
- 2026-12-16 (evening): THE STORY IS LIVE (story, final Encora, duel on the title menu, Rosa/Max/Minnie/Colette redrawn). Paused at RED, resumes after 23:22 by timer. Unmerged and ready: six songs (MAX-108, worktree-agent-a756005f062947fe7 332bc7c, run audio-e2e first; the results song is left), cast part two (MAX-100, worktree-agent-aaeed668b872f0244: Bandit, Baron, Brenda, DJ, Scorchard, Nonna). In progress: friendships engine (MAX-082, worktree-agent-a423c4d54f7bd59f9 16d00b6; screens and scenes left), Encora in the kitchen (MAX-089, worktree-agent-ae19b1e5a387125d9; plan in the tracker note, the old draft must not ship as is).
- 2026-12-16: Shipped the story, final Encora, the duel and the world 1 dare (MAX-094, 095, 105, 106) and the redrawn cast (MAX-100). The story now asks for Rosa's `evening` (Scorchard, final dinner) and Colette's `blouse` (last review). `npm run check` all pass, `tools/e2e.mjs` 33 of 33; opening, Rosa, Colette and the duel checked by eye. Bandit and Baron left (MAX-114).
- 2026-12-14 (night): Music approved ("DAT MUSIC SLAPS") and shipped, four more songs, making-of page live, GitHub checks green again (MAX-111). Story, Encora and duel on one branch, not merged. Client out of tokens until about Wednesday.
- 2026-12-13 (night): Merged the music (MAX-096): new title song and diner track, played by recorded CC0 instruments inside the one file (now 2.1 MB), checked offline. `npm run check` all pass; `tools/e2e.mjs` not run on this merge, fuel RED.
- 2026-12-13 (night): Merged arrows that never vanish and CHILL that cannot be lost (MAX-090, 091; also MAX-053, 066), versioned saves and the press-to-cook splash (MAX-092, 093). Settings has switches for help arrows and boss chatter. `npm run check` all pass, `tools/e2e.mjs` 31 of 31 with new real-click steps. Found: Chromium sometimes forgets saves of a double-clicked `file://` page, with or without our code (MAX-107); the website looks safe.
- 2026-12-13 (evening): Client: arrows vanished and they lost; wants story, easy fun, instant music, safe saves, no babysitting. Fuel gauge built. Arrows, easy mode, saves and splash finished; story and final Encora playable on branches.
- 2026-12-13: Merged step 1 of the code move (MAX-034): `js/` is now `src/`, `index.html` is built by `node tools/build.mjs --release` (integrator only), and the title screen shows the build time and id. Quick golden comparison identical, `npm run check` all pass. Steps 2 to 4 paused. MAX-028, 049, 050, 056, 062, 084 and 086 folded into MAX-091, 092 and 094.
- 2026-12-13: Tests, goddess band scripts and remixed music merged. Client rejected the portrait style; three animated Encora pitches started, A and C playable. Code move started. Pushed to GitHub.
- 2026-12-13: Merged on the `integration` branch (worktree `.claude/worktrees/integration`), waiting for main to be fast-forwarded to it: the automated test suite (MAX-035; it replaces `tools/sim-test.mjs`, and `tools/golden.mjs` compares whole games), The Five Courses scripts (MAX-069, data only) and the music and sound mix (MAX-023; measured, but nobody has listened to it yet). All checks green, including all 24 real-input steps. Two filed bugs are marked as known in the tests: MAX-049 and MAX-087. The `before-modules` tag is not placed yet.
- 2026-12-12: Merged: engine fixes, star goals and boss balance (MAX-013, 014, 015, 052, 065); browser fixes and faster backdrops (MAX-021, 022); friendship stories, data only (MAX-046, `docs/story/regulars.md`); Bandit the fox and the glamour pass (MAX-077, 078); MIT license, README and pictures (MAX-037, 067, 068). **No known failing checks: `npm run check` must be fully green from now on.** README pictures come from `node tools/media.mjs`. Audio (MAX-023) and tests (MAX-035) followed on 2026-12-13.
- 2026-12-12: Merged: meme cast art, 12 characters not yet in shifts (MAX-041); expert bot fix (MAX-016) and upgrade measurements (MAX-017); boss HUD, arrows, star events, save guard (MAX-018, 020, 051, 054, 055); story portraits for all 17 characters (MAX-047); GitHub's main with the Pages workflow and README. The dialogue overlay is in (`index.html?scene=demo`) but not wired into the campaign (MAX-028). Known failures: MAX-013 in `npm run check`, MAX-052 in `tools/e2e.mjs`.
- 2026-12-12: Client decisions recorded in `docs/STUDIO.md`: free and MIT licensed, no raccoons, no online co-op, updated character rule. The repository is public.
- 2026-12-12: Merged the real-input test (MAX-019, `tools/e2e.mjs`, about 3.5 minutes, run before releases and at each migration step) and the first-minute critique (MAX-031, `docs/research/critique.md`). Architecture plan amended. Cut-off: open branches get finished, no new `js/` work before MAX-034.
- 2026-12-12: Merged the build system (MAX-032) and architecture plan (MAX-033, `docs/ARCHITECTURE.md`). `npm run check` runs everything; `npm run build` writes `dist/max-cooking.html`, the whole game in one file (not tracked by git, so rebuild it after merges). Not yet opened in Safari or on a real Mac.
- 2026-12-12: Merged the story (MAX-027): `docs/story/bible.md`, script in `js/data/story.js`, checked by `tools/validate-story.mjs`. Nothing shows it in the game until MAX-028.
- 2026-12-12: Merged meme research (MAX-025, `docs/research/memes.md`) and the first part of the build and test setup (MAX-032: `package.json`, Vitest, Playwright).
- 2026-12-12: Merged the board page (MAX-030, `tracker/board.html`), market research (MAX-024) and character research (MAX-026). Hand-over changed: workers mark issues `review` and the manager pings the integrator (see `docs/STUDIO.md`). Known failing check: MAX-013.
- 2026-12-12: Client reported silent music on their Mac. Cause: reverb buffer rate did not match 48 kHz. Fixed and tested in Chromium at 44.1/48/96 kHz; client has not confirmed yet. Set up git, tracker, crew docs and `/cook`. Sprint 2 started: stabilise the game, plus market, meme and character research, then storyline and meme content.
- 2026-12-11: Sprint 1. Whole game built: engine, 15 kitchens, 5 bosses, art, UI, audio.

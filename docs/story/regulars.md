# The Regulars: friendship (MAX-046)
Cook for the cast, hear their stories. The words and all numbers live in `js/data/bonds.js` (format at the top of the file). Read it as a play: `node tools/validate-bonds.mjs --print all`, or `--print rosa`.
**Built in MAX-082:** rules in `src/sim/bonds.js` (`MAX.bonds`), screens in `src/ui/friends.js`, tests in `tests/unit/bonds.test.js`, pace at bot speed with `node tools/friends-pace.mjs`. After a shift the order is results, campaign scene, "X wants a word" (LISTEN or LATER), the heart scene and its gift, then the upgrades.

## The promise
- Every finished shift moves three friendship bars, win or lose.
- No daily chores, no timers, no loss for being away, no random pulls, nothing to buy, nothing that can be missed. Points never go down.
- Nobody has to read anything. Scenes are offered, never forced, and can be replayed.

## How it plays
1. **Save a seat.** The counter has 3 seats. On the shift card the player picks one friend for the SAVED seat (default: the last pick, first time Encora). Two more drop in by themselves.
2. **Cook as usual.** Plates count for all three seats, whoever ordered them.
3. **Catch the hint.** The favourite is secret. The friend's hint ("Noodles. Cheese. Stop.") shows beside their seat. Serve the right dish and they notice: a special line and a one-time bonus. The dishes they like are always listed, so nobody is stuck.
4. **A heart fills.** "Rosa wants a word" glows on the results screen and the map. One press plays the scene and gives the reward.

**Who drops in.** Only friends who have joined, are not away, have hearts left, are not waiting for the story, and have a dish on tonight's menu. First drop-in: the one closest to the next heart. Second: the one with the fewest points. Ties go by order in the file. If nobody fits, ignore the menu rule.

## The numbers (`MAX.BOND_RULES`)
| What | Points, for each seated friend |
|---|---|
| The shift ends, win or lose | +2 |
| A plate of a dish they like | +1 |
| A plate of their favourite | +2 |
| Any plate served at MAX | +1 extra, whatever the dish |
| Most from plates in one shift | 8 |
| First time their favourite is served while they are seated | +3, once ever, not capped |

| Heart | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Total points | 6 | 16 | 30 | 50 | 75 |
| Reward | Recipe note | Title | **Perk** | Outfit | Photo |

Worst case, a friend who likes nothing on the menu still gets +2 a shift, so the bar always moves. Same points on every difficulty. Two players share one set of friendships.

**Checked with bots.** Serve logs of the three QA bots (novice on chill, average on cook, expert on max; solo, no upgrades, 3 seeds per campaign shift and 2 per Endless kitchen) were replayed through these rules. It assumes every shift is cleared first time.
- A seated friend earns 5.0 (novice) to 6.7 (expert) points per campaign shift.
- 20 to 26 of the 65 scenes open during the 15 campaign shifts, and the rest in 12 to 17 Endless runs.
- The longest wait for a new scene was two sittings with nothing. The novice gets 3 hearts from the very first shift. The expert bot gets none there, because it is slow on MAX, then 3 in the second.

People are not bots. Watch real players before trusting the last two hearts.

## The band (MAX-133)
The Five Courses (Midnight, Umami, Hangry, Flambe, Mise) are friends too, with the same rules, from `MAX.PANTHEON.bonds` (`src/content/pantheon.js`; design in `pantheon.md`, part 4). The difference: each must be **met** first. After her shift is cleared she knocks ("Somebody new"), her meet scene plays, and only then can she sit, drop in or open a heart. A heart also waits while a band member who speaks in it has not been met. Met means `story.met` in the save, so no new save field. 18 friends, 90 scenes. At bot pace (`tools/friends-pace.mjs`, average on cook) 30 open during the campaign and all 90 by sitting 36.

## With the campaign
Each friend has `joins` (when they can be seated) and each heart has `after` (a spoiler gate). Both name a shift that must be cleared; `''` means from the start.

| Cleared | Who can be seated |
|---|---|
| Nothing yet | Encora, Rosa, Baron, Bandit |
| 1-1 (`0-0`) | Ethel, with Gerald |
| 1-3 (`0-2`) | Brenda |
| 2-1 (`1-0`) | Dennis |
| 2-2 (`1-1`) | Colette |
| 2-3 (`1-2`) | DJ Slurpquake |
| 3-3 (`2-2`) | Scorchard |
| 4-3 (`3-2`) | Nonna |
| 5-3 (`4-2`) | Glorbulon, Minnie |

- **A heart can fill before its gate opens.** Points still count, and the card says "Something is on her mind. Cook on." It opens the moment the gate does.
- **Encora leaves** after 5-1 (`4-0`) and returns after 5-2 (`4-1`). While away she has no seat and no chat, and no scene she speaks in may be started or replayed. Her empty seat shows a plate. If she was the saved seat, ask for another and give it back to her afterwards.
- The fifth heart always waits for the ending, because it says what the ending leaves unsaid.

## With Endless
Same seats and rules. Every 5 waves count as one more shift: another +2, and the plate cap starts again. Endless serves every ordinary dish of its kitchen, so every favourite can be cooked there. Show the friend's face on the kitchens that serve a dish they like. After the ending, Endless is where the last hearts are, which gives it a reason beyond the score.

## Rewards
- **Recipe note:** handwriting on their favourite's cookbook page.
- **Title:** the player may wear one on the results and Endless boards.
- **Perk:** works only while that friend is in the **saved** seat, so one at a time, ever. Choosing company is choosing a playstyle. Each is weaker than a common upgrade or costs something.
- **Outfit:** toggle in the book. `look` is passed to the portrait.
- **Photo:** goes on the fridge door in the cookbook. Thirteen spaces, so the gaps are easy to see.

| Friend | Perk | Effect |
|---|---|---|
| Encora | Blessed Twice | MAX window x1.2, fire spreads x1.4 |
| Rosa | Ring Feet | stun x0.7, grip x1.15 |
| Baron | One Eye Open | extinguishing x1.35, boss warning x1.1 |
| Bandit | Backwards Burglary | speed tips x1.3 |
| Ethel and Gerald | A Helpful Draught | +30 px landing help for throws |
| Brenda | Ten More Miles | +8 s per shift |
| Dennis | He Offered | boards chop themselves, 0.05 a second (about 20 s) |
| Colette | The Red Pen | PERFECT x1.12, GOOD x0.85 (x0.92 vanished in the rounding to 5 on cheap plates, MAX-115) |
| DJ | On The One | 12% chance a chop is a crit |
| Scorchard | Pilot Light | grill and pan x1.15 faster, PERFECT and MAX windows x0.95 |
| Nonna | Stay, Sit | patience x1.08 |
| Glorbulon | WASTE NOT | burnt plates sell at 35% |
| Minnie | No Rush, Dear | GOOD window x1.25, so PERFECT and MAX come later |

These values are **not play-tested**. Run `tools/upgrade-ab.mjs` on each once they are in the game.

## For whoever builds it
**Events needed: all exist already.** `serve {recipe, q}`, `shiftend {endless}` and `wave {n}`. No change to the simulation.
- `serve`: for each seat, add the plate points up to the cap, and check the favourite. Save plate points as they come, so quitting a shift never costs anything.
- `shiftend`: +2 each. Also at every 5th completed wave in Endless, where the cap restarts.
- Ignore both while the bot or attract mode plays.

**Perks need no engine work.** Register each as `MAX.UPGRADES[id]` with `max: 0`, which keeps it out of the draft, and add the saved friend's perk id to `upgrades` when calling `startShift`, in the campaign and in Endless. Do not store it in `run.upgrades`.

**Save:** one new field, `bonds`. The save went to VERSION 2 with `MIGRATE[1]` (docs/SAVES.md). Check the contents on load (whole numbers of 0 or more, known ids).
```js
bonds: {
  pts: {},      // who -> total points, never reduced
  opened: {},   // who -> hearts opened, 0 to 5. Rewards follow from this, so they are not stored
  found: {},    // who -> 1 once the favourite is known
  seat: '',     // last saved seat
  looks: {},    // who -> outfit look being worn
  title: '',    // title id being worn
}
```
Heart `n` is ready when `pts >= hearts[n].need`, its `after` shift has a star (`MAX.progress.stars`), all earlier hearts are opened, and no speaker is away.

**Screens:** seats on the shift card and the Endless card; small portraits with bars on the results; "wants a word" on results and map; a Regulars tab in the cookbook (card, hint or favourite, likes, hearts, replays, outfit and title toggles) with the fridge door.
- Encora puts the boat down for good at `4-1`. If one of her earlier scenes is opened after that, show `happy` in place of `tipsy`, and the apron look.
- Offer one scene at a time. Others wait with a dot in the book. Never start one right after a campaign scene without a press.
- Play scenes with the MAX-028 overlay: the line format is the same.
- `chat`: one random line from a seated friend on the results or the map, not the same one twice running.
- Ethel and Gerald share a seat and a card. Both portraits show. `chat` is spoken by Ethel.

## House rules for new scenes
The bible's rules, plus: each scene reveals something the campaign does not, and ends on its best line. A first heart is a joke, a fifth heart is the truth. Flirting is between grown-ups, at a teen rating, and never aimed at Max, who is 19 and busy. Scorchard is in capitals except when he means it. Bandit is a fox.

**Threads that pay off across friends:** Bandit breaks in at three and Baron says good evening, and Baron is the DJ's three o'clock caller. Dennis's fan, Colette's nine pages and "What can I get you?" are one romance from two sides. Brenda calls Baron Velvet until there is a table for two. Nonna's last scene answers a question the campaign leaves open: why she has Rosa's voice.

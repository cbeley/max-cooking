# CHOICES HAVE CONSEQUENCES (MAX-123)
The blueprint for a branching MAX COOKING: real choices, consequences you can feel, eight endings. Design only. The engine follows this; the words go in `src/content/story.js`. Canon lives in `docs/story/bible.md`; this file never changes the truth about the fire.

Client, 2026-12-16: *"CHOICES HAVE CONSEQUENCES! I want a MAX COOKING GAME WITH A MAX STORY WITH MAX CHOICES!"*

Shift numbers are as the player sees them (1-1 to 5-3). Scene keys count from 0, so shift 1-2 is `0-1` and its scene is `0-1-pre`.

**Must-haves are marked MUST.** Everything else is SHOULD (do it if the session allows) or COULD (later, or never, and nobody cries).

---

## 1. The rules that keep it fun and finishable
1. **Same road, different company.** The five worlds and fifteen shifts never change: you always chase five knobs, feed five bosses and reach the Great Stove. Choices change *who is beside you, who is against you, who orders what, what is said about you, and how it ends.* That keeps the cooking game whole and the writing finishable.
2. **Choices give, they never take.** No option lowers anything. A "wrong" answer just gives to somebody else (Encora instead of Minnie, Bandit instead of Rosa). Nobody is scolded for a choice, ever.
3. **The first option is the canon road.** Option 1 of every choice keeps every line the script has today; it may add one (usually Max saying the ticket). A save that never chooses (old saves, bots, the attract mode) plays today's campaign and reaches the canon ending.
4. **Every ending is reachable on STORY difficulty with no cooking skill.** Endings depend on scene choices. Cooking results add colour and can open a *second* way to something, never the only way (section 6).
5. **Fast.** A choice costs about three seconds. At most one choice per scene (two in the finale). A branch is the ticket line and at most three more, then the scene folds back. No timers, except where a timer is the joke.
6. **Every ending ends at a table.** Even the strangest one. Somebody always asks for seconds.
7. **Max never flirts and is never flirted with.** He is 19 and busy. Flirting is between the grown-ups, at about a teen rating, and Max's choices can *seat them together*.

## 2. Kinds of choice
| Kind | What the player does | Looks like | Example |
|---|---|---|---|
| **SAY** | Picks what Max says | 2 or 3 order tickets on the rail, in Max's voice | "Hey. Are you okay?" |
| **TAG** | Picks who answers. Rosa's word: you tag a crew mate in | Tickets with a portrait each | Baron: "Madam. Allow me." |
| **DO** | Picks an action | Tickets with a verb in capitals | EAT IT (the free biscuit) |
| **BIG** | A boss becomes an ally or a rival, or the plate is set | Gold tickets, a drum roll, then a stamp | Rematch. Breakfast race. |
| **TIMED** | Only where the clock is the joke. A fuse burns; running out is an option with its own funny result | A lit fuse on the rail | The Mayor's pen |
| **COOK** | How you cook a special order decides it | A gold ticket in the shift, with the guest's face | Colette's one-word review |
| **DUEL** | A short mini-game; win, lose or skip each fold back with their own line | The ONE MORE SECOND stage (MAX-132) | Breakfast race with Brenda |

After a choice that matters, a small toast in the corner says who noticed. It is the oldest joke in story games and works without knowing it, because the characters ruin it:
`Encora will remember that. Twice.` `Bandit will deny this ever happened.` `Baron slept through that.` `Dennis saved that. To a folder called HEART.` `The geese will remember that. All of them.` `Minnie Mum noticed. She notices everything.`

**How many (MUST for the counts, the writing is section 7):**
| | Scene choices | BIG | COOK / DUEL | Total |
|---|---|---|---|---|
| World 1, Max's Diner | 6 (geese, Ethel, biscuit, are you okay, Brenda, blessing) | 1 | Minnie's water | 7 |
| World 2, Neon Noodle Alley | 4 (Dennis, Bandit's window, DJ, the radio) | 1 | Colette's word | 5 |
| World 3, Taqueria Inferno | 4 (Sir Loin, the Mayor's pen, Scorchard, the geese) | 1 | | 4 |
| World 4, Nonna's Volcano | 5 (swans, Minnie's warning, Baron, Nonna, bring her home) | 1 | | 5 |
| World 5, Orbital Bistro and finale | 4 (confession, the plate, Glorbulon, what you say to Minnie) | 2 | | 4 |
| **All** | **23** | **6** | **2 + one duel per rival** | **25** |

That is a meaningful choice in every world, a BIG one at every boss, and a small one in about every second scene. The world 1 dose is the biggest on purpose: it teaches that choices are quick, funny and safe.

## 3. Structure: branch and fold
The campaign is a string of **bottlenecks** (each knob) with short branches between them. Most branches are a few lines that fold straight back; their consequences come later as flags that swap single lines. Only three places get whole alternate scenes: the boss's last word when you chose a rival, Encora's return in world 5, and the endings.

```mermaid
flowchart LR
  intro([Intro<br/>C01 geese]) --> w1[World 1<br/>C02 to C04<br/>Minnie's water]
  w1 --> b1{C05 Brenda<br/>ally or rival}
  b1 --> k1((Knob 1<br/>C06 blessing))
  k1 --> w2[World 2<br/>C07 Dennis<br/>K08 Colette<br/>C09 window]
  w2 --> b2{C10 DJ<br/>ally or rival}
  b2 --> k2((Knob 2<br/>C11 the radio))
  k2 --> w3[World 3<br/>C12 Sir Loin<br/>C13 the pen]
  w3 --> b3{C14 Scorchard<br/>ally or rival}
  b3 --> k3((Knob 3<br/>C15 the geese))
  k3 --> w4[World 4<br/>C16 swans<br/>C17 warning<br/>C18 Baron]
  w4 --> b4{C19 Nonna<br/>ally or rival}
  b4 --> k4((Knob 4<br/>C20 bring her home))
  k4 --> conf[4-0-post<br/>C21 Encora confesses<br/>and leaves]
  conf --> plate{C22 THE PLATE<br/>one, two or none}
  plate -- set --> back[4-1-post<br/>Encora comes back]
  plate -- none --> gone[4-1-post~gone<br/>the crew alone]
  back --> b5{C23 Glorbulon<br/>ally or rival}
  gone --> b5
  b5 --> stove[4-2-post<br/>C24 what you say to Minnie]
  stove --> router{{Finale router<br/>section 5}}
```

Inside a scene, a branch always looks like this, and the validator enforces it:

```mermaid
flowchart LR
  a[shared lines] --> c{choice<br/>2 or 3 tickets}
  c -->|option 1 = canon| o1[ticket line<br/>+ up to 3]
  c --> o2[ticket line<br/>+ up to 3]
  c --> o3[ticket line<br/>+ up to 3]
  o1 --> f[shared lines,<br/>some with if:flag]
  o2 --> f
  o3 --> f
  f --> d[DUEL, only on a<br/>rival option] --> e[next scene, untouched]
```

**Why it stays finishable.** Counting today's script (39 scenes, 261 lines), this design adds about **230 lines**: about 70 inside the 23 choices, 55 callback lines, 25 for the five rival endings to boss fights, 8 for Encora's empty seat in world 5, and about 75 for the endings. That is a good writer session and a half, not a rewrite.

## 4. What the choices change
Nothing below is a number on screen. The player feels it through faces, lines, guests and endings.

### 4.1 Encora's trust (MUST)
How often you chose her: asked how she was, covered for her, sat with her. Starts at 0. Seven choices can add to it, to a most of 8. Canon play gives 1.
- **Feels like:** her halo is a bent dinner plate. At trust 4 it straightens. (SHOULD, art: one flag passed to the portrait.) She says `tipsy` less and `love` more in callback lines.
- **Decides:** whether she comes back by herself in the finale if you set no plate (section 5).

### 4.2 Minnie's warmth (MUST)
How often you treated Minnie Mum as a person and not a villain: kept her biscuit politely, invited her to dinner, gave her a seat, asked about her dish. Canon play gives 3 (4 if you serve her water order), a most of 7.
- **Feels like:** colour arrives in her a little at a time: buttons first (warmth 2), then a pink cardigan trim (4), cheeks only at `love`. (SHOULD, art.) Her lines in world 4 and 5 remember your invitations.
- **Decides:** whether she can take her seconds at the end.

### 4.3 The bosses: ally or rival (MUST)
Every boss is fed, gives the knob and becomes a friend either way. The BIG choice decides *how*:
| | Ally | Rival |
|---|---|---|
| The deal | Joins the crew warmly, as the script has it now | Wants a rematch. Still does the helpful thing, competitively |
| Brenda | Drives everyone in Doris | Drives everyone in Doris, *faster than you*, and announces it |
| DJ Slurpquake | SLURP FM, voice of the resistance | SLURP FM, home of the REMATCH |
| Scorchard | Rosa's tag partner, burner and hype man | Rosa's opponent, one fall for the belt, every Thursday |
| Nonna Magma | Teaches you her dumplings | "It needs salt" about everything you ever cook, lovingly |
| Glorbulon | A polite regular who eats the burnt ones | A rival HOST: insists on cooking for you next. It is a moon |
| Right away | Nothing; the story goes on | A short DUEL (MAX-132). Win, lose or skip, all fold back |
| Later in shifts | Drops in to cheer (barks as now) | Drops in as a customer with a "beat my time" ticket: hardest dish, bonus if served fast. On STORY it is just a hard dish with a cheer |
| Mini-game unlocked on the map | Their "with" game | The same game, against them (4.6) |
| Heart 3 perk (MAX-082) | The perk in `bonds.js` now | A rival perk: same size, other trade (table in 8.4) |
| In the finale | One helpful line at the Stove | One competitive line at the Stove |

All five rivals open a secret ending. Allies are the canon road.

### 4.4 Who shows up and what they order (SHOULD)
A guest is a normal customer with a portrait on the ticket and a fixed dish. They never leave angry on STORY or CHILL. Skipping cooking in a chapter replay counts them as served at PERFECT.
| When | Who | Orders | Because |
|---|---|---|---|
| Shift 1-2 | Minnie Mum | the smallest diner dish. Ticket: "Not too much, dear." | always. Serving her is warmth +1 (K-Minnie) |
| Shift 2-2 | Colette Pan | one tier-1 dish. Ticket: "Feed me. I may leave a word." | always. Her word is K08 |
| From 2-1 | Gerald, the ghost | fries. Ticket: "Ethel is at the hairdresser." | C02, Baron pulled out his chair |
| From 2-1 | Dennis | soup, at the corner | C07, any option. Asked option: ticket says "You asked." |
| From 4-1 | Sir Loin | anything with gravy. Ticket: "For the QUEST" | C12, you told him |
| Every world after the boss | that boss | a hard dish, as ally (cheer) or rival (beat my time) | 4.3 |

### 4.5 Lines that remember (MUST for the ones listed in section 7, SHOULD for the rest)
A callback is one line with a condition, inserted into a later scene or replacing one. Section 7 gives each choice's callbacks in full. Rules: at most two callbacks in one scene; a callback never explains the earlier choice, it just knows it; it must still make sense to somebody who skipped the earlier scene.

### 4.6 Mini-games and kitchens unlocked (SHOULD, with MAX-125)
One mini-game per boss, two skins, so each is built once:
| Boss | Mini-game (MAX-125) | Ally skin | Rival skin |
|---|---|---|---|
| Brenda | Plating rush | "Doris Delivery": plate out of the truck window, together | "Breakfast Race": her plates against yours |
| DJ | Flip-and-catch rhythm game | "The Last Song", he plays, you flip | "Battle of the Bands", you trade bars |
| Scorchard | Chop-off | "Tag Team": Rosa and Scorchard tag you in | "One Fall": Rosa against Scorchard, you are her corner |
| Nonna | Dumpling fold | "Nonna's Lesson" | "It Needs Salt": she grades you, harshly, then hugs you |
| Glorbulon | Zero-gravity catch | "Guest of Honour": catch what he passes | "Rival Host": catch more than he does |

COULD: the secret ending MUM'S KITCHEN unlocks Mum's Kitchen as an Endless kitchen (diner layout, beige that warms up as you serve).

### 4.7 Encora's sauce: blessings (COULD)
On the map at the start of each world, Encora offers one blessing of three for that world, cast as a tiny scene of one line. **Everything she does comes out twice**: each blessing has double the effect *and* a matching silly side effect (bless the pans: cooking x1.3, fire spreads x1.2). If you made her count (C06 "count it out loud"), a fourth option appears: **COUNTED**, the single clean effect with no side effect. The sauce gets stronger with trust: at trust 4 she offers a rare blessing. All are registered like friendship perks (`max: 0`, passed in `upgrades` at `startShift`).

### 4.8 Keepsakes (SHOULD, cosmetic)
Small things on the STORY screen's fridge door, each from a choice: the beige biscuit (kept), the Law Apron (signed by the Mayor), the window latch or the key, goose goggles, Velvet's CB radio, Colette's word stamp, one trophy per rival duel. Keepsakes are derived from choices, never stored. One is a joke perk: the Law Apron (customers' patience +3%, "it is the law").

---

## 5. The endings
**The truth never changes** (bible): thirty years ago Encora gave young Minnie two seconds instead of one, Mum's Kitchen burned, Minnie blamed her own greed, Baron blamed his nap, and Encora told nobody. **In every ending Encora confesses, Minnie learns it was never her greed, and Baron learns it was never his nap.** What changes is *who is there when the truth comes out, whether Minnie can take her seconds, and what the world looks like afterwards.*

### 5.1 The router (MUST)
Two choices and two running totals decide it. Rules are checked top to bottom; the first that fits wins; the last always fits, so there is no dead end.

```mermaid
flowchart TD
  start{{After 4-2-post<br/>or 4-2-post~gone}} --> m{plate = two<br/>and ate the biscuit<br/>and folded a swan<br/>and warmth 5+}
  m -- yes --> MUMS[[SECRET: MUM'S KITCHEN]]
  m -- no --> r{all five bosses rivals<br/>and a plate was set}
  r -- yes --> ROYALE[[SECRET: RIVAL ROYALE]]
  r -- no --> p{was a plate set?}
  p -- yes --> w{Minnie's warmth 3+}
  w -- yes --> SECONDS[WHO WANTS SECONDS?<br/>canon]
  w -- no --> ONE[ONE PLATE TOO MANY]
  p -- no --> t{Encora's trust 4+}
  t -- yes --> LATE[FASHIONABLY LATE]
  t -- no --> LUKE[LUKEWARM]
  SECONDS & ONE & LATE & LUKE & MUMS & ROYALE --> g{geese 8+}
  g -- yes --> HONK[[STINGER: HONK]]
```

| Ending | Kind | When | Scenes in order |
|---|---|---|---|
| **WHO WANTS SECONDS?** | main, canon | plate set, warmth 3+ | `4-2-post`, `ending-second`, `ending-regulars`, `ending` (all exist) |
| **ONE PLATE TOO MANY** | main | plate set, warmth 0 to 2 | `4-2-post`, `ending-second~oneplate`, `ending-regulars`, `ending~oneplate` |
| **FASHIONABLY LATE** | main | no plate, trust 4+ | `4-2-post~gone`, `ending~crash`, `ending-second`, `ending-regulars`, `ending~late` |
| **LUKEWARM** | main | no plate, trust 0 to 3 | `4-2-post~gone`, `ending~click`, `ending~lukewarm` |
| **MUM'S KITCHEN** | secret | plate = two, biscuit eaten, swan folded, warmth 5+ | `4-2-post`, `ending-second`, `ending-regulars`, `ending~mums` |
| **RIVAL ROYALE** | secret | all five rivals, plate set | `4-2-post`, `ending-second`, `ending-regulars`, `ending~royale` |
| **HONK** | secret stinger | 8 geese or more, after any ending | `stinger-honk` |
| **THE ENCORE** | secret epilogue | all six goddesses met (pantheon.md, part 3) | the reunion and concert, already designed |

MUST: the router and the four main endings. SHOULD: MUM'S KITCHEN and HONK. COULD: RIVAL ROYALE (it wants the five rival scenes first).

### 5.2 WHO WANTS SECONDS? (canon)
Exactly the finale in `story.js` today: Encora confesses at the Stove, Baron confesses, Minnie pulls her toast at MAX and asks for seconds, the regulars wrap up, the first plate goes to the goddess who always comes second. Callbacks from section 7 decorate it; no line is lost.

### 5.3 ONE PLATE TOO MANY
*You chose the crew over Minnie, kindly, many times. She hears the truth and believes it, but she cannot be hungry yet.* Encora confesses in `4-2-post` as in canon. Then:
```
minnie sad: I believe you, Encora. I do. I simply cannot be hungry yet.
minnie neutral [show:knobs]: Five knobs. Back where they belong. Goodnight, dears.
max neutral: Rosa. One more plate. By the door.
rosa neutral: For who?
max love: For whoever is outside in the cold, pretending they are fine.
encora sad [close]: ...I know that one. I did it for thirty years.
```
`ending~oneplate` is the canon table scene, first plate to Encora, until the very end:
```
baron neutral: There is somebody at the window. Small. Beige. Pretending to read the menu.
minnie sad: Is that plate for anyone, dear?
max love: It is getting cold, love.
minnie love [close]: ...Might I have seconds? I never had firsts.
```
("It is getting cold, love" is what Gran said to Encora at the bins, in Encora's fifth heart. If you saw it, it lands twice. If not, it still lands.)

### 5.4 FASHIONABLY LATE
*You set no plate. She came back anyway, because you had chosen her before.* `4-2-post~gone` (section 7, C22 notes) has Minnie at the dial with nobody to stop her. Then `ending~crash`:
```
minnie neutral [show:stove]: Three. Two. One...
encora shocked [look:apron close]: WAIT! Do not click! Sorry! Parking!
brenda smug: Doris goes ANYWHERE. Even through a ceiling.
max shocked: You came back! We did not even set you a plate!
encora love [pick if:radio=cover]: You lied for me on the radio. Badly. I owed you one.
encora love [pick if:stay=sit]: You sat with me and a goose. Nobody sits with me and a goose.
encora love [pick if:windowseat=okay]: You asked if I was okay. I have been thinking about it for weeks.
encora love [pick]: You kept choosing me, darling. Somebody had to choose you back.
encora sad: Minnie, listen. The fire was never your second. It was mine. I gave you two.
```
(`pick` lines: only the first that fits is shown.) Then the canon `ending-second` and `ending-regulars`. `ending~late` is the table scene with one change at the plate:
```
encora happy: Last plate! I come second, and today I came LAST. A personal best.
max love [show:plate close]: Tomorrow, first plate. I am setting it now. Chipped blue rim.
```

### 5.5 LUKEWARM
*No plate, and Encora was not sure enough of you to come back by herself. Minnie clicks. It is not a game over: it is the funniest, beigest ending, and the warmest last line.* `ending~click`:
```
minnie neutral [show:stove close]: Click.
glorbulon sad: THE SUN IS LUKEWARM. IT IS LIKE A BATH SOMEBODY ELSE HAS USED.
mayor neutral: My soup is beige. I said "that will do". I meant it. That is the scary part.
encora sad [look:apron]: I am late. I am always second. This time I came last.
encora sad: Minnie. Before you go. The fire was mine. I gave you two seconds.
minnie shocked: Thirty years I turned the world down. For a second that was not even MINE?
baron sad: And I thought it was my nap, miss. All this time.
```
`ending~lukewarm`:
```
minnie sad [show:stove]: Then one notch back up. Just the one. I counted.
max neutral: Medium. ...Okay. I can work with medium.
rosa love: Sit. Eat. Tomorrow we turn it up one more.
minnie love: Might I have... medium seconds?
max love [close]: Medium seconds for EVERYBODY!
```
After the card: *"Somebody was missing from the table. Replay any chapter from the STORY screen."*

### 5.6 MUM'S KITCHEN (secret)
*You ate her biscuit and knew what it felt like, folded a swan with Baron, set two plates and gave Minnie warmth at every turn.* The canon finale, then `ending~mums`:
```
max love [show:plate]: Two plates. Chipped blue rims, both. Two firsts.
encora love: Everything I do comes out twice. Finally, it is the right thing.
minnie love: Mr Dobbs. Would you wait tables for me again? Across the road?
baron love: Miss Minnie. I kept the swans folded for thirty years. Left wing down.
nonna love: Forty-one chefs. And the best one opens at last.
minnie happy [show:toast]: Cheese on toast. Opening night. ...One more second?
encora love [close]: One, darling. Just the one. I will be at the window with a plate.
```
COULD: unlocks Mum's Kitchen as an Endless kitchen.

### 5.7 RIVAL ROYALE (secret)
*Five rivals refuse to let anybody else serve the first plate.* The canon finale, then `ending~royale` (COULD: a five-way plating rush first):
```
brenda smug: Hold it, buddy. First plate? We are RACING for it.
scorchard angry: ONE FALL! FOR THE PLATE!
glorbulon happy: I HAVE COOKED A MOON. IT IS STILL A LITTLE FROZEN IN THE MIDDLE.
nonna angry: Needs salt. ALL of it needs salt.
minnie neutral: I shall judge. "That will do" is a one. "Might I have seconds" is a ten.
minnie love: ...Tens. Seconds for everybody. It is a tie, dears. Now eat.
encora smug: And the first plate?
minnie happy [close]: Goes to the goddess who comes second. Judge's ruling.
```

### 5.8 HONK (stinger)
After the credits of any ending, if the geese reached 8:
```
bandit shocked: Guys. The geese have opened a restaurant.
encora tipsy: I blessed them. They came out twice. Then twice again.
max shocked: It is called HONK. There is a QUEUE.
rosa neutral: ...Is it good?
bandit sad [close]: It is SO good.
```

### 5.9 Every ending on STORY difficulty, with no cooking at all (MUST)
Endings read only scene choices and the two totals, which scene choices alone can fill. Cooking adds to them but is never needed. Tested routes (the walker in section 8 runs each; everything not listed is option 1):
| Ending | Route |
|---|---|
| WHO WANTS SECONDS? | option 1 everywhere |
| ONE PLATE TOO MANY | C03 "No thanks!", C20 "She tried to turn off the SUN!", C24 "Hand over the knobs" |
| FASHIONABLY LATE | C03 "No thanks!", C04 "Are you okay?", C11 "WRONG NUMBER!", C15 follow her, C22 no plate |
| LUKEWARM | C22 no plate |
| MUM'S KITCHEN | C03 eat it, C11 invite her, C16 fold a swan, C17 "Sit down, Minnie", C22 two plates |
| RIVAL ROYALE | the rival option at C05, C10, C14, C19, C23 |
| HONK | C01 "Could I get two?", C06 "Bless the geese" |

**Helping people find them (SHOULD):** after the first ending, the STORY screen shows eight plates on a shelf, found ones full, the rest with a one-line hint: *Everybody at one table. / A plate by the door. / She came back with nobody asking. / One little click. / A sign across the road, left wing down. / Five rematches at once. / How many geese is too many? / Six on a poster made for five.* Any chapter can be replayed from there (section 8.5).

---

## 6. How the cooking feeds the story
Cooking is the other half of the choice system. Everything here is stored as plain facts after a shift and read by conditions, but **no ending needs any of it** (rule 4).
| What | Stored | Changes | MUST/SHOULD |
|---|---|---|---|
| **K-Minnie**: served Minnie's water order in 1-2 | `cook.minnie` 1 | warmth +1 | SHOULD |
| **K08**: Colette's dish in 2-2, by quality | `cook.colette`: more (MAX), correct (PERFECT), fine (GOOD), brave (burnt), absent (never served, only possible on COOK or MAX) | Her word stamps the results screen. Her finale review quotes it | SHOULD |
| **The edge**: per world, MAX serves are half or more of all serves | `cook.edge[w]` bold or careful | Minnie's last line in `4-2-post` ("You always waited for the edge, dear. I watched." / "You pulled them early, dear. I noticed.") and one Scorchard bark | COULD |
| **Fires**: none during the world 4 boss | `cook.fires[w]` | Baron in `3-2-post`: "Not one fire in a VOLCANO. I stayed awake for every second." | COULD |
| **DUEL** on a rival option, and the dare (MAX-106) | `duels.<boss>` win, lose or skip; the dare as now | One line straight after (section 7), and the rival's next drop-in ticket | SHOULD |
| **Bosses beaten without a hit on CHILL or harder** | nothing new: stars already say it | Nothing. Never punish or reward difficulty in the story | rule |

Chapter replays that skip the cooking count K-Minnie as served and Colette as "correct".

---

## 7. The choices, written
Format: lines are written exactly as in `story.js` (`who mood [directions]: text`). **Shared** lines play for everybody; each **ticket** shows its label on the rail, then its lines; then the scene folds back. `[if:x]` shows a line only when `x` is true; `[pick ...]` lines in a row show only the first that fits. Each choice's id is also a flag whose value is the option picked (`biscuit=ate`). Effects never subtract. "Toast" is the corner note. **All fifteen below are MUST.**

### C01 How many geese? (`intro`, SAY, flavour) id `goose`
Replaces the last two lines of `intro`. The very first choice of the game, three seconds long, and it teaches the rule: whatever you pick, there are more geese than you asked for.
```
encora happy: FEED everybody! Win back my knobs! And for luck, a blessing. Geese?
```
**1. "One goose, please."** (canon) `geese` stays 2. Toast: *The geese will remember that.*
```
max happy: One goose, please?
encora happy [show:geese]: ONE perfect goose!
bandit shocked: That is two geese.
```
**2. "Could I get two?"** `geese` 4. Toast: *The geese will remember that. All four of them.*
```
max happy: Could I get two?
encora happy [show:geese]: TWO perfect geese!
bandit shocked: That is four geese. Why is it always geese?
```
**3. "No geese. Thank you."** `geese` stays 2. Toast: *Encora heard that twice.*
```
max neutral: No geese. Thank you.
encora smug [show:geese]: Modest! I love it. One tiny goose.
bandit shocked: Still two geese.
```
**Callbacks.** `0-2-post`, after "Why do I have two steering wheels?": `brenda shocked [if:geese>=4]: And why are there FOUR geese in my cab?` · The HONK stinger.

### C02 Who answers Ethel? (`0-0-post`, TAG) id `ethel`
```
ethel happy: Two burgers, dear. One for me, one for my Gerald.
max neutral: Is Gerald running late?
ethel neutral: Three years now. He never could read a clock.
```
**1. Rosa: "...Extra fries."** (canon) Bond Rosa +2, Ethel +2. Toast: *Rosa will remember that. She remembers everything.*
```
rosa sad: ...Extra fries for Gerald. On the house.
```
**2. Baron: "Madam. Allow me."** Bond Baron +2, Ethel +2. Toast: *Gerald felt that. A warm little draught.*
```
baron neutral: Then we shall keep his seat warm, madam. Sir, your chair.
ethel happy: Oh, he will like you. He likes a man who does chairs.
```
**3. Bandit: "Two burgers. One wallet."** Bond Bandit +2, Ethel +2. Toast: *Bandit has opened a case file.*
```
bandit neutral: Two burgers, one wallet, one invisible husband. Classic.
ethel happy: He is not invisible, dear. Just shy.
```
**Shared, after:**
```
gerald happy: Oh, lovely! Thank you!
baron shocked: Did anyone else feel a grateful breeze?
```
**Callbacks** in `3-0-post`, after Gerald asks Max to tell Ethel he is there:
```
gerald love [pick if:ethel=baron]: In the chair Baron pulled out for me. On the very first day.
bandit smug [pick if:ethel=bandit]: Knew it. I have been on this case since the DINER.
gerald happy [pick]: Rosa still gives me fries. I cannot eat them. I hold them.
```
**Guest:** with `ethel=baron`, Gerald orders his own fries from 2-1 on. Ticket: "Ethel is at the hairdresser."

### C03 The free biscuit (`0-1-pre`, DO) id `biscuit`
After Minnie offers the biscuit ("You will never want anything again.").
**1. SAVE IT FOR LATER** (canon) Warmth +1. Toast: *Minnie Mum noticed. She notices everything.*
```
max happy: Thanks! I will save it for later!
minnie happy: Later. How sensible. Most people say "now", dear.
```
**2. EAT IT** Warmth +1. Toast: *You feel... fine. Just fine.*
```
max neutral: Crunch. ...That will do.
rosa shocked: Max has never said "that will do" in his LIFE.
minnie happy: There. Is that not restful?
```
**3. "No thanks! I want EVERYTHING."** Trust +1. Toast: *Encora will remember that. From inside the flour.*
```
max happy: No thanks! I want EVERYTHING. Twice!
minnie sad: Of course you do, dear. They always do.
encora tipsy: (from inside the flour) Ooh. I LIKE him.
```
**Shared, after:** the three canon lines (Bandit put his stolen biscuit back; the goddess in the flour; "I am breaded").
**Callbacks.**
- Shift 1-2 with `biscuit=ate`: Max's barks go flat for that one shift: *That will do. / Food has occurred. / I feel nothing. It is restful.* (SHOULD)
- `0-1-post`, first line: `max happy [if:biscuit=ate]: Rosa made me eat nine fries. I am HUNGRY again!`
- `boss-0-in`, after Brenda's "Now nothing fills me up": `max sad [if:biscuit=ate]: I had one too. It is like eating a waiting room.`
- `4-2-post`, before Max's question: `max neutral [if:biscuit=pocket show:biscuit]: I kept your biscuit. I never ate it. I wanted to keep wanting.`
- MUM'S KITCHEN needs `biscuit=ate`: Max knows what the bosses felt.

### C04 Are you okay? (`0-1-post`, SAY) id `windowseat`
```
encora sad: Right. Confession. The small beige lady with the biscuit? THAT was Minnie Mum.
```
**1. "I gave her the WINDOW SEAT!"** (canon)
```
max shocked: I gave her the WINDOW SEAT!
```
**2. "You hid in the flour. From HER?"** Toast: *Encora pretends she did not hear that.*
```
max neutral: You hid in the flour. From HER?
encora sad: From her handbag, darling. The clasp is like a little guillotine.
```
**3. "Hey. Are you okay?"** Trust +1. Toast: *Encora will remember that. Twice.*
```
max neutral: Hey. Are you okay?
encora shocked: ...Nobody asks the goddess that.
encora tipsy: Ask me again in a thousand years. Or Thursday.
```
**Shared, after:** canon, from "She wants the Great Stove."
**Callbacks.** `4-0-post` (one of a `pick` group with C11 and C15): `encora sad [pick if:windowseat=okay]: You asked me if I was okay. In the diner. I was not.` · FASHIONABLY LATE.

### C05 Brenda is full (`boss-0-down`, BIG) id `stool`
```
brenda love: Well, butter my axle. I am full.
max happy: When did you last eat with somebody?
brenda sad: I was nine. Me and Dad, two stools. Since then it has been table for one.
```
**1. Rosa: "A second stool."** (canon) `brenda=ally`, Bond Brenda +3. Toast: *Brenda will remember that. Ten-four.*
```
rosa neutral: Bandit. Get the lady a second stool.
bandit shocked: I am SITTING on the... fine. FINE. Here.
```
**2. Baron: "Madam. Allow me."** `brenda=ally`, Bond Brenda +3, Baron +2. Toast: *Brenda has put Baron on her CB radio.*
```
baron neutral: Madam. A stool. And may I say, a magnificent moustache.
brenda love: Well, Velvet. Nobody ever noticed the moustache.
baron shocked: ...Velvet?
```
**3. Max: "Rematch! Breakfast race!"** `brenda=rival`, Bond Brenda +3, then the DUEL. Toast: *Brenda has started a rivalry. She is thrilled.*
```
max happy: You ate my parking lot. Rematch! Breakfast race! Loser buys!
brenda happy: Oh, it is ON, little buddy. Pedal to the metal.
```
Duel: win `brenda shocked: Beat by a short-order kid! I LOVE it! Rematch, next world!` · lose `brenda smug: Eat my dust, buddy. Then eat my hash browns.` · skip `brenda happy: Chicken! Ha! Next world, then. Ten-four.`
**Shared, after:** `brenda love: Do not look at me. The moustache is leaking.`
**Callbacks.**
- `0-2-post`, after "Meet Doris": `brenda smug [if:brenda=rival]: And she gets there FIRST. Just saying.`
- `3-0-pre`, after Doris is parked in a tree: `brenda smug [if:brenda=rival]: I got here first, by the way. Again. I am keeping score.`
- `ending`, at the table: `brenda love [if:stool=velvet]: Two stools, Velvet. You brought your own cushion.` and `baron love [if:stool=velvet]: Madam. A gentleman is always prepared.`
- Brenda's rival drop-ins: ticket "BEAT MY TIME, BUDDY".

### C06 Bless the truck (`0-2-post`, SAY) id `blessing`
Shared: canon down to `encora tipsy: Road trip! I shall bless the engine!`
**1. "Bless it, Encora!"** (canon) Trust +1. Toast: *Encora will remember that. Twice.*
```
max happy: Bless it, Encora! Bless it GOOD!
brenda shocked: Why do I have two steering wheels?
encora tipsy: Everything I do comes out twice. It is a condition. Or a gift. Or gravy.
```
**2. "Just one. Count it out loud."** Trust +1. Toast: *Encora counted. Nearly.*
```
max neutral: Just one blessing. Count it out loud.
encora neutral: One... and... ONE.
brenda shocked: One steering wheel! And a horn that honks twice!
encora love: Everything I do comes out twice. That was nearly ONCE!
```
**3. "Bless the geese instead!"** `geese` doubles. Toast: *The geese will remember that. All of them.*
```
max happy: Bless the geese instead!
encora happy: Finally, somebody with priorities!
bandit shocked: Twice the geese. And they are wearing tiny goggles.
encora tipsy: Everything I do comes out twice. Goggles included.
```
**Callbacks.**
- `ending-second`: the canon line gets `[if:blessing!=count]`, and beside it: `encora love [close if:blessing=count]: One, darling. Just the one. I counted. Somebody taught me.`
- Encora's blessings (4.7) offer COUNTED from now on.
- Keepsake: goose goggles.

### C07 Dennis orders soup (`1-0-post`, SAY) id `dennis`
```
dennis neutral: One soup, please. I am Dennis. I cannot eat.
```
**1. "Then why order soup?"** (canon) Bond Dennis +2.
```
max shocked: Then why order soup?
dennis neutral: At 12:04 you asked me, "What can I get you?" Nobody had asked before.
dennis happy: I would like to be asked again tomorrow.
```
**2. "What would you LIKE, Dennis?"** Bond Dennis +3. Toast: *Dennis saved that. To a folder called HEART.*
```
max happy: Forget the menu. What would you LIKE, Dennis?
dennis shocked: Two questions in one day. I need to sit down. I am sitting down.
dennis happy: I would like... to be asked again tomorrow.
```
**3. "I will eat it FOR you!"** Bond Dennis +2. Toast: *Dennis will watch you eat. Lovingly.*
```
max happy: Order it, and I will eat it FOR you! Teamwork!
dennis happy: Then I will watch. I have checked. That is almost the same.
```
**Shared, after:** canon (`Corner stool is yours, Dennis.` and the fan).
**Callbacks.** `ending-regulars`, before his last line: `dennis neutral [if:dennis=watch]: Max, you may stop eating my soup now. I am doing it myself.` · Guest: Dennis orders soup in every world after this. With `dennis=asked` his ticket says "You asked."

### K08 Colette's word (shift 2-2, COOK) id `colette`
`1-1-pre` gains one line before Encora's last: `colette neutral: Feed me. I may leave you a word. Possibly.`
In the shift, Colette's gold ticket orders one tier-1 dish. **How you serve it is the choice.** Her word stamps the results screen and is stored as `cook.colette`:
| Served at | Word |
|---|---|
| MAX | "More." |
| PERFECT | "Correct." |
| GOOD | "Fine." |
| burnt | "Brave." |
| never (only possible on COOK or MAX) | "Absent." |
**Callback** in `ending-regulars`, before her canon review:
```
colette smug [pick if:cook.colette=more]: Long ago I gave you one word. "More." I meant it.
colette smug [pick if:cook.colette=correct]: I once called your food "Correct". I have never been so moved.
colette smug [pick if:cook.colette=fine]: I once called your food "Fine". I lied. I went home and cried.
colette smug [pick if:cook.colette=brave]: I once called your food "Brave". It was on fire. I respected that.
colette smug [pick if:cook.colette=absent]: I once called you "Absent". I have been waiting ever since.
```

### C09 Bandit's window (`1-1-post`, TAG and SAY) id `till`
Shared: canon down to `bandit sad: You people left a window open for me. Nobody leaves ME a window open.`
**1. Rosa: "Get him a key."** (canon) Bond Bandit +2. Toast: *Bandit will deny this ever happened.*
```
rosa love: Max. Get him a key.
bandit love: ...A key? But then how will I break in?
```
**2. Max: "Keep the window."** Bond Bandit +3. Toast: *Bandit will deny this ever happened. Loudly.*
```
max love: Keep the window, Bandit. It is yours. We will never lock it.
bandit love: ...Nobody ever gave a fox a window before.
rosa neutral: Fine. But wipe your feet on the sill.
```
**3. Max: "How much have you put IN?"** Bond Bandit +2, Rosa +1. Toast: *Rosa is doing the sums. Lovingly.*
```
max shocked: Wait. How much have you put IN, in total?
bandit smug: Four thousand two hundred. And a goose. Do not look for the goose.
rosa love: Get him a key. And give him back his goose.
```
**Callbacks.** Bandit's `shiftstart` bark becomes `[if:till=window] My window. My rules. Wipe your feet.` (conditional barks, SHOULD) · Keepsake: the key, or the window latch.

### C10 The last song (`boss-1-down`, BIG) id `lastsong`
```
dj love: whoa. so that is what quiet feels like. it is nice. it has soup in it.
max happy: That was the best show I have ever nearly died at!
dj sad: you stayed? everybody always leaves before my last song.
```
**1. Encora: "Play it again."** (canon) `dj=ally`, Bond DJ +3. Toast: *DJ Slurpquake will remember that. quietly.*
```
encora love [look:stage close]: Darling. I am the goddess of encores. Play it again.
dj shocked: like... the whole song? it is nine hours long.
encora tipsy: ...Play the second half.
```
**2. Max: "We will stay. Every song."** `dj=ally`, Bond DJ +4. Toast: *DJ Slurpquake will remember that. quietly.*
```
max happy: We will stay. Every song. Even the nine-hour one.
baron neutral: I shall fetch a pillow. For the first eight hours.
dj love: nobody ever stayed. i am crying into the mixer. it is fine. it is waterproof.
```
**3. Max: "Battle of the bands!"** `dj=rival`, Bond DJ +3, then the DUEL. Toast: *DJ Slurpquake has put you on the bill. In big letters.*
```
max happy: Battle of the bands! Our kitchen versus your speakers!
dj shocked: like... a rematch? with an AUDIENCE? ...okay. OKAY. LET'S GO!
```
Duel: win `dj happy: you dropped the beat. on purpose. respect.` · lose `dj smug: and THAT is why they call it the drop.` · skip `dj sad: soundcheck tomorrow, then. it is a date. a band date.`
**Callbacks.** `1-2-post`, after his first line: `dj happy [if:dj=rival]: SLURP FM, home of the REMATCH! The score is one all!` · his rival drop-in ticket: "REQUEST: FASTER".

### C11 Minnie on the radio (`1-2-post`, SAY, the first dilemma) id `radio`
Shared: canon down to `minnie neutral: Hello, dears. So loud. Encora, have you told them why I left the table?`
*Minnie or Encora: you can be kind to one of them here, not both.*
**1. (Let Encora answer.)** (canon)
```
encora shocked [close]: Wrong number!
rosa neutral: That was a radio.
encora sad: Then it was a VERY wrong number. Where is my gravy?
```
**2. "Minnie! Come to dinner!"** Warmth +1. Toast: *Minnie Mum went quiet. She is thinking about it.*
```
max happy: Minnie! Come to dinner! We will set you a place!
minnie sad: How kind. I do not eat after six, dear. Or before.
encora sad: ...Where is my gravy?
```
**3. Grab the mic: "WRONG NUMBER!"** Trust +1. Toast: *Encora will remember that. Badly. Beautifully.*
```
max angry: WRONG NUMBER! This is a... SHOE SHOP! Goodbye!
rosa neutral: That was a radio. Live. To the whole world.
encora love: You lied for me, darling. Badly. Beautifully.
```
**Callbacks.**
- `3-1-pre`, after Minnie's first line: `minnie neutral [if:radio=invite]: You asked me to dinner, dear. On the radio. I nearly came.`
- `4-0-post` (pick group): `encora sad [pick if:radio=cover]: You lied for me on the radio. I let you. That was wrong too.`
- FASHIONABLY LATE.

### C12 The Sacred Gravy Boat (`2-0-post`, TAG) id `boat`
Shared: canon down to `loin smug [show:boat]: Golden! Chipped at the spout! Borne by a goddess in a stained tablecloth!`
**1. Encora: "Doesn't ring a bell."** (canon)
```
encora neutral [close]: No. Doesn't ring a bell.
max shocked: Encora, you are drinking from--
encora happy: Hush, darling, the man is questing. More gravy, Sir Loin?
```
**2. Max: "It is RIGHT THERE."** Toast: *Sir Loin did not hear that. Heroically.*
```
max shocked: Sir Loin. Look. It is RIGHT THERE. In her HAND.
loin happy: That? A mere jug! The Sacred Boat is HOLY. That one has lipstick on it!
encora smug: It is very holy lipstick.
```
**3. Encora: "Ooh. A man in tin."** Bond Encora +2. Toast: *Sir Loin has walked into the fridge. Gallantly.*
```
encora smug: Sir Loin. Is it hot in that armour, or is it you?
loin shocked: MADAM! It is BOTH! I must... quest... elsewhere! Briefly!
baron neutral: He has walked into the fridge. Gallantly.
```
**Shared, after:** `loin happy: You are too kind! What a handsome jug! ONWARD!`
**Callbacks** in `ending-regulars`: after his "HAS IT BEEN THERE THE WHOLE TIME?": `max neutral [if:boat=tell]: I TOLD you. In the desert. I POINTED.` · after Encora's "I find I have my hands full": `loin love [if:boat=tin]: Then I shall quest for a free hand, madam. Thursdays?` · Guest: with `boat=tell` he orders anything with gravy from 4-1 on, "For the QUEST".

### C13 The Mayor's pen (`2-1-post`, TIMED, 5 seconds) id `pen`
```
mayor smug: Citizens! I have signed the Turn It Down Act. All stoves to LOW, for safety!
mayor happy: And I still have the pen! I will sign ANYTHING! Quick! Somebody!
```
A fuse burns along the rail. Running out is option 3.
**1. "Did you READ it?"** (canon)
```
max angry: Did you READ it?
mayor shocked: It came with string.
```
**2. "Mr Mayor. Look. String."** Toast: *It is the law now.*
```
max neutral: Mr Mayor. Look. More string. Sign THIS.
mayor happy: Gladly! ...What did I sign?
baron neutral: My lunchbox, sir. It is now a protected building.
```
**3. (The fuse runs out.)** Keepsake: the Law Apron. Toast: *Your apron is the law now.*
```
mayor happy: No objections? Then I shall sign this too!
rosa shocked: That is Max's APRON.
mayor smug: It is the law now. Wear it with pride.
```
**Shared, after:** canon, from Ethel's grey soup.
**Callbacks** in `ending-regulars`, after his canon line: `mayor smug [pick if:pen=apron]: Max, your apron is still the law. I checked. I READ it.` · `baron neutral [pick if:pen=string]: My lunchbox is still a protected building. I eat inside it now.`

### C14 Tag (`boss-2-down`, BIG) id `tag`
```
scorchard love: I taste it! It HURTS! Oh, how I have missed you, PAIN!
rosa sad: My mama died that night. I had a boy to go home to. I should have told you.
scorchard sad: I stood in that ring for two hours with my hand out. For the tag.
```
**1. Max: "Rosa. Tag him."** (canon) `scorchard=ally`, Bond Scorchard +3, Rosa +2. Toast: *Scorchard will remember that. In capitals.*
```
max neutral: Rosa. Tag him.
rosa love: I know. I am late.
scorchard love: ...Tag.
```
**2. Max: "You left the ring... for ME?"** `scorchard=ally`, Bond Rosa +3. Toast: *Rosa will never mention this again. She will think about it daily.*
```
max sad: Wait. You walked out of a title match... for ME?
rosa love: Every time, kid. Every single time.
scorchard love: Then the boy owes me a tag. ...Tag.
```
**3. Max: "Finish that match!"** `scorchard=rival`, Bond Scorchard +3, then the DUEL. Toast: *Scorchard has booked the ring. Every Thursday.*
```
max happy: You two never finished that match. FINISH IT!
scorchard angry: CUCHARA! ONE FALL! FOR THE BELT AND MY HONOUR!
rosa smug [look:evening]: Same time next week, Scorchy. Wear the cape.
```
Duel (Max in Rosa's corner): win `scorchard love: THE BOY PINNED ME. WITH A SPATULA. I AM SO PROUD.` · lose `scorchard smug: STILL CHAMPION! ...Of this kitchen. Of this one kitchen.` · skip `scorchard happy: SAVE IT FOR THURSDAY!`
**Shared, after:** `bandit sad: I am not crying. I am leaking evidence.`
**Callbacks.**
- `2-2-post`, first line: the canon line gets `[if:tag!=me]`, and beside it: `max neutral [if:tag=me]: She walked out of a title match for a six-year-old. For me.`
- `ending`, at the table: `scorchard happy [if:scorchard=rival]: After dinner, Cuchara. One fall.` then `rosa smug [if:scorchard=rival]: After DESSERT.`

### C15 Check on the geese (`2-2-post`, SAY) id `stay`
Shared: canon to the end, `encora sad: I... need to check on the geese.`
**1. (Let her go.)** (canon)
```
baron neutral: Let her go, Max. People come back. Usually for their shoes.
```
**2. "Encora. Stay. Please."** Trust +1. Toast: *Encora will remember that. She nearly stayed.*
```
max neutral: Encora. Stay. Please.
encora sad: ...Not tonight, darling. Ask me in the volcano. I promise.
```
**3. FOLLOW HER** Trust +2. Toast: *The goose will remember that. So will she.*
```
bandit neutral: She is in my van, crying on a goose. The goose is allowing it.
max neutral: Shove up, goose.
encora sad [close]: Your gran sang to the geese, you know. Terribly. They adored her.
```
**Callbacks.**
- `3-1-pre`, before Encora's "Old friend! Lovely woman!": `max neutral [if:stay=stay]: We are in the volcano, Encora. You promised.` (She dodges anyway. It is funnier.)
- `4-0-post` (pick group): `encora sad [pick if:stay=sit]: You sat with me and a goose. I nearly told you then.`
- `4-1-post`, after "I only came back for my other sandal": `encora love [if:stay=sit]: And the goose. And... fine. Mostly you lot.`
- Baron's option 1 line pays off in `4-1-post` ("I only came back for my other sandal"). It is canon, so everybody gets it.

### C16 to C24: the rest of the campaign (MUST, to be written in full in the build session)
Labels, effects and the key line of each. The endings in section 5 rely on these effects exactly.
| # | Scene | id | Option 1 (canon) | Option 2 | Option 3 |
|---|---|---|---|---|---|
| C16 | `3-0-pre`, Baron and the napkin swans | `swan` | "Who was the girl?" (`ask`): *A girl who wanted a restaurant. She folded two hundred swans.* | FOLD ONE WITH HIM (`fold`), Baron +3: *Left wing down, sir. So it looks like it is waving.* | "Napkins. Riveting." (`skip`): *Of course, sir. Forgive an old... napkin enthusiast.* |
| C17 | `3-1-pre`, Minnie warns Encora | `warning` | "Encora? What was that?" (`what`) | "She is with us, Mrs Mum." (`with`), trust +1: *I know, dear. That is what worries me.* | "Sit down, Minnie. Eat something." (`sit`), warmth +1: *Not today, dear. But you said it as if you meant it.* |
| C18 | `3-1-post`, Baron's confession | `dobbs` | Bandit: "One eye shut" (`bandit`) | Max: "Nap here. We will smell the smoke for you." (`max`), Baron +3 | Rosa: "Staff get forgiven. Thursdays and always." (`rosa`), Baron +2, Rosa +1 |
| C19 | `boss-3-down`, "It needed salt." | `salt` | (Wait for it.) (`wait`), `nonna=ally` | "Teach me." (`teach`), `nonna=ally`, unlocks the dumpling lesson first: *Finally! Somebody ASKS!* | "It did NOT need salt." (`argue`), `nonna=rival`, DUEL: *He ARGUES! With NONNA! ...I love him. Taste-off.* |
| C20 | `3-2-post`, "Bring my girl home." | `girl` | "We will, Nonna. Promise." (`will`), warmth +1 | "What was she like?" (`like`), warmth +1: *Bossy. Tidy. Burned nothing, ever. Until the one night.* | "She tried to turn off the SUN!" (`sun`): *So she is sulking. She always sulked BIG.* |
| C21 | `4-0-post`, Encora confesses | `confess` | "You let us think she was just MEAN?" (`mean`) | "Thank you for telling us." (`thanks`), trust +1: *Do not thank me, darling. It makes leaving harder.* | "Two seconds. Like the geese." (`geese`), trust +1: *One mistake, darling. And it came out twice.* |
| C22 | `4-1-pre`, the plate (BIG) | `plate` | "Set it out. The good plate. By the door." (`one`) | "Set two. One for Encora, one for Minnie." (`two`), warmth +1: *Gran would have set three.* | "No. We finish this ourselves." (`none`): *Okay, kid. Your kitchen.* Encora stays away until the end |
| C23 | `boss-4-down`, "Shall I bring a moon?" (BIG) | `guest` | Rosa: "Just yourself." (`yourself`), `glorbulon=ally` | "Bring the moon. We will grill it." (`moon`), `glorbulon=ally`: *I WILL BRING TWO. ONE FOR SECONDS.* | "Next time, YOU cook for US." (`host`), `glorbulon=rival`, DUEL: *A RIVAL HOST! THERE WILL BE NAPKINS!* |
| C24 | `4-2-post` or `~gone`, what Max says to Minnie | `toast` | "Minnie, what was the dish?" (`dish`), warmth +1 | "You were not greedy. You were HUNGRY." (`hungry`), warmth +1 | "Hand over the knobs, Minnie." (`knobs`): *Of course, dear. I only wanted one cheese on toast that did not burn.* |

All three options of C24 end with Minnie naming her cheese on toast, because `ending-second` needs it.

**New scenes that C22 needs (MUST):**
`4-1-post~gone` (no plate):
```
rosa neutral: No goddess tonight. We cook anyway.
bandit neutral: Her sandal is still under the fryer. I checked. Twice.
baron sad: The kitchen is very quiet without somebody singing badly.
max neutral: Then I will sing badly. ONE MORE SECOND!
dennis neutral: That was very bad. Thank you.
rosa love: Wash your hands. All of you.
```
`4-2-post~gone` (no plate; Encora is not there for the canon confession):
```
minnie sad [show:knobs]: All five, dears. One little click, and nobody is ever burned again.
baron sad: Miss Minnie. The fire was my fault. I was asleep in the coats.
minnie shocked: Mr Dobbs? You kept your swan. ...No. It was me. I wanted too much.
```
...then C24, then the router. In `boss-4-in`, Encora's line goes to Rosa when `plate=none`: `rosa angry [if:plate=none]: Then we give him a better dinner! Max! Make it count!` Encora is `away` (barks, seat, MAX-082) from `4-0-post` until the ending when there is no plate.
With `plate=two`, `4-1-post` adds: `max neutral [if:plate=two]: The other plate is for Minnie. For when she is ready.`

---

### C25 to C27: wave 2, choices that pay off later (MAX-175)
Three more choices, one in each middle world. Each one pays off in a different way, much later, so the player feels it was remembered. Option 1 is the canon road, as always. Words are in `story.js`.

| | Where | Ask | Options | Pays off |
|---|---|---|---|---|
| **C25** `sign` | `1-0-pre`, SAY | WELCOME HOME BANDIT | (Let it go.) / Bandit. Who put that up? / SELFIE WITH THE SIGN! | **A friend in the fight.** `crew`: Bandit's old crew, the Night Shift (six foxes, one wok, zero receipts), turns up at the last boss. They get two lines in `boss-4-in` and a banner under the shift card, and a perk that is never drafted: the boards chop by themselves (`STORY.helpers`, `src/ui/helpers.js`). At the last table: "I left them a note this time." `photo`: the selfie is framed over the till at the end. |
| **C26** `pockets` | `2-0-pre`, SAY | Bandit and the knobs | Relax! Nobody steals a coat. / Okay. Teach me. / Then YOU hold them. | **A different scene.** If you pick anything but the coat, 5-1 opens with `4-0-pre~kept` ("Little Tickets"): nobody hands over a coat, so Minnie, the coat check lady, picks Bandit's pocket while she hands him a ticket. "I want to be her when I grow up." She still gets the knobs, so the story stays the same. |
| **C27** `glasses` | `3-0-post`, TAG | Ethel cannot see Gerald | Bandit: "Leave it with me." / Max: "Ethel. He is right here." / Baron: "Madam. My spectacles." | **A different ending line.** At the last table (`ending-regulars`): canon, Bandit brings the seeing glasses and "Gerald. You are late."; `tell`, "Gerald, dear. Shove up. You are sitting in my draught."; `specs`, Ethel kept Baron's spectacles: "Gerald, you have let yourself go. I love it." |

None of the three changes which ending you get. The route `branches` (tools/story-paths.mjs) takes all three new options and still reaches WHO WANTS SECONDS?; `node tools/story-campaign.mjs --route branches` checks that the Night Shift came to 5-3 and that they stay away on every other route.

**ROADS TAKEN** (the ENDINGS screen, `src/ui/roads.js`): one column per world, one card per choice. Options you have picked at least once show their label; the rest show `???`. The option your road is on now is yellow. Under the columns, the scenes only some roads see, named once found. The screen never names an ending you have not found.

## 8. For the engine
### 8.1 The data, extending `story.js` (MUST)
Nothing already in `MAX.STORY` changes meaning. Every addition is optional, so today's file is already a valid "no choices" script, and the director plays it exactly as now.

**Lines get two new stage directions.** The bracket parser already splits `[k:v k2]`, so they need no new syntax:
```js
'max sad [if:biscuit=ate]: I had one too. It is like eating a waiting room.',   // shown only when the condition holds
'colette smug [pick if:cook.colette=more]: ...',                                  // in a run of pick lines, only the first that fits is shown
'colette smug [pick]: ...',                                                       // a pick with no condition is the fallback
```
**Conditions** are tiny on purpose, with no brackets, colons or spaces, so they fit in a stage direction:
```
cond  := all ('|' all)*                  OR
all   := term ('+' term)*                AND
term  := '!'? name (op value)?           op: = != >= <= > <     no op: the flag is set and not 0
name  := a flag or choice id             trust  warmth  geese  biscuit  brenda ...
       | cook.<fact>                     cook.colette  cook.minnie  cook.edge3  cook.fires3
       | duel.<boss>                     win | lose | skip
       | seen.<scene key> | ending.<id>  from the save
```
**A choice is a node in the scene's list**, made by two helpers next to `scene()`:
```js
// choice(id, kind, ask, ...options)   kind: say | tag | do | big | timed:<seconds>. ask: a few words over the rail ("A free biscuit")
// opt(id, label, effects, ...lines)   label: the ticket, at most 40 characters. lines: the ticket line and up to 3 more
//   effects: { add: { trust: 1 }, times: { geese: 2 }, set: { brenda: 'rival' }, bond: { brenda: 3 }, duel: 'brenda', toast: '...', timeout: true }
scene('0-1-pre',
  'minnie neutral: Good morning, dear. Half a glass of water, please. Not too wet.',
  /* ... */
  'minnie happy [show:biscuit]: Have a free Just Enough biscuit. You will never want anything again.',
  choice('biscuit', 'do', 'A free biscuit',
    opt('pocket', 'SAVE IT FOR LATER', { add: { warmth: 1 }, toast: 'Minnie Mum noticed. She notices everything.' },
      'max happy: Thanks! I will save it for later!',
      'minnie happy: Later. How sensible. Most people say "now", dear.'),
    opt('ate', 'EAT IT', { add: { warmth: 1 }, toast: 'You feel... fine. Just fine.' },
      'max neutral: Crunch. ...That will do.', /* ... */),
    opt('no', 'No thanks! I want EVERYTHING.', { add: { trust: 1 }, toast: 'Encora will remember that. From inside the flour.' },
      'max happy: No thanks! I want EVERYTHING. Twice!', /* ... */)),
  'bandit shocked: I stole one. I have put it BACK. Ask me how often I do that.',
  /* ... */);
// The node it makes:  { choice: 'biscuit', kind: 'do', ask, options: [{ id, label, who /* first line's speaker, for TAG tickets */, add, times, set, bond, duel, toast, timeout, lines }] }
```
**Everything else is a new top-level table:**
```js
S.flags = {                         // every flag a condition may read, besides choice ids (which are flags by themselves)
  trust:  { count: true, start: 0, max: 8 },   warmth: { count: true, start: 0, max: 8 },   geese: { count: true, start: 2, max: 16 },
  brenda: { values: ['ally', 'rival'], start: 'ally' },   /* dj, scorchard, nonna, glorbulon the same */
};
S.when = { '4-1-post~gone': 'plate=none', '4-2-post~gone': 'plate=none' };   // variants: 'key~name' replaces 'key' when its condition holds
S.endings = [                       // the router: first match wins; the last has when '' so it always matches
  { id: 'mums',     secret: true, when: 'plate=two+biscuit=ate+swan=fold+warmth>=5', scenes: ['4-2-post', 'ending-second', 'ending-regulars', 'ending~mums'], title: "Mum's Kitchen", hint: 'A sign across the road, left wing down.' },
  { id: 'royale',   secret: true, when: 'brenda=rival+dj=rival+scorchard=rival+nonna=rival+glorbulon=rival+plate!=none', scenes: [/* ... */ 'ending~royale'], title: 'Rival Royale', hint: 'Five rematches at once.' },
  { id: 'seconds',  when: 'plate!=none+warmth>=3', scenes: ['4-2-post', 'ending-second', 'ending-regulars', 'ending'], title: 'Who Wants Seconds?', hint: 'Everybody at one table.' },
  { id: 'oneplate', when: 'plate!=none', scenes: ['4-2-post', 'ending-second~oneplate', 'ending-regulars', 'ending~oneplate'], title: 'One Plate Too Many', hint: 'A plate by the door.' },
  { id: 'late',     when: 'trust>=4', scenes: ['4-2-post', 'ending~crash', 'ending-second', 'ending-regulars', 'ending~late'], title: 'Fashionably Late', hint: 'She came back with nobody asking.' },
  { id: 'lukewarm', when: '', scenes: ['4-2-post', 'ending~click', 'ending~lukewarm'], title: 'Lukewarm', hint: 'One little click.' },
];                                  // ('4-2-post' resolves to '4-2-post~gone' by S.when, so the lists stay short)
S.finale = S.endings.find((e) => e.id === 'seconds').scenes;  // kept, so older code keeps working
S.stingers = [{ id: 'honk', when: 'geese>=8', scene: 'stinger-honk', title: 'Honk', hint: 'How many geese is too many?' }];
S.duels = { brenda: { win: 'brenda shocked: ...', lose: '...', skip: '...' }, /* dj, scorchard, nonna, glorbulon */ };
S.cameos = [{ shift: '0-1', who: 'minnie', recipe: '<smallest diner dish>', ticket: 'Not too much, dear.', fact: 'minnie' },
            { shift: '1-1', who: 'colette', recipe: '<a tier-1 neon dish>', ticket: 'Feed me. I may leave a word.', fact: 'colette' },
            { from: '1-0', who: 'gerald', when: 'ethel=baron', recipe: 'fries', ticket: 'Ethel is at the hairdresser.' } /* ... */];
// barks may start with a condition: '[if:till=window] My window. My rules. Wipe your feet.'
```
**Derived, not stored.** Counters, keepsakes and boss stances are worked out from the picks every time: start from `S.flags`, walk the choices in campaign order, apply each picked option. A choice in a scene the save has **seen but never picked** counts as option 1, which is how old saves get the canon story. A choice not yet reached is unset, so `biscuit=ate` is false and `!biscuit` is true.

### 8.2 The save (MUST)
Raise `VERSION` to 2 (docs/SAVES.md): the fresh `story` object gains fields.
```js
story: {
  seen: {}, met: {},        // as now
  picks: {},                // choiceId -> optionId: the road this save is on now
  found: {},                // 'choiceId.optionId' -> 1, 'scene~variant' -> 1: everything ever found, for the STORY screen. Never removed
  endings: {},              // endingId -> 1 (stingers too)
  cook: {},                 // facts from the kitchen: { minnie: 1, colette: 'more', edge0: 'bold', fires3: 0 }
  duels: {},                // boss -> 'win' | 'lose' | 'skip'
}
```
- `MIGRATE[1]` adds the five empty objects. An old save in the middle of the campaign keeps going on the canon road (8.1).
- `clean()`: a pick must name a known choice and one of its options, or it is dropped (and so counts as option 1 if seen). `cook` and `duels` keep known keys and known values only. `found` and `endings` keep known ids.
- **Friendship points from a choice are paid once**, the first time that option goes into `found`. Replays never pay twice and never take back (MAX-082: points never go down).

### 8.3 The choice on screen (MUST)
- On the VN stage the text box stays up and 2 or 3 **order tickets** clip onto the rail above it, swinging in. TAG tickets carry the speaker's face; BIG tickets are gold and land with a stamp; a TIMED choice has a lit fuse along the rail, and its timeout ticket reads like the others so nobody feels cheated.
- Keys 1, 2, 3; arrows or stick and GRAB; mouse or touch; gamepad A. Either player can pick in two-player. Nothing is pre-selected, and the first press after the tickets land is ignored for 0.25 s so a held key never picks by accident.
- **Holding Esc skips lines but stops at every choice.** Skipping never chooses for you.
- After a pick: the chosen ticket gets "ORDER UP!", the others slide away, the toast appears for 2.5 s, top right. Reduced motion: no swing, no slide.
- Bots, the attract mode and headless runs never see a choice. Story QA tools set `MAX.story.autopick = (choice) => optionId`.
- Plain ASCII, readable with the sound off. Labels at most 40 characters, toasts at most 45.

### 8.4 The other screens (MUST for the shelf and chapter replay, SHOULD for the rest)
- **STORY screen:** each scene card shows dots for the choices in it (found options filled). A shelf of eight plates for the endings, with hints (5.9). A goose counter. Per world, a "REPLAY THIS CHAPTER" button once the ending has been seen.
- **Results screen:** Colette's word stamp; a rival's duel trophy.
- **Map:** a boss's mini-game appears at its world once it has joined, in its ally or rival skin.
- **Rival perks** (heart 3 of a rival boss, same size as the ally perks, made from existing mods; not balanced yet):
| Rival | Perk | Effect |
|---|---|---|
| Brenda | Pedal Down | score +8%, shift 6 s shorter |
| DJ | The Drop | combos of 5+ pay 10% more, combo break costs one extra step |
| Scorchard | One Fall | MAX window x1.1, burn window x0.9 |
| Nonna | Needs Salt | PERFECT x1.1, patience x0.95 |
| Glorbulon | Rival Host | tips x1.2, customers arrive 8% faster |

### 8.5 Chapter replay (MUST)
After the first ending, any world can be replayed from its first scene. Picks of that world and later are cleared (they stay in `found`), then the director plays the world's scenes in order. Before each shift a card offers **COOK IT** or **JUST THE STORY**; JUST THE STORY goes straight to the scenes after the shift and counts guests as served at PERFECT. A rival pick still offers its duel. The chapter runs on to the router and an ending. Stars, scores, unlocks and friendship points are never touched. Leaving halfway keeps the picks made so far.

### 8.6 Test plan (MUST)
1. **Validator** (`tools/validate-story.mjs`, in `npm run check`). Every condition parses and names a declared flag, a choice id, or a known `cook`, `duel`, `seen` or `ending` key, with a value that exists. Choices: 2 or 3 options, unique ids, labels at most 40, toasts at most 45, at most 4 lines an option. A scene with a choice has 4 to 10 visible lines on every path, other scenes 4 to 8. Every `key~variant` has a base and a `when`. Every ending's scenes exist; only the last has an empty `when`. **Canon guard:** the script with option 1 everywhere and no flags equals today's script (saved once as `tests/fixtures/story-canon.json` before any writing starts), except for at most one added line per choice and the rewordings this document lists (C01's blessing line, C13's pen line, K08's line for Colette).
2. **Walker** (`tools/story-walk.mjs`, pure data, no game, run by a unit test in `npm test`). It plays the campaign order and the router as a player who picks by a policy: option 1 everywhere; each option of each choice forced once with the rest canon; the last option everywhere; 5,000 seeded random walks; the routes in 5.9. Each policy runs twice: kitchen facts all empty, and all best. It fails if any ending is never reached, any route misses its ending, any option is never picked, any `if` line is never shown *or never hidden*, any variant never plays, any walk ends in no ending or two, any scene breaks its line limits, or **the endings reached differ between empty and best kitchen facts** (rule 4). It prints a coverage table.
3. **The real game** (`tools/story-campaign.mjs --route <ending> [--shot DIR]`, before each release, not in `npm run check`): a new save on STORY difficulty, the novice bot cooks, `autopick` follows the route, all fifteen shifts. It checks that the ending's scenes played in order, `story.endings` has it, nothing errored. Run all four main endings; secret ones once built; plus one CHILL run with the average bot and random picks. Look at the screenshots of every choice.
4. **Chapter replay**, in the real game: finish one ending, replay world 5 with JUST THE STORY, reach a different ending, check stars and friendship points are unchanged.
5. **Save tests:** migration 1 to 2; an old mid-campaign save reaches the canon ending; damaged picks are dropped; friendship points from choices are paid once only.
6. **Lost player** (like `arrows.test.js`): presses whatever comes, 1.5 s late, and always reaches an ending. Holding Esc through the whole campaign stops at every choice.

### 8.7 Build plan: a small crew, four sessions
| Session | Who | What | Done when |
|---|---|---|---|
| 1 | story engineer | Save v2, conditions, the choice node and tickets on the VN stage, `if` and `pick` lines, variants, the router (with only `seconds` in it), toasts, validator and walker with the canon guard | Today's campaign plays unchanged; walker green |
| 2 | writer | All 24 choices, every callback, the duel lines, `4-1-post~gone`, `4-2-post~gone`, the four main endings and their router entries, the routes file | Validator and walker green, four endings reachable |
| 3 | UI + QA | STORY shelf and chapter replay, conditional barks, guests (one `cameos` list passed to `startShift`), `story-campaign.mjs --route`, screenshots | Four routes pass in the real game on STORY |
| 4 | everyone, COULD | Rival duels (MAX-132), mini-game skins (MAX-125), MUM'S KITCHEN, HONK, RIVAL ROYALE, blessings, the halo and Minnie's colour, keepsakes, rival perks | Each behind its own issue |

**Art asks:** a small Minnie Mum customer sprite for her guest order (until then, any customer body with her name plate); the halo straightening on Encora's portrait; Minnie's colour steps; ticket and stamp art for the rail.

### 8.8 Later: the overworld (MAX-126)
A chat with somebody on the overworld is a scene like any other, so it can carry a choice node and conditions with no new format. Guests and rivals found there can use the same `cameos` table.

---

## 9. House rules for writing choices
- Every option must be the one *somebody* would pick. If one is plainly "the good answer", rewrite the others until they are tempting.
- Each option is funny on its own. Nobody should feel they missed the joke by choosing.
- The ticket is in the speaker's voice: Max is all gas, Baron is velvet, Bandit denies things. Read the three tickets aloud: you should hear three people, or one person three ways.
- No option is cruel, and nobody is mocked for being kind, hungry, old, small or sauced.
- A callback knows, it does not explain. "You sat with me and a goose" beats "Remember when you chose to follow me?"
- Flirting: between grown-ups, teen rating, never aimed at Max. Encora and Sir Loin, Brenda and Baron, Rosa and Scorchard.
- Plain ASCII, at most 90 characters a line (aim for 60), barks 45, labels 40. Run the validator.

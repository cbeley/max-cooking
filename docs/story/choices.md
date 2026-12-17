# CHOICES HAVE CONSEQUENCES (MAX-123)
The blueprint for a branching MAX COOKING: real choices, consequences you can feel, eight endings. Design only. The engine follows this; the words go in `src/content/story.js`. Canon lives in `docs/story/bible.md`; this file never changes the truth about the fire.

Client, 2026-12-16: *"CHOICES HAVE CONSEQUENCES! I want a MAX COOKING GAME WITH A MAX STORY WITH MAX CHOICES!"*

Shift numbers are as the player sees them (1-1 to 5-3). Scene keys count from 0, so shift 1-2 is `0-1` and its scene is `0-1-pre`.

**Must-haves are marked MUST.** Everything else is SHOULD (do it if the session allows) or COULD (later, or never, and nobody cries).

---

## 1. The rules that keep it fun and finishable
1. **Same road, different company.** The five worlds and fifteen shifts never change: you always chase five knobs, feed five bosses and reach the Great Stove. Choices change *who is beside you, who is against you, who orders what, what is said about you, and how it ends.* That keeps the cooking game whole and the writing finishable.
2. **Choices give, they never take.** No option lowers anything. A "wrong" answer just gives to somebody else (Encora instead of Minnie, Bandit instead of Rosa). Nobody is scolded for a choice, ever.
3. **The first option is the canon line.** Option 1 of every choice is what the script says today. A save that never chooses (old saves, bots, the attract mode) plays the current campaign word for word and reaches the canon ending.
4. **Every ending is reachable on STORY difficulty with no cooking skill.** Endings depend on scene choices. Cooking results add colour and can open a *second* way to something, never the only way (section 6).
5. **Fast.** A choice costs about three seconds. At most one choice per scene (two in the finale). A branch is one to three lines, then the scene folds back. No timers, except where a timer is the joke.
6. **Every ending ends at a table.** Even the strangest one. Somebody always asks for seconds.
7. **Max never flirts and is never flirted with.** He is 19 and busy. Flirting is between the grown-ups, at about a teen rating, and Max's choices can *seat them together*.

## 2. Kinds of choice
| Kind | What the player does | Looks like | Example |
|---|---|---|---|
| **SAY** | Picks what Max says | 2 or 3 order tickets on the rail, in Max's voice | "Hey. Are you okay?" |
| **TAG** | Picks who answers. Rosa's word: you tag a crew mate in | Tickets with a portrait each | Baron: "Madam. Allow me." |
| **DO** | Picks an action | Tickets with a verb in capitals | EAT THE BISCUIT |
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
  c -->|option 1 = canon| o1[1 to 3 lines]
  c --> o2[1 to 3 lines]
  c --> o3[1 to 3 lines]
  o1 --> f[shared lines,<br/>some with if:flag]
  o2 --> f
  o3 --> f
  f --> d[DUEL, only on a<br/>rival option] --> e[next scene, untouched]
```

**Why it stays finishable.** Counting today's script (42 scenes, about 290 lines), this design adds about **230 lines**: about 70 inside the 23 choices, 55 callback lines, 25 for the five rival endings to boss fights, 8 for Encora's empty seat in world 5, and about 75 for the endings. That is a good writer session and a half, not a rewrite.

## 4. What the choices change
Nothing below is a number on screen. The player feels it through faces, lines, guests and endings.

### 4.1 Encora's trust (MUST)
How often you chose her: asked how she was, covered for her, sat with her. Starts at 0. Seven choices can add to it, to a most of 8. Canon play gives 1.
- **Feels like:** her halo is a bent dinner plate. At trust 4 it straightens. (SHOULD, art: one flag passed to the portrait.) She says `tipsy` less and `love` more in callback lines.
- **Decides:** whether she comes back by herself in the finale if you set no plate (section 5).

### 4.2 Minnie's warmth (MUST)
How often you treated Minnie Mum as a person and not a villain: kept her biscuit politely, invited her to dinner, gave her a seat, asked about her dish. Canon play gives 3, a most of 8.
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
minnie neutral [show:knobs]: One little click, dears. Nobody is ever burned again.
encora shocked [look:apron close]: WAIT! Do not click! Sorry! Parking!
brenda smug: Doris goes ANYWHERE. Even through a ceiling.
max shocked: You came back! We did not even set you a plate!
encora love [pick if:covered]: You lied for me on the radio. Badly. I owed you one.
encora love [pick if:sat]: You sat with me and a goose. Nobody sits with me and a goose.
encora love [pick if:asked]: You asked if I was okay. I have been thinking about it for weeks.
encora love [pick]: You kept choosing me, darling. Somebody had to choose you back.
encora sad: Minnie. It was never your second that burned it. It was mine. I gave you two.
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

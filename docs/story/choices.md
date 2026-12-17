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

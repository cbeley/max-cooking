# MAX COOKING: meme and internet-culture research (MAX-025)

Written 2026-12-12 by the meme researcher. Client brief: "no boring same-old cooking game, WIDE APPEAL, all the audiences, all the memes."

## 0. How to read this

**Method.** Web searches (Know Your Meme, Daily Dot, TV Tropes, Wikipedia, NPR, food and gaming press), then my own judgement. Where a claim comes from a search result I link it. Where I could not find a page for a format I link a Know Your Meme *search* (`knowyourmeme.com/search?q=...`), which always resolves, and say so with `[search]`. I did not open every page in full: search summaries were my evidence, so treat origin dates as approximate.

**Evidence vs opinion.** The "who gets it", "fresh" and "game idea" columns are opinion. Origin facts are linked. Several search results were thin (no clean origin found for the carbonara-cream joke, cast-iron-soap rule, or "per my last email"); I say so rather than invent one.

**Freshness key.** EVERGREEN = has survived 5+ years and is understood without context. CURRENT = peaked in 2025-2026 and is still in use. FADING = still recognised, using it now reads as late. STALE = using it signals "brand trying to be cool". My search tool surfaced little from after August 2026, so "current" means "current as of the sources linked"; a Gen Alpha reader may know that something died last week.

**Audience codes (used in section 3).** CK home cooks and food forums, TV chef-TV fans, FIN crypto/finance, TEC tech and AI, ANI anime, GYM gym and protein, GAM gamers and speedrunners, OFF office workers, PAR parents and family, CAT pet people, RET retro-internet nostalgics, SHV short-video and Gen Z/Alpha.

**The design rule that matters most.** The client wants wide appeal, and a meme only helps if a person who has *never seen it* still finds the thing funny and readable. Every design in section 3 is therefore built as a **funny character or situation first, reference second**. The reference is a bonus for those in the know (a name, a headline, an achievement title), never the joke itself. Never put a caption that needs the meme to land.

**Engine terms used.** Customers (`type`, `recipe`, `patienceLeft`, `dare` fields in `js/engine/sim.js`; art in `MAX.art.customer.<id>`), shift events (like the world `gimmick` events), upgrades (`MAX.UPGRADES` mutating `mods`, e.g. `patience`, `tipMult`, `burntServe`, `fireBonus`, `autoChop`, `cookSpeedBy`, `comboCap`, `serveTime`), achievements (from `shiftend` stats), headlines (`MAX.FLAVOR.newspaper`), dishes (`MAX.RECIPES`). Existing hooks I rely on: DOUBLE DARE customers, `burntServe`, `fireBonus`, events `serve`, `customer_lost`, `fire`, `bump`, `dash`.

---

## 1. Catalogue: 70 formats, tropes and in-jokes

Columns: **#** · **Format** (what it is) · **Who gets it** · **Source** · **Fresh** · **Original idea for our game**. "Design Dnn" points to section 3.

### 1A. Home-cooking forums and food arguments

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M01 | "Let him cook": give someone room to work; crowd hype for a person mid-flow. Traced to Lil B, 2010; spread via sport and streaming | everyone under 40 | [KYM](https://knowyourmeme.com/memes/let-him-cook-let-that-boy-cook), [Daily Dot](https://dailydot.com/let-him-cook-meme) | CURRENT (still used daily, edging to FADING if brands push it) | Upgrade "Let Him Cook": while a chef stands at a cooker inside its MAX window, customers' patience freezes and a crowd gathers. (D06) |
| M02 | "Someone cooked here" (a good result is "cooked", from a Breaking Bad quote) | Gen Z | [KYM](https://knowyourmeme.com/memes/someone-cooked-here) | FADING | Achievement "Someone Cooked Here": a 5-serve MAX streak; chalk outline of a perfect plate drawn on the counter. |
| M03 | Steak doneness wars: well-done with ketchup vs "blue rare" snobs; the grey band debate | CK, TV | [Tasting Table on the grey band](https://www.tastingtable.com/1880817/why-cooked-steak-has-gray-band) | EVERGREEN | Customers who *want* burnt or raw (D04). Inverts greed: for once the right answer is "stop early" or "go way too far". |
| M04 | Reverse-sear and sous-vide evangelists ("you are doing it wrong") | CK | same + [r/steak result](https://reddit.rtrace.io/r/steak/comments/1bkb7z3/say_hello_to_your_new_method/kvxa4ri/?context=3) | EVERGREEN | Upgrade "Reverse Sear": food moved from oven to pan keeps part of its progress (`throwCook`-like). Tooltip nags you politely about technique. |
| M05 | Cast iron worship: never use soap, never wash, season for 40 years. Experts say a little soap is fine ([The Takeout](https://thetakeout.com/wash-your-cast-iron-skillet-soap-not-dishwasher-1833888489)) | CK, PAR | [Takeout](https://thetakeout.com/wash-your-cast-iron-skillet-soap-not-dishwasher-1833888489) | EVERGREEN | Upgrade "Grandma's Pan": the pan gets faster every use, one forbidden sponge resets it. (D05) |
| M06 | Overlong recipe blog: life story, then ad, then the recipe; the "Jump to Recipe" button. Bloggers cite search ranking and ad revenue ([Kitchen Treaty](https://www.kitchentreaty.com/why-i-dont-just-get-to-the-recipe/), [Barley and Sage](https://www.barleyandsage.com/why-food-bloggers-dont-just-post-the-recipe/)) | everyone who has ever cooked | same | EVERGREEN | A customer whose ticket arrives as a story, with a skip button. (D02) |
| M07 | Carbonara purism: cream in carbonara offends Italians more than pineapple pizza, per one poll ([Time Out](https://timeout.com/news/here-are-all-the-worst-things-you-can-do-to-italian-food-according-to-a-poll-of-italians-020822)); an Italian food historian got abuse for a 1954 variant ([SBS](https://www.sbs.com.au/news/article/nonsense-carbonara-recipe-stirs-viral-debate-landing-italian-historian-in-hot-water/3aoj2ldsz)) | CK, everyone | same | EVERGREEN | A purist customer and a decoy "Suspicious Cream" topping. Our own world 4 is Nonna's Volcano, a natural home. (D03) |
| M08 | Pineapple on pizza | everyone | [Time Out](https://timeout.com/news/here-are-all-the-worst-things-you-can-do-to-italian-food-according-to-a-poll-of-italians-020822) | FADING (very worn) | Do not use as a joke on its own. Use only as the decoy topping (D03), with a twist: some customers *pay double* for it. |
| M09 | "Is it a sandwich?" taxonomy fights (is a hot dog a sandwich, is cereal soup) | everyone | [search](https://knowyourmeme.com/search?q=is+a+hot+dog+a+sandwich) | EVERGREEN | Headline and customer line: "I demand a ruling: is soup a drink?" A "Ruling" dish-name gag, no mechanic needed. |
| M10 | "Girl dinner" (a plate of snacks as dinner), 2023, then boy kibble (a pile of ground beef and rice), reported Aug 2026 ([NPR](https://npr.org/2026/08/16/nx-s1-5898456/girl-dinner-boy-kibble-internet-new-meal-trend)) | SHV, GYM | [NPR](https://npr.org/2026/08/16/nx-s1-5898456/girl-dinner-boy-kibble-internet-new-meal-trend) | CURRENT (kibble), FADING (girl dinner) | Dishes: "Snack Plate Supper" (no cooking, easy for beginners) and "Kibble Bowl". Name them gender-neutral. (D20) |
| M11 | Viral food trends: baked feta pasta, Dubai chocolate (pistachio and shredded pastry), cottage cheese everything ([Wikipedia](https://www.wikipedia.org/wiki/TikTok_food_trends), [Chowhound](https://www.chowhound.com/1986354/best-viral-food-trends-2025/)) | SHV, CK | same | CURRENT, but each trend dies in months | A "Trending Dish" event that is *about the decay of trends* rather than naming one. (D14) |
| M12 | Air-fryer and "everything is better in the air fryer" | CK, PAR | [search](https://knowyourmeme.com/search?q=air+fryer) | CURRENT-ish | Upgrade "Hot Air Gadget": the fryer cooks faster but crowds the bench with a clunky box. Tradeoff upgrade. |
| M13 | "Clean as you go" and chef OCD: the sponge, the wiped counter, "keep a clean station" | TV, CK | [search](https://knowyourmeme.com/search?q=clean+as+you+go) | EVERGREEN | Achievement "Mise en Place": finish a shift with no loose food on the floor. |
| M14 | Reddit relationship-drama format (AITA): "I refused to make the lasagna again, am I wrong?", with the "UPDATE:" sequel ([Bored Panda example](https://www.boredpanda.com/no-lasagna-christmas-mil/)) | SHV, PAR | same | EVERGREEN as a format | The "UPDATE:" returning customer. (D22) Also a headline family ("AITA FOR SERVING IT ON FIRE?"). |

### 1B. Chef TV and restaurant culture

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M15 | The shouting TV chef; "idiot sandwich" (bread slapped on someone's head), from a 2015 comedy sketch not an actual episode ([Daily Dot](https://www.dailydot.com/memes/idiot-sandwich-meme/), [KYM](https://knowyourmeme.com/memes/an-idiot-sandwich)) | TV, everyone | same | EVERGREEN (but tied to a real person) | We parody the *trope*, not the person: a wrong-plate penalty where your chef wears a bread slice hat. No catchphrase. (D18) |
| M16 | "Where's the lamb sauce": a glowing-eyed shitpost from a 2006 episode ([KYM](https://knowyourmeme.com/memes/gordon-ramsays-lamb-sauce)) | TV, older Gen Z | same | STALE (2016-2017 peak) | Skip. If a "missing sauce" joke is wanted, make the missing item a *random prop* (the sauce, the lid, the spatula). |
| M17 | "Yes, chef" / "behind" / "heard" / "corner" kitchen call-outs, spread by a 2022 TV drama ([Uproxx glossary](https://uproxx.com/tv/the-bear-courtney-storer-glossary-chef-speak), [Mental Floss](https://mentalfloss.com/posts/chef-kitchen-slang-words)) | TV, CK, anyone who has worked a kitchen | same | CURRENT (strongest of the TV set) | Chefs auto-shout "BEHIND!" when dashing past a partner. A clean pass gives a bonus. (D17) |
| M18 | Chef-in-an-apron stare ("Carmy in the kitchen"): serious-man-at-the-pass photo captioned with mundane chaos ([KYM](https://knowyourmeme.com/memes/carmy-in-the-kitchen)) | SHV | same | FADING | Skip the photo. Nod: our chef sprite has a "thousand-yard stare" idle after a combo break. |
| M19 | Cooking-show twists ("you now have 10 minutes less, and no oven") and mystery baskets | TV | [search](https://knowyourmeme.com/search?q=mystery+box+cooking+show) | EVERGREEN | TWIST! cards. (D24) |
| M20 | Celebrity judge's critique, "it's missing salt" / "too much on the plate", tasting-spoon drama | TV | [search](https://knowyourmeme.com/search?q=cooking+show+judge) | EVERGREEN | Tasting-spoon customer who tastes first, then tips on the spoonful's quality. Cheap variant of D07. |
| M21 | "Chef's kiss" gesture | everyone | [search](https://knowyourmeme.com/search?q=chefs+kiss) | FADING (over-used by brands) | Only on a perfect MAX serve: tiny kiss FX, no caption. Do not name it in text. |
| M22 | Fire-drill restaurant nightmares: the "kitchen nightmares" tropes of filthy fridges, grease fires, owner in denial | TV | [search](https://knowyourmeme.com/search?q=kitchen+nightmares) | EVERGREEN | Inspector Pennywhistle, who must not see the fire. (D25) |
| M23 | Michelin pomp: tiny food, foam, tweezers, "deconstructed" | TV, CK | [search](https://knowyourmeme.com/search?q=fine+dining+meme) | EVERGREEN | Dish "Deconstructed Sandwich": ingredients served separately on a big plate. Customer line: "Where is the rest of it? Ah. That is the rest of it." |
| M24 | "The rush": tickets pile up, a new voice calls "two covers, fire table six" | TV, CK | [Uproxx glossary](https://uproxx.com/tv/the-bear-courtney-storer-glossary-chef-speak) | EVERGREEN | A "RUSH HOUR" event: a fast wave of orders at half patience, and an obvious drum-roll music cue. (ties to existing spawnRate) |

### 1C. Food delivery and review culture

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M25 | One-star reviews for things not the restaurant's fault (snowstorm, driver, "I did not read the menu"); restaurants post and roast them ([BlogTO](https://www.blogto.com/eat_drink/2023/03/toronto-restaurant-one-star-review-snowstorm/), [Daily Dot](https://dailydot.com/restaurant-warns-uber-eats-note)) | everyone | same | EVERGREEN | A "Review Bomber" end-of-shift card. Fictional reviews, generated from stats ("ONE STAR. IT WAS HOT. I WAS NOT READY."). (D19) |
| M26 | "Arrived cold / late / upside-down" delivery complaints ([Bored Panda](https://boredpanda.com/doordash-applebees-order-bad-smell)) | everyone | same | EVERGREEN | A courier customer at a side window with a 10-second pickup. (D19) |
| M27 | "5 stars, would burn again": ironic praise reviews | SHV | [search](https://knowyourmeme.com/search?q=5+stars+would+recommend) | EVERGREEN | Results screen review line when you caused a fire but still won. |
| M28 | Tip screens: guilt-tripping tip prompts at a counter | everyone in the US | [search](https://knowyourmeme.com/search?q=tip+screen+meme) | CURRENT | Customers whose `tip` is pre-announced by a giant tip-screen glare; the faster you serve, the higher the preselected percentage. Fits existing `tipMult`. |
| M29 | "Karen / manager please" (asking for the manager) | everyone | [search](https://knowyourmeme.com/search?q=karen+meme) | STALE, and a gendered stereotype | **Avoid the name.** Use a neutral "Wants To See The Boss" archetype if needed; the boss is a pet snail named Manager. |
| M30 | Menu inflation and "tiny prices-with-an-asterisk" (shrinkflation) | FIN, everyone | [search](https://knowyourmeme.com/search?q=shrinkflation) | CURRENT | Headline family: "SANDWICH NOW 4 PERCENT SMALLER, 100 PERCENT MORE EXPENSIVE". |

### 1D. Crypto, finance and tech bros

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M31 | "Number go up": simplistic belief that price only rises | FIN | [KYM crypto entry](https://knowyourmeme.com/memes/cryptocurrency); origin claim (SomethingAwful, 2017) comes from a single secondary source ([Hari Seldon almanack](https://hariseldon23.github.io/degen-almanack/content/essentials/memes.html)) | EVERGREEN | Chart Chad's tip as a moving line. (D01) |
| M32 | Diamond hands / paper hands | FIN | [KYM](https://knowyourmeme.com/memes/diamond-hands-paper-hands) | EVERGREEN | **This is our core mechanic**: greed = holding past GOOD. Achievement "Diamond Hands": pull 10 MAX dishes in a row. Burnt = "paper ash". |
| M33 | "Wen Lambo?" | FIN | [Cointree](https://www.cointree.com/learn/crypto-memes/) | FADING | Customer line only: "Wen dinner?" Sports-car icon on a very expensive tip. |
| M34 | HODL (misspelled "hold") | FIN | [CoinDesk](https://coindesk.com/layer2/2022/10/26/crypto-trading-memes/) | FADING | Upgrade "HODL Pan": food in the pan refuses to leave the MAX window longer (`winMax`) but you cannot take it off for 2 seconds. |
| M35 | Meme-stock mobs and "short squeeze" ([KYM wallstreetbets](https://knowyourmeme.com/memes/sites/wallstreetbets)) | FIN, SHV | same | CURRENT (recurs in waves) | The Squeeze event: a crowd all wants one dish. (D15) |
| M36 | "This is fine" calm-in-a-fire | everyone | [search](https://knowyourmeme.com/search?q=this+is+fine) | EVERGREEN | The "Totally Fine Fred" customer, calm while the kitchen burns, who pays more per burning station. Original character, not the dog. (D25) |
| M37 | "Buy the dip" / red candles / green candles | FIN | [search](https://knowyourmeme.com/search?q=buy+the+dip) | EVERGREEN | Tip chart colours (D01). |
| M38 | Rugpull / "trust me bro" scams | FIN | [search](https://knowyourmeme.com/search?q=rug+pull) | FADING | A customer who "pays tomorrow", tip comes late (arrives as a delayed bonus) and may be a fiction. Light. |
| M39 | Hustle-culture grindset influencers ("rise and grind 4 am") | FIN, GYM, OFF | [search](https://knowyourmeme.com/search?q=grindset) | FADING | Customer "Sunrise Sam" arrives at the first second of a shift and leaves at 25 percent of the timer; line: "I already did my best work, it was yesterday." |
| M40 | Tech-bro keynote voice: "we are disrupting the sandwich" | TEC | [search](https://knowyourmeme.com/search?q=tech+bro) | EVERGREEN | Pitch-deck customer who orders by "use-case". Needs only text. |
| M41 | AI hype: "vibe coding" (Feb 2025), "slop" as word of 2025 ([KYM](https://knowyourmeme.com/memes/vibe-coding), [MIT Tech Review](https://www.technologyreview.com/2025/12/25/1130298/ai-wrapped-the-14-ai-terms-you-couldnt-avoid-in-2025/amp/)) | TEC, SHV | same | CURRENT, with signs of backlash ([Substack](https://vibingwithai.substack.com/p/why-vibe-coding-memes-are-becoming)) | The Hallucinating Sous-Chef upgrade. (D16) |
| M42 | "ChatGPT said..." / chatbot confidently wrong ("add glue to the pizza" style) | everyone online | [search](https://knowyourmeme.com/search?q=ai+hallucination) | CURRENT | Same: robot chopper produces a "???" item now and then. Keep it silly, not alarming. |
| M43 | Rate-limit joke: "out of credits, going home" ([Bored Panda AI memes](https://www.boredpanda.com/ai-memes/)) | TEC | same | CURRENT | Upgrade "Free Tier": strong effect for 60 seconds, then "RATE LIMITED" for 10. |

### 1E. Anime and shonen

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M44 | Cooking duels in shonen structure (judged "shokugeki"), over-the-top taste reactions ([TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Manga/FoodWars)) | ANI | same | EVERGREEN as a genre | Tasteburst Judge. We use the *spectacle* (landscapes, waves, dragons of steam), never the sexual "foodgasm" reaction. (D07) |
| M45 | Power-level talk and "it's over 9000"-style number inflation | ANI, GAM | [search](https://knowyourmeme.com/search?q=its+over+9000) | STALE (2008 meme) | Skip the line. Use a "COOKING LEVEL" counter on bosses that rises with score with huge font. |
| M46 | Training arc / "he is fighting while holding back" | ANI | [search](https://knowyourmeme.com/search?q=training+arc) | CURRENT | Upgrade "Training Arc": the first 30 seconds of each shift are slower, then you get a power-up. |
| M47 | Tournament arc rival who says "you have improved, but" | ANI | [search](https://knowyourmeme.com/search?q=rival+anime) | EVERGREEN | Our bosses already fill this role; add a rival chef who drops a dramatic one-liner in the HUD at 50 percent score. |
| M48 | Dramatic speed lines and zoom, "the ancient technique" | ANI | [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Manga/FoodWars) | EVERGREEN | FX layer for any MAX serve (existing FX hook). |
| M49 | Chibi sweat-drop, fainting cartoon eyes | ANI | [search](https://knowyourmeme.com/search?q=anime+sweat+drop) | EVERGREEN | Customer reaction sprite when burnt, one tiny sweat drop. |

### 1F. Gym and protein culture

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M50 | Chicken, rice and broccoli bodybuilder meal ([Mel Magazine](https://melmagazine.com/en-us/story/chicken-broccoli-rice-bodybuilding-meme)) | GYM, anyone | same | EVERGREEN | The "Kibble Bowl" dish and Gains Gary. (D08, D20) |
| M51 | "Boy kibble": protein pile in a bowl ([NPR](https://npr.org/2026/08/16/nx-s1-5898456/girl-dinner-boy-kibble-internet-new-meal-trend), [Vice](https://www.vice.com/en/article/gym-bros-are-ditching-dinner-for-boy-kibble/)) | GYM, SHV | same | CURRENT (Aug 2026) | Same dish, called "Kibble Bowl". |
| M52 | Protein shake in a shaker bottle; "gains", "bulking season" | GYM | [search](https://knowyourmeme.com/search?q=gym+bro) | EVERGREEN | Prop: a shaker bottle crate on the fryer side, throwing it is a trick shot. |
| M53 | Skipping leg day, "do you even lift" | GYM | [search](https://knowyourmeme.com/search?q=skipping+leg+day) | FADING | Achievement "Leg Day": 100 steps taken in a shift. |
| M54 | Gym motivational shout ("one more rep!") | GYM | [search](https://knowyourmeme.com/search?q=one+more+rep) | EVERGREEN | The rep counter. (D08) Do not quote any bodybuilder's catchphrase verbatim; they are real people. |

### 1G. Gamers and speedrunners

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M55 | Speedrun vocabulary: any%, glitchless, frame-perfect, skips ([Wikipedia](https://en.wikipedia.com/wiki/Any%25), [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Main/SpeedRun)) | GAM | same | EVERGREEN | Any% Annie. (D09) |
| M56 | Couch-co-op chaos ruining relationships; a TikTok series with 20 million views of someone yelling during a co-op cooking game ([Daily Dot](https://dailydot.com/husband-yells-at-wife-during-overcooked), [KYM subculture](https://knowyourmeme.com/memes/subcultures/overcooked)) | GAM, PAR, couples | same | EVERGREEN | **Our own audience.** Achievements and an upgrade that celebrate the argument. (D21) We must never use their name or art. |
| M57 | "Skill issue" / "git gud" | GAM | [search](https://knowyourmeme.com/search?q=skill+issue) | CURRENT, but insulting | Not to the player. Only to a customer: "SKILL ISSUE (their stomach)". Avoid on any fail screen. |
| M58 | Boss tropes: "phase 2", health bars, "this is my final form" | GAM | [search](https://knowyourmeme.com/search?q=final+form) | EVERGREEN | Our bosses use these already; add visible "PHASE 2" banner. |
| M59 | Loot-box and "gacha pull" rarity colours | GAM, SHV | [search](https://knowyourmeme.com/search?q=gacha) | CURRENT | Upgrade draft cards already have rarities; add a pull animation and a "pity" counter. |
| M60 | Achievement-sound dopamine, "platinum trophy" | GAM | [search](https://knowyourmeme.com/search?q=platinum+trophy) | EVERGREEN | A "PLATINUM SPATULA" for all 3-star clears. |

### 1H. Office life, parents, cats

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M61 | "This meeting could have been an email" ([Nulab](https://nulab.com/learn/collaboration/meeting-memes/), [Fireflies](https://fireflies.ai/blog/work-meeting-memes/)) | OFF | same | EVERGREEN | Headline plus the "REPLY ALL" event: one email becomes three tickets. (see D10) |
| M62 | "Per my last email" / "circling back" passive-aggression (no good origin source found) | OFF | [search](https://knowyourmeme.com/search?q=per+my+last+email) | EVERGREEN | Pam, the follow-up customer. (D10) |
| M63 | Mandatory fun, team-building, "we are a family here" | OFF | [search](https://knowyourmeme.com/search?q=mandatory+fun) | EVERGREEN | Headlines. Boss intro line: "We are a family. A family that pays. On time." |
| M64 | Dad at the grill: apron, tongs, unsolicited advice, new sneakers ([KYM King of the Hill grilling](https://knowyourmeme.com/editorials/collections/say-goodbye-to-grilling-with-15-king-of-the-hill-memes)) | PAR | same | EVERGREEN | A "Grill Dad" ambient figure who offers "helpful" hints. A variant of D12. |
| M65 | Dad jokes: pun, groan, repeat ([KYM](https://knowyourmeme.com/memes/dad-jokes)) | PAR | same | EVERGREEN | A customer who lowers patience and pays a tip *if you groan* (press a key). Part of D12. |
| M66 | Mom's "did you eat?" call and Tupperware that never returns | PAR, everyone | [search](https://knowyourmeme.com/search?q=mom+did+you+eat) | EVERGREEN | The "Mom Calls" event. (D12) |
| M67 | Cats knock things off tables, testing gravity ([Science Focus](https://www.sciencefocus.com/science/adorable-reason-your-cat-loves-knocking-stuff-off-tables)) | CAT, everyone | same | EVERGREEN | The Counter Cat. (D11) |
| M68 | "If I fits I sits", loaf pose, cat on keyboard | CAT | [search](https://knowyourmeme.com/search?q=if+i+fits+i+sits) | EVERGREEN | The cat sits on one station and "owns" it for 10 seconds: that cooker runs, but you cannot use it. |

### 1I. Retro internet and short-video culture

| # | Format | Who | Source | Fresh | Idea |
|---|---|---|---|---|---|
| M69 | Web-1.0 nostalgia: GeoCities, under-construction GIFs, hit counters; "webcore" with 100 million TikTok views ([Dazed](https://www.dazeddigital.com/science-tech/article/55404/1/why-are-we-all-so-obsessed-with-web-1-nostalgia), [meme.com on GeoCities aesthetic](https://meme.com/memes/geocities-aesthetic)) | RET, SHV | same | CURRENT | The BUFFERING event and a "visitor counter" in the score. (D13) |
| M70 | Brainrot: Italian-style AI mascots like a log with a bat or a ballerina-cappuccino ([KYM](https://knowyourmeme.com/memes/tung-tung-tung-sahur-song-steal-a-brainrot-rap-by-devvey), [Daily Dot](https://dailydot.com/memes/ballerina-cappuccina-meme-italian-brainrot/), [RTE](https://www.rte.ie/culture/2025/0920/1534148-what-is-italian-brainrot-and-should-parents-be-wary-of-it)); and "67" ([NPR](https://npr.org/2025/10/31/nx-s1-5593052/67-dictionary-word-of-the-year-2025)) | SHV, Gen Alpha | same | CURRENT but on its way out | Original absurd mascot customers who order in emojis. (D23) Do not copy the characters; one set was accused of an Islamophobic reading ([Daily Dot](https://dailydot.com/memes/ballerina-cappuccina-meme-italian-brainrot/)). |
| M71 | Classic formats: distracted boyfriend, drake-yes-no, expanding brain, "nobody: ... me:" | everyone | [KYM template list](https://knowyourmeme.com/memes/meme-templates) | EVERGREEN (but template photos are copyrighted images) | Use the *structure* only: a "Drake" UI card between two dish choices drawn in our own style. |
| M72 | ASMR crunch videos and mukbang | SHV | [search](https://knowyourmeme.com/search?q=asmr+food) | CURRENT | The ASMR customer who rewards a quiet kitchen. Part of D14. |
| M73 | "POV: you are..." and "Day in the life of a chef" short-video voiceovers | SHV | [search](https://knowyourmeme.com/search?q=pov+meme) | CURRENT | Shift-start title card in the POV format: "POV: it is 7:58 and the fridge is a lie." |
| M74 | Roblox-era "obby" and "steal a brainrot" gamified kid internet | SHV (kids) | [KYM](https://knowyourmeme.com/memes/tung-tung-tung-sahur-song-steal-a-brainrot-rap-by-devvey) | CURRENT, kids only | Not for us. Listed to say we skipped it. |

---

## 2. What to avoid, and how to parody instead

| Avoid | Why | Do this instead |
|---|---|---|
| Real people and their catchphrases (TV chefs, bodybuilders, rappers, athletes, tech founders) | Rule 8; likeness and defamation risk. Many memes name a real person: the idiot-sandwich meme is built on a real chef and a real host ([Daily Dot](https://www.dailydot.com/memes/idiot-sandwich-meme/)), "let him cook" on a rapper, "67" on a rapper and an athlete | Parody the **archetype** ("a very loud chef", "a muscular regular") with an original name, original catchphrase, new silhouette |
| Copyrighted images and characters: the stock photos behind classic templates, the calm dog in a burning room, the glowing "Carmy" still, anime screenshots, cartoon restaurant screenshots | Rule 8; templates are often licensed photos | Redraw a **new** character who performs the same *situation* (D25); use a template's structure, never its pixels |
| Trademarks and brands: the co-op cooking game we are most compared to, delivery apps, protein brands, AI chatbot names, "Lamborghini" | Rule 8 | Generic words: "Cooking Chaos Co-op", "Bike Courier", "Shaker Bottle", "the Robot Sous-Chef", "a Fancy Sports Car" |
| Hateful origins and co-opted symbols: the frog meme and its derivatives, "OK" hand gesture, 4chan-born imagery, the "Karen" stereotype (gendered), "Italian brainrot" characters whose lore was accused of Islamophobia ([Daily Dot](https://dailydot.com/memes/ballerina-cappuccina-meme-italian-brainrot/)) | Never worth the risk, and wide appeal means parents buy it | Pick the same **joke** (a waiter's tiredness, a crowd's hunger) from a clean origin. If in doubt, ask whether a grandparent would be fine explaining the joke |
| Sexualised "foodgasm" reactions from food anime ([TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Manga/FoodWars)) | Studio rule: no sexual content | Keep the **scale** of the reaction (floating, galaxy backgrounds, steam dragons) with fully clothed, surprised faces |
| Stale or cringe uses: "How do you do, fellow kids", forced slang in tooltips ("no cap", "rizz", "skibidi"), "OK boomer", "it's over 9000", "lamb sauce", brand-style meme dumps | Stale memes tell a young player "adults made this" | See table: use as **headline wordplay and background gags**, never as UI labels. Tutorial text stays plain. If slang appears, time-limit it (headline pool can be swapped without code changes) |
| Punching down: jokes at real-world groups' food ("their cuisine is smelly"), body shaming around gym and diet culture, poverty jokes about delivery drivers | Studio rule | The butt of the joke is always the **bit** (a recipe blog, a cat, a market chart, the chef's own greed) |
| Insults to the player: "skill issue", "git gud", "noob" | Players "terrible at games" are a stated audience | Insult the *customer's* own impatience and the *kitchen's* chaos, never the person holding the controller |
| Alcohol and gambling realism: crypto jokes become "get rich" lessons | Studio rule: cartoonish only | Use the shape of the joke (a line swinging) with fake currency named "Crumbs" |

**General parody method.** (1) Name the *situation* in one clause ("a person who tells a long story before the thing you wanted"). (2) Redraw it as a new character with a new name. (3) Make it a *game rule*, so it is funny even when the reference is missed. (4) Put the reference in a headline, achievement name or ticket line where recognition is a reward.

---

## 3. The best 25 as implementable designs

**Ratings:** 0-5 appeal per audience (5 = "this is made for them"); **NC** = no-context fun for someone who knows no meme (the primary test). **Effort:** S = a day of data/art with no new engine rules; M = a new field or event in `sim.js` plus UI; L = new system or subsystem. **Fresh** as in section 1.

Audience codes: CK TV FIN TEC ANI GYM GAM OFF PAR CAT RET SHV.

### Rating matrix

| ID | Design | Kind | Effort | NC | CK | TV | FIN | TEC | ANI | GYM | GAM | OFF | PAR | CAT | RET | SHV |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D01 | Chart Chad | customer | M | 5 | 1 | 1 | 5 | 3 | 1 | 1 | 3 | 3 | 2 | 1 | 1 | 4 |
| D02 | Blogger Brenda | customer | M | 4 | 5 | 2 | 1 | 2 | 1 | 1 | 1 | 4 | 4 | 1 | 2 | 3 |
| D03 | Nonno Purist and the Suspicious Cream | customer + topping | M | 5 | 5 | 3 | 1 | 1 | 1 | 1 | 1 | 2 | 4 | 1 | 1 | 3 |
| D04 | Doneness Duo | customers | S | 5 | 5 | 4 | 1 | 1 | 1 | 2 | 2 | 1 | 4 | 1 | 1 | 2 |
| D05 | Grandma's Pan | upgrade + item | M | 4 | 5 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 5 | 1 | 1 | 2 |
| D06 | Let Him Cook | upgrade | M | 5 | 3 | 3 | 2 | 2 | 2 | 3 | 5 | 2 | 2 | 1 | 1 | 5 |
| D07 | Tasteburst Judge | boss-lite | L | 4 | 2 | 4 | 1 | 1 | 5 | 1 | 4 | 1 | 2 | 1 | 1 | 4 |
| D08 | Gains Gary | customer | M | 5 | 2 | 1 | 2 | 1 | 2 | 5 | 3 | 2 | 2 | 1 | 1 | 3 |
| D09 | Any% Annie | customer + achv | M | 4 | 1 | 1 | 1 | 3 | 2 | 1 | 5 | 2 | 1 | 1 | 3 | 3 |
| D10 | Per-My-Last-Order Pam | customer | S | 5 | 1 | 1 | 2 | 2 | 1 | 1 | 1 | 5 | 2 | 1 | 1 | 3 |
| D11 | Counter Cat | event + ally | M | 5 | 3 | 1 | 1 | 2 | 1 | 1 | 2 | 2 | 4 | 5 | 3 | 4 |
| D12 | Mom Calls | event | S | 5 | 3 | 1 | 1 | 1 | 1 | 2 | 1 | 2 | 5 | 1 | 2 | 3 |
| D13 | BUFFERING | event | S | 4 | 1 | 1 | 1 | 5 | 1 | 1 | 4 | 3 | 2 | 1 | 5 | 3 |
| D14 | Trending Dish | event | M | 4 | 2 | 2 | 3 | 3 | 1 | 2 | 2 | 2 | 2 | 1 | 1 | 5 |
| D15 | The Squeeze | event | M | 4 | 1 | 1 | 5 | 3 | 1 | 1 | 3 | 2 | 1 | 1 | 1 | 4 |
| D16 | Hallucinating Sous-Chef | upgrade | M | 5 | 2 | 1 | 2 | 5 | 1 | 1 | 3 | 3 | 2 | 1 | 1 | 4 |
| D17 | BEHIND! / HEARD | mechanic | S | 4 | 4 | 5 | 1 | 1 | 1 | 1 | 4 | 2 | 2 | 1 | 1 | 4 |
| D18 | Bread Hat of Shame | penalty | S | 5 | 2 | 5 | 1 | 1 | 1 | 1 | 2 | 1 | 4 | 1 | 2 | 3 |
| D19 | Courier Cal + Review Card | customer + results | M | 4 | 1 | 1 | 1 | 2 | 1 | 1 | 2 | 4 | 3 | 1 | 1 | 4 |
| D20 | Snack Plate Supper, Kibble Bowl | dishes | S | 4 | 3 | 1 | 1 | 1 | 1 | 4 | 1 | 2 | 3 | 1 | 1 | 5 |
| D21 | Couch Co-op Therapy | achievements + upgrade | S | 5 | 1 | 1 | 1 | 1 | 1 | 1 | 5 | 1 | 4 | 1 | 1 | 3 |
| D22 | UPDATE: I Came Back | customer behaviour | M | 4 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 3 | 1 | 1 | 5 |
| D23 | Emoji-Order Mascots | customers | M | 5 | 1 | 1 | 1 | 2 | 3 | 1 | 2 | 1 | 4 | 2 | 2 | 5 |
| D24 | TWIST! cards | event system | L | 5 | 2 | 5 | 1 | 1 | 2 | 1 | 4 | 3 | 3 | 1 | 1 | 3 |
| D25 | Inspector Pennywhistle and Totally Fine Fred | customers | M | 5 | 3 | 5 | 2 | 1 | 1 | 1 | 4 | 3 | 3 | 1 | 1 | 4 |

Every NC is 4 or 5: nothing here depends on knowing the reference.

---

### D01 Chart Chad (crypto and finance bros)

- **Base:** "number go up", diamond hands, red and green candles (M31, M32, M37). Fresh: EVERGREEN.
- **Look:** shiny waistcoat over a hoodie, a tablet showing a candlestick chart, sunglasses on a lanyard. A **live line chart floats over his head** (the tip meter), drawn in the HUD style. Sprite id `chad`.
- **Behaviour:** his tip multiplier follows a random walk drawn as the chart (green = high, red = low). It never affects his patience. **Serving at a green peak** pays x3 on tip, a red dip pays x0.3. Because the chart cycles roughly every 8 seconds you learn to hold the plate and serve at the peak (a throw through the pass is a trick shot that lands instantly, a nice synergy). A MAX plate "mooons" the chart.
- **Order quirk:** he orders the most expensive dish on the board and reads it as "the position".
- **Lines (original):**
  - order: `I'll take the long position on a burger.`
  - happy: `Zero regrets. Maximum crumbs.`
  - max: `THE CHART WENT VERTICAL! CALL MY ACCOUNTANT!`
  - angry: `I sold at the bottom. I always sell at the bottom.`
  - burnt: `It's not a loss until I eat it.`
- **Headline:** `ECONOMISTS WARN: SANDWICH CHART "LOOKS LIKE A MOUNTAIN WITH OPINIONS"`.
- **Engine hooks:** new customer type with `tipCurve(t)` read by the serve score; draw chart in `MAX.art.customer.chad` using `o.t`. Currency name "Crumbs" (no real coins).
- **Appeal:** FIN 5, SHV 4, TEC 3. **Effort M.** **Risk:** gambling feel; the tip is only a bonus and the loss is capped at 0.3x, no "bet" input.

### D02 Blogger Brenda (overlong recipe blog)

- **Base:** M06. EVERGREEN.
- **Look:** cardigan, huge laptop, ring light on a stick, a mug the size of a bucket.
- **Behaviour:** her order **ticket does not appear at once**. A speech bubble scrolls her story ("It all started in the summer of my grandmother's second garden..."); the ticket fills in *one ingredient at a time over 10 seconds* while her patience is already draining. **JUMP TO RECIPE**: the chef can press ACTION in front of her to skip and reveal the full ticket instantly, at the price of a one-star-feeling "ouch" (-15 percent tip). So fast players skip (rude), patient players read the story (rewarded with a bigger tip if they serve the dish perfectly after listening).
- **Order quirk:** "Please note: 14 of my 15 ingredients were just for me." She orders a tier-3 dish.
- **Lines:** order `Before I order, let me tell you about my aunt's windowsill.`; happy `Five stars. I will write 2,000 words about this.`; angry `You did not even read my introduction!`; max `I FEEL A SEQUEL COMING ON!`
- **Achievement:** "Skip Intro": use JUMP TO RECIPE 10 times. **Headline:** `LOCAL WOMAN FINISHES INTRODUCTION, DINNER ALREADY OVER`.
- **Engine hooks:** a `reveal` count on the ticket UI; one new input mapping for ACTION at the pass. **Appeal:** CK 5, OFF 4, PAR 4. **Effort M.**

### D03 Nonno Purist and the Suspicious Cream (carbonara purists)

- **Base:** M07, M08. EVERGREEN.
- **Look:** Nonno: moustache like a pasta twist, one raised finger, flat cap. The **Suspicious Cream** is a topping crate (a pale jug with a question mark) in worlds 4 and 5.
- **Behaviour:** normal customers pay a **+25 percent bonus** if their plate has a cream topping. Nonno will **faint dramatically and leave** if his plate has any topping at all ("SEPARATE THE CREAM FROM THE CRIME!"). His ticket shows a **crossed-out cream icon** so readers of tickets win. A pineapple-style topping crate works the same.
- **Why it works for non-meme players:** it is a *trap you can read*: greed for a bonus versus a single picky customer.
- **Lines:** order `Only egg, cheese, and the courage to stop.`; happy `Finally, someone is not a monster.`; angry `A cream! A CREAM! I need to lie down.`; boss-world headline `NONNO FAINTS INTO SOUP, SOUP FAINTS BACK`.
- **Achievement:** "Purist's Pass": serve 5 Nonno orders with no topping. **Engine hooks:** a `forbid` list on the customer, `plateFits` for the topping already exists. **Appeal:** CK 5, PAR 4. **Effort M.**

### D04 Doneness Duo: Well-Done Wendell and Rare Rita (steak wars)

- **Base:** M03, M04. EVERGREEN.
- **Look:** Wendell holds a ketchup bottle (generic, no brand) like a sword; Rita, in a velvet jacket, carries a tiny thermometer. Their tickets have a **doneness stamp**.
- **Behaviour:** this inverts the main loop. Wendell *requires* a burnt-edged steak (accept `burnt`, via a one-customer `burntServe` of 0.9); Rita *requires* GOOD, and gets angry at MAX because "it is performance art, not dinner". They always appear in pairs with an argument speech bubble between them.
- **Fun for beginners:** pulling early is easy and still scores. **Fun for experts:** a plate-by-plate decision when the rack is shared.
- **Lines:** Wendell `If I can still see pink, we are not done.`; Rita `Show it a flame, then let it dream.`; shared angry `You have ruined the debate.`
- **Headline:** `STEAK ARGUMENT NOW IN ITS THIRD CENTURY`. **Engine hooks:** per-customer accept band on quality (data only). **Appeal:** CK 5, TV 4. **Effort S.**

### D05 Grandma's Pan (cast-iron worship)

- **Base:** M05. EVERGREEN.
- **Look:** a black pan with a ribbon and a tiny shrine light.
- **Behaviour:** an upgrade. Every cook in the **pan** adds +4 percent pan speed (`cookSpeedBy.pan`), up to +40 percent, drawn as the pan getting shinier. A **Sponge** item randomly appears on the counter (a "helpful" assistant leaves it); touching it resets the pan to base *and* gives a funny gasp. A greedy player can bin the sponge.
- **Lines (pan tooltip):** `Seasoned since before you were born. Do not wash. Do not ask.`
- **Headline:** `LOCAL PAN REFUSES TO BE WASHED, CITES "THE OLD WAYS"`.
- **Engine hooks:** a per-cooker counter in `mods` plus a sponge item (`kind:'sponge'`); only ever used in one-pan levels. **Appeal:** CK 5, PAR 5. **Effort M.**

### D06 Let Him Cook (the phrase itself)

- **Base:** M01. CURRENT.
- **Behaviour:** the upgrade. While a chef stands next to a cooker whose food is **inside its MAX window**, the **patience of all customers freezes** and an invisible crowd gathers: little silhouettes lean in from the dining side, murmuring "oooh". Bumping the chef or leaving the station ends it. It rewards the game's central greed: standing still at the pan at the exact moment you want to run to the next job.
- **Why it is funny without the meme:** a crowd holds its breath while one person stirs a pan.
- **FX:** the dining side leans, a "..." bubble appears from each customer; audio drops to a low drum.
- **Achievement:** "He Cooked": freeze 20 seconds in total in one shift. **Headline:** `ENTIRE DINING ROOM HOLDS BREATH, FORGETS TO EXHALE`.
- **Engine hooks:** a mod flag `letCook` checked in the customer patience tick when a chef within `reach` of a cooker with `p` in the max window; read-only FX. **Appeal:** SHV 5, GAM 5. **Effort M.** **Naming note:** the phrase is generic and the origin is a real artist's catchphrase: call it only "Let It Cook" in-game if we want a safer distance.

### D07 Tasteburst Judge (anime cooking duels)

- **Base:** M44, M48. EVERGREEN genre.
- **Look:** a judge with enormous eyebrows and a cape-like napkin, introduced with speed lines.
- **Behaviour:** a mid-world "judging round" instead of a boss: three consecutive dishes judged **GOOD, PERFECT, MAX in order**. Each correct step triggers a **tasteburst**: the background transforms (a wave of light, a galaxy, a steam dragon) and the judge floats up, fully clothed and astonished. Missing a step resets one round. Round 3 hits the existing boss-hit event with a big shake.
- **Lines:** `This broth contains a sunrise.`; `I SEE A MOUNTAIN. THE MOUNTAIN IS CRYING.`; angry `It lacks... a story. And salt. Mostly salt.`
- **Art note:** all the reaction art is **clean spectacle**; no sexual reaction.
- **Engine hooks:** reuse `boss.js` structure with quality-gated hits; FX layer is new. **Appeal:** ANI 5, GAM 4, SHV 4. **Effort L.**

### D08 Gains Gary (gym and protein)

- **Base:** M50, M51, M54. EVERGREEN/CURRENT.
- **Look:** a tank-top giant with a shaker bottle and a huge friendly smile.
- **Behaviour:** he orders a **set**: the same dish **five times in a row** (a **REP 1/5** counter over his head). Each serve counts a rep and raises his tip. Missing the fifth (waiting too long) is a **"FAILED REP"**, but his big cheer if you finish gives a combo bump. In 2P a "spotter" bonus is given if both chefs touch the same plate.
- **Lines:** order `Heavy plate, friend!`; happy `REP COMPLETE! YOU ARE A LEGEND!`; angry `I will do the last one myself. Sadly.`
- **Original-wording note:** do not echo a bodybuilder's real catchphrase.
- **Headline:** `MAN LIFTS SANDWICH 5 TIMES, SANDWICH ALSO LIFTED`. **Engine hooks:** a customer "series" field that keeps the same recipe five times. **Appeal:** GYM 5. **Effort M.**

### D09 Any% Annie (speedrunners)

- **Base:** M55. EVERGREEN in games culture.
- **Look:** headband, stopwatch overlay on her shoulder, a floating **"SPLIT" timer** like an on-screen overlay.
- **Behaviour:** short patience, **huge payout for beating "par"**. A split tick shows green or red against her personal-best ghost. Serving under par earns "PB!" and a coin shower. If you serve exactly on the frame the dish becomes perfect, she shouts "FRAME PERFECT". Nothing needs to be understood: a timer says go faster.
- **Lines:** `Any percent. Do not let me finish a conversation.`; happy `NEW PERSONAL BEST. I am not crying, it's sweat.`; angry `Run reset. Please compose yourself.`
- **Achievement:** "Glitchless": 5 Annies in a row with no dropped food. "Sequence Break": serve a plate by throwing it from the opposite side of the room.
- **Engine hooks:** per-customer `par` time and a HUD split overlay. **Appeal:** GAM 5, RET 3. **Effort M.**

### D10 Per-My-Last-Order Pam (office life)

- **Base:** M61, M62. EVERGREEN.
- **Look:** blazer, lanyard, a tiny cloud-of-pings icon above her head, a mug that says WORLD'S OKAYEST.
- **Behaviour:** she gets **more demanding the longer she waits**. At 66 percent patience a bubble: `Just following up!` and the ticket shows **2nd REQUEST**; at 33 percent `Per my last order...` and the ticket gets a red CC: BOSS stamp (a small screen shake). At 0 she leaves "with a very professional smile". Serving her after the 2nd request still pays but with a smaller tip. Unlike a normal impatient customer, her messages are **information**: they tell you she is about to leave.
- **Lines:** order `Circling back on my lunch.`; happy `Great. Moving this to done.`; angry `Per my last order, I have left.`
- **Headline:** `THIS MEETING COULD HAVE BEEN A SANDWICH`. **Engine hooks:** data only plus two bubble thresholds. **Appeal:** OFF 5. **Effort S.**

### D11 Counter Cat (cats)

- **Base:** M67, M68. EVERGREEN.
- **Look:** a round loaf of a cat with a smug face and a bell.
- **Behaviour:** at random, the cat **jumps onto a counter**, stares directly at the chef, slowly extends a paw, and **knocks the item off** (eye contact is the joke). If a chef catches the item (the existing `catch` event) before it lands, it scores a **CATCH!** bonus. Offer a **fish crate** to turn the cat into an **ally** for the rest of the shift: she sits on a station and, while sitting, shortens its cook time. A second event, **Loaf**: the cat sits on a cooker and refuses to move for 10 seconds, but the cooker works and the player **cannot use it**.
- **Lines (cat has none; a one-word tooltip):** `Mrrp.` The shift-end card says `THE CAT HAS REVIEWED THE FOOD: UNIMPRESSED, WILL RETURN.`
- **Achievement:** "Gravity Works": catch 5 knocked items. **Engine hooks:** an event actor that sets a held-item drop via existing `drop` and `catch` events. **Appeal:** CAT 5, SHV 4, PAR 4. **Effort M.** The most universally liked idea here.

### D12 Mom Calls (parents)

- **Base:** M64, M65, M66. EVERGREEN.
- **Behaviour:** a phone rings at a random moment with a big photo of an unmistakably motherly figure. **Press ACTION within 5 seconds to answer.** Answering fills a small chunk of the MAX meter and gives a **care package** (a free ingredient in the crate) with the line `Did you eat?`. If you ignore it, it rings again, louder, the third time the ringtone clashes with the music for 3 seconds and a customer asks "is that your mother?" It never punishes, it always rewards the cheerful answer. A second version with a **Grill Dad** says one pun ("I'm afraid of elevators, but I'm taking steps to avoid them!") and the chef who **groans** (a dedicated key) in time gets a tip bonus.
- **Headline:** `CHEF ANSWERS PHONE MID-BLAZE, MOM "PROUD BUT WORRIED"`. **Engine hooks:** an event emitting a timed prompt and a mod `meter` reward. **Appeal:** PAR 5, everyone 3. **Effort S.**

### D13 BUFFERING (retro internet)

- **Base:** M69. CURRENT nostalgia.
- **Behaviour:** an event. The screen shows a **dial-up whine** and a loading wheel; all **cookers pause at their current progress**, then hit "99 percent". Then **all of them release at once**, with a rush of "speed boost" for 3 seconds. Smart players start many pots just before the event so they all land in MAX together. A **visitor counter** in a corner (`You are visitor #000417`) counts served dishes, in 1998 web style. "Under construction" tape across a broken station.
- **Headline:** `KITCHEN STUCK AT 99 PERCENT, CHEFS "PRETTY USED TO IT"`.
- **Engine hooks:** a gimmick `buffering` freezing cook ticks then applying a multiplier (compare the existing `flare`). **Appeal:** RET 5, TEC 5, GAM 4. **Effort S.**

### D14 Trending Dish (short-video food trends, ASMR)

- **Base:** M11, M72. CURRENT but cycles.
- **Behaviour:** a **TRENDING NOW** banner picks one dish. For **20 seconds** every serve of it gets x3 and a **view counter** ticks up; then a **"NO LONGER TRENDING"** sting plays, and the dish is **worth less than normal for 15 seconds** (the hangover). A mini-game inside: pre-cook two of the dish at the start of the banner.
- **ASMR variant:** one customer is a microphone-wielding **ASMR eater** who pays x2 if the kitchen has been **quiet** (no dash or bump) in the last 6 seconds and eats loudly and happily.
- **Headline:** `NATION BRIEFLY OBSESSED WITH SOUP, MOVES ON`. **Engine hooks:** a per-recipe price modifier timeline. **Appeal:** SHV 5. **Effort M.** The "trending" word and layout are generic.

### D15 The Squeeze (meme stocks)

- **Base:** M35. CURRENT in waves.
- **Behaviour:** an event. A **crowd chat bubble** says `EVERYONE ORDER THE SOUP!` and for 15 seconds **6 customers all order the same dish**, with a red banner "SQUEEZE". If you batch-cook the dish in one go (a full row of pots) you hit x2 per serve. If you only prepare one pot you get a long queue and angry shouts. At the end, the crowd evaporates and the ticket board resets.
- **Lines:** `Everyone is getting the soup. I do not know why. I will not be left out.`
- **Headline:** `MARKET UNSETTLED AS LUNCH SQUEEZE ENTERS THIRD HOUR`. **Engine hooks:** a temporary override of `nextOrder`. **Appeal:** FIN 5, SHV 4. **Effort M.**

### D16 Hallucinating Sous-Chef (AI hype)

- **Base:** M41, M42, M43. CURRENT.
- **Look:** a small friendly robot arm with a sleepy blue eye ("it is always sure").
- **Behaviour:** an upgrade that sets `autoChop` to 0.3 (**the board chops itself**) but **one chop in six** returns a silly **"???" item** (a rubber glove, a sock, a tiny trophy), harmless, that must be trashed. Each silly item has a label like `confident.` The bot says things proudly. A **Free Tier** variant: x2 speed for 60 seconds then **RATE LIMITED** for 10.
- **Lines:** `I have chopped the onion. It is now a hat. You're welcome.`; error `I am 97 percent sure that is a carrot.`
- **Headline:** `ROBOT CHEF ADDS "A LITTLE MAGIC" TO SANDWICH, MAGIC TURNS OUT TO BE GLUE`. (Cartoony and harmless: the glue gag is a nod to widely-reported chatbot errors, not instructable.)
- **Engine hooks:** a `mods.autoChop` change plus a `junk` output chance in the chop routine. **Appeal:** TEC 5, SHV 4. **Effort M.**

### D17 BEHIND! / HEARD (kitchen call-outs)

- **Base:** M17. CURRENT.
- **Behaviour:** when a chef dashes within 1.5 tiles of another, the dasher auto-shouts **"BEHIND!"** (a big text pop) and the other chef answers **"HEARD!"** automatically if they are *not moving into the path*. A clean pass gives +meter and counts toward the achievement; a collision ("bump") gives a red "OOPS". In solo play the "other chef" is a **ghost sous** that follows a fixed route and shouts its own warnings, so solo players can learn the pattern.
- **Achievement:** "Heard, Chef": 20 clean passes in a shift. **Why it works for non-fans:** it makes dash safe and shows its rule in text.
- **Engine hooks:** listens to `dash`/`bump` events and positions; FX only. **Appeal:** TV 5, GAM 4, CK 4. **Effort S.**

### D18 Bread Hat of Shame (TV chef humiliations)

- **Base:** M15 (idea only). EVERGREEN.
- **Behaviour:** serving a **wrong dish** puts a **bread slice on your chef's head** for 10 seconds (cosmetic plus -10 percent speed), with a sympathetic one-line message `You are wearing a hat now.` Correct serves in the next 10 seconds remove it early. In 2P the *other* chef gets a "pointing" emote. **Never** quotes the real chef's line.
- **Why:** teaches "read the ticket" in a way that is funny rather than punishing.
- **Headline:** `CHEF WEARS BREAD, REFUSES TO COMMENT`. **Engine hooks:** a short debuff in the `wrong` event handler. **Appeal:** TV 5, PAR 4. **Effort S.**

### D19 Courier Cal and the Review Card (delivery and reviews)

- **Base:** M25, M26, M27. EVERGREEN.
- **Behaviour:** a **bike courier** arrives at a side window every 30 seconds and waits for 10; a boxed take-away dish can be **thrown** to the courier window as a trick shot. An **end-of-shift review card** generates fictional reviews from your stats: `ONE STAR: IT WAS ON FIRE. FIVE STARS: IT WAS ON FIRE.`; `DELIVERY WAS WARM, DRIVER WAS A HERO`. (The courier is shown as a hero, not as a target.)
- **Engine hooks:** a second customer slot, plus a stat-driven string generator in `ui.js`. **Appeal:** OFF 4, SHV 4, PAR 3. **Effort M.**

### D20 Snack Plate Supper and Kibble Bowl (food-trend dishes)

- **Base:** M10, M50, M51. CURRENT.
- **Dishes:** `snack_plate` (parts: cheese, olive, cracker, pickle; **no cooking**, tier 1, price 60, easy) with blurb `Dinner, if you squint.`; `kibble_bowl` (beef.pan, rice.pot, broccoli.chopped, tier 2) with blurb `A bowl with no feelings.` Both use existing ingredients where possible; if not, name them with whatever exists.
- **Appeal:** SHV 5, GYM 4. **Effort S.** **Fact field:** "Girl dinner" is described in sources as a 2023 trend ([Wikipedia](https://www.wikipedia.org/wiki/TikTok_food_trends)); the fact line is only legal if verified when written.

### D21 Couch Co-op Therapy (co-op chaos)

- **Base:** M56. EVERGREEN.
- **Achievements (2P):** `Still Together` (finish a shift with no bumps), `Pass The Onion` (hand a food item to your partner 10 times with a catch), `Marriage Counsellor` (drop a plate and make up within 5 seconds by serving the next together), `We Do Not Talk About It` (a combo break caused by your partner, a pop-up with no text).
- **Upgrade "Relationship Insurance":** bumps no longer stun the chef, but each bump awards **a tiny heart that falls off**; at 5 hearts you get a free power-up.
- **Headline:** `HOME KITCHEN SOURS AFTER "I SAID ONION, NOT ONIONS"`.
- **Engine hooks:** stat counters and one mod (`stunTime` 0). **Appeal:** GAM 5, PAR 4. **Effort S.** This is the **honest in-joke of our own genre**: players recognise their own living room.

### D22 UPDATE: I Came Back (AITA format)

- **Base:** M14. EVERGREEN as a format.
- **Behaviour:** a customer who **left angry** has a 40 percent chance to **return once, 45-90 seconds later**, wearing a small `UPDATE:` badge, with a *harder* order and a **x2 tip** if served perfectly. The line is `UPDATE: I thought about it. I am hungry again.` A redemption arc: a loss becomes an opportunity.
- **Headline family:** `AITA FOR SERVING A ROOF TILE? EXPERTS: YTA (YOU TOASTED ABSURDLY)`.
- **Engine hooks:** on `customer_lost` push a delayed respawn using the same `type`. **Appeal:** SHV 5, PAR 3. **Effort M.**

### D23 Emoji-Order Mascots (absurd internet mascots)

- **Base:** M70. CURRENT, short-lived.
- **Characters (all original, invented names):** `Sir Wobble-Noodle`, a fork with a top hat; `Bubbles McGulp`, a goldfish in a mug; `Mr Pancake Thunder`, a stack with eyebrows; `Tiny Tuba Toast`. They speak in a **nonsense chant** ("doo-DOO, flap-FLAP"), and their **ticket is shown only as emoji-style pictograms** (so a player who cannot read quickly still wins, a free accessibility feature).
- **Why:** surreal and kid-safe, and a different sort of fun for readers who do not read much.
- **Engine hooks:** a flag on tickets to use icons only; customer art only. **Appeal:** SHV 5, PAR 4. **Effort M.**

### D24 TWIST! cards (cooking-show twist)

- **Base:** M19. EVERGREEN.
- **Behaviour:** once per shift, a **spinning card** appears with a drum roll and one random rule for 25 seconds: `NO CHOPPING (chop is instant, but the board costs a coin)`, `EVERYTHING TWICE AS FAST (including customers)`, `SWAP: cookers swap places`, `MYSTERY BASKET: the next dish uses a surprise ingredient pair for x2`, `THE FLOOR IS LAVA: stand on a rug or lose a heart`. Cards can be turned off in settings for players who dislike surprises.
- **Lines:** announcer `And now... a twist!`
- **Engine hooks:** a new `twist` module that applies temporary `mods` (the infrastructure already exists for upgrades). **Appeal:** TV 5, GAM 4. **Effort L** (mostly because it needs five working rules, not one).

### D25 Inspector Pennywhistle and Totally Fine Fred (kitchen-nightmare tropes, "this is fine")

- **Base:** M22, M36. EVERGREEN.
- **Inspector Pennywhistle:** a tall figure with a clipboard and monocle who **arrives at a random time and stays 12 seconds**. While she is present **each station on fire and each item on the floor is a strike**, three strikes cost a star. **Chefs can block her view** by standing in front of a burning station and doing the "nothing to see" pose (hold ACTION): a funny and learnable action. She is easily diverted by a **plated dish** thrown her way (a trick shot).
- **Totally Fine Fred:** a customer in a bright sweater who stays **calm while the kitchen burns**; he pays **+20 percent tip per burning station** (a natural use of the existing `fireBonus`). Line: `Lovely weather. A little warm.` The *image* is an original character; we do not draw a dog in a hat.
- **Headline:** `INSPECTOR GIVES FIVE STARS, LEAVES QUICKLY, DENIES THE SMELL`. **Engine hooks:** a customer type that reads `g.stations` for fire and `g.items` for loose items. **Appeal:** TV 5, GAM 4, OFF 3. **Effort M.**

---

## 4. Ranked recommendations

Ranked by (no-context fun) x (breadth of audiences) / effort. Build the first six first.

1. **D11 Counter Cat** (M): the safest laugh across every age. 
2. **D10 Pam** (S) and **D04 Doneness Duo** (S): data-only customers, instant personality.
3. **D12 Mom Calls** (S) and **D18 Bread Hat** (S): tiny rule, big warmth.
4. **D06 Let Him Cook** (M): the one meme-name that should be in the *upgrade list* and the trailer.
5. **D01 Chart Chad** (M): the strongest single character for the "crypto bros" ask; its mechanic stands alone.
6. **D02 Brenda** (M) and **D03 Nonno** (M): the cook-audience characters that make hobby cooks feel seen.
7. **D21** (S), **D17** (S), **D13** (S): cheap flavour that works fine without art.
8. **D16, D14, D15, D22, D23, D19, D25, D08, D09** (M): second wave.
9. **D07 Judge** (L) and **D24 TWIST!** (L): premium features for a later wave.

**Notes for the writer role.** Keep every headline short, with a reversal at the end. The best headlines here reuse a real-feeling phrase and break it with food. Avoid any slang that will date before the game ships; time-stamp trend jokes ("67", brainrot) in a **swappable pool** of lines, not in the core text. **Notes for the art role:** for each customer list a clear *silhouette prop* (chart, laptop, cat ears, thermometer, shaker) that reads at 48px; the prop is the character.

**Not tested.** Nothing here has been implemented or play-tested. Engine hooks are described from reading `DESIGN.md`, `js/engine/sim.js`, `js/engine/mods.js` and `js/data/flavor.js`, and each should be confirmed by whoever picks it up. Search results about meme *freshness* are limited by what the search tool surfaced; I had little data after August 2026.

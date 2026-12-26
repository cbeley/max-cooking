# THE FIVE COURSES AND SECONDS (MAX-069)
Encora's old band. The script is `js/data/pantheon.js`; if the two disagree, the script wins. Canon comes from `docs/story/bible.md`.
**Artist: part 1 is all you need.** Then: 2 the characters, 3 the break-up and reunion, 4 how they visit, 5 the song, 6 the cutting room.

**The idea in one breath:** the greatest girl group in heaven had five courses on the poster and six women on the stage. Each of them has spent thirty years sure that she was the spare.

| | Course | Plays | Lives now | First seen |
|---|---|---|---|---|
| **Midnight**, Goddess of the Fridge Light | Cheese | Harmonies, and the lights | Every fridge there is | Max's Diner, after 1-3 |
| **Umami**, Goddess of the Fifth Taste | Soup | Bass | The back booth in Neon. Nobody noticed | After 2-3 |
| **Al Dente**, God of Firm Boundaries | The bill | Manager | A storage unit, with their instruments | After two of them are found |
| **Hangry**, Goddess of the Hour Before Lunch | Starter | Drums | Sells sandwiches in Inferno | After 3-3 |
| **Flambe**, Goddess of Showing Off | Dessert | Lead guitar | Inside a volcano, pretending to be an oven | After 4-3 |
| **Mise**, Goddess of Having Everything Ready | Salad. Do not bring it up | Keys, and telling people where to stand | The pantry deck of the Orbital Bistro | After 5-3 |
| **Encora**, Goddess of Seconds | Not on the poster | The voice | With us | Always |

(Screen names are plain ASCII, so it is "Flambe" in the game. On her own posters and merchandise, draw the accent. She would insist, loudly, then apologise.)

---

# PART 1. ART BRIEF

## Rules for all of them
- **Pin-up confidence, about a teen rating.** They dress for themselves and they know exactly how good they look. Fitted, slit, off the shoulder, corseted, booted: yes. Nudity, see-through cloth, underwear as the whole outfit, camera-up-the-skirt angles or anybody looking cornered: no.
- **Every one is an adult and looks it.** They are thousands of years old; the age given is how old she looks. Adult faces: cheekbones, real noses, heavier lids, laugh lines where noted. Never small, big-headed or childlike, and no school clothes.
- **The glamour has a flaw in it.** Each design has one thing that is slightly ridiculous. Never clean it up. It is why people will love her.
- **Four different sexy.** Umami does not try. Hangry could carry you. Mise is in charge. Flambe is a firework that blushes. Midnight is an open door at 2 a.m. If two of them could swap poses, redraw one.
- Portraits follow `js/art/portraits.js`: bust, bottom centre at 0,0, about 420 by 520, facing right, thick plum outline, light from top left. The **silhouette test:** fill all seven with black and name them at 60 pixels.
- Looks are passed as `o.look`: nothing = everyday, `stage` = the reunion, and one more each, named below.

## Side by side
| | Silhouette in one shape | Body | Height | Looks | Skin | Hair | Main colours | Name plate |
|---|---|---|---|---|---|---|---|---|
| Encora (exists) | Whipped cream on a sofa | Big and soft | Medium | 60 | Fair, rosy | Tall cream swirl | Orchid pink, gold, cream | `#d94fc0` |
| **Midnight** | A cloud with a lit doorway | Plus size, heavy curves, round shoulders | Medium | 35 | Deep brown, cool light on it | Huge soft cloud, wider than her shoulders | Blue-black, ice white, one butter yellow | `#2b3470` |
| **Umami** | A long S, like a ribbon of kelp | Tall, slender, all hip and collarbone | Tall | 42 | Warm tan | One flat sheet to the thigh | Kelp green, broth copper | `#2f7a4b` |
| **Hangry** | A shield: V shape | Very tall, broad, muscular, strong thighs | Tallest | 38 | Light golden | Thick loaf plait worn as a crown | Cobalt blue, crust gold | `#1f6fd6` |
| **Flambe** | A match: small, with a lot on top | Short, hourglass, big hips | Shortest | 33 | Very fair, freckled everywhere | Real fire | Orange, hot coral, blue when shy | `#ff6a1f` |
| **Mise** | A throne: wide low base, straight back | Slim, upright, strong arms and shoulders | Seated | 55 | Medium brown | Sharp silver bob | White, celery green, steel | `#8bbf3a` |
| **Al Dente** | A straight vertical line | Long, lean, good forearms | As tall as Hangry's chin | 50 | Dark brown | Short, silver at the temples | Charcoal, cream, claret | `#7d2740` |

## MIDNIGHT, Goddess of the Fridge Light
**She makes you feel:** that it is late, that she is glad it is you, and that there is cake.
- **Face.** Round, calm, beautiful. Huge sleepy dark eyes with one square white highlight in each, shaped like an open fridge. Soft wide nose, full lips in blackberry. Small beauty mark under the left eye.
- **Hair.** An enormous soft cloud of natural black hair, dark blue where the light hits, wider than her shoulders. Stuck in it: fridge magnets. A banana, a lobster, a tiny pizza and three letters. **The letters spell her mood** (see below). She has no idea.
- **Body.** Plus size and drawn as the luxury it is: full bust, soft arms, wide hips, deep curves. The most voluptuous of the group. Nothing about it is ever a joke.
- **Everyday.** Floor-length blue-black velvet gown, off both shoulders, sweetheart neck, boned waist, slit to mid-thigh. Long black gloves. Bare feet in enormous fluffy slippers, which is the ridiculous part. A choker with one tiny bulb on it.
- **Signature light.** She is lit from BELOW AND ONE SIDE by a cold rectangle of light, as if a door were open just out of frame. Ice white rim on that side, velvet dark on the other. Nobody else gets this.
- **Prop.** A bag of shredded cheese, held like a clutch bag. She eats it by the pinch.
- **Pose.** Leaning one shoulder on the frame of an open fridge, hip out, chin down, looking up through her lashes. Two fingers beckon. The other hand is in the cheese.
- **Outfit `robe` (heart 4): Open Late.** Long ice-blue satin dressing gown over a black slip dress, belt tied tight at the waist, one shoulder slipping, hair wrapped high in a starry silk scarf with one magnet on it. Mug that says DAY PERSON.
- **Outfit `stage`.** See "The reunion".
- **Moods** (letters in brackets):
  - *neutral* (HM): lids half down, the smallest smile.
  - *happy* (YAY): eyes nearly shut, cheeks up, bulb glowing warmer.
  - *angry* (NO): no frown at all. Eyes fully open for once, rim light gone, the bulb is the only light. Very frightening.
  - *sad* (OH): looks down and away, the bulb flickers, light falls only on her hands.
  - *shocked* (EEK): full daylight on her. Squinting, one glove up, lipstick slightly wrong.
  - *smug* (HA): one brow up, licking a bit of cheese off a glove fingertip.
  - *tipsy* = half asleep (ZZZ): cheek on her own shoulder, one magnet sliding down.
  - *love* (U): looks straight at us, warm yellow light for the first time instead of white.

## UMAMI, Goddess of the Fifth Taste
**She makes you feel:** that you were about to say something clever.
- **Face.** Long and striking, a face off an old coin: strong straight nose with a bump, high cheekbones, dark heavy brows, wide mouth. Sea-green eyes, always half shut. A beauty mark at the corner of her mouth.
- **Hair.** One flat, heavy, gleaming sheet of darkest kelp green, centre parting, down to the thigh, curling at the ends like seaweed in a current. It moves half a second after she does.
- **Body.** Tall, slender, long neck, long legs, sharp collarbones, a real hip. Everything about her is a slow curve.
- **Everyday.** Liquid column dress in broth copper satin, bias cut, one shoulder bare, high slit, open back. Long kelp green coat worn off the shoulders, never on. Copper heels. Small dark glasses, low on the nose. The ridiculous part: **a sticky name badge on the satin that reads HELLO MY NAME IS with nothing written on it.**
- **Prop.** A small lacquer bowl of broth, always steaming. The steam rises in the shape of a question mark.
- **Signature trick.** She is already in the picture. In group art she is at the edge, perfectly composed, and at least one other person is looking round for her.
- **Pose.** Seen three-quarters from behind, looking back over the bare shoulder, glasses pushed down with one finger. Weight on one hip. She is leaving. She would love you to ask her not to.
- **Outfit `kelp` (heart 4): Found You.** Short fitted kelp green jacket dress with huge gold buttons, opaque black tights, knee boots, hair in one enormous high ponytail. No glasses, so we finally see her eyes open. The badge now says UMAMI in five different people's handwriting.
- **Moods.**
  - *neutral*: unreadable. Steam is a question mark.
  - *happy*: one corner of the mouth, one millimetre. Steam is a tick.
  - *angry*: identical to neutral, except the broth is boiling.
  - *sad*: glasses pushed UP to hide the eyes. Steam drifts away from her.
  - *shocked*: glasses fall off one ear, hair still swinging.
  - *smug*: over the top of the glasses, half-lidded, bowl raised in a toast.
  - *tipsy* = flattered: pink ears, holding the bowl upside down, has not noticed.
  - *love*: glasses off, eyes wide open, lost for words. She looks ten times softer.

## HANGRY, Goddess of the Hour Before Lunch
**She makes you feel:** that she could throw you over a wall, and would check you landed well.
- **Face.** Broad, strong, East Asian, square jaw, straight thick brows, dark eyes, a scar through the left brow (door of a vending machine). Dimples that only appear after food. Gold lower-lip shine, no other make-up.
- **Hair.** Bleached honey blonde with dark roots, one fat glossy plait wound round her head like a loaf of plaited bread. Sesame seeds in it. They are real.
- **Ears.** Gold hearing aids, worn like jewellery. She has sat next to a drum kit for two thousand years.
- **Body.** Six foot five. Shoulders like a doorframe, defined arms, strong waist, powerful thighs. Draw the muscle with love. She flexes when she laughs.
- **Everyday.** Cobalt blue leather corset laced in gold over a white shirt with the sleeves torn off. Short pleated armour skirt of gold-edged blue leather with fitted shorts under it. Cobalt thigh-high boots. One steel shoulder plate, which on a second look is a cloche, the silver lid from a posh dinner. The ridiculous part: **a cute lunchbox on her hip with a kitten on it.**
- **Prop.** Two huge wooden rolling pins, used as drumsticks and as a threat.
- **Pose.** Boot up on a crate, pins crossed behind her neck and wrists hooked over them so the arms show, chin up, looking down at us with a slow grin.
- **Two states, and the art has to sell it.** *Before the bite:* hard shadow, jaw forward, blue sparks, hair bristling. *After the bite:* same pose, every angle gone soft, dimples, crumbs, pink cheeks. It should be funny when one replaces the other.
- **Outfit `sunday` (heart 4): Nobody Is In Trouble.** Butter yellow off-the-shoulder sundress with a tight smocked bodice and pockets, arms out, plait down over one shoulder, a half-eaten sandwich. The boots stay.
- **Moods.**
  - *neutral*: looking at a clock that is behind us.
  - *happy*: after the bite. Dimples, eyes shut, cheek full.
  - *angry*: before the bite. Flared nostrils, sparks, a vein, perfect teeth. Attractive and alarming.
  - *sad*: holds the empty lunchbox in both hands. Very large person, very small box.
  - *shocked*: mid-chew, stopped.
  - *smug*: one brow, one biceps.
  - *tipsy* = sugar rush: star pupils, icing on the nose, plait coming undone.
  - *love*: offers us half the sandwich. The bigger half.

## FLAMBE, Goddess of Showing Off
**She makes you feel:** that the whole room just got warmer and she is mortified about it.
- **Face.** Heart-shaped, freckles everywhere, huge amber eyes, upturned nose, big wide stage mouth in coral red. A gap in her front teeth. A grown showgirl's face: cheekbones, heavy lashes, laugh lines. She blushes from the collarbone up and it shows.
- **Hair. It is fire,** and it is the best mood gauge in the game. On stage: a huge orange and gold blaze twice the height of her head. Comfortable: a soft flickering bob. Embarrassed: **a tiny low blue pilot light.** Keep the shapes chunky and flat, three tones, no soft glow.
- **Body.** Short, hourglass, big bust and big hips, small waist, round thighs. Built like an old-fashioned pin-up and poses like one, for exactly as long as she forgets people are looking.
- **Everyday.** Hot coral satin corset top, gold flame boning, high-waisted orange shorts, coral thigh-high boots with a burnt toe. Over all of it, an enormous shapeless grey cardigan, **which she keeps pulling shut. It is always falling off one shoulder, and one cuff is smoking.** That is the ridiculous part.
- **Prop.** A chef's blowtorch worn in a thigh holster, and a tiny fire extinguisher worn as a necklace.
- **Pose.** Two halves. Hips, legs and one thrown-up arm are pure showgirl. The other hand is holding the cardigan shut, and she is peeking out from under her own fringe.
- **Outfit `oven` (heart 4): Indoor Voice.** Fitted black tuxedo jacket worn as a dress, satin lapels, fishnets, red heels, top hat with a hole burned through by her hair. Cardigan finally gone. She looks straight at us.
- **Moods.**
  - *neutral*: bob of small orange flames, fingers on the cardigan.
  - *happy*: big gap-toothed grin, sparks, then one hand over the mouth.
  - *angry*: white-hot, hair straight up, cardigan on fire. Immediately sorry.
  - *sad*: pilot light. Chin in the cardigan. The only small thing she ever does.
  - *shocked*: hair goes out. One curl of smoke.
  - *smug*: on stage. Wink, finger gun, full blaze, one shoulder rolled forward. Show-stopping.
  - *tipsy* = applause: dizzy smile, heart-shaped flames, hat over one eye.
  - *love*: hair goes soft rose pink and quiet. She whispers.

## MISE, Goddess of Having Everything Ready
**She makes you feel:** underdressed, and then looked after.
- **Face.** Fifty-five, severe and gorgeous. Cheekbones you could plate on. Grey-green eyes, crow's feet, one silver brow permanently up. Red-framed cat-eye glasses on a chain. Sharp matte red lips. The only red on her.
- **Hair.** Silver bob cut with a ruler, one side to the jaw and one side shorter. Not one hair out of place, except the one at the back that she does not know about.
- **Body.** Slim, straight-backed, strong shoulders and arms from a lifetime of pushing her own wheels. Long legs, crossed.
- **The chair.** She uses a wheelchair and it is the most beautiful object in the game: white enamel and steel, curved like a vintage car, a high back like a throne, **spice drawers down both sides with neat labels,** and a steel arm that swings round with six tiny bowls on it. It is her power, her desk and her stage. No blanket, no pity, nobody pushes it. In the kitchen sprite it should look fast.
- **Everyday.** White tailored dress like a chef's jacket taken to a couturier: double row of steel buttons, plunging but precise neckline, nipped waist, pencil skirt slit to the thigh, celery green lining. White opera gloves. Celery green stilettos. Tape measure round the neck like a scarf.
- **The ridiculous part:** one drawer is always very slightly open and something awful is trying to get out of it. A string of fairy lights. A rubber chicken. Thirty years of post.
- **Prop.** One tiny glass bowl, held up between finger and thumb. It contains a single pea.
- **Pose.** Throne pose. Legs crossed, one elbow on the arm of the chair, cheek on two fingers, pea in the other hand. She has been expecting you. You are four minutes late.
- **Outfit `jumble` (heart 4): Not Ready.** Huge inside-out band shirt off one shoulder, belted as a dress, bare legs crossed, odd socks, glasses in her hair, lipstick on and nothing else finished. Drawers open, everything spilling out, laughing. The most attractive she has ever been.
- **Moods.**
  - *neutral*: assessing you.
  - *happy*: straightens her glasses, which were already straight.
  - *angry*: removes one glove, finger by finger.
  - *sad*: turning an empty bowl round and round.
  - *shocked*: every drawer flies open at once.
  - *smug*: lists it on her fingers. Half-lidded, pen behind the ear.
  - *tipsy* = overstimulated: hair out of place, label stuck to her forehead that says FOREHEAD.
  - *love*: gives us the pea.

## AL DENTE, God of Firm Boundaries
**He makes you feel:** that somebody competent is here, and that he has noticed you have not eaten.
- **Face.** Handsome in a tired way. Long face, strong jaw, short neat beard with silver in it, deep-set dark eyes, laugh lines he denies. Reading glasses, pushed up or held in the teeth. A small scar on the chin (tambourine).
- **Hair.** Short, tight, silver at the temples.
- **Body.** Very long, very lean, wide shoulders, beautiful hands. **Forearms.** Give them as much care as any face in this document.
- **Everyday.** Charcoal three-piece suit without the jacket: fitted waistcoat, cream shirt, collar open two buttons, claret tie pulled loose, sleeves rolled above the elbow. Jacket over one shoulder on a finger. The ridiculous part: **a kitchen timer clipped on as a tie pin, always running,** and one strand of spaghetti behind his ear where a pencil should be.
- **Prop.** A clipboard. On the back, where only we can see it, a faded photo of six women.
- **Pose.** Leaning on a doorframe, exactly on the threshold and not one centimetre over it. Arms crossed, sleeves rolled, looking at us over the glasses.
- **Outfit `soft` (heart 4): Eleven Minutes.** Pasta goes soft at eleven. Cream cable-knit jumper with the sleeves pushed up, loose trousers, no tie, no timer, glasses on, barefoot, holding two mugs. He looks as if he has slept. Devastating.
- **Moods.**
  - *neutral*: pen, clipboard, one brow.
  - *happy*: smiles at the clipboard instead of at you.
  - *angry*: takes the glasses off. That is all.
  - *sad*: pinches the bridge of his nose, timer stopped.
  - *shocked*: the spaghetti falls.
  - *smug*: rolls one sleeve up one more turn. He knows.
  - *tipsy* = ninety seconds of softness: shoulders down, tie off, humming.
  - *love*: the glasses steam up.

## The reunion: look `stage` for all six, plus Al
One family of outfits, so that they read as a band, cut six ways so that they still read as themselves. **Deep plum satin, gold trim, and each woman's own colour as the lining.** Each wears her course on her, in gold.
| | Cut | Number |
|---|---|---|
| Hangry | Halter catsuit, bare back and arms, cobalt sash, thigh boots | I, on the belt buckle |
| Umami | Long backless gown, high slit, copper lining, coat finally worn properly | II, on the open back |
| Mise | Sharp plum tuxedo dress with deep V, chair re-enamelled plum and gold, underlit | III, on the wheel hubs |
| Midnight | Corset gown with a train of tiny bulbs, opaque black gloves to the shoulder | IV, as fridge magnets |
| Flambe | Showgirl bodysuit, gold flame skirt open at the front, boots, **no cardigan** | V, burned into the guitar |
| Encora | Her tablecloth gown, re-cut by Mise: off the shoulder, fitted, plum and cream check, the gravy stain embroidered over in gold. No boat. Both watches tell the same time | **& SECONDS**, on a sash |
| Al Dente | Plum velvet dinner jacket, black shirt open three buttons | A stamp on his hand: PAID |

**The old poster** (a prop, needed in several scenes): plum and gold, six women in silhouette, title THE FIVE COURSES. The right-hand edge cuts through the end of an ampersand, as if the paper had been too narrow. Nobody in the game mentions the ampersand until the end. Sharp-eyed players should get there first.

## If time is short
Order: Midnight, Umami, Hangry, Al Dente, Flambe, Mise, then the poster, then `stage`, then the heart outfits. Midnight is met first and carries the story.

---

# PART 2. WHO THEY ARE
**The rule that keeps them from being types:** each woman's power is the thing she cannot do for herself. Midnight keeps a light on for everyone and sits in the dark. Umami makes everything more itself and has no word for herself. Hangry feeds an army and is afraid of her own hunger. Flambe makes everybody look and cannot bear to be seen. Mise is ready for everything except being loved when she is not. Al holds the door and has never walked through it.

| | Want | Flaw | Secret | Running gag | Power, and how it misfires |
|---|---|---|---|---|---|
| **Midnight** | A visitor who is not sad | Never asks anybody to stay | She found Encora asleep by a fridge and carried her to Max's. The whole story starts with her | Knows what you ate. Does not know about the magnets | Keeps whatever she shines on. It becomes 2 a.m. there |
| **Umami** | Somebody to come and look for her | Tests people instead of asking | She took the sandwich to see if anyone would notice. Someone did | "I do not mind." She has been there the whole time | Makes everything more itself, people included |
| **Al Dente** | To be asked to stay | Respects a shut door so much that he never knocks | Rents the storage unit, tunes the instruments, never cancelled the show | Stands exactly on the threshold. Goes soft at eleven minutes | Trouble cannot cross his line. Neither can he |
| **Hangry** | To be loved in the minute before she is fed | Says the unforgivable thing at 11:52, then hides from it | She told Encora they would be better without her | Two voices in one sentence. The empty kitten lunchbox | Makes the brave braver, and the whole street hungry |
| **Flambe** | To be looked at without anything going wrong | Tries to be small, and cannot | Believes her last rocket burned something down | "HELLO! Sorry. Hello." The cardigan | Burns brighter when watched, goes out when stared at |
| **Mise** | To be wanted when she is not ready | Writes a plan instead of asking the question | The drawers. And ten thousand lunch labels | "Thing: status." The drawer that scratches | Has already chopped it. Also catered a wedding for bees |

**The voices, names covered up**
- Midnight: *"Go to bed. ...Fine. One olive. Then go to bed."*
- Umami: *"You forgot I was here. I do not mind. I have written down the date."*
- Al Dente: *"No. But I would like you to know that I enjoyed the question."*
- Hangry: *"I HAVE NEVER LOVED ANYTHING! ...Is that gravy? I love everything."*
- Flambe: *"My hair is NOT blue. It is... stop looking at it. You can look a bit."*
- Mise: *"You may flirt with me between 4:10 and 4:15. Come prepared."*

Pet names are part of the voice, so do not mix them: "darling" is Encora's, "dear" is Minnie's, "petal", "pumpkin" and "sweet pea" are Hangry's, "trouble" and "gorgeous" are Midnight's. Umami, Al and Mise use none. Flambe's rule: capitals, sorry, then the truth. The two times she is quiet from the first word are the two times it matters most.

**Who they are to each other**
- **Hangry and Mise:** the great friendship. Mise packed her a bowl labelled 11:50 every day, two minutes before she turned. She never stopped writing the labels.
- **Umami and Hangry:** rivals for "the hot one" for nine hundred years. Hangry is the one who comes looking for her, and does it before lunch.
- **Umami and Mise:** a slow burn. Umami is the only person who has seen inside the drawers, and she would buy all of it.
- **Midnight and Encora:** sister and runaway. Midnight never asks what is wrong. She ought to have.
- **Flambe and the DJ:** one is loud when shy, the other is loud because shy. They say "hi" and the whole valley melts.
- **Al and Rosa:** two people who hold everything up, taking turns to notice. All grown up, entirely in eye contact and tea towels.

**And to our crew:** Midnight and Baron keep each other company at night. Umami and Bandit are the only two who can hide from each other. Hangry had La Cuchara's poster on her wall. Baron understands Flambe's guilt before anyone else, and neither knows that it is the same fire. Minnie and Mise recognise each other at once.

**Nobody owns a type.** The flirting is theirs to start and theirs to stop, it is about food and forearms, and nobody is ever too anything to mean it. Adults only: the goddesses never flirt with Max, who is 19 and far too busy. He is the little brother of the piece.

# PART 3. THE BREAK-UP AND THE REUNION
**What happened.** Thirty years ago, the last show. Hangry had skipped lunch because her sandwich was missing. Umami had moved it to see who would notice. Flambe, nervous, ate it. Hangry told Encora they would be better without her. Then Midnight turned the lights down for the encore, twenty thousand people shouted "one more", and in the wings Encora heard another small voice say "one more second". Showing off, she gave it two. She saw the sky go orange and walked out of the front door without a word.

In the dark, each of the others slipped out too, by a different door, for a different small reason. **Each has believed ever since that she was the only one who left,** and that she ended the band. When the lights came up there was only Al, who read the terms and conditions to a full house for forty minutes, slowly, so that they would have time to come back.

**The poster.** It has always said five, and there were always six. Each woman decided that the spare was her. The paper was simply too narrow: the band is called **The Five Courses and Seconds**. Al was going to fix it after the show.

**How it fits the bible**
- It is the same fire as the bible's, seen from the stage. Nothing there changes: Encora told nobody, the second was hers, Minnie and Baron blamed themselves.
- Before the finale the player is only told that the band broke up, that Encora is hiding something (we know that from 2-3 on), and that Flambe saw the sky go orange. **Flambe is a fair red herring:** a careful player will suspect her, and be glad to be wrong.
- "Everything I do comes out twice" pays off again. Encora already apologised to Minnie in the finale. She owes a second one.
- Nothing about the two seconds, or about the ampersand, is said before 5-3 is cleared. The validator checks this.
- Minnie blamed herself, Baron blamed himself, and now five more people turn out to have done the same thing. It is the theme again: everybody was carrying it alone, and it weighs almost nothing shared.

**Order of play**
| Stage | Scenes | After |
|---|---|---|
| 1. One at a time | `meet-*`, and friendship hearts. Around heart 3 each one confesses that she left. The player spots the pattern first | 1-3 on |
| 2. Together, dodging | `band-fridge`, `band-soup`, `band-main`, `band-hottest`, `band-flame` | 2-1 to 4-3 |
| 3. Out with it | `reunion-doors`, `-terms`, `-sandwich`, `-encora`, `-poster`, `-song`, in that order, one per visit | 5-3, all six met |
| 4. The show | `concert-pre`, the song, `concert-encore` in the blackout, the last chorus, `concert-post` | Straight after |

(Shift numbers in this document count from 1, as the player sees them. In the data they count from 0.)

# PART 4. HOW THEY VISIT
- They are **guests after hours**. Nothing in the campaign waits for them.
- **Built (MAX-133):** once her `joins` shift is cleared (and everybody in her `needs` is met), she knocks. After the next cleared shift, before any heart, the player sees her silhouette, "SOMEBODY NEW IS HERE AFTER HOURS" and her `knock` line, with LET HER IN or LATER. The map counter and FRIENDS show it too, so LATER loses nothing. LET HER IN plays `meet-<id>` at her own kitchen; then "JOINS THE REGULARS!" with her first `chat` line and SAVE HER A SEAT. From then on she is a friend like the rest. One knock per shift; meeting order is `order`.
- Only `MAX.PANTHEON.friends` can knock: the five with live portraits. **Al** waits for his portrait; add him to `friends` when it lands (FRIENDS has room: four columns, 20 places).
- The map lights and replay odds above were the first idea and are not built. The band- and reunion- scenes are not played yet.
- **Built (MAX-071): THE ENCORE.** Once the ending has played and all five Courses are met, the next look at the map plays `concert-pre`, the concert (`src/modes/concert`, one button, about 85 seconds; `concert-encore` is shown in its blackout), then `concert-post`. Once per save. The song is `S.concert` in `src/audio/music.js`; every MAX!!! plate brings the next player on (drums, bass, keys, voices, guitar, Encora), a burnt plate makes Flambe shout SORRY on the beat, and the crowd brings everybody back for the last chorus. The game cut of the song: intro 2 bars, verse 4, lift 4, chorus 8, bridge 4, blackout 6, last chorus 8 (up a tone), last line 4. Al has no portrait yet, so his clause is not in it.
- `MAX.PANTHEON.bonds` has the same shape as `MAX.BONDS`, so the Regulars seats, hearts and book can take them as they are. Two extra rules: `needs` (Al comes once two of them are found), and a heart waits until every band member who speaks in it has been met.
- **Small effects** are heart 3 perks, all made from existing mods. None is simply better, except in character:

| | Perk | Effect |
|---|---|---|
| Midnight | Door Left Open | Patience up 20%, walking down 4% |
| Umami | More So | MAX food pays 20% more, GOOD food 10% less |
| Al Dente | The Line | One broken combo forgiven, fire spreads 20% slower |
| Hangry | It Is 11:52 | Customers 15% faster, speed tips 40% bigger |
| Flambe | Everybody Look | MAX MODE 2 seconds longer, 10% score per burning station |
| Mise | Already Done | Boards chop slowly by themselves, patience down 8% |

The numbers are a first guess and have not been balanced with the bots.

## Full heart (MAX-177)
Once all five of her hearts are open, each goddess asks for one more word after a cleared shift: a short scene with one choice. Saffron Sparkle, who is not one of the Regulars, gets one too, once she has judged five of your dishes. The words are in `src/content/hearts.js` and the screens in `src/ui/swoon.js`.

**Tone.** Glam, swoony, teen-rated. Each of them is sweet on another grown-up, and Max is the wingman with the clipboard. He is never the crush (choices.md, rule 7). Nobody kisses on screen; somebody always blushes.

| Who | Sweet on | The scene | Choice | Keepsake |
|---|---|---|---|---|
| Midnight | Baron | Two in the Morning: she wants him awake at 2 a.m., just once | the good cheese / the fridge door open / a blanket | **Title cameo**: she drops in on the title screen with a line |
| Umami | Colette | Booth Four, Table for Two: four hundred words, and she wants five more | ask for a word / glasses off / a second bowl | **Trophy**: Booth Four, Table for Two |
| Hangry | Mise | Ten Minutes Before Lunch: she lifts ovens and is scared of a salad | labelled flowers / burnt toast on purpose / carry her, throne and all | **Poke line** in town |
| Flambe | DJ Slurpquake | The Bass in My Heart: a love song she can only sing to an empty room, and he is behind the yoghurt | LOUD / whispered / he drops a beat | **Title cameo** |
| Mise | Hangry | Not on the List: a date planned to the minute, except the thing | say it / a list with one item / drawer ninety-one | **Trophy**: Not on the List |
| Saffron | Scorchard | Nothing Rhymes With Croissant: he burned her scorecard and apologised in a haiku | judge him / lend him the spare coat / a haiku back | **Poke line** in town |

Hangry's and Mise's scenes are the same date seen from each side, and they read best in that order. The cameos take turns on the title, one each time it opens. Watch them again from her card in FRIENDS (FULL HEART: AGAIN). ROADS TAKEN lists them under FULL HEART.

# PART 5. THE SONG: "SAVE ME A SEAT"
For the composer. Words only; the tune is yours and must be original. Full lyric with singers: `MAX.PANTHEON.song`, or `node tools/validate-pantheon.mjs --print song`.

**What it is:** a warm, strutting disco-soul number with a lump in its throat. Around 112 to 116 beats a minute, so that people cook to it. Major key, with one borrowed minor chord under "late".

**The chorus**
> Save me a seat! Save me a plate!
> I know I'm late, I know I'm late!
> Leave on the light, don't lock the door,
> And when I'm home, just ask me:
> One more? *(ONE MORE! ONE MORE!)*

**The last chorus, where the others answer**
> You saved my seat! You saved my plate!
> I was so late! You said, "We'll wait!"
> Left on the light, left wide the door,
> So here we are, now ask us:
> One more? *(ONE MORE! ONE MORE!)*

**How to make it hummable**
- Lines 1 and 2 are the hook: four beats each, two halves the same shape, the second half a step higher. Stress SEAT, PLATE, LATE, LATE. A child should have it after one hearing.
- "One more?" is a rising question, two notes. The crowd answers with the same two notes turned upside down. That answer works alone as a jingle, so it can hide in the title theme and the results screen long before anybody knows why.
- Keep the chorus within an octave. Nobody should need to be a goddess.

| Section | Bars | Who and what |
|---|---|---|
| Intro | 4 | Fridge hum, one held note. The door opens: full chord |
| Verse 1 | 8 | Bass and drums. Hangry, then Umami |
| Lift 1 | 4 | Keys join. Midnight, very close |
| Chorus 1 | 10 | All, and the crowd |
| Verse 2 | 8 | Mise and keys, then Flambe and guitar |
| Lift 2 | 4 | Midnight, smiling |
| Chorus 2 | 10 | Add claps |
| Clause | 4 | Bass alone. Al speaks. He did not know he had a solo |
| Bridge | 8 | Encora and one soft organ. "It was never you", five times, once to each of them |
| Blackout | 4 | **Silence.** This is where it stopped thirty years ago. The crowd brings it back |
| Chorus 3 | 10 | Up a key, new words |
| Last line | 4 | See below |

**The last line.** It was blank because they all wanted to sing it. In the end they all do. Each has her own line of exactly five syllables, five notes, all at once, stacking into one chord. Then everyone sings a sixth note together: "More!" **Five notes for five courses, and one for seconds.** Bring them in one at a time in rehearsal versions, so that players can hear each line before they collide.

**In the game (MAX-071):** every MAX plate adds a player to the band, in the order drums, bass, keys, voices, guitar, Encora. A burnt plate drops nobody; it makes Flambe shout "SORRY!" on the beat.

**Where it may be heard early:** Midnight hums lines 1 and 2 from the day we meet her. No words, and never the last line.

# PART 6. CUTTING ROOM
Three or more drafts were written for each entrance. The best of those we did not use, in case somebody needs a spare:
| | Kept | Cut |
|---|---|---|
| Midnight | "Do not turn on the big light." | "You are up late. So is the cheese." / "Close the door. You are letting the moon out." |
| Umami | "Do not get up. Nobody did." | "You were about to say something. They always are." / "I was here before the chair." |
| Al Dente | "Better not. I would only enjoy it." | "Nobody panic. I have a clipboard." / "I will not come in. I will stand here, firmly." |
| Hangry | "WHICH OF YOU IS THE SANDWICH?" | "FEED ME, OR BE REMEMBERED." / "I have eaten nothing since breakfast, and I was RUDE to breakfast." |
| Flambe | "I AM AN OVEN! ...Sorry. I am an oven." | "DO NOT LOOK AT ME! Sorry. Look at me a bit." / "HELLO! Sorry. Hello." (now her first chat line) |
| Mise | "You are four minutes late. I had planned for five. Well done." | "Sit. I have prepared a sigh." / "Do not touch the bowls. Do not look at the bowls." |

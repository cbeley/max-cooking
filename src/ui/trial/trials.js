// TASTE TRIAL (MAX-173): after a MISSING SPICE case, the dining room folds up into a paper courtroom ring and the suspects make their
// hot takes. You hold the clue cards from the case; fire the right one at the claim that is not true. Data and pure rules only (no DOM,
// no MAX): the unit tests read this file, index.js runs it.
//
// One trial per dining room (the index is the room, as in casebook.js); a room without one simply has none. Each trial:
//   title, sub        the slam at the start; place, the room's short name (BACK TO THE ...)
//   judge             who presides (a friend's id, drawn as her bust)
//   cast              who stands round the ring: { id, art: 'prop' | 'cust', kind, name } (prop kinds from roomart.js PROP; cust: a
//                     regular, kind = the index into the customer art)
//   cards             the clue cards: { id, name, text, pic, clue } (clue: the casebook key that finds it, for the FOUND star)
//   beats             3 to 5 rounds: { who (a cast id), claims: [{ s, lie }], hit: { call, line }, hint }. In s, *words* are the hot
//                     phrase (drawn loud; every claim has one, so the hot phrase does not give the answer away). lie: the card id
//                     that proves the claim wrong; a beat has at least one.
//   misses            what a speaker says to a wrong pick (any beat)
//   reveal            [{ who, line }] the silly ending; stamp and stampSub, the words on the stamp; pop, what the culprit spits out;
//                     adjourn, the line when somebody skips
// Nobody can lose: a wrong pick gets a joke and the beat's hint, and after two the right card and claim light up. Mistakes only change
// the grade on the stamp.

export const TRIALS = [
  { // 0: Max's Diner, after THE MISSING PAPRIKA
    title: 'TASTE TRIAL!', sub: 'THE DINER vs. THE MISSING PAPRIKA', place: 'DINER', judge: 'encora',
    open: 'Order in the diner! The court is now in session. Hot takes only. Chef, you have the cards.',
    cast: [
      { id: 'jukebox', art: 'prop', kind: 'jukebox', name: 'THE JUKEBOX' },
      { id: 'plant', art: 'prop', kind: 'plant', name: 'THE PLANT' },
      { id: 'cust-1', art: 'cust', kind: 3, name: 'SNEEZY REGULAR' },
      { id: 'pie', art: 'prop', kind: 'pie', name: 'THE PIE CASE' },
      { id: 'cust-2', art: 'cust', kind: 7, name: 'DANCING REGULAR' },
    ],
    cards: [
      { id: 'sneeze', name: 'THE SNEEZE', pic: 'sneeze', clue: 'cust-1', text: 'A regular sneezes every time she walks past the jukebox.' },
      { id: 'clean', name: 'SPOTLESS PIE CASE', pic: 'sparkle', clue: 'pie', text: 'Not one red speck on the pie case. Suspiciously clean.' },
      { id: 'cloud', name: 'LITTLE RED CLOUD', pic: 'cloud', clue: 'cust-0', text: 'A little red cloud floated towards the loud box. Dancing.' },
      { id: 'smoky', name: 'SMOKY SMELL', pic: 'smoke', clue: 'plant', text: 'Something smells smoky. Paprika-y. It comes from the MUSIC.' },
    ],
    beats: [
      { who: 'jukebox',
        claims: [{ s: 'Ladies, gentlemen, pies. I have played *slow ballads* all night long.' }, { s: 'Nobody so much as *sneezes* near me. I am that smooth.', lie: 'sneeze' }, { s: 'I am a *law-abiding* music box. Ask anybody. Not the plant.' }],
        hit: { call: "THAT'S RAW!", line: 'A-CHOO? That was a record scratch. Totally different sound.' },
        hint: 'Somebody DID sneeze by the jukebox. Fire THE SNEEZE at the bit about sneezing.' },
      { who: 'plant',
        claims: [{ s: 'I saw everything. I am a plant. I see *all the light*.' }, { s: 'It was the PIE CASE! It was *covered in red dust*!', lie: 'clean' }, { s: 'I would never lie. I am *ninety percent water*.' }],
        hit: { call: 'NOT TASTY!', line: 'Okay. I made that up. I panic. I am decorative.' },
        hint: 'Red dust on the pie case? The pie case is spotless. Fire SPOTLESS PIE CASE at the dust.' },
      { who: 'jukebox',
        claims: [{ s: 'Paprika? Never heard of her. I only *play songs*.' }, { s: 'Nothing *red* has been near me tonight. Not a cloud. Not a crumb.', lie: 'cloud' }, { s: 'And I *never dance*. I am bolted to the floor.' , lie: 'cloud' }],
        hit: { call: 'OVERSEASONED!', line: 'That cloud was a very small fan. Of my music. It is allowed to dance.' },
        hint: 'A little red cloud was seen dancing over to the jukebox. Fire LITTLE RED CLOUD at the bit about red.' },
      { who: 'jukebox',
        claims: [{ s: 'Fine. Search me. You will find nothing in here but *fresh vinyl*.', lie: 'smoky' }, { s: 'My insides smell of *roses*. And ballads.', lie: 'smoky' }, { s: 'If I had the paprika, the *whole diner* would be sneezing!' }],
        hit: { call: 'SEND IT BACK!', line: 'Vinyl does not smell smoky. Vinyl smells of vinyl. I know that. I am vinyl.' },
        hint: 'What does the music smell of? Fire SMOKY SMELL at what is inside the jukebox.' },
    ],
    misses: ['That one is true, chef. Rude, but true.', 'The court is not convinced. The court is a waffle.', 'Close! Like a souffle is close to a pancake.', 'Wrong card, darling. Shuffle and try again.'],
    reveal: [
      { who: 'jukebox', line: 'FINE! I took it! I just wanted my records to sound a little... SPICIER!' },
      { who: 'encora', line: 'The court finds the jukebox GUILTY of groove in the first degree. Sentence: songs about ketchup only. Forever.' },
    ],
    stamp: 'GUILTY!', stampSub: 'OF GROOVE', pop: 'PAPRIKA!', adjourn: 'The case stays closed. The jukebox walks. For now.',
  },
  { // 1: Neon Noodle Alley, after THE MISSING SOY SAUCE
    title: 'TASTE TRIAL!', sub: 'THE NOODLE BAR vs. THE MISSING SOY', place: 'NOODLE BAR', judge: 'encora',
    open: 'Order in the noodle bar! Slurp quietly. The court is in session, and it is raining hot takes.',
    cast: [
      { id: 'umbrella', art: 'prop', kind: 'umbrella', name: 'THE UMBRELLA' },
      { id: 'lantern', art: 'prop', kind: 'lantern', name: 'THE LANTERN' },
      { id: 'cust-1', art: 'cust', kind: 5, name: 'TIRED REGULAR' },
      { id: 'luckycat', art: 'prop', kind: 'luckycat', name: 'THE LUCKY CAT' },
      { id: 'cust-2', art: 'cust', kind: 9, name: 'NOSY REGULAR' },
    ],
    cards: [
      { id: 'drops', name: 'TRAIL OF DROPS', pic: 'drops', clue: 'lantern', text: 'Little dark drops lead to something wet that should not be.' },
      { id: 'wave', name: 'FRANTIC WAVING', pic: 'paw', clue: 'luckycat', text: 'The lucky cat waves at the dripping thing in the corner. Harder than usual.' },
      { id: 'coat', name: 'TINY RAINCOAT', pic: 'coat', clue: 'cust-1', text: 'A little bottle was seen wearing a raincoat. Indoors.' },
      { id: 'glug', name: 'THE GLUG', pic: 'glug', clue: 'cust-2', text: 'Something under the umbrella went GLUG. Umbrellas do not go glug.' },
    ],
    beats: [
      { who: 'umbrella',
        claims: [{ s: 'Good evening. I am an umbrella. I keep things *dry*. That is all I do.' }, { s: 'I have been *bone dry* all night. Not one single drip.', lie: 'drops' }, { s: 'Rain? Indoors? Do not be *ridiculous*.' }],
        hit: { call: "THAT'S RAW!", line: 'Those drops are condensation. From my feelings. I have a lot of feelings.' },
        hint: 'A trail of dark drops leads straight to the umbrella. Fire TRAIL OF DROPS at the bit about being dry.' },
      { who: 'lantern',
        claims: [{ s: 'I lit up the whole room. I *saw nothing* unusual.' }, { s: 'The soy left by the *front door*. On foot. Tiny little feet.', lie: 'wave' }, { s: 'I am a *paper lantern*. I am far too light to lie.' }],
        hit: { call: 'NOT TASTY!', line: 'Fine. It went to the corner. I am a lantern, not a lighthouse.' },
        hint: 'The lucky cat waves at the corner, not the door. Fire FRANTIC WAVING at the bit about the door.' },
      { who: 'umbrella',
        claims: [{ s: 'Soy sauce? I have never even *met* a soy sauce.' }, { s: 'Nothing *bottle-shaped* has ever stood under me.', lie: 'coat' }, { s: 'Under me it is *quiet*. Silent. Like a library.', lie: 'glug' }],
        hit: { call: 'OVERSEASONED!', line: 'The raincoat was ITS idea. I just held the door. The me door.' },
        hint: 'A bottle in a raincoat was seen, and something under the umbrella went GLUG. Fire either at the right take.' },
    ],
    misses: ['That take is true. Like a good broth: clear and true.', 'The court is not convinced. The court is slurping.', 'Wrong card. It happens. Mostly to you.', 'Close! Like udon is close to spaghetti.'],
    reveal: [
      { who: 'umbrella', line: 'Okay! I took it! It was going to get WATERED DOWN out there! I was PROTECTING it!' },
      { who: 'encora', line: 'The court finds the umbrella GUILTY of being far too supportive. Sentence: back in the stand. Open outdoors only.' },
    ],
    stamp: 'GUILTY!', stampSub: 'OF OVERPROTECTING', pop: 'GLUG!', adjourn: 'The umbrella stays open. Indoors. Terrible luck.',
  },
  { // 2: Taqueria Inferno, after THE MISSING LIME
    title: 'TASTE TRIAL!', sub: 'THE TAQUERIA vs. THE MISSING LIME', place: 'TAQUERIA', judge: 'encora',
    open: 'Order in the taqueria! Court is in session. Hot takes only. Extra hot. Chef, the cards are yours.',
    cast: [
      { id: 'guitar', art: 'prop', kind: 'guitar', name: 'THE GUITAR' },
      { id: 'chili', art: 'prop', kind: 'chili', name: 'THE CHILIES' },
      { id: 'cust-1', art: 'cust', kind: 2, name: 'SHARP-EARED REGULAR' },
      { id: 'pinata', art: 'prop', kind: 'pinata', name: 'THE PIÑATA' },
      { id: 'cactus', art: 'prop', kind: 'cactus', name: 'THE CACTUS' },
    ],
    cards: [
      { id: 'strum', name: 'SOUR STRUM', pic: 'note', clue: 'cust-1', text: 'A strum, a squeeze, and then the strum went sour.' },
      { id: 'hole', name: 'ROUND HOLE', pic: 'ring', clue: 'cust-4', text: 'A lime fell into a round hole. With strings over it.' },
      { id: 'candy', name: 'ONLY CANDY', pic: 'candy', clue: 'pinata', text: 'The piñata was whacked open. Candy. Only candy.' },
      { id: 'song', name: 'TINY GREEN VOICE', pic: 'note', clue: 'cactus', text: 'Something small and green was singing. The cactus heard it.' },
    ],
    beats: [
      { who: 'guitar',
        claims: [{ s: 'Hola, court. I am a *simple guitar*. Six strings, no secrets.' }, { s: 'I have been perfectly *in tune* all night. Sweet as churros.', lie: 'strum' }, { s: 'My sound hole is *completely empty*. Echo... echo...', lie: 'hole' }],
        hit: { call: "THAT'S RAW!", line: 'That sour note was jazz. You would not understand jazz.' },
        hint: 'A strum went sour, and a lime fell into a round hole with strings. Fire one of those at a take about the guitar.' },
      { who: 'chili',
        claims: [{ s: 'We chilies see *everything*. We are very hot. On gossip.' }, { s: 'It was the PIÑATA! The lime is *stuffed inside it*!', lie: 'candy' }, { s: 'Nobody in here is *spicier* than us. Fact.' }],
        hit: { call: 'NOT TASTY!', line: 'Okay, it was only candy. We just like watching the piñata panic.' },
        hint: 'Somebody already whacked the piñata: only candy. Fire ONLY CANDY at the bit about the lime inside it.' },
      { who: 'guitar',
        claims: [{ s: 'I play *solo*. Always have. No backing singers.', lie: 'song' }, { s: 'Limes cannot *sing*. Everybody knows that.', lie: 'song' }, { s: 'I have *never* been to a lime concert in my life.' }],
        hit: { call: 'SEND IT BACK!', line: 'Fine, it was a duet. She hit a high note. I hit a low one. Magic.' },
        hint: 'The cactus heard a tiny green voice singing. Fire TINY GREEN VOICE at the bit about singing.' },
    ],
    misses: ['That one is true. Spicy, but true.', 'The court says: meh. The court has had three tacos.', 'Wrong card, amigo. Shuffle and fire again.', 'Close! Like salsa is close to soup.'],
    reveal: [
      { who: 'guitar', line: 'YES! I took the lime! Have you HEARD her harmonies? She is going to be a STAR!' },
      { who: 'encora', line: 'The court finds the guitar GUILTY of kidnapping for showbiz. Sentence: the lime gets fifteen percent. And top billing.' },
    ],
    stamp: 'GUILTY!', stampSub: 'OF CHASING THE LIME-LIGHT', pop: 'OLÉ!', adjourn: 'The guitar strums on. Off key. Unpunished.',
  },
  { // 3: Nonna's Volcano, after THE MISSING BASIL
    title: 'TASTE TRIAL!', sub: 'THE VOLCANO vs. THE MISSING BASIL', place: 'KITCHEN', judge: 'encora',
    open: 'Order in the kitchen! Quietly. Nonna is... nearby. Court is in session. Chef, the cards.',
    cast: [
      { id: 'nonna', art: 'prop', kind: 'nonna', name: "NONNA'S PORTRAIT" },
      { id: 'vine', art: 'prop', kind: 'vine', name: 'THE VINE' },
      { id: 'cust-0', art: 'cust', kind: 6, name: 'WIDE-EYED REGULAR' },
      { id: 'cheese', art: 'prop', kind: 'cheese', name: 'THE CHEESE' },
      { id: 'saucepot', art: 'prop', kind: 'saucepot', name: 'THE SAUCE' },
    ],
    cards: [
      { id: 'eyes', name: 'PESTO EYES', pic: 'eyes', clue: 'cust-2', text: 'The eyes in the portrait moved. And they smelled of pesto.' },
      { id: 'glance', name: "THE CHEESE'S GLANCE", pic: 'eyes', clue: 'cheese', text: 'The cheese said nothing at all. But it glanced at the wall.' },
      { id: 'frame', name: 'LADY IN THE FRAME', pic: 'frame', clue: 'cust-0', text: 'A little old lady climbed into a picture frame. A witness swears it.' },
      { id: 'gurgle', name: 'THE GURGLE', pic: 'gurgle', clue: 'saucepot', text: 'The sauce is missing its green. It gurgles one word: NONNA.' },
    ],
    beats: [
      { who: 'nonna',
        claims: [{ s: 'I am a *portrait*. I hang. I watch. I judge your posture.' }, { s: 'My eyes do *not move*. They are oil paint, darling.', lie: 'eyes' }, { s: 'I have hung on this wall since *before you were born*.' }],
        hit: { call: "THAT'S RAW!", line: 'Portraits blink. It is good for the varnish. Everybody knows this.' },
        hint: "Somebody saw the portrait's eyes move, smelling of pesto. Fire PESTO EYES at the bit about the eyes." },
      { who: 'vine',
        claims: [{ s: 'I am a *vine*. I climb. I do not lie. Much.' }, { s: 'The CHEESE did it! It has been *staring at the floor* all night!', lie: 'glance' }, { s: 'I have *nothing to hide*. Except grapes.' }],
        hit: { call: 'NOT TASTY!', line: 'Fine, the cheese looked at the wall. At HER. I am scared of her. We all are.' },
        hint: "The cheese glanced at the wall, not the floor. Fire THE CHEESE'S GLANCE at the bit about staring." },
      { who: 'nonna',
        claims: [{ s: 'Nobody climbs into *my frame*. It is a frame, not a hotel.', lie: 'frame' }, { s: 'The sauce is *perfect* without basil. It needs nothing.', lie: 'gurgle' }, { s: 'Eat something. You look *thin*.' }],
        hit: { call: 'OVERSEASONED!', line: 'The sauce told on me?! After everything I did for that sauce!' },
        hint: 'A witness saw a little lady climb into a frame, and the sauce gurgles NONNA. Fire either at the right take.' },
    ],
    misses: ['That one is true. Nonna does not lie. Mostly.', 'The court is not convinced. The court is on its second plate.', 'Wrong card. Mangia, then try again.', 'Close! Like penne is close to rigatoni. Which is to say: no.'],
    reveal: [
      { who: 'nonna', line: 'All RIGHT! I took the basil! For SAFEKEEPING! You leave it on the counter like animals!' },
      { who: 'encora', line: 'The court finds the portrait GUILTY of loving too hard. Sentence: none. Nobody sentences Nonna. Dismissed. Eat something.' },
    ],
    stamp: 'GUILTY!', stampSub: 'OF LOVING TOO HARD', pop: 'MAMMA MIA!', adjourn: 'Nonna saw you skip. She is not angry. She is disappointed. Eat something.',
  },
  { // 4: Orbital Bistro, after THE MISSING SPACE SALT
    title: 'TASTE TRIAL!', sub: 'THE BISTRO vs. THE MISSING SALT', place: 'BISTRO', judge: 'encora',
    open: 'Order in the bistro! Mind the gravity. Court is in session, in orbit. Chef, the cards.',
    cast: [
      { id: 'helmet', art: 'prop', kind: 'helmet', name: 'THE SPARE HELMET' },
      { id: 'spaceplant', art: 'prop', kind: 'spaceplant', name: 'THE SPACE PLANT' },
      { id: 'cust-1', art: 'cust', kind: 4, name: 'STARGAZING REGULAR' },
      { id: 'tinyrocket', art: 'prop', kind: 'tinyrocket', name: 'THE TINY ROCKET' },
      { id: 'antenna', art: 'prop', kind: 'antenna', name: 'THE ANTENNA' },
    ],
    cards: [
      { id: 'bloop', name: 'THE BLOOP', pic: 'bloop', clue: 'cust-1', text: 'A sparkly cloud went BLOOP into a space hat.' },
      { id: 'rocket', name: 'CLEAN ROCKET', pic: 'rocket', clue: 'tinyrocket', text: 'The tiny rocket has a full tank and no salt. Clean. Very small.' },
      { id: 'shake', name: 'SHAKE-SHAKE', pic: 'shake', clue: 'cust-2', text: 'Something inside the spare helmet goes shake-shake.' },
      { id: 'signal', name: 'FAINT SIGNAL', pic: 'signal', clue: 'antenna', text: 'A faint signal: "beep... salty... help... in here... it is round..."' },
    ],
    beats: [
      { who: 'helmet',
        claims: [{ s: 'Greetings, Earth court. I am a *spare helmet*. Mostly empty space.' }, { s: 'Nothing has *floated into me*. I would notice. I have a visor.', lie: 'bloop' }, { s: 'I am *standard issue*. Very boring. Move along.' }],
        hit: { call: "THAT'S RAW!", line: 'That bloop was a hiccup. Helmets get hiccups. In space. Look it up.' },
        hint: 'A sparkly cloud went BLOOP into a space hat. Fire THE BLOOP at the bit about floating in.' },
      { who: 'spaceplant',
        claims: [{ s: 'I photosynthesise *starlight*. I see everything. Slowly.' }, { s: 'The TINY ROCKET took it! For *rocket fuel*! Salty fuel!', lie: 'rocket' }, { s: 'I burped a *crouton* earlier. Unrelated.' }],
        hit: { call: 'NOT TASTY!', line: 'The rocket is clean. I am a plant. I panic in a vacuum.' },
        hint: 'The tiny rocket is clean: a full tank, no salt. Fire CLEAN ROCKET at the bit about rocket fuel.' },
      { who: 'helmet',
        claims: [{ s: 'I am *silent*. Totally silent. In space nobody hears me.', lie: 'shake' }, { s: 'There is *no signal* coming from me. Radio silence.', lie: 'signal' }, { s: 'Also I am not *round*. I am ovoid. Thank you.' }],
        hit: { call: 'SEND IT BACK!', line: 'Fine! Shake-shake! It is a snowstorm in here! It is BEAUTIFUL!' },
        hint: 'Something in the helmet goes shake-shake, and the antenna caught a signal. Fire either at the right take.' },
    ],
    misses: ['That one is true. Space true. The truest kind.', 'The court did not hear that. In space, nobody can.', 'Wrong card, cadet. Recalibrate and fire.', 'Close! Like a comet is close to a meatball.'],
    reveal: [
      { who: 'helmet', line: 'Okay! I took the salt! I just wanted to feel like a SNOW GLOBE. Just once!' },
      { who: 'encora', line: 'The court finds the helmet GUILTY of snow-globing without a licence. Sentence: official salt shaker. Forever. Shake gently.' },
    ],
    stamp: 'GUILTY!', stampSub: 'OF SNOW-GLOBING', pop: 'SHAKE!', adjourn: 'The helmet floats free. Salty. Smug.',
  },
];

/** The trial of room w, or null. */
export const trialOf = (w) => TRIALS[w] || null;

/** A trial in progress. found: the casebook keys found during the case (for the stars on the cards). */
export function start(trial, found = []) {
  const keys = new Set(found);
  return { beat: 0, claim: 0, card: 0, wrong: 0, wrongBeat: 0, done: false, found: trial.cards.map((c) => keys.has(c.clue)) };
}
/** Does card id prove claim i of the beat wrong? */
export const proves = (beat, i, id) => !!beat.claims[i] && beat.claims[i].lie === id;
/** The first claim and card that win the beat (the help after two wrong picks). */
export function answer(beat, trial) { const i = beat.claims.findIndex((q) => q.lie); return { claim: i, card: trial.cards.findIndex((c) => c.id === beat.claims[i].lie) }; }
/**
 * Fire card index `card` at claim index `claim` of the current beat. Returns { ok, call, line, end } on a hit (the beat is won; end: the
 * last one), or { ok: false, line, hint, help } on a miss (help: show the answer now).
 */
export function fire(st, trial, card, claim) {
  const beat = trial.beats[st.beat], id = trial.cards[card] && trial.cards[card].id;
  if (st.done || !beat) return null;
  if (proves(beat, claim, id)) {
    st.beat++; st.claim = 0; st.wrongBeat = 0; st.done = st.beat >= trial.beats.length;
    return { ok: true, call: beat.hit.call, line: beat.hit.line, end: st.done };
  }
  st.wrong++; st.wrongBeat++;
  const line = trial.misses[(st.wrong - 1) % trial.misses.length];
  return { ok: false, line, hint: beat.hint, help: st.wrongBeat >= 2 };
}
/** The word under the stamp: how cleanly it went. */
export const grade = (st) => (st.wrong === 0 ? "CHEF'S KISS" : st.wrong <= 2 ? 'WELL DONE' : 'MEDIUM RARE');
/** The hot phrase of a claim, and the plain parts around it: [{ s, hot }]. */
export function parts(s) { const out = []; s.split('*').forEach((p, i) => { if (p) out.push({ s: p, hot: i % 2 === 1 }); }); return out; }

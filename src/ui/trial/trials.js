// TASTE TRIAL (MAX-173): after a MISSING SPICE case, the dining room folds up into a paper courtroom ring and the suspects make their
// hot takes. You hold the clue cards from the case; fire the right one at the claim that is not true. Data and pure rules only (no DOM,
// no MAX): the unit tests read this file, index.js runs it.
//
// One trial per dining room (the index is the room, as in casebook.js); a room without one simply has none. Each trial:
//   title, sub        the slam at the start
//   judge             who presides (a friend's id, drawn as her bust)
//   cast              who stands round the ring: { id, art: 'prop' | 'cust', kind, name } (prop kinds from roomart.js PROP; cust: a
//                     regular, kind = the index into the customer art)
//   cards             the clue cards: { id, name, text, icon, clue } (clue: the casebook key that finds it, for the FOUND star)
//   beats             3 to 5 rounds: { who (a cast id), claims: [{ s, lie }], hit: { call, line }, hint }. In s, *words* are the hot
//                     phrase (drawn loud; every claim has one, so the hot phrase does not give the answer away). lie: the card id
//                     that proves the claim wrong; a beat has at least one.
//   misses            what a speaker says to a wrong pick (any beat)
//   reveal            [{ who, line }] the silly ending; stamp, the word on the stamp
// Nobody can lose: a wrong pick gets a joke and the beat's hint, and after two the right card and claim light up. Mistakes only change
// the grade on the stamp.

export const TRIALS = [
  { // 0: Max's Diner, after THE MISSING PAPRIKA
    title: 'TASTE TRIAL!', sub: 'THE DINER vs. THE MISSING PAPRIKA', judge: 'encora',
    open: 'Order in the diner! The court is now in session. Hot takes only. Chef, you have the cards.',
    cast: [
      { id: 'jukebox', art: 'prop', kind: 'jukebox', name: 'THE JUKEBOX' },
      { id: 'plant', art: 'prop', kind: 'plant', name: 'THE PLANT' },
      { id: 'cust-1', art: 'cust', kind: 3, name: 'SNEEZY REGULAR' },
      { id: 'pie', art: 'prop', kind: 'pie', name: 'THE PIE CASE' },
      { id: 'cust-2', art: 'cust', kind: 7, name: 'DANCING REGULAR' },
    ],
    cards: [
      { id: 'sneeze', name: 'THE SNEEZE', icon: 'sneeze', clue: 'cust-1', text: 'A regular sneezes every time she walks past the jukebox.' },
      { id: 'clean', name: 'SPOTLESS PIE CASE', icon: 'sparkle', clue: 'pie', text: 'Not one red speck on the pie case. Suspiciously clean.' },
      { id: 'cloud', name: 'LITTLE RED CLOUD', icon: 'cloud', clue: 'cust-0', text: 'A little red cloud floated towards the loud box. Dancing.' },
      { id: 'smoky', name: 'SMOKY SMELL', icon: 'smoke', clue: 'plant', text: 'Something smells smoky. Paprika-y. It comes from the MUSIC.' },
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
    stamp: 'GUILTY!', stampSub: 'OF GROOVE',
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

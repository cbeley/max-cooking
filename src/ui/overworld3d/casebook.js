// PAPER TOWN (MAX-155): the CASEBOOK, one MISSING SPICE case per dining room. Data and pure rules only (no DOM, no MAX): the unit tests
// read it, cases.js runs it. Each case: what went missing, how long you have (20 to 45 s), who did it (a prop of that room, from
// ROOM_PROPS in rooms.js), what everybody says while it runs, and the payoff: the word the culprit spits out, its line once caught,
// and the line it says forever after. Clue ids: the room's props, 'cust-0'..'cust-4' (the regulars), 'ticket' (any order ticket),
// 'friend' (anybody at the counter). Everything is optional and has no effect on the sim, the stars or the story.

export const CASES = [
  { // 0: Max's Diner
    what: 'PAPRIKA', limit: 40, culprit: 'jukebox', word: 'PAPRIKA!',
    file: 'Somebody swiped the house paprika. Who? Where? Poke around!',
    found: 'FOUND IT! The paprika was hiding in the jukebox, doing the twist.',
    after: 'The jukebox is on probation. It only plays songs about ketchup now.',
    hint: 'See that case file by the door? An unsolved mystery. Poke it. Twice. I dare you.',
    open: 'MISSING SPICE! Somebody swiped the house paprika. Find it, detective!',
    solved: 'CASE CLOSED! I knew it was the jukebox. I did not. But I am thrilled.',
    cold: 'Cold case. The paprika lives a free life now. Next time, darling.',
    clues: {
      plant: 'Not in the plant. But it smells... smoky? Paprika-y? It is coming from the MUSIC.',
      pie: 'The pie case is clean. Suspiciously clean. Something hummed past at 33 rpm.',
      'cust-0': '"I saw a little red cloud float towards the loud box. I said nothing. I am a customer."',
      'cust-1': '"Achoo! Sorry. Something by the jukebox keeps making me sneeze."',
      'cust-2': '"The paprika? It was dancing. Dancing! To the oldies!"',
      'cust-3': '"I did not take it. I only take ketchup. Professionally."',
      'cust-4': '"Have you checked the thing that goes BOOP-BOOP?"',
      ticket: 'The tickets swear they were busy. They are tickets. They are always busy.',
      friend: '"I heard a sneeze from the jukebox. Jukeboxes do not sneeze. Usually."',
    },
  },
  { // 1: Neon Noodle Alley
    what: 'SOY SAUCE', limit: 35, culprit: 'umbrella', word: 'GLUG!',
    file: 'The house soy sauce is gone! The ramen is pale with worry. Poke around!',
    found: 'FOUND IT! The soy sauce was hiding under the umbrella. It was scared of getting watered down.',
    after: 'The umbrella has been told: soy sauce does not need protecting from the rain. Indoors.',
    hint: 'A case file by the door of the noodle bar! The soy sauce went missing. Poke it twice, darling.',
    open: 'MISSING SOY! Without it the ramen is just warm water with ambitions.',
    solved: 'CASE CLOSED! An umbrella. Indoors. The oldest trick in the book.',
    cold: 'Cold case. The soy is out there somewhere, staying dry. Respect.',
    clues: {
      luckycat: 'The lucky cat waves at the thing in the corner that drips. Harder than usual. That is a clue.',
      lantern: 'The lantern lights up a trail of little dark drops. They lead to something that is wet but should not be.',
      ramen: 'The ramen is pale. Too pale. Somebody is keeping the soy out of the rain. What rain?',
      'cust-0': '"It was raining soy earlier. Somebody opened a brolly over it. Very gallant."',
      'cust-1': '"I saw a little bottle wearing a raincoat. I have had a long day."',
      'cust-2': '"Something under the umbrella went GLUG. Umbrellas do not go glug."',
      'cust-3': '"Not me. I only steal napkins. Professionally."',
      'cust-4': '"Check anything that keeps things DRY. Like my jokes."',
      ticket: 'The tickets are splashed with broth, but not soy. Interesting. Very interesting.',
      friend: '"The soy? Somebody wanted it kept out of the rain. In here. Where it never rains."',
    },
  },
  { // 2: Taqueria Inferno
    what: 'LIME', limit: 35, culprit: 'guitar', word: 'OLÉ!',
    file: 'The last lime in the house has vanished! No lime, no tacos. Poke around!',
    found: 'FOUND IT! The lime was inside the guitar, singing harmony. It was honestly quite good.',
    after: 'The guitar and the lime are a duo now. The lime is its manager. It takes 15 percent.',
    hint: 'Ooh, a case file by the door! Somebody squeezed off with the lime. Poke it twice, chef.',
    open: 'MISSING LIME! A taco without lime is just a sad folded plate.',
    solved: 'CASE CLOSED! The lime wanted fame. LIME-light. Thank you, thank you.',
    cold: 'Cold case. The lime is on tour now. Signed photos to follow.',
    clues: {
      cactus: 'The cactus saw nothing. It has no eyes. It HEARD something, though: a tiny green voice, singing.',
      pinata: 'You whack the piñata. Candy. Only candy. The piñata is innocent and now a little hurt.',
      chili: 'The chilies whisper: "the lime went where the music lives". Chilies are so dramatic.',
      'cust-0': '"Somebody was humming in G. Small. Green. Sour."',
      'cust-1': '"I heard a strum and a squeeze. Then the strum went sour."',
      'cust-2': '"Was it the piñata? It is always the piñata. ...It is not, is it."',
      'cust-3': '"I am only here for the tacos. And the gossip. Mostly the gossip."',
      'cust-4': '"A lime fell into a hole. A round hole. With strings over it."',
      ticket: 'The tickets are on strike until the lime is found. They made little signs.',
      friend: '"I think the lime ran off to start a band."',
    },
  },
  { // 3: Nonna's Volcano
    what: 'BASIL', limit: 30, culprit: 'nonna', word: 'MAMMA MIA!',
    file: 'The basil is missing! The sauce is just red feelings without it. Poke around!',
    found: 'FOUND IT! Nonna\'s portrait had the basil tucked behind the frame. "For safekeeping," says the portrait.',
    after: 'The portrait gave the basil back. It kept one leaf. As rent.',
    hint: 'A case file by Nonna\'s door? Somebody is brave. Poke it twice and find out who.',
    open: 'MISSING BASIL! Find it before the sauce notices. Go, go, go!',
    solved: 'CASE CLOSED! It was Nonna. It is always Nonna. Do not tell her I said so.',
    cold: 'Cold case. The basil is safe. Nonna says so, and Nonna is always right.',
    clues: {
      vine: 'The vine is suspicious of you. You are suspicious of the vine. It says it is not the vine. Vines lie. Not this time.',
      saucepot: 'The sauce is missing its green. It gurgles one word: NONNA.',
      cheese: 'The cheese has seen everything. It will say nothing. Cheese has a code. It did glance at the wall.',
      'cust-0': '"A little old lady climbed into a picture frame. I am not making this up."',
      'cust-1': '"The basil? Somebody said it was not safe out here. With YOU people."',
      'cust-2': '"Those eyes in the portrait moved. And they smelled of pesto."',
      'cust-3': '"I did not see. I was eating. Eating is a full-time job."',
      'cust-4': '"Look at the wall, chef. Look at who looks back."',
      ticket: 'Every ticket has "eat something" written on it. Somebody with a wooden spoon has been here.',
      friend: '"Nonna does not steal. Nonna PROTECTS. From behind a frame, apparently."',
    },
  },
  { // 4: Orbital Bistro
    what: 'SPACE SALT', limit: 25, culprit: 'helmet', word: 'SHAKE!',
    file: 'The space salt has floated off! In space nobody can hear you season. Poke around!',
    found: 'FOUND IT! The space salt floated into the spare helmet and made a tiny snowstorm.',
    after: 'The helmet is the official salt shaker now. Shake gently. It is very proud.',
    hint: 'A case file by the airlock door. Something salty floated off. Poke it twice. Quickly: in space, time flies.',
    open: 'MISSING SALT! Only 25 seconds, chef. Space is big. The room is not.',
    solved: 'CASE CLOSED! Salt in a helmet. A SALT-ronaut. I am so proud of us.',
    cold: 'Cold case. The salt has gone to find itself. In orbit.',
    clues: {
      antenna: 'The antenna picks up a faint signal: "beep... salty... help... in here... it is round..."',
      tinyrocket: 'The tiny rocket has a full tank and no salt. It is clean. It is also very small.',
      spaceplant: 'The space plant burps. Not salt, it says. A crouton. Do not ask.',
      'cust-0': '"In zero-G everything floats. The salt floated off. Into something with a visor."',
      'cust-1': '"I saw a sparkly cloud go BLOOP into a hat. A space hat."',
      'cust-2': '"Somebody left their helmet. Something inside it goes shake-shake."',
      'cust-3': '"I am a regular in this galaxy. I take no sides. Pass the pepper."',
      'cust-4': '"Check the helmet. No reason. It just looks guilty."',
      ticket: 'A ticket from table 7: "food lacks salt. Also gravity." Noted.',
      friend: '"The salt went to space. Well, MORE space. Inside a hat."',
    },
  },
];
/** When every case is closed. */
export const ALL_CLOSED = 'FIVE FOR FIVE! A detective chef! I will have a badge made. Out of cardboard, obviously.';

/** The clue key of a poked thing: tickets and friends are one key each. */
export const clueKey = (id) => (id.startsWith('ticket') ? 'ticket' : id.startsWith('p_') || id.startsWith('rf-') ? 'friend' : id);

/** One running case. A fresh one is closed. */
export const fresh = () => ({ on: false, w: -1, t: 0, clues: 0, seen: new Set() });
/** Open case w (the room's index). */
export function open(st, w) { if (st.on || !CASES[w]) return false; Object.assign(st, { on: true, w, t: 0, clues: 0 }); st.seen.clear(); return true; }
/** Time passes. True on the frame the time runs out (the case goes cold). */
export function tick(st, dt) { if (!st.on) return false; st.t += dt; if (st.t >= CASES[st.w].limit) { st.on = false; return true; } return false; }
/**
 * Something was poked while case st runs. Returns null (not part of this case), { line } (a clue; counted once per key), or
 * { solved: true, secs, line } (the culprit: the case closes).
 */
export function pokeCase(st, id) {
  if (!st.on) return null; const cs = CASES[st.w];
  if (id === cs.culprit) { st.on = false; return { solved: true, secs: Math.max(1, Math.round(st.t)), line: cs.found }; }
  const key = clueKey(id), line = cs.clues[key]; if (!line) return null;
  if (!st.seen.has(key)) { st.seen.add(key); st.clues++; } return { line };
}

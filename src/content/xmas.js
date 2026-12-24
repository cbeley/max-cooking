// MAX CHRISTMAS (MAX-141): the words. Festive barks join the story's barks while the season is on (src/ui/xmas), and one short holiday scene with Encora
// plays once a season on the title. Same rules as src/content/story.js: barks at most 45 characters, scene lines at most 90, plain ASCII, moods from the usual eight.
// Only people with a live portrait speak, so every one of them wears a Santa hat.

/** barks[who][event]: added to MAX.STORY.barks[who][event] while the season is on, and taken out again when it is not. */
export const BARKS = {
  max: {
    shiftstart: ['Christmas rush! Bells on! Let\'s GO!'],
    max: ['That one is for Santa! And Gran!', 'Merry MAX-mas, everybody!'],
    burnt: ['Extra crispy. Like Gran\'s cookies.'],
    maxstart: ['MAXIMUM CHRISTMAS!'],
    win: ['Best Christmas shift EVER!'],
  },
  rosa: {
    shiftstart: ['Hats on. Yes, the red ones. Move.'],
    max: ['Now THAT goes on the good plates.'],
    fire: ['That is NOT a Yule log!'],
    win: ['Good. Now everybody hug. Quickly.'],
  },
  baron: {
    shiftstart: ['I dreamt of sugarplums. Then soup.'],
    max: ['Festive. Exquisite. I may nap.'],
  },
  bandit: {
    shiftstart: ['I came down the chimney. Force of habit.'],
    max: ['Wrapped and delivered. No receipt.'],
    catch: ['Early present! Mine now!'],
  },
  encora: {
    shiftstart: ['Merry Christmas! Twice! It is a rule!', 'Ho ho ho! That is three hos. Bonus ho!'],
    max: ['A Christmas miracle! Do it AGAIN!', 'That is going on top of the tree!'],
    burnt: ['Roasted! Very festive! TOO festive!'],
    fire: ['That is a Yule log now. Well done.'],
    combo: ['Seconds for everyone! It is Christmas!'],
    taco_catch: ['A golden taco! Santa DOES love me!'],
    win: ['Best present ever! I will rewrap it!'],
  },
  nonna: { max: ['Christmas! You look thin! EAT THAT!'] },
  glorbulon: { max: ['MERRY BRUNCHMAS, SMALL COOKS.'] },
  dj: { combo: ['JINGLE! BELL! REMIX!'] },
};

/** The holiday scene: 'who mood [stage]: text', like the story's scripts. */
export const SCENE = {
  key: 'xmas', title: 'A Very MAX Christmas', place: 'Max\'s Diner, Christmas Eve',
  lines: [
    'encora love [show:xmas_present]: Darlings! I wrapped you a present! Twice! It is the same present!',
    'max happy: For me?! Can I open it? One more second... NOW?',
    'encora smug [show:xmas_goose]: Better than a present! A Christmas GOOSE! Alive! In a tiny hat!',
    'rosa shocked: Encora. We are NOT cooking the goose.',
    'encora shocked: COOK him? He is the GUEST, darling! He ordered seconds of everything!',
    'bandit smug: For the record, I did not steal the goose. This time.',
    'encora tipsy [close]: Merry Christmas! And a merry SECOND Christmas! I invented it! It is tomorrow!',
  ],
};

/** 'encora love [show:x close]: text' -> { who, mood, text, show, close } */
export function line(l) {
  const m = /^(\w+) (\w+)(?: \[([^\]]*)\])?: ([\s\S]+)$/.exec(l); if (!m) return { who: '?', mood: 'neutral', text: l };
  const o = { who: m[1], mood: m[2], text: m[4] };
  for (const q of (m[3] || '').split(' ').filter(Boolean)) { const [k, v] = q.split(':'); o[k] = v || true; }
  return o;
}
export const sceneLines = () => SCENE.lines.map(line);

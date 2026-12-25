// FULL HEART (MAX-177): one more scene for each of the Five Courses, and for Saffron Sparkle, once her friendship heart is full.
// Glam, a little swoony, teen-rated: grown-ups with a crush on other grown-ups. Max is the wingman with the clipboard, never the crush
// (choices.md rule 7). Each scene has one choice, and the choice decides a small keepsake: a title-screen cameo, a new line when you
// poke her in town, or a trophy. Owner: lead writer. Rules and screens: src/ui/swoon.js. Checked by tests/unit/swoon.test.js.
//
// MAX.SWOON = { order, scenes }
//   scenes[who] = { with, after, title, place, lines, payoff }
//     with     who she is sweet on (the partner speaks in the scene)
//     after    a campaign scene that must have been seen first (so everybody in it has been met)
//     lines    'who mood [stage]: text' and exactly one choice node, as in story.js. Lines at most 90 characters, plain ASCII
//     payoff   { type: 'cameo' | 'poke' | 'trophy', lines: { <option id>: text } }   text at most 60 characters (cameo and poke)
// Saffron is not one of the Regulars: her heart fills with tastes. Five of your dishes judged (src/ui/swoon.js counts them) and it is full.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const line = (l) => { const m = l.match(/^(\w+) (\w+)(?: \[([^\]]*)\])?: ([\s\S]+)$/); if (!m) return { who: '?', mood: '?', text: l }; const o = { who: m[1], mood: m[2], text: m[4] }; for (const q of (m[3] || '').split(' ').filter(Boolean)) { const [k, v] = q.split(':'); o[k] = v || true; } return o; };
  const choice = (id, ask, ...options) => ({ choice: 'swoon-' + id, kind: 'say', ask, options });
  const opt = (id, label, toast, ...lines) => { const ls = lines.map(line); return { id, label, toast, who: ls[0] && ls[0].who, lines: ls }; };
  const scene = (who, o, ...lines) => { S.scenes[who] = Object.assign({ who }, o, { lines: lines.map((l) => (typeof l === 'string' ? line(l) : l)) }); S.order.push(who); };
  const S = (MAX.SWOON = { order: [], scenes: {}, JUDGED: 5 });

  // Saffron speaks for the first time here (tools/validate-story.mjs counts these scenes). The others are already in a cast.
  if (MAX.STORY && MAX.STORY.cast && !MAX.STORY.cast.saffron) MAX.STORY.cast.saffron = { name: 'Saffron Sparkle', title: 'The Tasteburst Judge', color: '#ff4fa8', art: 'new', voice: 'Everything at full volume, then one honest whisper. Practised hair flips.' };

  // ---- MIDNIGHT and Baron: two people who are always awake at the wrong time ------------------------------------
  scene('midnight', { with: 'baron', after: '3-1-post', title: 'Two in the Morning', place: 'The diner, 2 a.m.', payoff: { type: 'cameo', lines: {
      cheese: 'Baron is still awake. It was the brie.', light: 'I left a light on. For two.', blanket: 'Shh. Somebody is asleep on my shoulder.' } } },
    'midnight neutral: Two in the morning, and you are up. Good. I need somebody who keeps secrets.',
    'max shocked: Is it about the cheese? I did not eat the cheese. Most of the cheese.',
    'midnight smug: Baron falls asleep at nine. Every night. Just once, I would like him... awake.',
    'baron neutral: (from the coats) I am awake, madam. I have been awake since you said "Baron".',
    choice('midnight', 'Midnight and Baron',
      opt('cheese', 'Offer him the good cheese.', 'Baron may never sleep again.',
        'max happy: Offer him the good cheese. Nobody sleeps through the good cheese.',
        'baron love: Madam. Brie. At two. I feel twenty-five years old.'),
      opt('light', 'Leave the fridge door open.', 'Midnight left a light on.',
        'max neutral: Just leave the fridge door open. He will see you properly.',
        'baron love: Madam. You are rather... bright. I mean it as a compliment. And a warning.'),
      opt('blanket', 'Bring him a blanket. Sit.', 'Two people, one blanket.',
        'max love: Bring him a blanket. Sit with him. Awake is overrated.',
        'midnight love: Two a.m., a blanket and a man who folds swans. I could get used to this.')),
    'midnight love [close]: Bed, Max. Leave the big light off on your way out. ...Thank you.');

  // ---- UMAMI and Colette: two women nobody can read, reading each other --------------------------------------------
  scene('umami', { with: 'colette', after: '1-1-pre', title: 'Booth Four, Table for Two', place: 'Booth Four, Neon Noodle Alley', payoff: { type: 'trophy', id: 'swoon-umami' } },
    'umami neutral: Max. Booth Four. Sit. I have a problem, and it wears a beret.',
    'max shocked: COLETTE? She reviews everything in one word!',
    'umami sad: I have read every review she ever wrote. Four hundred words. I want five more.',
    'colette neutral: Umami. Your soup. "..."',
    'colette smug: That is not a word. That is me thinking. Nobody has made me THINK since 1998.',
    choice('umami', 'Umami and Colette',
      opt('word', 'Ask her for a word. Any word.', 'Colette left a word. One.',
        'umami smug: Colette. One word. For me.',
        'colette love: "Again."'),
      opt('glasses', 'Umami. Take the glasses off.', 'Colette is speechless. More so.',
        'max neutral: Umami. Take the glasses off. Let her see you.',
        'colette shocked: ...Oh.',
        'umami smug: That is a word, darling. I will take it.'),
      opt('seconds', 'Make her a second bowl.', 'Colette asked for seconds.',
        'max happy: Make her another bowl! Nobody says no to seconds!',
        'colette love: "More."')),
    'umami love [close]: Nobody tell her I smiled. It was one millimetre. It was a LOT.');

  // ---- HANGRY asks MISE to lunch (her side) ---------------------------------------------------------------------------
  scene('hangry', { with: 'mise', after: '3-1-post', title: 'Ten Minutes Before Lunch', place: 'The sandwich stall, 11:40', payoff: { type: 'poke', lines: {
      flowers: 'Mise labelled my flowers. "RECEIVED. KEEP." Sob.', cook: 'I cook for two now. The first plate is practice.', carry: 'I carry Mise to lunch. Throne and all. She reads.' } } },
    'hangry angry: MAX. It is eleven forty. I need help and I need it in TEN MINUTES.',
    'max shocked: Is it lunch? Are you hungry? I have SIX sandwiches!',
    'hangry sad: It is not lunch. It is Mise. I want to ask her to lunch. Properly. Tablecloth.',
    'hangry shocked: I lift ovens, sweet pea. I have never been this scared of a salad.',
    choice('hangry', 'Hangry asks Mise to lunch',
      opt('flowers', 'Bring her flowers. Labelled.', 'Mise has filed the flowers. Lovingly.',
        'max happy: Flowers! With a little label! She LOVES a label!',
        'mise love: "FOR MISE. FROM HANGRY. 11:50." You did the full stop. Oh, I am done for.'),
      opt('cook', 'Cook her something. Yourself.', 'Hangry burnt the toast. On purpose.',
        'max neutral: Cook her something. With your own two very big hands.',
        'mise love: You burnt the toast. So I could fix it? ...Sit down. Right now. Here.'),
      opt('carry', 'Just carry her to lunch.', 'Mise said put me down. Then: not yet.',
        'max happy: Just pick her up. Throne and all. Carry her to lunch!',
        'mise shocked: PUT ME DOWN. ...Not yet. Walk slower.')),
    'hangry love [close]: Eleven fifty. Best ten minutes of my life. And I was not even hungry.');

  // ---- FLAMBE and DJ Slurpquake: the loudest woman in heaven and the shyest man on Earth ------------------------------
  scene('flambe', { with: 'dj', after: '3-1-post', title: 'The Bass in My Heart', place: 'The walk-in fridge', payoff: { type: 'cameo', lines: {
      loud: 'DJ still has no eyebrows. He says it was worth it.', whisper: 'Shh. We are whispering a duet.', beat: 'Our single is out! It is SO loud! Sorry!' } } },
    'flambe happy: MAX! Hi! Sorry! Is DJ here? Do not tell him I asked! Is he HERE?',
    'max neutral: He is in the walk-in fridge. He says it is the only quiet room in town.',
    'flambe sad: I wrote him a song. It is very loud. I can only sing it if the room is empty.',
    'dj shocked: um. the room is not empty. i am in the room. i am behind the yoghurt.',
    choice('flambe', 'Flambe and DJ',
      opt('loud', 'Sing it anyway. LOUD.', 'DJ has lost his eyebrows. Happily.',
        'flambe happy: ONE TWO THREE FOUR! (sorry) YOU ARE THE BASS IN MY HEART!',
        'dj love: um. best song ever written. i am on fire. a little. it is fine.'),
      opt('whisper', 'Whisper it. He likes quiet.', 'DJ asked for it again. Slower.',
        'flambe love: ...you are the bass in my heart. ...That is the whole song.',
        'dj love: can you whisper it again. slower. i am recording.'),
      opt('beat', 'DJ! Drop her a beat!', 'Flambe went blue. That means yes.',
        'max happy: DJ! Drop her a beat!',
        'dj happy: um. okay. ONE, TWO--',
        'flambe love: Oh no. Oh no, I am blushing. My hair is going BLUE.')),
    'max happy [close]: Somebody open the door. The yoghurt is melting.');

  // ---- MISE and the thing that was never on the list (her side) -------------------------------------------------------
  scene('mise', { with: 'hangry', after: '4-0-pre', title: 'Not on the List', place: 'The pantry deck, 11:50', payoff: { type: 'trophy', id: 'swoon-mise' } },
    'mise neutral: Max. Clipboard. Stand there. No. THERE. I have planned a date. Every minute.',
    'max happy: With Hangry? That is great! What is the plan?',
    'mise neutral: 11:50, she arrives. 11:51, compliment. 11:52, soup. 11:53, I say the thing.',
    'mise shocked: It is 11:53. I do not know what the thing is. It was never on the list.',
    choice('mise', 'Mise and the thing',
      opt('say', 'Say it. No list.', 'Mise said it. No list. Shaking.',
        'mise sad: Hangry. I... you... I kept every label.',
        'hangry love: I know, sweet pea. Drawers six to ninety. Sit with me.'),
      opt('list', 'Write it down. Read it out.', 'Mise read a list. It had one item.',
        'mise neutral: Item one. You. There is no item two. I have checked.',
        'hangry love: Best list I ever heard.'),
      opt('drawer', 'What is in drawer ninety-one?', 'Drawer ninety-one is open now.',
        'max neutral: What is in drawer ninety-one? You never open ninety-one.',
        'mise love: ...A label. It says "HANGRY. ALWAYS." I wrote it a very long time ago.')),
    'hangry love [close]: It is 11:54. You are late, Mise. I love it.');

  // ---- SAFFRON and Scorchard: two critics, one table ------------------------------------------------------------------
  scene('saffron', { with: 'scorchard', after: '2-2-post', title: 'Nothing Rhymes With Croissant', place: 'The diner, after closing', payoff: { type: 'poke', lines: {
      judge: 'I gave a dragon a TEN. Do not tell the croissants.', coat: 'Scorchard wears my spare coat. It is singed. Perfect.', poem: 'I write haiku now. Five, seven, five, croissant.' } } },
    'saffron happy: Max! Five of your dishes, five coats exploded. Darling, I need ADVICE.',
    'max shocked: About coats?',
    'saffron love: About a DRAGON. He burned my scorecard. Then he said sorry. In a POEM.',
    'scorchard shocked: IT WAS A HAIKU. IT WAS NOT VERY GOOD. NOTHING RHYMES WITH CROISSANT.',
    choice('saffron', 'Saffron and Scorchard',
      opt('judge', 'Judge his cooking. Honestly.', 'Saffron gave a ten. To a pepper.',
        'saffron smug: Scorchard. Feed me. I will be fair. I am always fair.',
        'scorchard shocked: HER COAT! IT EXPLODED! IS THAT A TEN?',
        'saffron love: That is a TEN, you big pepper.'),
      opt('coat', 'Lend him your spare coat.', 'Scorchard has a fireproof coat now.',
        'saffron smug: Here. My spare coat. I hear you run cold, dragon.',
        'scorchard love: IT IS FIREPROOF. NOBODY HAS EVER GIVEN ME A FIREPROOF THING.'),
      opt('poem', 'Write him a poem back.', 'Scorchard counted the syllables. Twice.',
        'saffron neutral: "Big red dragon man. You burned my scorecard. Rude. Same time next week?"',
        'scorchard shocked: SEVENTEEN SYLLABLES. EXACTLY. I MUST SIT DOWN.')),
    'max happy [close]: Two critics, one table. Nobody is allowed to review the date.');
})();

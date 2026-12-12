// The Regulars: friendship with the cast. Owner: lead writer. Why and how: docs/story/regulars.md. Check with: node tools/validate-bonds.mjs
//
// MAX.BONDS[who] = {                who = a cast id in js/data/story.js. Data only: nothing here touches the game by itself.
//   with?:     'gerald'             a second cast id who shares this friendship (Ethel and Gerald are one friend, one seat, one card)
//   joins:     '' | '0-2'           can be given a seat once this shift ('world-shift') is cleared; '' = from the first shift
//   away?:     { from, until }      not around while `from` is cleared and `until` is not. No seat, no chat, and scenes they speak in wait
//   favourite: '<recipe id>'        secret until it is served to them once; the book shows `hint` instead
//   likes:     ['<recipe id>', ...] 3 or 4 other dishes. Always shown in the book
//   hint:      'text'               what they say about the favourite while it is still secret. At most 90 characters
//   found:     'text'               what they say the first time they are served it. At most 90
//   hearts:    [5 of {
//     need:   6                     total points at which this heart fills (always MAX.BOND_RULES.need[i])
//     after:  '' | '2-2'            SPOILER GATE: earliest campaign point. Plays only once this shift is cleared. Points still count while it waits
//     scene:  [{ who, mood, text }] same as MAX.STORY.scenes: 4 to 8 lines, at most 90 characters, plain ASCII
//     reward: { type, id, name, desc, ... }   always in this order: recipeNote, title, perk, outfit, photo
//   }]
//   chat:      ['text', ...]        10 one-liners for between shifts, at most 90 characters, spoken by `who`. Safe at any time after `joins`
// }
// Rewards:
//   recipeNote { recipe }           desc is the handwritten note to show on that cookbook page
//   title                           name is a title the PLAYER may wear on the results and Endless boards. desc says what it means
//   perk       { icon, apply(mods) } works only while this friend is in the SAVED seat. Same shape as an entry in MAX.UPGRADES
//   outfit     { look }             pass as o.look to the portrait. desc is the art brief
//   photo                           goes on the fridge door in the cookbook. name is written on the photo, desc is what is in it
//
// MAX.BOND_RULES                    every number the engine needs, in one place
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const RULES = (MAX.BOND_RULES = {
    seats: 3,                     // friends at the counter per shift: 1 saved by the player, 2 who drop in
    need: [6, 14, 24, 36, 50],    // total points for hearts 1 to 5
    stay: 2,                      // each seated friend, when a shift ends, win or lose
    like: 1, favourite: 2,        // per plate of a dish they like, or their favourite, served to anybody
    maxPlate: 1,                  // extra for any plate served at q 'max', whatever the dish
    plateCap: 8,                  // most points one friend can get from plates in one shift
    found: 3,                     // once per friend: the first time their favourite is served while they are seated. Not capped
    endlessWaves: 4,              // Endless: every 4 waves count as one shift (+stay, and the plate cap starts again)
  });
  const B = (MAX.BONDS = {});
  // Scene lines: 'who mood: text', the same as story.js
  const say = (l) => { const m = l.match(/^(\w+) (\w+): ([\s\S]+)$/); return m ? { who: m[1], mood: m[2], text: m[3] } : { who: '?', mood: '?', text: l }; };
  const friend = (who, o) => { B[who] = Object.assign({ joins: '', hearts: [], chat: [] }, o); };
  /** Adds the next heart of a friend. */
  const heart = (who, after, reward, ...lines) => { const H = B[who].hearts; H.push({ need: RULES.need[H.length], after, scene: lines.map(say), reward }); };
  const note = (recipe, name, desc) => ({ type: 'recipeNote', id: 'note-' + recipe, recipe, name, desc });
  const title = (id, name, desc) => ({ type: 'title', id: 'title-' + id, name, desc });
  const perk = (id, name, icon, desc, apply) => ({ type: 'perk', id: 'perk-' + id, name, icon, desc, apply });
  const outfit = (who, look, name, desc) => ({ type: 'outfit', id: who + '-' + look, look, name, desc });
  const photo = (who, name, desc) => ({ type: 'photo', id: 'photo-' + who, name, desc });
  const x = (m, k, v) => { m[k] *= v; };
  const p = (m, k, v) => { m[k] += v; };

  // ---- ENCORA: wants to be somebody's first choice -------------------------------------------------
  friend('encora', {
    away: { from: '4-0', until: '4-1' },
    favourite: 'lucy', likes: ['cheesefries', 'tonkotsu', 'lavacake'],
    hint: 'Two burgers pretending to be one, darling. With a secret in the middle.',
    found: 'A burger with something to hide! We have so much in common.',
    chat: [
      'I blessed the salt. Now there are two salts. One of them is sugar.',
      'The geese have formed a union. I respect it.',
      'Do I look like a goddess or a sofa? There is no wrong answer.',
      'I have been asked to leave heaven twice. Once was for the singing.',
      'Life is a circle, darling. So is a pizza. I rest my case.',
      'My other sandal? It is having its own adventure.',
      'I was early once. I did not care for it.',
      'I would pay you a compliment, but you would get two and be unbearable.',
      'If you feel a warm glow, that is me. Or the fryer. Check the fryer.',
      'I have lit the sun every day for nine billion years. Do I get a card? I do not.',
    ],
  });
  heart('encora', '', note('lucy', 'A Note From Heaven', 'Two patties, pressed together, with a secret inside. Like me and my good dress. Love, E. Love, E.'),
    'max neutral: Who else says "one more second"? Besides me?',
    'encora smug: Everybody in bed, darling. Seven in the morning. A billion prayers.',
    'encora happy: And I grant them! You blink, and it is twenty past eight!',
    'max shocked: That was YOU? I was late for my whole CHILDHOOD!',
    'encora tipsy: You are welcome. Twice.');
  heart('encora', '0-1', title('spare', 'Keeper of the Spare Second', 'Encora says you may borrow it. Bring it back.'),
    'bandit smug: You have two watches, lady. I took one. You never even noticed.',
    'encora happy: Keep it, darling. That one runs a second slow.',
    'bandit shocked: I KNOW. I missed my own getaway.',
    'max neutral: Why wear it, if it is wrong?',
    'encora neutral: In case somebody needs one more. I like to have a spare on me.',
    'bandit sad: ...I am putting it back. This is the worst robbery of my life.');
  heart('encora', '1-2', perk('encora', 'Blessed Twice', 'max', 'MAX lasts 20% longer. Fire also spreads 40% faster. Everything comes out twice.', (m) => { x(m, 'winMax', 1.2); x(m, 'fireSpread', 1.4); }),
    'encora neutral: I had a temple once. Marble. Forty steps. It is a carpet shop now.',
    'max sad: That is awful.',
    'encora smug: It is EXCELLENT carpet. I go on Sundays. I lie on the thick ones.',
    'encora neutral: And a young man comes over and says, "Can I help you?"',
    'encora sad: Nobody in that building has asked me that for a thousand years.',
    'max neutral: What do you tell him?',
    'encora love: "Just looking, darling." Then I go home and I am happy for a week.');
  heart('encora', '4-1', outfit('encora', 'apron', 'On The Rota', 'Sleeves rolled, apron on, gloves off, no boat. Name badge reads ENCORA ENCORA.'),
    'rosa neutral: You have washed that pot six times.',
    'encora neutral: I am told that is how one gets a clean pot.',
    'rosa smug: That is how one gets a smaller pot.',
    'encora sad: I used to have a choir, Rosa. Now I have a rubber glove and a rota.',
    'rosa neutral: You are on the rota because you are staff. Staff come back tomorrow.',
    'encora shocked: ...I am on it Thursday. I am on it TWICE on Thursday.',
    'rosa love: I know who I hired.');
  heart('encora', '4-2', photo('encora', 'Second Helping', 'Encora at the window table, mouth full, waving the camera away. The plate has a chipped blue rim. It is empty.'),
    'encora neutral: I stood outside your gran\'s window every night, you know. In the rain, mostly.',
    'max neutral: Why did you never come in?',
    'encora sad: The last kitchen I walked into burned down, darling.',
    'encora sad: Once she came out with the bins. Looked right at me. "It is getting cold, love."',
    'encora sad: I said, "I am fine." Starving. With a plate waiting. "I am FINE."',
    'max love: It is getting cold, love.',
    'encora love: ...Yes please.');

  // ---- ROSA: wants a family that sits down together ------------------------------------------------
  friend('rosa', {
    favourite: 'quesabirria', likes: ['hotchicken', 'smash', 'focaccia'],
    hint: 'Mama always said, if it does not drip on your shoes, it is not a taco.',
    found: 'You dunked it first. That is how SHE did it. ...Who is cutting onions? Good. Keep cutting.',
    chat: [
      'I am not angry. This is my soft face.',
      'I love you. Move.',
      'That is not a diced onion. That is an onion that fell down the stairs.',
      'Wash it again. Wash it like somebody\'s mother is coming.',
      'Nobody leaves here hungry. Nobody leaves with my good tubs, either.',
      'That pan is older than you, and it complains less.',
      'Sleep is free. Get some. That is an order.',
      'You did well today. I told the neighbours. I told the whole bus.',
      'I have two moods. Cooking, and why is nobody cooking.',
      'Yes, there are vegetables in it. No, I will not say where.',
    ],
  });
  heart('rosa', '', note('quesabirria', 'Rosa\'s Orders', 'Dunk it. Lean forward. FORWARD. What did I say about your shoes? R.'),
    'max neutral: Rosa, have you eaten today?',
    'rosa neutral: I had a chip.',
    'max neutral: One chip?',
    'rosa neutral: It was a long chip.',
    'baron happy: I have pulled out a chair for you, madam. I tested it for an hour.',
    'rosa angry: I do not SIT. I perch. Sitting is how they get you.',
    'rosa love: ...Five minutes. Nobody tell the stove.');
  heart('rosa', '0-2', title('tomato', 'Good Tomato', 'The highest praise there is. Ask Rosa. Do not ask Tomas.'),
    'bandit smug: The tomato man is here. And you put earrings on.',
    'rosa angry: They are for safety.',
    'baron neutral: Safety earrings. Very wise.',
    'max happy: What is his name, anyway?',
    'rosa neutral: Tomas.',
    'max shocked: The tomato man is called TOMAS?',
    'rosa angry: Nobody say ANYTHING. ...Is he still there? Has he got the van with the good doors?');
  heart('rosa', '2-2', perk('rosa', 'Ring Feet', 'boot', 'Boss hits stun you 30% less, and you stop and turn 15% better.', (m) => { x(m, 'stunTime', 0.7); x(m, 'grip', 1.15); }),
    'max neutral: Whatever happened to the mask? La Cuchara\'s mask?',
    'rosa neutral: You are wearing it.',
    'max shocked: This is the OVEN GLOVE!',
    'rosa smug: It has pinned thirty champions and a lasagne.',
    'max sad: You gave up all of that. For me.',
    'rosa neutral: I gave it up for bedtime. You made me read the one about the duck. Every night.',
    'rosa love: Best main event I ever had.');
  heart('rosa', '2-2', outfit('rosa', 'champion', 'And Still Champion', 'Old gold title belt worn over the apron, buckle shaped like a spoon. Mask pushed up on her hair like sunglasses.'),
    'scorchard shocked: CUCHARA! THE BELL NEVER RANG!',
    'rosa neutral: What bell?',
    'scorchard shocked: THAT NIGHT! NOBODY ENDED THE MATCH! WE ARE STILL WRESTLING!',
    'max happy: For thirteen YEARS? Who is winning?',
    'scorchard neutral: THE OTHER TEAM WENT HOME. ONE IS A DENTIST NOW.',
    'rosa smug: So they left the ring. And we are still standing. ...Ring it, Scorchy.',
    'scorchard love: DING.');
  heart('rosa', '4-2', photo('rosa', 'That Is Me', 'A small boy on tiptoe under a tall sign, pointing up at the word MAX. Rosa\'s thumb is in the corner of the picture.'),
    'rosa neutral: There is a box in my wardrobe. Open it.',
    'max shocked: An I. An N. An E. Are these off our SIGN?',
    'rosa neutral: It used to say MAXINE\'S. The wind took them the week you came to live with me.',
    'rosa sad: You were six. You had not said one word in days.',
    'rosa sad: And you looked up at it, and you said, "That is me."',
    'max sad: ...You had a ladder. You could have put them back.',
    'rosa love: I sold the ladder.');

  // ---- BARON: wants to be forgiven ----------------------------------------------------------------
  friend('baron', {
    favourite: 'cheesefries', likes: ['lucy', 'soba', 'pavlova'],
    hint: 'One would NEVER eat fries with one\'s hands. Kindly knock before entering the pantry.',
    found: 'With a fork, naturally. ...Is anybody looking? Splendid. Hands.',
    chat: [
      'I have taken the liberty of having a little lie down.',
      'A gentleman never runs. He is simply seen again, elsewhere.',
      'There appears to be a small fire. I mention it only in passing.',
      'I polished a spoon until I could see myself in it. We had a nice chat.',
      'My compliments to the pillow.',
      'I do not snore. I hum, with the windows shut.',
      'Might I suggest panic? In moderation.',
      'The tea is exactly right. Kindly do not ask how many it took.',
      'Ah, you are back. I kept your chair warm. I kept all the chairs warm.',
      'Somebody called me "mate" today. I rather enjoyed it. I have told no one.',
    ],
  });
  heart('baron', '', note('cheesefries', 'A Discreet Memorandum', 'To be eaten alone, in the pantry, in the dark, with both hands. I have never had this dish. B.'),
    'max neutral: Baron, were you asleep just now?',
    'baron neutral: Certainly not. That was a Blink, with ambitions.',
    'baron smug: There are eleven naps, you know. The Executive. The Sunday. The Soup.',
    'max neutral: What is the Soup?',
    'baron neutral: One keeps stirring.',
    'rosa shocked: ...He is asleep right now. Look at his arm. The soup is PERFECT.');
  heart('baron', '0-2', title('velvet', 'Friend of Velvet', 'You saw nothing. You certainly did not see the fridge.'),
    'brenda happy: Hey there, Velvet. Saved you the front seat.',
    'baron shocked: Madam, I... one... the upholstery... thank you.',
    'max smug: Baron, your moustache went straight up.',
    'baron neutral: A change in the weather.',
    'bandit smug: She winked, and you walked into a fridge.',
    'baron neutral: I was inspecting the fridge. From the front. With my face.');
  heart('baron', '3-1', perk('baron', 'One Eye Open', 'extinguisher', 'You put fires out 35% faster, and boss attacks warn you 10% longer.', (m) => { x(m, 'extSpeed', 1.35); x(m, 'bossWarn', 1.1); }),
    'bandit neutral: Got you a present. I BOUGHT it. I have a receipt. Look at the receipt.',
    'baron neutral: It is a smoke alarm.',
    'bandit neutral: It stays up all night. So you do not have to.',
    'baron sad: I have not slept a whole night in thirty years, you know.',
    'bandit neutral: I know. I break in at three. You always say "good evening".',
    'baron love: ...I believe I shall go to bed. In a real bed. How does one begin?',
    'bandit love: You lie down, pal. I got the first watch.');
  heart('baron', '4-2', outfit('baron', 'evening', 'The One Good Suit', 'Slightly too short at the wrists, beautifully pressed, a tiny truck-shaped pin on the lapel.'),
    'baron neutral: Brenda, I must be honest. I am not a baron. I am a Dobbs.',
    'brenda smug: Sugar, I know. I read your lunchbox.',
    'baron shocked: Has EVERYBODY read my lunchbox?',
    'brenda happy: It says "Property of B. Dobbs. Please wake before pudding."',
    'baron sad: I have no castle, no title and one good suit. Would you care to have dinner?',
    'brenda shocked: Like... a table for two?',
    'baron love: A table for two.');
  heart('baron', '4-2', photo('baron', 'House Style', 'A napkin swan on an old tray, left wing down. Two hands hold the tray: one in a white glove, one very small and beige.'),
    'minnie neutral: You never told them why the wing is down, Mr Dobbs.',
    'baron sad: My first night at Mum\'s. My hands shook. Forty swans, and I broke every one.',
    'minnie neutral: I could have done them again. But they looked as if they were waving.',
    'baron shocked: You told me it was the house style.',
    'minnie love: It was, dear. From then on.',
    'baron sad: I thought you were being kind.',
    'minnie love: I was. I was also very short of napkins.');

  // ---- BANDIT: wants to be let in by the door ------------------------------------------------------
  friend('bandit', {
    favourite: 'onigiri', likes: ['smash', 'cheesefries', 'elote'],
    hint: 'I like a snack that fits in a pocket. Any pocket. Whose pocket? Great question.',
    found: 'Three corners. One pocket. You GET me.',
    chat: [
      'I did not take your pen. Unrelated. You want to buy a pen?',
      'If anybody asks, I am a short man in a long coat.',
      'The moon is out. The bins are in. Life is good.',
      'I know nine ways out of this room. I have not needed one lately.',
      'Somebody washed my mask. It smells of lemons. I feel exposed.',
      'I was casing the pantry. Lovely pantry. No notes.',
      'I returned a library book last night. Through the roof.',
      'You did good. I would rob you any day.',
      'I washed the grapes. I washed the cheese. I washed the bread. I regret the bread.',
      'You left your wallet out. I put a fiver in it. Be more careful.',
    ],
  });
  heart('bandit', '', note('onigiri', 'Note Found Behind A Pipe', 'Wrap it tight. Walk, do not run. If stopped, it is a hat. You did not get this from me.'),
    'bandit neutral: Nice bin you have out back. I gave it four lids.',
    'max shocked: You REVIEW bins?',
    'bandit smug: Somebody has to. The bank, two lids. The school, three. Great crusts.',
    'max happy: What would make ours a five?',
    'bandit neutral: Never going to happen. Nobody leaves anything on the plate here.',
    'rosa smug: Put that in the review.',
    'bandit love: ...It is the whole review.');
  heart('bandit', '0-1', title('nobody', 'Friend of Nobody', 'Nobody is the tall one. She likes you. She bites the rest.'),
    'rosa angry: Bandit. Who were you with last night?',
    'bandit neutral: Nobody.',
    'rosa angry: BANDIT.',
    'bandit smug: Nobody is a goose. So is Nowhere. I was with Nobody, and we went Nowhere.',
    'max shocked: You named the geese after your ALIBIS? Wait. Then who ate my hat?',
    'bandit love: Not Me. She is the little one.');
  heart('bandit', '1-1', perk('bandit', 'Backwards Burglary', 'coin', 'Speed tips are 30% bigger. Do not ask who is putting the money in.', (m) => x(m, 'tipMult', 1.3)),
    'rosa neutral: That two hundred extra in the till. What is it for?',
    'bandit neutral: Burgers.',
    'rosa neutral: We never sold you a burger.',
    'bandit sad: Right. My first winter here, somebody left one on the bin lid. Every night.',
    'bandit sad: On a PLATE. With a NAPKIN. You know how long it takes to pay back a napkin?',
    'rosa love: ...It was getting cold out.',
    'bandit love: I knew it was you. There were vegetables hidden in it.');
  heart('bandit', '1-2', outfit('bandit', 'overalls', 'Very Legal Overalls', 'Repairman overalls, toolbox, stick-on moustache over the mask. Badge reads NOT BANDIT.'),
    'max neutral: Your home town has a forty-foot sign with your name on it. Why?',
    'bandit neutral: They want me. For crimes.',
    'dj happy: he stole my toaster once. then he brought it back. it WORKED.',
    'bandit angry: I was testing the goods!',
    'dj happy: he stole mrs tanaka\'s whole roof. the new one does not leak.',
    'bandit shocked: You say that on the radio and my career is OVER!',
    'dj shocked: um. so. about the radio.');
  heart('bandit', '4-2', photo('bandit', 'The Front Way', 'Bandit in the open front door, one paw up on the little brass bell, looking at it as if it were treasure.'),
    'max neutral: You have two keys on that string. What is the old one for?',
    'bandit neutral: Nothing. It is from where I lived when I was small. That is a car park now.',
    'rosa neutral: Try it in our front door.',
    'bandit sad: Rosa, it does not fit anything. That is sort of the whole point of...',
    'bandit shocked: ...It turned.',
    'rosa love: I had the lock changed. Everybody else got copies.',
    'bandit love: There is a bell. When you come in the front, there is a BELL.');
})();

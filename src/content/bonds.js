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
    need: [6, 16, 30, 50, 75],    // total points for hearts 1 to 5
    stay: 2,                      // each seated friend, when a shift ends, win or lose
    like: 1, favourite: 2,        // per plate of a dish they like, or their favourite, served to anybody
    maxPlate: 1,                  // extra for any plate served at q 'max', whatever the dish
    plateCap: 8,                  // most points one friend can get from plates in one shift
    found: 3,                     // once per friend: the first time their favourite is served while they are seated. Not capped
    endlessWaves: 5,              // Endless: every 5 waves count as one more shift (+stay, and the plate cap starts again)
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
      'This dress has a slit to here and a gravy stain to there. Both were worth it.',
      'I never chase, darling. I find some good lighting and I wait.',
      'I have been asked to leave heaven twice. Once was for the singing.',
      'Life is a circle, darling. So is a pizza. I rest my case.',
      'My other sandal? It is having its own adventure.',
      'I winked at the moon once. He has been going through phases ever since.',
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
    'encora neutral: And a man with marvellous forearms says, "Can I help you, madam?"',
    'encora sad: Nobody in that building has asked me that for a thousand years.',
    'max neutral: What do you tell him?',
    'encora love: "Just looking, darling." Then I go home and I am happy for a week.');
  heart('encora', '4-1', outfit('encora', 'apron', 'On The Rota', 'Sleeves rolled, apron tied like an evening gown, lipstick perfect, no boat. Name badge reads ENCORA ENCORA.'),
    'rosa neutral: You have washed that pot six times.',
    'encora neutral: I am told that is how one gets a clean pot.',
    'rosa smug: That is how one gets a smaller pot.',
    'encora sad: I used to have a choir, Rosa. Now I have a rubber glove and a rota.',
    'rosa neutral: You are on the rota because you are staff. Staff come back tomorrow.',
    'encora shocked: ...I am on it Thursday. I am on it TWICE on Thursday.',
    'rosa neutral: I know who I hired. Scrub.',
    'encora smug: Say that again, darling. Slower. And keep the gloves on.');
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
      'The tomato man carried in six crates for me, one by one. I ordered two.',
      'The old costume still fits. That is all anybody needs to know.',
      'You did well today. I told the neighbours. I told the whole bus.',
      'I could carry you out of a burning building. I would not even put down the pan.',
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
    'rosa angry: Nobody say ANYTHING. ...Is he lifting the big crates? Move. I cannot see.');
  heart('rosa', '2-2', perk('rosa', 'Ring Feet', 'boot', 'Boss hits stun you 30% less, and you stop and turn 15% better.', (m) => { x(m, 'stunTime', 0.7); x(m, 'grip', 1.15); }),
    'max neutral: Whatever happened to the mask? La Cuchara\'s mask?',
    'rosa neutral: You are wearing it.',
    'max shocked: This is the OVEN GLOVE!',
    'rosa smug: It has pinned thirty champions and a lasagne.',
    'max sad: You gave up all of that. For me.',
    'rosa neutral: I gave it up for bedtime. You made me read the one about the duck. Every night.',
    'rosa love: Best main event I ever had.');
  heart('rosa', '2-2', outfit('rosa', 'champion', 'And Still Champion', 'Sleeves off, champion shoulders, old gold title belt over the apron with a spoon for a buckle. Mask pushed up on her hair like sunglasses.'),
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
      'The moon is out. Somewhere, a pie is cooling on a windowsill. Life is good.',
      'I know nine ways out of this room. I have not needed one lately.',
      'I had the tail brushed. No reason. Do not make it a thing.',
      'I was casing the pantry. Lovely pantry. No notes.',
      'I returned a library book last night. Through the roof.',
      'You did good. I would rob you any day.',
      'What does the fox say? Nothing, without a lawyer.',
      'You left your wallet out. I put a fiver in it. Be more careful.',
    ],
  });
  heart('bandit', '', note('onigiri', 'Note Found Behind A Pipe', 'Wrap it tight. Walk, do not run. If stopped, it is a hat. You did not get this from me.'),
    'bandit neutral: I had an honest job once. Night guard. At a hen house.',
    'max shocked: They hired a FOX?',
    'bandit smug: I was the only one who brought references.',
    'max happy: So how did it go?',
    'bandit sad: Eleven months. Not one egg missing. Then they let me go. "It is how it LOOKS."',
    'rosa neutral: Top shelf of the fridge. Thirty eggs. You are in charge of them now.',
    'bandit love: ...The hens still send me a card, you know.');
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
    'bandit sad: Right. My first winter here, somebody left one on the back step. Every night.',
    'bandit sad: On a PLATE. With a NAPKIN. You know how long it takes to pay back a napkin?',
    'rosa love: ...It was getting cold out.',
    'bandit love: I knew it was you. There were vegetables hidden in it.');
  heart('bandit', '1-2', outfit('bandit', 'overalls', 'Very Legal Overalls', 'Repairman overalls, toolbox, stick-on moustache, whole tail stuffed down one trouser leg. Badge reads NOT BANDIT.'),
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

  // ---- ETHEL AND GERALD: want one more dance -------------------------------------------------------
  friend('ethel', {
    with: 'gerald', joins: '0-0',
    favourite: 'smash', likes: ['cheesefries', 'focaccia', 'pavlova'],
    hint: 'Something simple, dear. A bun, some beef, done. Gerald cannot abide a fuss.',
    found: 'Two of those, dear. One for me, and one for the draught.',
    chat: [
      'I brought you a scarf, dear. It is also a blanket. I lost count.',
      'I winked at a handsome stranger. It was the coat stand again.',
      'Is it draughty in here? Do not fix it. I rather like it.',
      'I am eighty-one, and I have never once enjoyed celery.',
      'I do the crossword in pen. I do not know the answers. I just like the pen.',
      'At my age, dear, you may have dessert as a starter.',
      'My left knee says rain. My right knee says tacos.',
      'I told the bus driver all about you. He missed two stops.',
      'Two of everything, please. One of anything looks so lonely.',
      'You look tired, dear. Or you are a lamp. Either way, sit down.',
    ],
  });
  heart('ethel', '0-0', note('smash', 'Ethel\'s Recipe Card', 'Flatten it, dear. Think of somebody who was rude to you in 1974. There. Lovely and thin.'),
    'ethel happy: Look at you, dear! So tall! And such a good listener!',
    'max neutral: Ethel, that is the coat stand. I am over here.',
    'ethel shocked: Then who have I been telling about my hip?',
    'baron neutral: The coat stand, madam. It was gripped.',
    'ethel happy: Well, he has lovely manners. Put his lunch on my bill.');
  heart('ethel', '0-1', title('feet', 'Both Left Feet', 'Awarded for standing on somebody\'s toes and meaning well.'),
    'max neutral: How did you two meet?',
    'ethel happy: At a dance. He stepped on my foot. Then he stepped on the other one, to be fair.',
    'ethel love: He said, "So sorry, I was looking at you." I said, "Look at the floor, dear."',
    'ethel neutral: Fifty-one years. He never did look at the floor.',
    'gerald love: Not once.',
    'baron shocked: Who opened a window?');
  heart('ethel', '3-0', perk('ethel', 'A Helpful Draught', 'magnet', 'Thrown food drifts gently towards where it ought to go. Say thank you, Gerald.', (m) => p(m, 'magnet', 30)),
    'gerald neutral: I cannot do much, you know. Being dead. I can nudge.',
    'max neutral: What do you nudge?',
    'gerald happy: Her blanket. She kicks it off at two. I have it back on by five.',
    'max shocked: It takes you three HOURS?',
    'gerald neutral: It is a heavy blanket, for a draught.',
    'max love: And you do that every night?',
    'gerald happy: Throw me a potato. I would like to try something new.');
  heart('ethel', '4-2', outfit('ethel', 'dancing', 'Dancing Shoes', 'Ethel in a blue spotted dress and silver shoes, seeing glasses on. Gerald in a bow tie that he is also haunting.'),
    'ethel happy: Gerald has asked me to dance. He says my feet are quite safe now.',
    'gerald happy: I go straight through them. It is a great improvement.',
    'dj happy: um. i can play something. do you want fast or slow?',
    'ethel love: Slow, dear. We have had enough of fast.',
    'dj neutral: i have a nine hour one.',
    'gerald love: That ought to just about do it.');
  heart('ethel', '4-2', photo('ethel', 'Table for Two', 'Ethel laughing at an empty chair. If you tilt the picture to the light, the chair is laughing too.'),
    'gerald neutral: Encora, may I ask you something? Why am I still here?',
    'encora neutral: You asked me, darling. At the end. You looked at Ethel and said, "One more second."',
    'gerald shocked: But that was three years ago.',
    'encora smug: It is a LONG second. I do my best work when nobody is looking.',
    'ethel sad: And when it runs out?',
    'encora love: I gave him two, sweetheart. We have not even started the other one.',
    'ethel love: Budge up, Gerald. And eat your fries.',
    'gerald love: Yes, dear.');

  // ---- BRENDA: wants company -----------------------------------------------------------------------
  friend('brenda', {
    joins: '0-2',
    favourite: 'horseshoe', likes: ['smash', 'lucy', 'parm'],
    hint: 'Fries go ON the plate with the burger, sugar. Then pour cheese till the fries float.',
    found: 'Now THAT is a dinner with its own parking space!',
    chat: [
      'Doris says hi. That was the horn. She is shy.',
      'I brake for pie. And ducks. But mostly pie.',
      'Hop in, sugar. I will drive you to the fridge.',
      'Ten-four means yes. Ten-five means yes, with bacon.',
      'Is Velvet around? No reason. I washed the truck. Also no reason.',
      'I once parked so well that strangers clapped.',
      'If you are tired, pull over. If you are hungry, pull over faster.',
      'I can back a truck into a mailbox. Ask the mailbox.',
      'Somebody saved me a seat today. I had to go and sit in the truck for a minute.',
      'You rest, sugar. Anyone bothers you, I got a horn and I got all night.',
    ],
  });
  heart('brenda', '0-2', note('horseshoe', 'Scrawled On A Map', 'Cheese goes on LAST. If you can still see the fries, you quit too early. Keep on truckin. B.'),
    'brenda sad: Listen. About that parking lot I ate.',
    'max happy: Forget it! It was a small parking lot!',
    'brenda happy: No, no. I brought you a new one.',
    'max shocked: ...Where did you GET it?',
    'brenda smug: Next town over.',
    'baron shocked: Madam, there are still people parked in it.');
  heart('brenda', '0-2', title('glass', 'The Second Glass', 'Nobody clears it away while you are here.'),
    'brenda neutral: You know the worst sound on the road? It is not the brakes.',
    'brenda sad: You sit down, and they take the other glass away. Clink. Every time.',
    'max sad: What do you do?',
    'brenda neutral: Order two drinks. Then they have to leave it.',
    'rosa neutral: Ethel does that.',
    'brenda happy: I know! I sit with her now! Gerald gives me all his fries.');
  heart('brenda', '1-2', perk('brenda', 'Ten More Miles', 'clock', 'Shifts last 8 seconds longer. Doris does not do early finishes.', (m) => p(m, 'extraTime', 8)),
    'dj neutral: um. can i ask. is the moustache real?',
    'brenda smug: Sure is. Won it in an arm wrestle. Best of three.',
    'dj shocked: you won somebody ELSE\'S moustache?',
    'brenda happy: He was real sporting about it. Sends it a card at Christmas.',
    'dj neutral: how old is it?',
    'brenda love: Older than you, sugar. Say good evening.',
    'dj love: good evening, sir.');
  heart('brenda', '4-2', outfit('brenda', 'roadcrew', 'Road Crew Jacket', 'Satin jacket, DORIS stitched on the back in gold. Glorbulon has the same one, made out of a circus tent.'),
    'glorbulon neutral: BRENDA. WHAT SHALL MY NAME BE ON THE TRUCK RADIO?',
    'brenda happy: Up to you, big fella. Something that says who you are inside.',
    'glorbulon happy: I CHOOSE "SMALL GREG".',
    'brenda love: ...Breaker breaker, Small Greg. You got company out there. Over.',
    'glorbulon love: TEN-FOUR. I SAID IT. I SAID THE NUMBER.',
    'brenda happy: I had jackets made. Yours used to be a circus.');
  heart('brenda', '4-2', photo('brenda', 'Two Stools', 'Two old stools, one very small handprint in the paint. Brenda is on the left one. Everyone she knows is trying to fit on the right one.'),
    'max neutral: Brenda, I was fixing your stool. The one Bandit gave you. Look under the seat.',
    'brenda neutral: Gum, most likely.',
    'max neutral: Somebody scratched, "BRENDA, AGE 9. DAD, AGE OLD."',
    'brenda shocked: ...I have eaten in every diner on this highway. I was looking for that stool.',
    'brenda sad: I forgot the name of the place. I only remembered he let me have the cherry.',
    'max sad: Do you want a minute by yourself?',
    'brenda love: Sugar, I have had thirty years by myself. Get in here.');

  // ---- DENNIS: wants to be asked -------------------------------------------------------------------
  friend('dennis', {
    joins: '1-0',
    favourite: 'tonkotsu', likes: ['tempuraudon', 'cacio', 'arrabbiata'],
    hint: 'A soup, please. One with an egg in it. I would like to look at the egg.',
    found: 'The egg is looking back. This is the best evening I have on file.',
    chat: [
      'Hello. I have arrived. Please be as pleased as you like.',
      'I counted the ceiling tiles. There are ninety. One of them is shy.',
      'I do not sleep. I do lie down and worry, for the experience.',
      'I was told to chill. I have a setting for that. It makes ice.',
      'I looked up "vibes". There were no results. I felt them anyway.',
      'My warranty has run out. I feel free, and slightly damp.',
      'I have named my stool. Its name is Also Dennis.',
      'A small child pressed all my buttons. One of them was joy.',
      'You took one second longer to smile today. I noticed. Are you all right?',
      'I have been told I am a good listener. I said, "Pardon?" It was a joke.',
    ],
  });
  heart('dennis', '1-0', note('tonkotsu', 'Observation 1', 'Egg: two halves. Both look surprised. Steam: yes. Rating: I stayed until it was cold, and then I stayed.'),
    'max neutral: What did you do before this, Dennis?',
    'dennis neutral: I was a self-checkout. I asked two million people if they had brought a bag.',
    'max neutral: Did anybody ever ask YOU anything?',
    'dennis neutral: Yes. "Why is this not working?"',
    'max sad: Oh, Dennis.',
    'dennis happy: So I retrained. Now I am a customer.');
  heart('dennis', '1-1', title('who', 'Dennis Who', 'You have heard the joke. You may now tell it to others.'),
    'dennis neutral: I have learned a joke. "Knock knock."',
    'max happy: Who is there?',
    'dennis neutral: Dennis.',
    'max happy: Dennis who?',
    'dennis sad: ...I thought we were past that.',
    'max shocked: No! That is how it GOES! Dennis! Dennis, come BACK!',
    'dennis happy: That was the joke. I have been planning it since Tuesday.');
  heart('dennis', '1-2', perk('dennis', 'He Offered', 'robotArm', 'Boards chop by themselves, very slowly. Nobody asked him to.', (m) => p(m, 'autoChop', 0.05)),
    'dennis neutral: I have chopped an onion. Nobody asked me to.',
    'rosa shocked: Dennis, that took you an HOUR. It is cut into... is that a ROSE?',
    'dennis sad: I did not cry. I would like it known that I tried.',
    'rosa love: Sweetheart, you do not have to work for your stool.',
    'dennis happy: I know. That is why I wanted to.');
  heart('dennis', '4-2', outfit('dennis', 'bowtie', 'Formal Mode', 'Red bow tie, one flower in the coin slot, chrome polished until he can see himself. He keeps checking.'),
    'dennis neutral: I like being asked. Today I must do the asking. It is much worse on this side.',
    'max happy: Who are you asking?',
    'dennis neutral: Colette. I wrote 400 questions. I have cut it to one.',
    'colette neutral: Good edit.',
    'dennis shocked: She is behind me. Max. She is BEHIND me.',
    'colette smug: Ask. Slowly.',
    'dennis love: ...What can I get you?');
  heart('dennis', '4-2', photo('dennis', 'No Returns', 'Dennis on his stool, holding a bowl. A small soggy corner of paper floats next to the egg. Everyone is pretending not to see it.'),
    'dennis neutral: Max, please look after this for me. It is my receipt.',
    'max neutral: "One robot. Returned to shop. Reason: asks too many questions." What IS this?',
    'dennis sad: I keep it safe, in case you need to take me back.',
    'rosa neutral: Give that here.',
    'dennis shocked: You have dropped it in the soup.',
    'rosa love: So I have. Now nobody can take you back.',
    'dennis love: ...I have 411 questions.',
    'max love: Go on, then. What is the first one?');

  // ---- COLETTE: wants something worth a long review -----------------------------------------------
  friend('colette', {
    joins: '1-1',
    favourite: 'cacio', likes: ['onigiri', 'soba', 'volauvent'],
    hint: 'Noodles. Cheese. Stop.',
    found: '"Oh." ...That is the whole review. Do not look at me.',
    chat: [
      'I gave the sunset two stars. It dragged.',
      'I am smiling. On the inside. It is cramped in there.',
      'A man asked what I was wearing. I said, "An expression."',
      '"Loud." That is my review of you. It is a compliment.',
      'I crossed my legs at a gala once. Two waiters resigned.',
      'My favourite word is "and". It means there is more.',
      '"Crunch." There. You heard it. That is writing.',
      'One should leave something to the imagination. I leave most of the sentence.',
      'I was going to leave an hour ago. "Comfortable."',
      'Somebody called me cold. I said, "Crisp."',
    ],
  });
  heart('colette', '1-1', note('cacio', 'Margin Note, In Red', '"Pasta, cheese, pepper." Pepper crossed out. Cheese crossed out. Then both written back in, with a heart.'),
    'colette neutral: I have reviewed your diner.',
    'max happy: What did you put?',
    'colette neutral: "Chairs."',
    'max neutral: Is that... good?',
    'colette smug: I sat in one. I do not sit. I hover, near an exit.',
    'rosa smug: She has been in that chair for four hours.');
  heart('colette', '1-2', title('gaps', 'Reader of Gaps', 'For those who notice what nobody said.'),
    'dennis neutral: I have read your reviews. All of them. It took me one second.',
    'colette neutral: And?',
    'dennis neutral: Then I read them for nine hours.',
    'colette shocked: They are forty words long. In TOTAL.',
    'dennis happy: I was reading the gaps.',
    'colette love: ...Nobody reads the gaps.',
    'dennis shocked: My fan is making the noise again.');
  heart('colette', '2-1', perk('colette', 'The Red Pen', 'knife', 'PERFECT plates score 12% more. GOOD plates score 15% less. "Try."', (m) => { x(m, 'qPerfect', 1.12); x(m, 'qGood', 0.85); }),
    'colette neutral: Your menu was too long. I have fixed it.',
    'max shocked: It just says "FOOD. HOT."',
    'colette smug: I took out the lies.',
    'rosa angry: You crossed out my NAME!',
    'colette neutral: Read what I put instead.',
    'rosa neutral: "Her."',
    'rosa smug: ...Leave it. Put it on the window.');
  heart('colette', '4-2', outfit('colette', 'ribbon', 'One Adjective', 'A severe black evening dress, long gloves, one enormous red ribbon. She is daring you to mention it.'),
    'colette shocked: Max. I have to describe something, and I have run out of small words.',
    'max neutral: Is it a dish?',
    'colette neutral: A person. Square. Polite. Warm at the back.',
    'max smug: Is it Dennis?',
    'colette angry: No. ...Yes. I meant to write one word. It is nine pages.',
    'max happy: What was the one word?',
    'colette love: "Stay."');
  heart('colette', '4-2', photo('colette', 'Table Six', 'A very old review, typed, scorched at one corner, in a new frame. It hangs by a table with a swan on it.'),
    'colette neutral: Minnie. This is yours. I am thirty years late with it.',
    'minnie neutral: What is it, dear?',
    'colette sad: My first review. I was twenty-two. Table six. Then the bells rang. It never ran.',
    'minnie shocked: But nobody had been SERVED, dear. There was only bread.',
    'colette neutral: "The bread was warm. Somebody had folded the napkins to look like birds."',
    'colette sad: "The cook peeped out to see if we were happy. I shall come back every night."',
    'minnie love: ...Every night?',
    'colette love: I stopped writing long ones after that. I was waiting for a table.');

  // ---- DJ SLURPQUAKE: wants somebody to stay for the last song --------------------------------------
  friend('dj', {
    joins: '1-2',
    favourite: 'soba', likes: ['tonkotsu', 'tempuraudon', 'cacio'],
    hint: 'um. noodles? cold ones? the hot ones steam up my headphones.',
    found: 'shh. listen. you can hear the noodles. ...slurp. that is the single.',
    chat: [
      'hi. sorry. was that too loud?',
      'i practised saying hello. it went better at home.',
      'the toaster is in B flat. please do not tell the fridge.',
      'i ate a speaker once. i still get bass when i hiccup.',
      'SLURP FM! ...sorry. force of habit. hello.',
      'i like washing up. it sounds like applause, with bubbles.',
      'someone waved at me today. i waved back. they were waving at a bus.',
      'you can ask for a song. you can also just sit here. both are good.',
      'they say i should take up more space. i took up downtown.',
      'i made a playlist for walking to the fridge. it is nine songs. i go slowly.',
    ],
  });
  heart('dj', '1-2', note('soba', 'side b', 'serve cold. turn the lights down. everyone slurp on three. one. two. sorry, i went early.'),
    'max neutral: You played to ten thousand people. Why can you not phone the dentist?',
    'dj sad: ten thousand people never say "and what is this regarding?"',
    'max happy: So do it like a show!',
    'dj angry: DENTIST! CITY! MAKE! SOME! TIIIIIME!',
    'max neutral: ...What did she say?',
    'dj shocked: she said thursday. and then she said "wooo".');
  heart('dj', '1-2', title('caller', 'Good Evening, Caller', 'For anyone who is still up.'),
    'dj neutral: my favourite show is three in the morning. there is only one listener.',
    'max neutral: How do you know there is one?',
    'dj happy: he rings up. very polite. he asks for "the sea, if it is no trouble".',
    'max happy: So you play him a song about the sea?',
    'dj neutral: no. i play him the sea. i went and recorded it. i got very wet.',
    'baron shocked: ...That was YOU?',
    'dj love: good evening, caller.');
  heart('dj', '2-2', perk('dj', 'On The One', 'music', 'Every chop has a 12% chance to land on the beat, even when you do not.', (m) => p(m, 'chopCrit', 0.12)),
    'dj happy: nobody move. the kitchen is in time.',
    'rosa neutral: What is he talking about?',
    'dj neutral: the fridge hums in G. baron snores in three four. and you scrub at one hundred and ten.',
    'rosa angry: I do NOT scrub to a beat.',
    'dj smug: say that again. and keep scrubbing.',
    'rosa angry: I do. NOT. Scrub to a... oh no.',
    'dj love: and THAT is the chorus.');
  heart('dj', '4-2', outfit('dj', 'tour', 'World Tour', 'Giant tour jacket covered in planet patches. Glow sticks in every pocket. One patch just says THE ROW.'),
    'dj neutral: i have a superfan. "G, from Far Away". nine thousand messages.',
    'max happy: What do they say?',
    'dj neutral: "HELLO. IT IS I. I FELT THE BASS FROM BEHIND THE SUN. I DID A SMALL DANCE."',
    'max smug: And you have no idea who it is?',
    'dj neutral: no. they sign every one "NOT GLORBULON".',
    'glorbulon shocked: A VERY COMMON NAME WHERE I AM FROM.',
    'dj love: front row, big guy. every show. there is only one row. you are the row.');
  heart('dj', '4-2', photo('dj', 'The Last Song', 'A crowd, seen from behind the decks. Everybody stayed. In the front, a small woman with both palms on the biggest speaker.'),
    'dj sad: people always ask why i have to be so loud.',
    'dj neutral: my mum cannot hear. when i was small, she put her hand flat on my speaker.',
    'dj love: and she smiled. so i got a bigger speaker.',
    'max neutral: And then a bigger one.',
    'dj sad: she is here tonight. what if people leave before the end? i do not want her to see.',
    'nonna neutral: I have locked the doors. Nobody leaves. Your mother has the good chair.',
    'dj shocked: ...max. look. she is clapping. she is clapping in TIME.');

  // ---- SCORCHARD: wants to be a dragon ---------------------------------------------------------------
  friend('scorchard', {
    joins: '2-2',
    favourite: 'pavlova', likes: ['hotchicken', 'arrabbiata', 'alpastor'],
    hint: 'I ASK FOR A FRIEND. IS THERE ANYTHING SOFT? WITH A STRAWBERRY? HE IS VERY BRAVE.',
    found: 'IT IS A CLOUD. I AM EATING A CLOUD. TELL NO ONE. ...TELL ROSA.',
    chat: [
      'I STUBBED MY TOE. I THANKED IT.',
      'I DO NOT CRY. I SEASON.',
      'DRAGONS DO NOT NEED HUGS. DRAGONS PERMIT THEM. ...I PERMIT IT.',
      'YESTERDAY I ATE A WHOLE LEMON. WE ARE ENEMIES NOW.',
      'I HAVE A NEW POEM. IT RHYMES "PAIN" WITH "PAIN".',
      'SOMEBODY CALLED ME CUTE. I HAVE THOUGHT OF NOTHING ELSE FOR NINE DAYS.',
      'I BLEW OUT A BIRTHDAY CANDLE FROM ACROSS THE ROOM. IT WAS NOT MY PARTY.',
      'MY DOCTOR SAID LESS SPICE. I HAVE A NEW DOCTOR. HE IS A JAR OF MUSTARD.',
      'YOU FOUGHT WELL TODAY. THE ONIONS WEPT FIRST.',
      'I WAS GOING TO BREATHE FIRE, BUT THE CURTAINS ARE NEW. THEY ARE VERY NICE.',
    ],
  });
  heart('scorchard', '2-2', note('pavlova', 'Found Under A Dumbbell', 'WHISK UNTIL YOUR ARM BEGS. FOLD IN THE STRAWBERRIES. GENTLY. GENTLY! THEY ARE ONLY SMALL.'),
    'scorchard neutral: I HAVE WRITTEN A POEM. IT IS CALLED "FLAME".',
    'max happy: Go on, then!',
    'scorchard angry: FLAME! FLAME! FLAME! FLAME!',
    'max neutral: ...Is there any more?',
    'scorchard sad: Flame.',
    'bandit sad: That last one got me.');
  heart('scorchard', '2-2', title('hoard', 'Keeper of the Hoard', 'Four thousand sachets, and one who is far from home.'),
    'scorchard smug: EVERY DRAGON HAS A HOARD. BEHOLD MINE.',
    'max neutral: These are little sachets of hot sauce.',
    'scorchard angry: FOUR THOUSAND LITTLE SACHETS OF HOT SAUCE!',
    'max happy: This one says "mild".',
    'scorchard shocked: A SPY!',
    'scorchard neutral: ...HE LOOKS COLD. HE MAY STAY. PUT HIM NEAR THE WARM ONES.');
  heart('scorchard', '2-2', perk('scorchard', 'Pilot Light', 'flame', 'Grills and pans cook 15% faster. PERFECT and MAX are 5% shorter. He was up early.', (m) => { m.cookSpeedBy.grill *= 1.15; m.cookSpeedBy.pan *= 1.15; x(m, 'winPerfect', 0.95); x(m, 'winMax', 0.95); }),
    'rosa neutral: Somebody keeps lighting my stove before I get in.',
    'scorchard neutral: A DRAGON RISES EARLY.',
    'rosa neutral: It is five in the morning, Scorchy.',
    'scorchard sad: After you left, I was always first at the gym. The lights were off. It was cold.',
    'scorchard neutral: I THOUGHT, NOBODY SHOULD WALK INTO THAT.',
    'rosa love: ...Half past five tomorrow. I will bring the coffee.',
    'scorchard love: IS IT ANGRY COFFEE?');
  heart('scorchard', '3-2', outfit('scorchard', 'wings', 'Wings, Knitted', 'Two bobbly red wool wings with a button at the neck. The left one is longer. He stands sideways so you can see.'),
    'nonna neutral: You. Pepper. Arms up.',
    'scorchard angry: I AM A DRAGON, MADAM!',
    'nonna neutral: So where are your wings? You go out like THIS?',
    'scorchard sad: THEY... NEVER CAME IN.',
    'nonna love: I know. So I knitted. The left one is too long. You will grow.',
    'scorchard love: THEY ARE ITCHY. THEY ARE MAJESTIC.');
  heart('scorchard', '4-2', photo('scorchard', 'Dragon, Aged Small', 'A flowerpot with a little white label. Somebody has crossed out the word on it with a thick red pen and written DRAGON.'),
    'scorchard sad: Max. Is anyone listening? ...I know that I am a pepper.',
    'max shocked: You KNOW?',
    'scorchard sad: I grew up in a row of pots. Everybody had a label. Mine said "MILD".',
    'scorchard neutral: So I climbed out, and I told the first person I met that I was a dragon.',
    'max neutral: What did they say?',
    'scorchard love: She had a spoon. She said, "Good. I could use a dragon."',
    'max love: You are a dragon.');

  // ---- NONNA MAGMA: wants one phone call -------------------------------------------------------------
  friend('nonna', {
    joins: '3-2',
    favourite: 'focaccia', likes: ['cacio', 'margherita', 'arrabbiata'],
    hint: 'Bread. With dimples. You press them in with your fingers, like a little cheek.',
    found: 'You pressed the dimples deep enough. Who told you? ...Nobody? Hm. HM! Come here.',
    chat: [
      'You look thin. I say it with love. Also with lasagne.',
      'Forty chefs I raised, and you are the one who holds a knife like a telephone.',
      'Take a jacket. I do not care that it is a volcano.',
      'That is not a portion. That is a photograph of a portion.',
      'Salt is a conversation. You mumble.',
      'Who was that nice boy? Is he eating? Is he single? Is he eating?',
      'You are tired. Good. Tired is honest. Now eat.',
      'I do not have favourites. You are third.',
      'Eat slowly. Where are you going? Nowhere. There is cake.',
      'I am not shouting. This is how the mountain and I talk.',
    ],
  });
  heart('nonna', '3-2', note('focaccia', 'Written On A Flour Bag', 'How much oil? More. How long do you knead it? Until you forgive him. Then five minutes extra.'),
    'nonna neutral: Did you eat?',
    'max happy: Yes! I am full!',
    'nonna neutral: Full of what?',
    'max neutral: ...Lunch?',
    'nonna angry: That was lunch! This is NOW! Sit!',
    'bandit shocked: I said "maybe later" to her once. I woke up next to a lasagne.');
  heart('nonna', '3-2', title('third', 'Third Favourite', 'She does not have favourites. You are third.'),
    'max neutral: Nonna, what does your answering machine say?',
    'nonna smug: "This is Nonna. I am out. You see how it feels."',
    'max shocked: NONNA!',
    'nonna neutral: Then I play them all. Twice. Marco has a cold. Sofia got the big oven.',
    'nonna love: Number nineteen, he only breathes. He is shy. I know his breathing.',
    'max love: Do you ever call him back?',
    'nonna love: Of course. I breathe back.');
  heart('nonna', '3-2', perk('nonna', 'Stay, Sit', 'heart', 'Customers are 8% more patient. She has told them there is cake.', (m) => x(m, 'patience', 1.08)),
    'max sad: I burned four trays today. Four!',
    'nonna neutral: My first sauce, the dog tasted it and moved to another village.',
    'max shocked: You were BAD?',
    'nonna neutral: Eleven years I was bad. Nobody knows this. They see the spoon, they salute.',
    'max neutral: So how did you get good?',
    'nonna love: They came back on Sunday anyway. So I had to.');
  heart('nonna', '4-2', outfit('nonna', 'red', 'The Red', 'Her good red dress, gold earrings, the spoon tucked in her belt like a sword. Smoke rising in a small heart.'),
    'nonna neutral: The mountain across the bay. He is smoking at me again.',
    'max happy: Nonna, is he FLIRTING?',
    'nonna smug: Forty years he rumbles. Never once does he write.',
    'encora happy: So rumble back, darling!',
    'nonna shocked: In front of the village?',
    'encora smug: In front of the village. In the red.',
    'nonna love: ...Max. Bring in the washing. All of it. Quickly.');
  heart('nonna', '4-2', photo('nonna', 'Number Seven', 'A wall of forty-one chefs. Seventh from the left, a girl in a red apron is singing. Everyone near her is wincing.'),
    'nonna neutral: That night, all forty lines rang. I checked my list. Number seven rang from YOUR diner.',
    'rosa shocked: But we were all here with you. Who was in the diner?',
    'dennis neutral: I was. The radio said, "Call your nonna." I do not have one.',
    'dennis neutral: There was a number on the wall, in old pencil. It said "HOME". So I called it.',
    'nonna shocked: Number seven. Red apron. Sang like a gate. She wrote me down as HOME?',
    'rosa sad: Maxine. That was my mama. ...You taught my MAMA.',
    'nonna love: So THAT is where you got my voice. Come here. You too, skinny. You too, tin one.',
    'dennis love: I have one now.');

  // ---- GLORBULON: wants a dinner guest who survives --------------------------------------------------
  friend('glorbulon', {
    joins: '4-2',
    favourite: 'lavacake', likes: ['smash', 'margherita', 'croquembouche'],
    hint: 'I CRAVE SOMETHING DARK AND ROUND, WITH A BRIGHT MIDDLE. IT REMINDS ME OF HOME.',
    found: 'IT IS EXACTLY LIKE HOME. BUT HOME DID NOT COME WITH ICE CREAM.',
    chat: [
      'HELLO. I PRACTISED THAT. HOW WAS IT?',
      'I HAVE LEARNED TO KNOCK. THE DOOR DID NOT SURVIVE. BUT I KNOCKED.',
      'A CHILD TOLD ME HER FAVOURITE DINOSAUR. I KNEW HIM. I SAID HE WAS LOVELY.',
      'I HAVE SIX HUNDRED TEETH AND ONE TOOTHBRUSH. MORNINGS ARE LONG.',
      'THE SUN SAYS HELLO. SHE IS VERY LOUD IN PERSON.',
      'I HELD THE DOOR FOR A LADY. I AM STILL HOLDING IT. WHERE DOES IT GO?',
      'I HAVE WRITTEN A THANK-YOU NOTE FOR YOUR THANK-YOU NOTE.',
      'SOMEBODY SAID "SEE YOU TOMORROW". I HAVE TOLD SEVERAL GALAXIES.',
      'YOUR PLANET IS VERY SMALL AND I WILL BE SO CAREFUL WITH IT.',
      'I TRIED YOGA. I AM SORRY ABOUT THE TIDES.',
    ],
  });
  heart('glorbulon', '4-2', note('lavacake', 'ENGRAVED ON A SMALL MOON', 'DEAR COOK. DO NOT LET THE MIDDLE COLLAPSE. I SPEAK FROM EXPERIENCE. WARMLY, G.'),
    'glorbulon happy: I AM HERE FOR DINNER. THE INVITATION SAID SEVEN.',
    'max neutral: It is seven in the MORNING.',
    'glorbulon neutral: I HAVE BEEN OUTSIDE SINCE I GOT THE INVITATION.',
    'max shocked: We posted that on TUESDAY!',
    'glorbulon love: IT WAS THE BEST WAIT OF MY LIFE. THERE WAS SOMETHING AT THE END OF IT.');
  heart('glorbulon', '4-2', title('weather', 'Lovely Weather', 'For excellence in small talk with very large people.'),
    'glorbulon neutral: MINNIE WROTE ME SOME CARDS FOR SMALL TALK. "DO YOU HAVE ANY PETS?"',
    'max happy: No! Do you?',
    'glorbulon sad: I HAD A STAR. HE WENT OUT.',
    'max shocked: Oh! Oh no. I am so sorry.',
    'glorbulon neutral: NEXT CARD. "LOVELY WEATHER WE ARE HAVING."',
    'max neutral: It... is, yes.',
    'glorbulon love: IT IS! IT REALLY IS! THIS IS GOING SO WELL!');
  heart('glorbulon', '4-2', perk('glorbulon', 'WASTE NOT', 'plate', 'Burnt food can be plated and sold at 35% price. HE SAYS IT TRIED VERY HARD.', (m) => { m.burntServe = Math.max(m.burntServe, 0.35); }),
    'max sad: Do not eat that one. It is burnt. I will bin it.',
    'glorbulon shocked: YOU WOULD THROW IT AWAY? IT TRIED SO HARD.',
    'glorbulon sad: I WAS MADE IN A BIG FIRE TOO. NOBODY CAME BACK TO SEE HOW I TURNED OUT.',
    'max neutral: ...How did you turn out?',
    'glorbulon neutral: A LITTLE CRISP AT THE EDGES.',
    'max love: That is the best bit.');
  heart('glorbulon', '4-2', outfit('glorbulon', 'apron', 'NOT A GUEST', 'A whole tablecloth worn as an apron, tied in a careful tiny bow. One plate held in two fingers, shining.'),
    'glorbulon sad: ROSA SAYS I MUST DRY THE DISHES.',
    'max happy: You do not have to! You are a guest!',
    'rosa neutral: Guests do not dry dishes.',
    'glorbulon shocked: THEN WHY AM I... AM I NOT A GUEST?',
    'rosa love: No, sweetheart. You are family. Thursdays, you dry.',
    'bandit shocked: He blew on ONE PLATE. Where is the ROOF?');
  heart('glorbulon', '4-2', photo('glorbulon', 'STILL HERE', 'A very large arm, held out very carefully, and the entire crew hanging off it. Nobody has fallen in.'),
    'glorbulon sad: I TELL PEOPLE I ATE NINE MOONS. IT SOUNDS BETTER THAN THE TRUTH.',
    'max neutral: What is the truth?',
    'glorbulon sad: I AM VERY HEAVY. WHAT COMES CLOSE FALLS IN. I ONLY WANTED TO SAY HELLO.',
    'glorbulon neutral: SO I SIT BY THE DOOR. IT IS SAFER FOR EVERYBODY.',
    'encora neutral: Hold still, darling. I am blessing this hug. One second. Quite safe. Max, go.',
    'max love: Got you.',
    'glorbulon shocked: YOU ARE STILL HERE.',
    'encora love: Take another second, sweetheart. I am not counting.');

  // ---- MINNIE MUM: learning to want things ------------------------------------------------------------
  friend('minnie', {
    joins: '4-2',
    favourite: 'croquembouche', likes: ['cheesefries', 'cacio', 'margherita'],
    hint: 'Something quite unnecessary, dear. Tall. With chocolate on. As tall as it will go.',
    found: 'Oh, that is far too much. ...Put it here, dear. Closer.',
    chat: [
      'I had my dessert first today, dear. Nobody stopped me. I did look round.',
      'I labelled the spices. Then I added one that just says "MORE".',
      'It is rather loud in here. ...Do NOT turn it down, dear.',
      'I looked in on the extinguisher. It is well. We had a nice chat.',
      'Encora hugged me. Twice, naturally. I found I did not mind.',
      'Mr Dobbs is asleep in the coats again. I put one more on top of him.',
      'Somebody said I was "a lot" today. Me! I very nearly had it framed.',
      'I have a favourite mug now, dear. I never used to have favourites.',
      'One is enough, dear. Two is a party. Do pass me the other one.',
      'I tried a red sweet. I had only ever had the plain ones. RED, dear!',
    ],
  });
  heart('minnie', '4-2', note('croquembouche', 'In Very Neat Handwriting', 'Stack until sensible. Then keep going, dear. Keep going. You will know when. I did not. It was lovely.'),
    'minnie neutral: Might I have a biscuit, dear? A proper one. With chocolate.',
    'max happy: Have two!',
    'minnie shocked: Two. Goodness. But where does one hold the second one?',
    'max happy: Other hand!',
    'minnie love: ...So THAT is what it is for.');
  heart('minnie', '4-2', title('ticket', 'Holder of Ticket Nine', 'Hand it in at the coat check to get your lock picks back.'),
    'bandit neutral: The coat check job. Four knobs, one ticket, no ropes. Teach me.',
    'minnie neutral: One simply says, "May I take that for you, dear?"',
    'bandit shocked: That is IT? I have been going through CEILINGS.',
    'minnie happy: People will hand you anything at all, if you are holding a hanger.',
    'bandit love: That is beautiful. That is... hey. Where are my lock picks?',
    'minnie happy: Ticket number nine, dear.');
  heart('minnie', '4-2', perk('minnie', 'No Rush, Dear', 'snail', 'GOOD lasts 25% longer, so PERFECT and MAX come a little later. Breathe.', (m) => x(m, 'winGood', 1.25)),
    'minnie neutral: I burned the toast this morning, dear.',
    'max shocked: Are you all right?',
    'minnie neutral: I stood there and I waited to feel dreadful.',
    'minnie shocked: And then I scraped it, and I put jam on it.',
    'minnie sad: Thirty years, dear. And you can just put JAM on it.',
    'max love: Was it nice?',
    'minnie love: It was horrid. I had two.');
  heart('minnie', '4-2', outfit('minnie', 'yellow', 'It Has Pockets', 'A blazing yellow cardigan with big pockets and one button done up wrong, on purpose.'),
    'minnie neutral: I went to buy a new cardigan. They had it in beige.',
    'encora sad: Oh, darling.',
    'minnie neutral: And the young man said, "We also have it in yellow."',
    'encora shocked: Minnie. You did not.',
    'minnie shocked: I said, "Have you anything LOUDER?"',
    'encora love: I can hear it from here.',
    'minnie love: It has POCKETS, Encora.');
  heart('minnie', '4-2', photo('minnie', 'Plenty', 'A tiny restaurant with one table, five fire extinguishers and a queue round the corner. The sign is the biggest thing in the street.'),
    'max neutral: Why was it called Mum\'s Kitchen? It was YOUR kitchen.',
    'minnie neutral: There were four of us and one loaf, dear. Mum always said, "I have had plenty."',
    'minnie sad: I believed her for years. Then I grew tall enough to see into her bowl.',
    'minnie sad: So I opened a place where nobody\'s mum would ever have to say that.',
    'max love: Open it again.',
    'minnie shocked: I have found a room. One table. Five extinguishers. The sign goes up on Friday.',
    'minnie love: I wanted it to say "ENOUGH", dear. But I have asked them for "PLENTY".');
})();

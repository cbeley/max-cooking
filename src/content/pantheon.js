// The Five Courses and Seconds: Encora's old band. Owner: lead writer. Why, art brief and song notes: docs/story/pantheon.md
// Check with: node tools/validate-pantheon.mjs    Read as a play: node tools/validate-pantheon.mjs --print all
// Data only: nothing here touches the game by itself. Loads after story.js and bonds.js and changes neither.
//
// MAX.PANTHEON = { order, friends, cast, bonds, scenes, play, barks, song }
//
// order       the ids, in the order the player meets them
// friends     the ones the Regulars can seat now (MAX-133). Al joins once he has a portrait
// cast[id]    same as MAX.STORY.cast: { name, title, color, voice, art }. Scene speakers come from both casts.
//             Extra: course = her place on the menu
// bonds[id]   same shape as MAX.BONDS, so the Regulars system can take it as it is (Object.assign(MAX.BONDS, MAX.PANTHEON.bonds)):
//   joins     '<world>-<shift>'  can visit once this shift is cleared. They are guests: nothing in the campaign waits for them
//   needs?    ['id', ...]        and these must have been met as well
//   favourite '<recipe id>'      secret until served once; the book shows `hint` instead
//   likes     ['<recipe id>'...] 3 or 4 other dishes
//   hint, found                  what they say while it is secret, and when it is first served. At most 90 characters
//   knock                        the teaser while she waits to be met ("Somebody new" after a shift, and in FRIENDS). At most 90 characters
//   hearts    5 of { need, after, scene:[{who,mood,text}], reward:{type,id,name,desc,...} }
//             need  = total friendship points (same numbers as MAX.BOND_RULES.need)
//             after = earliest campaign point, the same 'world-shift' form. Points still count while it waits.
//             A heart also waits until every band member who speaks in it has been met
//             reward, always in this order: recipeNote {recipe}, title, perk {icon, apply(mods)}, outfit {look}, photo
//   chat      10 or more one-liners for between shifts, at most 90 characters, safe at any time after `joins`
//   power     { name, rule, misfire }   flavour text for the perk of heart 3, which is the same power in play
//
// scenes[key] [{ who, mood, text }]  4 to 8 lines, at most 90 characters, plain ASCII, moods as in story.js
//   'meet-<id>'  her entrance. Plays the first time she visits
//   'band-*'     the band together, before they know. 'reunion-*' and 'concert-*' are the ending
// play        [{ key, after, needs, until? }]  when each scene may play: `after` cleared, everybody in `needs` met, `until` not cleared yet
//             (a 'meet-' scene lists herself too: it is the one that marks her as met). Reunion and concert scenes run in this order, one per visit;
//             'concert-pre', then the song, 'concert-encore' in the blackout, then the last chorus, then 'concert-post'
// barks[who][event]  same events and limits as MAX.STORY.barks (45 characters). Only while she is visiting
// song        { title, sections:[{ id, note, lines:[{ who, text }] }] }   who may be 'all' or 'crowd'
//
// 'tipsy' here is never drink. Each of them gets giddy on something of her own: sleep, flattery, sugar, applause, mess, ninety seconds off.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const G = (MAX.PANTHEON = { order: ['midnight', 'umami', 'al', 'hangry', 'flambe', 'mise'], friends: ['midnight', 'umami', 'hangry', 'flambe', 'mise'], cast: {}, bonds: {}, scenes: {}, play: [], barks: {}, song: null });
  const NEED = MAX.BOND_RULES ? MAX.BOND_RULES.need : [6, 16, 32, 55, 85]; // bonds.js loads first, so the numbers always match
  const say = (l) => { const m = l.match(/^(\w+) (\w+): ([\s\S]+)$/); return m ? { who: m[1], mood: m[2], text: m[3] } : { who: '?', mood: '?', text: l }; };
  const cast = (id, name, title, course, color, voice) => { G.cast[id] = { name, title, course, color, voice, art: 'new' }; };
  const scene = (key, after, needs, ...lines) => { G.scenes[key] = lines.map(say); G.play.push({ key, after, needs }); };
  const friend = (who, o) => { G.bonds[who] = Object.assign({ hearts: [], chat: [] }, o); };
  const heart = (who, after, reward, ...lines) => { const H = G.bonds[who].hearts; H.push({ need: NEED[H.length], after, scene: lines.map(say), reward }); };
  const note = (recipe, name, desc) => ({ type: 'recipeNote', id: 'note-' + recipe, recipe, name, desc });
  const title = (id, name, desc) => ({ type: 'title', id: 'title-' + id, name, desc });
  const perk = (id, name, icon, desc, apply) => ({ type: 'perk', id: 'perk-' + id, name, icon, desc, apply });
  const outfit = (who, look, name, desc) => ({ type: 'outfit', id: who + '-' + look, look, name, desc });
  const photo = (who, name, desc) => ({ type: 'photo', id: 'photo-' + who, name, desc });
  const x = (m, k, v) => { m[k] *= v; };
  const p = (m, k, v) => { m[k] += v; };

  // ---- MIDNIGHT: wants somebody to visit when they are NOT sad -------------------------------------
  cast('midnight', 'Midnight', 'Goddess of the Fridge Light', 'Cheese', '#2b3470', 'Low and slow, as if somebody is asleep next door. Short lines. Never judges. Knows what you ate.');
  scene('meet-midnight', '0-2', ['midnight'],
    'max neutral: Two in the morning. Just one tiny bit of cheese...',
    'midnight neutral: Do not turn on the big light.',
    'max shocked: There is a WOMAN in our FRIDGE!',
    'midnight smug: Midnight. Goddess of the Fridge Light. We have met. You call me "cheese".',
    'midnight neutral: You eat it by the handful and you tell me about your day. I like Tuesdays.',
    'rosa angry: Max, who are you talking... oh. Oh, hello.',
    'midnight happy: Rosa. The cold lasagne is behind the milk. I hid it from the fox for you.',
    'rosa love: ...She can stay.');
  friend('midnight', {
    knock: 'The fridge light is on. Nobody has opened the fridge.',
    joins: '0-2', favourite: 'margherita', likes: ['cheesefries', 'onigiri', 'lavacake'],
    hint: 'It is better the next day. Cold. Standing up. You know the one.',
    found: 'You made it HOT? For me? ...I had no idea it did that.',
    power: { name: 'Two in the Morning', rule: 'Whatever she shines on keeps.', misfire: 'It also becomes two in the morning there. People get patient, honest and slow.' },
    chat: [
      'You are up late. I will not tell anybody.',
      'It is not a meal if nobody used a plate. That is the law, and I wrote it.',
      'I know what you ate over the sink. It was beautiful.',
      'You looked in nine minutes ago. There is still nothing new. I love that you checked.',
      'The big light is for exams and burglaries.',
      'Somebody has put their name on a yoghurt. I admire the hope.',
      'There is a magnet in my hair? Since when? What does it SAY?',
      'They say I have a cool side. Lean in. It is all like this.',
      'Cake for breakfast is just a dessert that got home late.',
      'Go to bed. ...Fine. One olive. Then go to bed.',
      'Everybody looks good in this light. Why do you think I chose it?',
    ],
  });
  heart('midnight', '0-2', note('margherita', 'Stuck On With a Banana Magnet', 'Make it. Eat one slice. Put the rest away and pretend to forget. At 2 a.m. it will be perfect, and so will you. M.'),
    'baron shocked: Ah. Madam. You find me in my nightcap.',
    'midnight neutral: Second shelf. The ham. You like to fold it into a swan first.',
    'baron shocked: You have SEEN that?',
    'midnight neutral: I see everybody at the hour they really are. I like you all better there.',
    'baron neutral: And who sees you, madam?',
    'midnight sad: ...Nobody stays that long. They are only here for the cheese.',
    'baron love: I am in no hurry. Budge up.');
  heart('midnight', '1-2', title('leftovers', 'Allowed One More Olive', 'Midnight left the good leftovers at the front, with your name on.'),
    'bandit shocked: Somebody put a label on the chicken. It says "For Bandit".',
    'midnight neutral: You always take the worst piece. Then you put the good one back.',
    'bandit angry: That is slander. I have a reputation.',
    'midnight smug: You also tucked in the lettuce.',
    'bandit sad: ...It looked cold.',
    'midnight love: What happens at the fridge stays at the fridge. Eat the good piece.');
  heart('midnight', '2-2', perk('midnight', 'Door Left Open', 'clock', 'Customers wait 20% longer, and you walk 4% slower. It is 2 a.m. in here.', (m) => { x(m, 'patience', 1.2); x(m, 'speed', 0.96); }),
    'max neutral: When the door shuts, does the light stay on in there?',
    'midnight neutral: No. I check.',
    'midnight sad: I ran the lights for the band. On the last night I turned them down for the encore.',
    'midnight sad: It went so quiet. I thought, they have all gone home. So I shut the door and I went.',
    'midnight sad: I never looked, Max. I ended the greatest band in heaven because I did not look.',
    'max neutral: ...We always leave ours open a crack.',
    'midnight love: I know. Your milk is terrible. I never wanted to say.');
  heart('midnight', '4-1', outfit('midnight', 'robe', 'Open Late', 'Long ice-blue satin dressing gown, hair wrapped high in a starry scarf, and a mug that says DAY PERSON.'),
    'rosa neutral: It is nine in the morning. Come out of the fridge.',
    'midnight shocked: I do not do nine. What if I am not like this in the day?',
    'rosa neutral: Nobody is. Coffee. Toast. Sit.',
    'midnight neutral: It is very... yellow out here. Is that the WHOLE sun?',
    'bandit happy: Good morning! Nice robe!',
    'midnight shocked: He said good morning. To ME. What do people say back?',
    'rosa love: "Pass the butter."',
    'midnight love: ...Pass the butter.');
  heart('midnight', '4-2', photo('midnight', 'The Big Light', 'The whole crew in pyjamas at 2 a.m., eating out of one dish with six forks. Somebody turned on the big light. She is laughing anyway.'),
    'max neutral: The night Encora turned up, she was in OUR fridge. Nobody ever asked why.',
    'midnight neutral: She used to fall asleep by fridges. All over the world. I kept a light on her.',
    'midnight neutral: And every night I could hear one voice, in one kitchen. "One more second."',
    'midnight smug: So I picked her up and carried her here. She sang the whole way.',
    'max shocked: It was YOU? All of this was YOU?',
    'midnight love: I only opened a door.',
    'encora shocked: You CARRIED me? I told everyone I made an entrance!',
    'midnight smug: You did, trouble. You were holding a coleslaw.');

  // ---- UMAMI: wants somebody to come and look for her ------------------------------------------------
  cast('umami', 'Umami', 'Goddess of the Fifth Taste', 'Soup', '#2f7a4b', 'Cool, slow, amused. Full stops like closing doors. "I do not mind" means she minds.');
  scene('meet-umami', '1-2', ['umami'],
    'bandit neutral: Back booth is empty. Finally, somewhere to count my alibis.',
    'umami neutral: Do not get up. Nobody did.',
    'bandit shocked: WAH! How long have you been there?',
    'umami smug: Since Tuesday. Umami. Goddess of the Fifth Taste. Go on. Describe me.',
    'max happy: Easy! You are sort of... salty, but no. Like a brown... no. A hug, with... um.',
    'umami neutral: Nobody ever can. I do not mind.',
    'bandit neutral: She minds.',
    'umami sad: I have been waiting for a menu since Tuesday.');
  friend('umami', {
    knock: 'Somebody has been in the back booth for days. Nobody noticed. She noticed.',
    joins: '1-2', favourite: 'tempuraudon', likes: ['soba', 'onigiri', 'cacio'],
    hint: 'All drama on the surface. Underneath, something warm you did not expect.',
    found: 'You worked it out. Nobody told you? You just... paid attention? ...Excuse me.',
    power: { name: 'More So', rule: 'She makes everything taste more like itself.', misfire: 'It works on people. Baron gets sleepier, Bandit gets shiftier, and Rosa has opinions about your posture.' },
    chat: [
      'A poet once tried to describe me. He is a plumber now.',
      'You forgot I was here. I do not mind. I have written down the date.',
      'Sweet is a crush. Salty is a row. I am the one you think about in the bath.',
      'Try not to stare. It never works, but people like to be asked.',
      'I left mysteriously an hour ago. Did anybody... say anything?',
      'Automatic doors do not open for me. We have agreed to see other people.',
      'A man called me "a bit mushroomy". He was right. I have never forgiven it.',
      'I do not chase. I simmer.',
      'They always say "there is something about you". Then they order the chips.',
      'I am not aloof. I am over here. It is a different thing.',
      'You may sit. That seat is taken, but only by me, and nobody has noticed.',
    ],
  });
  heart('umami', '1-2', note('tempuraudon', 'Handwriting Like a Closed Door', 'Crisp on top, soft below. Serve at once, before it has time to become me. Nobody can say why it is good. I can. It is me.'),
    'umami smug: Ask the robot to describe me. He cannot taste. It will be a kindness to both of us.',
    'dennis neutral: You are not sweet. Not salty. Not sour. Not bitter. You are what is left.',
    'umami shocked: What is LEFT?',
    'dennis neutral: When the others have gone, you are still there. It is in the manual.',
    'umami sad: ...Read me that part again.',
    'dennis happy: "Lingers." It is underlined.',
    'umami love: Bring this man a soup.');
  heart('umami', '1-2', title('booth', 'Regular at Booth Four', 'There is no Booth Four on the plan. She is very pleased that you found it.'),
    'bandit smug: Nobody out-sneaks me. I once hid in this room for two whole days.',
    'umami neutral: I know. I was next to you.',
    'bandit shocked: That was a COAT!',
    'umami neutral: You told the coat you hoped somebody would notice you were gone.',
    'bandit sad: ...It was a good listener.',
    'umami sad: It knew the feeling.',
    'bandit neutral: Booth four. Thursdays. If you vanish, I come looking. Professionally.',
    'umami love: I do not mind if you do.');
  heart('umami', '2-2', perk('umami', 'More So', 'star', 'MAX food earns 20% more, GOOD food 10% less. Everything is more like itself.', (m) => { x(m, 'qMax', 1.2); x(m, 'qGood', 0.9); }),
    'rosa neutral: You never say goodbye. We turn round and there is just a warm chair.',
    'umami smug: It is called mystery.',
    'rosa neutral: I walked out in the middle of a match once. It was not mystery. It was a mess.',
    'umami sad: On our last night I hid behind the curtain. I wanted to see who would come and look.',
    'rosa neutral: Who came?',
    'umami sad: I am still behind it.',
    'rosa love: Found you. Now come and dry these.');
  heart('umami', '4-1', outfit('umami', 'kelp', 'Found You', 'Short kelp green jacket dress, huge gold buttons, sky-high ponytail, no glasses. The badge finally has a name on it.'),
    'hangry happy: THERE you are! I have looked in every booth in this city!',
    'umami shocked: You looked for me? On purpose?',
    'hangry neutral: Before LUNCH, petal. I did it HUNGRY. Eleven waiters are in hiding.',
    'umami sad: My badge is still blank. I never knew what to put.',
    'hangry happy: Give it here. U, M, A... how many Ms are there?',
    'umami neutral: Two.',
    'hangry love: I have done five. I got carried away.',
    'umami love: ...Nobody touch it.');
  heart('umami', '4-2', photo('umami', 'Not Mysterious At All', 'Umami in the exact middle of the photo for once, glasses off, mid-laugh, with broth up her nose.'),
    'colette neutral: Four thousand reviews. I have never once got you into a sentence.',
    'umami neutral: Nobody does. I do not mind.',
    'umami sad: I mind. I mind so much. I have minded since the invention of soup.',
    'colette neutral: So I stopped writing. I ordered the udon again and I shut my eyes.',
    'colette love: "She is the reason I went back for another spoon."',
    'umami shocked: ...That is it. That is ME.',
    'colette smug: I know. I was paid by nobody, and I would like it framed.');

  // ---- AL DENTE: wants somebody to ask him to stay ----------------------------------------------------
  cast('al', 'Al Dente', 'God of Firm Boundaries', 'The Bill', '#7d2740', 'Deep, dry, exact. Speaks in clauses and time limits. Says no the way other men say your name.');
  scene('meet-al', '1-2', ['midnight', 'umami', 'al'],
    'rosa neutral: There is a man in our doorway. He is not coming in. He is not going away.',
    'al neutral: Al Dente. God of Firm Boundaries. I do not cross a line until I am asked.',
    'rosa smug: Then I am asking. Sit. Put those forearms somewhere I can see them.',
    'al shocked: Better not. I would only enjoy it.',
    'al neutral: I manage The Five Courses. I put them down for one minute, thirty years ago.',
    'max neutral: And now you are missing all five?',
    'al sad: I am missing all six.',
    'bandit neutral: Pal. Have you READ your poster?');
  friend('al', {
    knock: 'A man in a good suit is standing in the doorway. Not in. Not out.',
    joins: '1-2', needs: ['midnight', 'umami'], favourite: 'arrabbiata', likes: ['cacio', 'focaccia', 'wellington'],
    hint: 'Pasta. Angry. Nine minutes. If you say "ten" to me, I will have to sit down.',
    found: 'Nine minutes exactly. ...Do you do this for everyone? No. Do not answer. I have a tie on.',
    power: { name: 'The Line', rule: 'He draws a line, and trouble cannot cross it.', misfire: 'Neither can he. He has been stuck on the wrong side of a doorway since Tuesday.' },
    chat: [
      'I am soft for ninety seconds a day. You have had eighty.',
      'No. But I would like you to know that I enjoyed the question.',
      'I do not flirt. I hold eye contact until the paperwork is done.',
      'Roll the sleeve to here. No. HERE. Now nobody will argue with you.',
      'They threw me at a wall to see if I was ready. The wall apologised.',
      'I told Flambe she could have one small firework. She asked me to define "one".',
      'Umami says I never say hello. I say hello every day. She is always looking away.',
      'Take your break. That was not an order. That was a hug with a clipboard.',
      'I ironed this shirt for nobody in particular. She has not noticed.',
      'Clause four: no crying on the contract. Clause five: here is a handkerchief.',
      'I have said no to three kings, two volcanoes and one extremely good trifle.',
    ],
  });
  heart('al', '1-2', note('arrabbiata', 'Initialled on Every Line', '1. Nine minutes. 2. Not ten. 3. If guests arrive late, start again. 4. I will know. Signed, A. Dente.'),
    'max happy: Just leave it in! One more second, and it is...',
    'al angry: No. Nine minutes. We are not going to have this conversation.',
    'max shocked: But what about MAX?',
    'al neutral: There is a moment when a thing is perfect. One step past it is baby food.',
    'rosa smug: I do like a man who knows when to take it out of the water.',
    'al shocked: ...Is it warm in here? It is warm in here.',
    'rosa smug: Listen to that. Ten minutes.');
  heart('al', '1-2', title('guest', 'On the Guest List', 'Plus one. Al wrote "plus one" and then looked at it for quite some time.'),
    'baron neutral: You have stood on that doorstep for three hours, sir.',
    'al neutral: I would not want to intrude.',
    'baron neutral: Miss Rosa asked you in. The boy asked you in. The cat held the door.',
    'al neutral: People are polite.',
    'baron neutral: The CAT, sir?',
    'al sad: ...If I sit down, I may not want to get up again.',
    'baron love: That, sir, is what the chair is for.');
  heart('al', '2-2', perk('al', 'The Line', 'shield', 'Your combo is forgiven once per shift, and fire spreads 20% slower.', (m) => { p(m, 'combosave', 1); x(m, 'fireSpread', 0.8); }),
    'bandit smug: I broke into your storage unit. Drums. A keyboard. A very small broken piano.',
    'al neutral: I go on Sundays. I dust.',
    'bandit shocked: You TUNED them. Nobody has touched them for thirty years, and they are in TUNE.',
    'al sad: They might ring. It would be unprofessional to be flat.',
    'bandit neutral: So ring THEM.',
    'al sad: A shut door is a boundary. I am the god of those. I have never once knocked.',
    'bandit love: Pal. Knock. Or I teach you windows.');
  heart('al', '4-1', outfit('al', 'soft', 'Eleven Minutes', 'Cream cable-knit jumper, sleeves pushed up, glasses on, barefoot, two mugs. No timer. He has slept.'),
    'rosa smug: That is a tea towel. You have been off duty for an hour.',
    'al neutral: I do not go off duty. I go soft at eleven minutes. It is different.',
    'rosa neutral: It is ten and a half. Tell me one thing that is not in a folder.',
    'al neutral: ...I like the sound a house makes when everyone in it has eaten.',
    'rosa love: Oh, you are in trouble.',
    'al shocked: That was twelve minutes.',
    'rosa smug: I know. I can count.');
  heart('al', '4-2', photo('al', 'Clause One', 'Al asleep at the table, tie undone, cheek on his clipboard. Somebody has put a cardigan over him. It is slightly singed.'),
    'al neutral: Somebody has left a chair in the doorway. Half in. Half out.',
    'rosa neutral: I thought we could meet in the middle.',
    'al sad: I have spent my life telling people where the line is. Nobody asked which side I wanted.',
    'max neutral: Which side do you want?',
    'al shocked: I had a speech. I have had it for years. It had SUBHEADINGS.',
    'bandit smug: Pal. Look at your foot.',
    'al love: Yes. It has been over the line for some time.');

  // ---- HANGRY: wants to be loved in the minute BEFORE she is fed --------------------------------------
  cast('hangry', 'Hangry', 'Goddess of the Hour Before Lunch', 'Starter', '#1f6fd6', 'Two voices. Before a bite: a siege. After a bite: your favourite auntie. It can turn in the middle of a word.');
  scene('meet-hangry', '2-2', ['hangry'],
    'baron shocked: Every clock says 11:52. And all the cutlery is facing the door.',
    'hangry angry: WHICH OF YOU IS THE SANDWICH?',
    'scorchard shocked: I AM A DRAGON AND I WOULD LIKE TO GO HOME.',
    'hangry angry: I WILL WEAR THIS KITCHEN AS A HAT! I WILL... is that a pickle?',
    'rosa neutral: It is. Open.',
    'hangry love: Oh, that is GORGEOUS. Oh, look at you all. Are you sleeping? Who knitted that?',
    'hangry happy: Hangry. Goddess of the Hour Before Lunch. Sorry about your door, petal.',
    'baron neutral: What door?');
  friend('hangry', {
    knock: 'Something at the back door is growling. It is either a bear, or nearly lunch.',
    joins: '2-2', favourite: 'hotchicken', likes: ['alpastor', 'horseshoe', 'parm'],
    hint: 'A SANDWICH. One that fights back. I left a very good job for one like it.',
    found: 'That is the one. That is the one I went out for. ...No, pumpkin, it is only the chilies.',
    power: { name: 'It Is 11:52', rule: 'She makes the brave braver.', misfire: 'She also makes everybody in the street hungry, at once, and they can all see you.' },
    chat: [
      'Step back, sweet pea. It is 11:49 and I can smell your ankles.',
      'I HAVE NEVER LOVED ANYTHING! ...Is that gravy? I love everything.',
      'I could carry you home over one shoulder. Ask nicely. Bring crisps.',
      'Never send a letter before lunch. That is how I lost a duchy.',
      'Flexing? No, petal. This is just how I hold a napkin.',
      'I have forgiven all my enemies except one vending machine.',
      'You have a crumb on your lip. I have not decided which of us gets it.',
      'Every war in history started at 11:52. Do not look it up. EAT.',
      'Umami says I stomp. I do not stomp. The floor flinches.',
      'I once challenged the sea. It had snacks in it. We are very close now.',
      'I was calm once. It was a Tuesday. There was a buffet.',
    ],
  });
  heart('hangry', '2-2', note('hotchicken', 'Written Before AND After', 'MAKE IT NOW. MAKE IT HOT. HURRY. ...and toast the bun, my darling, and put your feet up, and thank you.'),
    'hangry angry: WHERE IS MY LUNCH? I WILL FIGHT THE MOON!',
    'rosa neutral: One minute. Arm-wrestle me while you wait.',
    'hangry shocked: That elbow. I KNOW that elbow. You are LA CUCHARA!',
    'rosa smug: And you are losing.',
    'hangry love: I had your POSTER! Put me through a table! Please! Any table!',
    'baron neutral: Might I suggest the other one, madam? That one has my tea on it.');
  heart('hangry', '2-2', title('hat', 'Worn As a Hat', 'She threatened to wear your kitchen as a hat. You fed her. This is the highest honour she gives.'),
    'max neutral: So... why the kitten lunchbox?',
    'hangry happy: A friend used to fill it, pumpkin. Tiny bowl, tiny lid. "Hangry: 11:50."',
    'hangry happy: Two minutes before I turned. Every day. She had me TIMED.',
    'max happy: What is in it now?',
    'hangry sad: The label.',
    'max love: ...Give it here. Cheese, or ham?',
    'hangry love: Oh, petal. Both.');
  heart('hangry', '3-0', perk('hangry', 'It Is 11:52', 'bolt', 'Customers come 15% faster, and speed tips are 40% bigger. They are HUNGRY.', (m) => { x(m, 'spawnRate', 1.15); x(m, 'tipMult', 1.4); }),
    'scorchard neutral: YOU COULD CRUSH A CITY. WHY DO YOU SELL SANDWICHES?',
    'hangry sad: I skipped lunch once. Before our last show. And I said a thing to a friend.',
    'hangry sad: "We would be better without you." Then I stormed off to find a sandwich.',
    'hangry sad: When I came back there was no band. I did that. Me and my mouth.',
    'hangry sad: I never mean what I say at 11:52. She had a watch on each wrist, and she did not know.',
    'scorchard sad: AND THE SANDWICH?',
    'hangry love: I make one every day, in case she walks past. So. It turned into a shop.');
  heart('hangry', '4-1', outfit('hangry', 'sunday', 'Nobody Is In Trouble', 'Butter yellow off-the-shoulder sundress with pockets, plait over one shoulder, arms out. The boots stay.'),
    'hangry angry: IT IS 11:52! EVERYBODY GET BACK! I AM GOING TO SAY SOMETHING!',
    'nonna neutral: So say it. I am sitting down.',
    'hangry angry: IT WILL BE TERRIBLE!',
    'nonna neutral: I raised forty chefs. I have been called things by a VOLCANO. Say it.',
    'hangry sad: ...Those curtains are a bit heavy for the room.',
    'nonna shocked: THAT is the monster? That? They ARE heavy! Come here!',
    'hangry love: But I have not had a bite yet. Nonna. I have not HAD one yet.',
    'nonna love: I know. First the hug. Then the soup.');
  heart('hangry', '4-2', photo('hangry', 'Eleven Fifty', 'Two women on one step, sharing a tiny bowl. One is enormous, one is immaculate, and both have sauce on their chins.'),
    'mise neutral: Hangry. Bowl: one. Time: 11:50. Do not make a fuss.',
    'hangry shocked: You still have the LABELS?',
    'mise sad: I wrote one every day. I did not know where to send them.',
    'hangry sad: How many are there?',
    'mise neutral: Ten thousand, nine hundred and fifty. Drawers six to ninety.',
    'hangry love: Budge up.',
    'mise neutral: You have not touched your bowl.',
    'hangry love: I am not even hungry, sweet pea. I just want to sit here.');

  // ---- FLAMBE: wants to be looked at without anything going wrong -------------------------------------
  cast('flambe', 'Flambe', 'Goddess of Showing Off', 'Dessert', '#ff6a1f', 'Starts in CAPITALS, says sorry, then says the true thing quietly. If she is quiet from the start, it matters.');
  scene('meet-flambe', '3-2', ['flambe'],
    'nonna neutral: Oven six is the best one. Never needs lighting. At night it hums.',
    'max neutral: Nonna. Oven six is wearing boots.',
    'flambe shocked: I AM AN OVEN! ...Sorry. I am an oven.',
    'nonna shocked: Six YEARS you are in there? And you never said you were HUNGRY?',
    'flambe sad: I AM FLAMBE! GODDESS OF SHOWING OFF! Sorry. I get shy. It comes out like that.',
    'dj sad: um. me too. but the other way round.',
    'flambe love: ...HI.',
    'dj love: hi.');
  friend('flambe', {
    knock: 'One of the old ovens has started humming love songs. Nobody has lit it in years.',
    joins: '3-2', favourite: 'elote', likes: ['lavacake', 'croquembouche', 'arrabbiata'],
    hint: 'YOU HOLD IT LIKE THIS! Sorry. Like a microphone. And then you bite the microphone.',
    found: 'IS THIS ON? Sorry. I know it is corn. I just always wanted to ask.',
    power: { name: 'Everybody Look', rule: 'Her fire burns brighter when somebody is watching.', misfire: 'If you watch too closely it gets shy and goes out, usually when you are frying.' },
    chat: [
      'HELLO! Sorry. Hello. I have been practising that one all morning.',
      'I WHISPERED A SECRET ONCE. The whole valley sent me a card.',
      'My hair is NOT blue. It is... stop looking at it. You can look a bit.',
      'I CURL MY LASHES WITH A BLOWTORCH! Sorry. Do not do that. Do I look nice?',
      'I went to a library once. They gave me directions to a different library.',
      'THESE BOOTS GO ALL THE WAY UP! I bought them for staying in.',
      'I AM BEING MYSTERIOUS! Umami says there is normally less shouting.',
      'Somebody lit a match across the street. I thought it was waving. I WAVED BACK.',
      'If I wink and your eyebrows go, that is a COMPLIMENT. Sorry about your eyebrows.',
      'I only smoulder on weekdays. You should see me on a SATURDAY. Sorry. But you should.',
      'This cardigan? It is just a bit of grey. It keeps the rest of me in.',
    ],
  });
  heart('flambe', '3-2', note('elote', 'Singed Round the Edges', 'HOLD IT HIGH! (sorry) Cook it until it is nearly too much. Then do one song. Then eat the microphone.'),
    'flambe happy: IT LOOKS LIKE A MICROPHONE! Sorry. It does, though.',
    'max happy: So sing something!',
    'flambe shocked: HERE? In front of the ONIONS?',
    'dj neutral: i could put a beat on. a really small one. it can hide behind you.',
    'flambe neutral: ...la.',
    'baron neutral: The windows have gone, madam.',
    'flambe sad: GONE WHERE? Sorry. Were they important?',
    'baron love: Not compared with that.');
  heart('flambe', '3-2', title('eyebrows', 'Formerly Had Eyebrows', 'Worn with pride by everybody who has ever stood in the front row.'),
    'dj sad: um. can i ask. how do you do the big voice when there are no speakers.',
    'flambe neutral: I AM TRYING TO DO THE SMALL ONE! Sorry. I pretend the room is empty.',
    'dj neutral: oh. i pretend it is full.',
    'flambe sad: Does that help?',
    'dj sad: no.',
    'dj neutral: we could pretend there is one person in it.',
    'flambe love: ...I would not have to pretend very hard.',
    'baron neutral: I shall go and nap somewhere else.');
  heart('flambe', '3-2', perk('flambe', 'Everybody Look', 'flame', 'MAX MODE lasts 2 seconds longer, and burning stations add 10% score. Show-off.', (m) => { p(m, 'maxTime', 2); p(m, 'fireBonus', 0.1); }),
    'baron shocked: SMOKE! I can smell... ah. Good evening, Miss Flambe.',
    'flambe sad: Everybody checks, when I come in. I WOULD CHECK. Sorry.',
    'flambe sad: On our last night I sent up one last rocket. And then the whole sky went orange.',
    'flambe sad: I took the fire exit. I never dared to ask what I had burned.',
    'baron sad: I know something about being sure that it was you.',
    'flambe neutral: Does it stop?',
    'baron neutral: I could not say. But it is a good deal lighter with two of us holding it.');
  heart('flambe', '4-2', outfit('flambe', 'oven', 'Indoor Voice', 'Tuxedo jacket worn as a dress, red heels, and a top hat with a hole burned through it by her hair. No cardigan.'),
    'flambe sad: DO NOT SIT BY ME! Sorry. I am the fire sort.',
    'minnie neutral: I was afraid of the fire sort for thirty years, dear. Budge up.',
    'minnie neutral: I have brought a pot of tea and an extinguisher.',
    'flambe sad: Which one is for me?',
    'minnie happy: We shall see how it goes.',
    'flambe shocked: I AM ON ABOUT A SIX! IS SIX ALL RIGHT?',
    'minnie neutral: It is very bright, dear. It is very loud. It is making my tea boil.',
    'minnie love: Might I see an eight?');
  heart('flambe', '4-2', photo('flambe', 'Not Sorry', 'Flambe mid-kick on a table, hair up to the ceiling, everybody applauding. Nobody in the picture has eyebrows.'),
    'encora neutral: Go on, darling. The big one. Nobody here is going anywhere.',
    'flambe sad: But what if they LOOK?',
    'encora smug: Have you SEEN you? Let them look. Fetch them a chair.',
    'flambe smug: LADIES AND GENTLEMEN! AND OVENS! I! AM! FLAMBE!',
    'max shocked: She did not say sorry!',
    'flambe shocked: SOR-- no. No! I am NOT! I am not sorry at ALL!',
    'rosa love: The ceiling is on fire. Leave it. She is busy.');

  // ---- MISE: wants to be wanted when she is not ready -------------------------------------------------
  cast('mise', 'Mise', 'Goddess of Having Everything Ready', 'Salad', '#8bbf3a', 'Labels things. "Onions: diced. Nerves: also diced." Crisp, commanding. The labels fall off when she is upset.');
  scene('meet-mise', '4-2', ['mise'],
    'mise neutral: You are four minutes late. I had planned for five. Well done.',
    'max shocked: Who are YOU? And why are there a thousand tiny bowls?',
    'mise smug: Mise. Goddess of Having Everything Ready. Bowl one: salt. Bowl two: more salt.',
    'mise neutral: Bowl nine hundred and four: your next question.',
    'max neutral: What is in that drawer? The one that is... scratching?',
    'mise shocked: Drawer: decorative. Contents: none. Scratching: the wind.',
    'bandit neutral: Lady, we are in space.',
    'mise angry: Then it is a VERY good drawer.');
  friend('mise', {
    knock: 'Somebody has labelled everything in the kitchen. Even Bandit. His says FOX: SUSPICIOUS.',
    joins: '4-2', favourite: 'guac', likes: ['dragonroll', 'volauvent', 'margherita'],
    hint: 'Everything in one bowl, touching. No order. No system. ...Do not tell anybody I asked.',
    found: 'Verdict: disgraceful. Structure: none. Request: the rest of it. All of it. Now.',
    power: { name: 'Already Done', rule: 'Whatever you are about to need, she has chopped.', misfire: 'She also prepares for things that will not happen. There is soup for a wedding between two bees.' },
    chat: [
      'Breathe in. Good. I have the next one ready.',
      'Compliments: top drawer. Take one. Not the gold ones. Those are for Encora.',
      'I iron my tea towels. I iron my receipts. I am completely fine.',
      'Umbrella: packed. Second umbrella: packed. Rain: late.',
      'You may flirt with me between 4:10 and 4:15. Come prepared.',
      'Lipstick: perfect. Staring: understandable. Your soup: boiling over.',
      'That is not a mess. That is an order I have not thought of yet.',
      'I was ready for your question. I was not ready for that shirt.',
      'I can turn this chair on a coin. I did. I kept the coin. Drawer nine.',
      'A place for everything. Not everything has agreed to it.',
      'I am not bossy. I am early, and everybody else is wrong.',
    ],
  });
  heart('mise', '4-2', note('guac', 'Laminated', 'Step one: mash. Step two: there is no step two. I have checked. I have not slept.'),
    'max happy: I made you something! It is sort of a... dip?',
    'mise shocked: Contents: unsorted. Colours: touching. Bowls: ONE.',
    'max sad: Sorry. I can take it ba--',
    'mise angry: Do not move.',
    'mise love: ...Report: magnificent. Chin: compromised. Napkins: drawer four. Hurry.',
    'rosa smug: So you do like a salad.',
    'mise angry: It is a DIP. I was the Salad for nine hundred years, Rosa. It is a DIP.');
  heart('mise', '4-2', title('drawer', 'Trusted With Drawer Nine', 'You have been told where things are. Not everything. But things.'),
    'minnie happy: What a beautiful system, dear. Is it alphabetical?',
    'mise smug: By colour. Then by weight. Then by regret.',
    'minnie love: Oh, that is good. I only had the one label. It said "less".',
    'mise neutral: Did it work?',
    'minnie neutral: No, dear. What is in that drawer?',
    'mise sad: ...Everything that did not fit the system.',
    'minnie neutral: Ah. Yes. I had one of those. It was the sun.');
  heart('mise', '4-2', perk('mise', 'Already Done', 'chopboard', 'Boards slowly chop by themselves. Customers wait 8% less. She has told them to sit up.', (m) => { p(m, 'autoChop', 0.08); x(m, 'patience', 0.92); }),
    'max neutral: What is the big binder for?',
    'mise smug: Contingencies. Tab four: rain. Tab ninety: bees. Tab ninety-one: rain, but it is bees.',
    'max neutral: Tab 213 is empty.',
    'mise sad: "The lights go down, and Encora does not come back on." I had no tab for it.',
    'mise sad: So I left the stage to write one. Two minutes, I thought. I am still writing it.',
    'max neutral: What have you got so far?',
    'mise sad: "Go and ask her if she is all right."');
  heart('mise', '4-2', outfit('mise', 'jumble', 'Not Ready', 'Inside-out band shirt belted as a dress, odd socks, glasses lost in her own hair, every drawer open. Laughing.'),
    'mise shocked: Nobody come in! Shirt: inside out! Socks: odd! Drawers: OPEN!',
    'umami neutral: I have been in here since breakfast.',
    'mise angry: You SAW?',
    'umami smug: Fairy lights. A rubber chicken. Every postcard I ever sent you.',
    'mise sad: I look like a jumble sale.',
    'umami love: Yes. I would buy all of it.',
    'mise love: ...Cheeks: pink. Cause: you. Filed under: later.');
  heart('mise', '4-2', photo('mise', 'Four Minutes Late', 'Mise and Encora, one lamp, two cups of tea. Every drawer is shut except one, and nobody is looking at it.'),
    'encora neutral: You have your tab face on, darling.',
    'mise sad: Question. If I am not ready... what am I FOR?',
    'encora neutral: Did you never wonder why I was always late?',
    'encora love: You were there first. Lamp on, tea poured. I liked walking in on it.',
    'mise shocked: You were late on PURPOSE?',
    'encora smug: Four minutes. Every night. For nine hundred years.',
    'mise love: I had you down as a fault.',
    'mise love: Correction. Tab one: Encora. Four minutes late. Keep the tea warm.');

  // ---- THE BAND, before anybody says it --------------------------------------------------------------
  // The joke the player gets first: every one of them privately believes that SHE is the one who left.
  scene('band-fridge', '1-0', ['midnight'],
    'encora happy: One splash of gravy for my nerves, darlings, and then I... oh.',
    'midnight neutral: Hello, trouble.',
    'encora shocked: Wrong fridge!',
    'max neutral: You shut the door. She is still in there, Encora. That is how fridges work.',
    'encora sad: An old colleague. We used to sing. I had the solos. It is a long story.',
    'midnight neutral: I have thirty years of long stories in here. And half a trifle.',
    'encora tipsy: ...How big a half?');
  G.play[G.play.length - 1].until = '4-0'; // she still has the boat
  scene('band-soup', '1-2', ['midnight', 'umami'],
    'umami neutral: You live in every fridge in the world, and you never called. I do not mind.',
    'midnight neutral: I left you a note on the miso. Every week. For thirty years.',
    'umami shocked: ...I never open the miso. It feels like reading my own diary.',
    'max happy: Hold on. You two KNOW each other?',
    'midnight happy: The Five Courses. Greatest girl group in heaven. I was the Cheese.',
    'umami smug: I was the Soup. The good-looking one.',
    'midnight smug: Keep telling yourself that, hot water.');
  scene('band-main', '2-2', ['midnight', 'umami', 'hangry'],
    'max neutral: Starter, soup, salad, cheese, dessert. So who was the main course?',
    'hangry neutral: Oh, petal. No. Do not.',
    'umami neutral: There was no main. We were all very adult about it.',
    'midnight neutral: Hangry threw a piano.',
    'hangry angry: It was a SMALL piano! And she started it!',
    'umami smug: I only said that a soup can be a meal.',
    'midnight smug: It was never about the food, Max. It was about who looked best in the boots.',
    'hangry happy: And it was me.');
  scene('band-hottest', '3-2', ['midnight', 'umami', 'al', 'hangry', 'flambe'],
    'umami smug: I was voted "the hot one". I do not like to mention it. I had a badge made.',
    'hangry smug: I was the hot one FOUR years running. I have a belt.',
    'flambe shocked: I AM LITERALLY ON FIRE! Sorry. I just felt somebody should say it.',
    'midnight smug: Al. You counted the fan mail. Who got the most?',
    'al neutral: It was a long time ago. You were all extremely professional.',
    'midnight neutral: Al.',
    'al smug: ...I did.',
    'hangry shocked: It was the FOREARMS! I KNEW it was the forearms!');
  scene('band-flame', '3-2', ['al', 'hangry', 'flambe'],
    'flambe shocked: HANGRY! SORRY! HELLO! SORRY!',
    'hangry love: FLAME! Come here! Mind the hair, mind my... never mind. I have another eyebrow.',
    'flambe sad: I thought you would be cross. With ME.',
    'hangry sad: Cross with you? Sweet pea, I thought you were cross with me.',
    'al neutral: Did either of you think of asking?',
    'flambe happy: AL! You got OLD! IT IS WORKING! Sorry!',
    'al shocked: I need to step outside.',
    'hangry smug: You ARE outside, petal.');

  // ---- THE REUNION ------------------------------------------------------------------------------------
  const ALL = ['midnight', 'umami', 'al', 'hangry', 'flambe', 'mise'];
  scene('reunion-doors', '4-2', ALL,
    'al neutral: All five of you in one room. Nobody touch anything. Nobody BE anything.',
    'mise sad: Statement. When the lights went down, I walked off and left you all. Door one.',
    'hangry shocked: YOU left? I left! I went out through the kitchen!',
    'flambe shocked: I TOOK THE FIRE EXIT! I know! SORRY!',
    'umami sad: I was behind the curtain. I was waiting to be missed.',
    'midnight sad: I went home through the fridge.',
    'hangry shocked: So we ALL left. At the same time. By five different doors.',
    'umami shocked: ...Then who stayed?');
  scene('reunion-terms', '4-2', ALL,
    'al neutral: I did.',
    'al neutral: The lights came up. Twenty thousand people, me, a microphone, and a folder.',
    'mise shocked: Al. What did you do?',
    'al neutral: I read them the terms and conditions.',
    'hangry shocked: ALL of them?',
    'al smug: Forty minutes. They swayed. At clause nine somebody threw a rose.',
    'flambe sad: Oh, Al.',
    'al sad: I thought, if I read slowly, you would have time to come back.');
  scene('reunion-sandwich', '4-2', ALL,
    'hangry sad: No, it was me. I told Encora we did not need her. I had not had my sandwich.',
    'mise sad: Correction. Sandwich: my job. I went to get it, and the bowl was empty.',
    'umami neutral: You packed it. I took it. I wanted to see if anyone would notice.',
    'hangry angry: I NOTICED! I noticed SO MUCH!',
    'flambe sad: Then I ATE it. Sorry. I was nervous and it was just sitting there being lovely.',
    'midnight sad: I saw the whole thing. I had the crusts.',
    'al neutral: Thirty years. One sandwich. Five confessions.',
    'encora sad: Darlings. It was not the sandwich.');
  scene('reunion-encora', '4-2', ALL,
    'encora sad: A girl asked me for one second that night. I was showing off. I gave her two.',
    'encora sad: There was a fire. I saw the sky and I walked out the front. I never told you why.',
    'flambe shocked: The orange sky. That was... that was not me?',
    'encora shocked: You? Oh, darling. You thought it was YOU?',
    'flambe sad: I have been wearing a cardigan for thirty years.',
    'minnie love: My window was open that night, dear. I could hear you. I was humming along.',
    'encora sad: Then I owe a second apology. Everything I do comes out twice. I am so sorry.',
    'flambe love: MINNIE! HOLD MY CARDIGAN!');
  scene('reunion-poster', '4-2', ALL,
    'mise neutral: Poster: five. Band: six. I am finally asking. Which of us was the spare?',
    'hangry sad: Me. Obviously. I always knew.',
    'umami sad: I assumed it was me. I did not like to mention it.',
    'midnight sad: I thought that was why nobody ever looked in the fridge.',
    'encora neutral: It was me, darlings. I come after. It is in the job.',
    'al sad: The paper was too narrow. It should say, "The Five Courses AND SECONDS."',
    'encora shocked: I was ON it? Thirty years, Al! Why did you never SAY?',
    'al sad: I was going to fix it after the show.');
  scene('reunion-song', '4-2', ALL,
    'max happy: So there is a song with no last line? Finish it!',
    'mise neutral: Last line: blank. We each wanted to sing it. Discussions: ongoing. Pianos: one.',
    'hangry sad: And who would come, petal? It has been thirty years.',
    'al neutral: Friday. Eight o\'clock. The rings of Saturn.',
    'umami shocked: You booked us a SHOW?',
    'al sad: I booked it thirty years ago. I never had the heart to cancel.',
    'midnight love: Al Dente. You have gone soft.',
    'al love: ...About eleven minutes ago.');
  scene('concert-pre', '4-2', ALL,
    'mise neutral: Thirty seconds. Hangry: fed. Flame: lit. Midnight: awake. Umami...',
    'umami neutral: I could slip away now. Nobody would even...',
    'mise neutral: Umami: HERE. Checked twice. You are at the top of the list.',
    'umami love: ...I am on a LIST?',
    'flambe sad: What if I am too much?',
    'encora love: Then there will be seconds, darling. That is what we are called.',
    'hangry happy: I have had TWO lunches! I love this CURTAIN! Let us GO!',
    'midnight smug: Places, gorgeous. I will get the big light.');
  scene('concert-encore', '4-2', ALL,
    'al sad: The lights are down. This is the bit where... I brought the folder. Just in case.',
    'dennis neutral: It is dark. I am counting the breathing. One. Two. Three. Four. Five.',
    'max sad: Only five?',
    'minnie neutral: And six, dear. She has lost a sandal.',
    'encora love: I am HERE! I am here. Did you think I would do that twice?',
    'al love: ...Would somebody please take this folder.');
  scene('concert-post', '4-2', ALL,
    'colette shocked: I had one word ready. I have lost it.',
    'hangry love: Which last line did we pick? I could not hear. I was sobbing into a cymbal.',
    'umami smug: I sang mine.',
    'mise smug: Mine: also sung.',
    'flambe happy: I SANG MINE! Not sorry!',
    'midnight love: We all did. At once. ...It fitted.',
    'al neutral: New clause. From now on, everybody leaves by the same door.',
    'encora love: Dinner, darlings. And tonight I want firsts AND seconds.');

  // ---- BARKS: only while she is visiting, at most 45 characters ---------------------------------------
  G.barks = {
    midnight: {
      shiftstart: ['Lights low. Knives up. Go.'],
      max: ['Oh, that will be lovely cold.', 'I would leave the party for that.'],
      burnt: ['Nobody saw. It is dark.', 'Scrape it. We never speak of it.'],
      fire: ['That is the WRONG kind of light.'],
      customer_lost: ['He will be back. Around two.'],
      taco_catch: ['A taco. At this hour. Perfect.'],
      hurry: ['Ten seconds to midnight. That is me.'],
      lose: ['Come and have some cheese. Then again.'],
      win: ['Now go to bed. Joke. Who is hungry?'],
    },
    umami: {
      shiftstart: ['I have been here for an hour.'],
      max: ['Mm. There I am.', 'Do not explain it. You will ruin it.'],
      burnt: ['Depth is one word for it.'],
      wrong: ['Close. People often are.'],
      customer_lost: ['He left. I know the feeling.'],
      combo: ['Keep going. I am almost visible.'],
      trick: ['Did nobody else see that? Typical.'],
      boss_hit: ['He will be thinking about that all week.'],
      lose: ['I saw how well you did. I see everything.'],
      win: ['You were good. I do not mind saying so.'],
    },
    al: {
      shiftstart: ['We open on time. We are gorgeous on time.'],
      max: ['THERE. Not one second more.', 'I may need to loosen this tie.'],
      burnt: ['That is past my professional limit.'],
      fire: ['No. Absolutely not. Out.'],
      extinguish: ['Thank you. Firmly done.'],
      combobreak: ['Clause two. We begin again.'],
      boss_warn: ['Respect that line. Step BACK.'],
      hurry: ['Ten seconds. I have seen less saved.'],
      lose: ['I stayed. I always do. Again?'],
      win: ['I am smiling. On the inside of the folder.'],
    },
    hangry: {
      shiftstart: ['FEED THEM BEFORE THEY BECOME ME!'],
      max: ['GIVE ME TH... oh, pumpkin. It is perfect.', 'I would go to war for that bun!'],
      burnt: ['I WILL STILL EAT IT! DO NOT TEST ME!'],
      customer_lost: ['COME BACK AND BE NOURISHED!'],
      combo: ['YES! Faster! Who wants a cuddle?'],
      wrong: ['That is not... mm. No. It IS nice, though.'],
      taco_in: ['LUNCH! AT TWELVE O\'CLOCK HIGH!'],
      taco_catch: ['HALVES! I SAW IT FIRST! Halves, petal?'],
      boss_hit: ['I know that face, petal. Eat up.'],
      lose: ['Nobody is cross. Have half of mine.'],
    },
    flambe: {
      shiftstart: ['HELLO, KITCHEN! Sorry. Hello, kitchen.'],
      max: ['LOOK AT IT! LOOK! Sorry. But LOOK!', 'It is wearing it better than me!'],
      burnt: ['Oh no, I was watching it. SORRY.'],
      fire: ['THAT ONE WAS NOT ME! Nearly sure!', 'It only wants somebody to clap.'],
      extinguish: ['It was a good show. Bye, little one.'],
      combo: ['THEY LOVE YOU! Sorry! THEY DO, THOUGH!'],
      trick: ['Over the shoulder! With a WINK!'],
      maxstart: ['IS IT MY SOLO? IT IS MY SOLO!'],
      lose: ['Everybody looked. You were WONDERFUL.'],
    },
    mise: {
      shiftstart: ['Aprons: on. Chins: up. Doors: open.'],
      max: ['Timing: perfect. Pulse: raised.', 'I had a bowl ready for that. Exactly that.'],
      burnt: ['Filed under: charcoal.'],
      fire: ['Fire: tab six. Walk, do not flap.'],
      wrong: ['Ticket: read. By you: eventually.'],
      combo: ['This is what I hear when I fall asleep.'],
      bump: ['Corners! These WHEELS do not brake!'],
      maxready: ['Miracle: prepared. Whenever you like.'],
      hurry: ['Ten seconds: more than I need.'],
      lose: ['Plan B was always the good one. Again.'],
      win: ['Tidy. Very tidy. I may frame the mop.'],
    },
  };

  // ---- THE SONG: how it is built and how to score it is in docs/story/pantheon.md ----------------------
  const part = (id, about, ...lines) => ({ id, note: about, lines: lines.map((l) => { const m = l.match(/^(\w+): ([\s\S]+)$/); return m ? { who: m[1], text: m[2] } : { who: '?', text: l }; }) });
  const CHORUS = ['all: Save me a seat! Save me a plate!', 'all: I know I\'m late, I know I\'m late!', 'all: Leave on the light, don\'t lock the door,', 'all: And when I\'m home, just ask me:', 'all: One more?', 'crowd: ONE MORE! ONE MORE!'];
  G.song = { title: 'Save Me a Seat', sections: [
    part('intro', 'A fridge hum on one held note. A door opens, the light comes on, and the band is already there.', 'midnight: Mmm. ...You\'re up late.'),
    part('verse-1', 'Bass and drums only. Two women admitting it to a groove.',
      'hangry: I went to get a sandwich. I was only gone a bit.', 'hangry: I came back thirty years too late and never finished it.',
      'umami: I hid behind the curtain so that somebody would call.', 'umami: I must have been so good at it. Nobody came at all.'),
    part('lift-1', 'Keys arrive. It climbs.', 'midnight: And the light went out, and the door swung to,', 'midnight: And we each went home thinking, "I left you."'),
    part('chorus-1', 'Everybody in, crowd included.', ...CHORUS),
    part('verse-2', 'Keys, then guitar. Flambe whispers her first line at full volume.',
      'mise: I had a plan for thunder. I had labels, row on row.', 'mise: I had no plan for missing you, and nowhere it could go.',
      'flambe: I TRIED TO BE A CANDLE. (Sorry.) Tried to be a spark.', 'flambe: I turned myself right down for you and sat there in the dark.'),
    part('lift-2', 'As before, but she is smiling now.', 'midnight: But the light\'s still on, and I\'m up here too,', 'midnight: And the cake\'s all gone, but the cheese will do.'),
    part('chorus-2', 'Bigger. Hand claps.', ...CHORUS),
    part('clause', 'Everything drops out but the bass. He was not told he had a solo.', 'al: Clause nine. The band shall be a band, until such time as...', 'al: ...I kept your drums. I kept them all in tune.'),
    part('bridge', 'One voice and almost nothing under it. She turns to each of them in turn.',
      'encora: You called for one more, and I walked away.', 'encora: I had the song, and I didn\'t stay.', 'encora: It\'s a long way home with a thing to say:',
      'encora: It was never you. It was never you.', 'encora: It was never you. It was never you.', 'encora: It was never you. ...It was me, darlings.'),
    part('blackout', 'Lights out. Four bars of nothing at all. Play the scene concert-encore here. The crowd brings it back.', 'crowd: One more. One more. ONE MORE! ONE MORE!'),
    part('chorus-3', 'Up a key. The words have changed: now it is the others answering.',
      'all: You saved my seat! You saved my plate!', 'all: I was so late! You said, "We\'ll wait!"', 'all: Left on the light, left wide the door,', 'all: So here we are, now ask us:', 'all: One more?', 'crowd: ONE MORE! ONE MORE!'),
    part('last-line', 'All six at the same time, five notes each, stacked into one chord. Then one last note together.',
      'hangry: Is there any left?', 'umami: Did you come for me?', 'mise: Everything\'s ready.', 'midnight: Come in from the cold.', 'flambe: EVERYBODY LOOK!', 'encora: Who wants some seconds?', 'all: More!'),
  ] };
})();

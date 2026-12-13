// The Five Courses and Seconds: Encora's old band. Owner: lead writer. Why, art brief and song notes: docs/story/pantheon.md
// Check with: node tools/validate-pantheon.mjs    Read as a play: node tools/validate-pantheon.mjs --print all
// Data only: nothing here touches the game by itself. Loads after story.js and does not change it.
//
// MAX.PANTHEON = { order, cast, bonds, scenes, play, barks, song }
//
// order       the ids, in the order the player meets them
// cast[id]    same as MAX.STORY.cast: { name, title, color, voice, art }. Scene speakers come from both casts.
//             Extra: course = her place on the menu
// bonds[id]   same shape as MAX.BONDS, so the Regulars system can take it as it is (Object.assign(MAX.BONDS, MAX.PANTHEON.bonds)):
//   joins     '<world>-<shift>'  can visit once this shift is cleared. They are guests: nothing in the campaign waits for them
//   needs?    ['id', ...]        and these must have been met as well
//   favourite '<recipe id>'      secret until served once; the book shows `hint` instead
//   likes     ['<recipe id>'...] 3 or 4 other dishes
//   hint, found                  what they say while it is secret, and when it is first served. At most 90 characters
//   hearts    5 of { need, after, scene:[{who,mood,text}], reward:{type,id,name,desc,...} }
//             need  = total friendship points (same numbers as MAX.BOND_RULES.need)
//             after = earliest campaign point, the same 'world-shift' form. Points still count while it waits
//             reward, always in this order: recipeNote {recipe}, title, perk {icon, apply(mods)}, outfit {look}, photo
//   chat      10 or more one-liners for between shifts, at most 90 characters, safe at any time after `joins`
//   power     { name, rule, misfire }   flavour text for the perk of heart 3, which is the same power in play
//
// scenes[key] [{ who, mood, text }]  4 to 8 lines, at most 90 characters, plain ASCII, moods as in story.js
//   'meet-<id>'  her entrance. Plays the first time she visits
//   'band-*'     the band together, before they know. 'reunion-*' and 'concert-*' are the ending
// play        [{ key, after, needs }]  when each scene may play. Reunion and concert scenes run in this order, one per visit;
//             'concert-pre', then the song, 'concert-encore' in the blackout, then the last chorus, then 'concert-post'
// barks[who][event]  same events and limits as MAX.STORY.barks (45 characters). Only while she is visiting
// song        { title, sections:[{ id, note, lines:[{ who, text }] }] }   who may be 'all' or 'crowd'
//
// 'tipsy' here is never drink. Each of them gets giddy on something of her own: sleep, flattery, sugar, applause, mess, ninety seconds off.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const G = (MAX.PANTHEON = { order: ['midnight', 'umami', 'al', 'hangry', 'flambe', 'mise'], cast: {}, bonds: {}, scenes: {}, play: [], barks: {}, song: null });
  const NEED = [6, 16, 32, 55, 85]; // keep equal to MAX.BOND_RULES.need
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
    'midnight neutral: It is very... yellow out here. Has Max always had freckles?',
    'bandit happy: Good morning! Nice robe!',
    'midnight shocked: He said good morning. To ME. What do people say back?',
    'rosa love: "Pass the butter."',
    'midnight love: ...Pass the butter.');
  heart('midnight', '4-2', photo('midnight', 'The Big Light', 'The whole crew in pyjamas at 2 a.m., eating out of one dish with six forks. Somebody turned on the big light. She is laughing anyway.'),
    'max neutral: The night Encora turned up, she was in OUR fridge. Nobody ever asked why.',
    'midnight neutral: She used to fall asleep by fridges. All over the world. I kept a light on her.',
    'midnight neutral: And every night I could hear one boy, in one kitchen. "One more second."',
    'midnight smug: So I picked her up and carried her here. She is heavier than she looks.',
    'max shocked: It was YOU? All of this was YOU?',
    'midnight love: I only opened a door.',
    'encora shocked: You CARRIED me? I told everyone I made an entrance!',
    'midnight smug: You did, trouble. You were holding a coleslaw.');
})();

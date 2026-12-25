// The whole campaign script. Owner: lead writer. Why it all happens: docs/story/bible.md. Check with: node tools/validate-story.mjs
//
// MAX.STORY = { cast, scenes, barks, finale, flags, cook, when, endings, stingers, duels }  (the last six: choices, MAX-123, docs/story/choices.md)
//
// cast[id]   { name, title, color, voice, art }
//            color: name plate. voice: how to read (and pitch) the lines.
//            art: 'chef:<0-3>' = MAX.art.chef, 'customer:<id>' = MAX.art.customer, 'boss:<world>' = MAX.art.boss, 'new' = still to be drawn.
//
// scenes[key] = [{ who, mood, text, look?, show?, close? }, ...]   4 to 8 lines, text at most 90 characters, plain ASCII.
//            mood: neutral happy angry sad shocked smug tipsy love
//            Stage directions go in brackets after the mood: 'encora neutral [look:apron show:plate close]: text'
//              look:<outfit>  she changes clothes on this line and keeps them on. Outfits are listed in src/art/portraits.js
//              show:<prop>    a big picture pops up for this line. The list is PROPS in src/ui/vn.js
//              close          the camera moves in for the punchline. The last line of a scene always gets this
//   'intro'                    once, first time Play is pressed. It is also the scene before shift 1-1, so there is no '0-0-pre'
//   '<world>-<shift>-pre'      before a shift, world 0-4, shift 0-1. Boss shifts (shift 2) use 'boss-<world>-in' instead.
//   '<world>-<shift>-post'     after a CLEARED shift, shift 0-2
//   'boss-<world>-in'          before a boss shift
//   'boss-<world>-down'        the moment the boss is full, before the results
//   'ending-*', 'ending'       after the last boss: play the keys in `finale` in order
//   'endless'                  first time Endless is opened after the ending (Minnie and the DJ are friends by then)
// order      every scene key in campaign order. titles[key]  the name on the STORY screen
// Every scene can be skipped with one press and plays once by itself. Nothing needed to play is ever said only here.
//
// dare       what Encora says around the one duel of the campaign: { ask, win, lose, later }
//
// barks[who][event] = ['...']  one-liners of at most 45 characters. Never block play; at most one on screen, with a pause between.
//   Same name as the engine event: burnt fire extinguish combo combobreak customer_lost wrong catch bump maxready maxstart
//                                  taco_in taco_catch taco_miss boss_warn boss_hit gimmick shiftstart
//   Derived:  max = serve with q 'max'    trick = serve with trick    hurry = tick with left <= 10
//             win = shiftend with stars > 0    lose = shiftend with stars 0 (always kind, never mocking)
//   Bosses bark only AFTER they have joined, as friends cheering in later shifts. While fighting they use MAX.FLAVOR.bosses.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const S = (MAX.STORY = { cast: {}, scenes: {}, barks: {}, finale: [] });
  const cast = (id, name, title, color, art, voice) => { S.cast[id] = { name, title, color, voice, art }; };
  // Script lines: 'who mood: text'
  const line = (l) => { if (typeof l !== 'string') return l; const m = l.match(/^(\w+) (\w+)(?: \[([^\]]*)\])?: ([\s\S]+)$/); return m ? Object.assign({ who: m[1], mood: m[2], text: m[4] }, stage(m[3])) : { who: '?', mood: '?', text: l }; };
  const scene = (key, ...lines) => { S.scenes[key] = lines.map(line); };
  // A choice (MAX-123, docs/story/choices.md 8.1). kind: say | tag | do | big | timed:<seconds>. ask: a few words over the rail.
  // opt(id, label, effects, ...lines): effects { add, times, set, bond, duel, toast, timeout }. The first option is always the canon road.
  const choice = (id, kind, ask, ...options) => ({ choice: id, kind, ask, options });
  const opt = (id, label, fx, ...lines) => { const ls = lines.map(line); return Object.assign({ id, label, who: ls[0] && ls[0].who }, fx, { lines: ls }); };
  /** 'look:apron close' -> { look: 'apron', close: true } */
  const stage = (s) => Object.fromEntries((s || '').split(' ').filter(Boolean).map((q) => { const [k, v] = q.split(':'); return [k, v || true]; }));

  // ---- CAST ----------------------------------------------------------------
  cast('max', 'Max', 'One More Second', '#f03a36', 'chef:0', 'Fast, bright, all gas. Short bursts. Goes quiet when it matters.');
  cast('rosa', 'Rosa', 'The Aunt. Yes, THE Aunt', '#12b5a6', 'chef:1', 'Dry, warm, in charge. Love comes out as orders.');
  cast('baron', 'Baron', 'Nobility, Probably', '#f5b81f', 'chef:2', 'Velvet butler. Understates disasters. Often just woke up.');
  cast('bandit', 'Bandit', 'Allegedly a Chef', '#5b5cf0', 'chef:3', 'Heist movie whisper. Denies things nobody asked about.');
  cast('encora', 'Encora', 'Goddess of Seconds', '#d94fc0', 'new', 'Faded lounge diva. Grand openings that trip over their own hem. Calls everyone darling.');
  cast('minnie', 'Minnie Mum', 'Founder of Just Enough', '#b49a72', 'new', 'Soft, tidy, kind as a locked door. Never raises her voice. Calls everyone dear.');
  cast('brenda', 'Big Rig Brenda', 'Empress of the All-Day Breakfast', '#e8923a', 'boss:diner', 'Truck radio boom. Huge heart, no brakes.');
  cast('dj', 'DJ Slurpquake', 'The Bass That Ate Downtown', '#19b8c9', 'boss:neon', 'Stage voice: enormous. Real voice: tiny and shy.');
  cast('scorchard', 'Scorchard', 'Dragon. Critic. Very Dry Mouth', '#e8401f', 'boss:inferno', 'Wrestling promo crossed with a sad poem.');
  cast('nonna', 'Nonna Magma', 'She Says You Look Thin', '#9c4a5e', 'boss:volcano', 'Short commands. Every insult is a blanket.');
  cast('glorbulon', 'Glorbulon', 'Devourer of Moons, Lover of Brunch', '#8a55f0', 'boss:orbit', 'ALL CAPITALS. Flawless manners. Cosmic loneliness.');
  cast('ethel', 'Ethel', 'Table for Two', '#b06be0', 'customer:grandma', 'Chatty, sweet, sharper than she looks. Wrong glasses.');
  cast('gerald', 'Gerald', 'The Late Gerald', '#8f9be8', 'customer:ghost', 'Gentle, apologetic, pleased to be included.');
  cast('colette', 'Colette Pan', 'Critic. It Is in the Name', '#c8324a', 'customer:critic', 'One-word verdicts. The fewer words, the more she feels.');
  cast('dennis', 'Dennis', 'A Robot Named Dennis', '#3fb4d8', 'customer:robot', 'Deadpan, precise, accidentally profound.');
  cast('loin', 'Sir Loin', 'Knight of the Gravy Quest', '#d8a020', 'customer:knight', 'Full trumpets at all times. Notices nothing.');
  cast('mayor', 'Mayor Mittens', 'Will Sign Anything', '#e8752a', 'customer:cat', 'Smooth politician until he sees string.');

  // ---- INTRO ---------------------------------------------------------------
  // Twenty seconds: who you are, who she is, what is wrong, what to do. Then straight into shift 1-1.
  // C01, the very first choice: whatever you pick, there are more geese than you asked for.
  scene('intro',
    'max happy [show:burger]: One more second. One more second...',
    'rosa neutral: Max. That burger is starting to glow.',
    'encora tipsy [close]: WHO CALLS ME? And why am I in a fridge?',
    'encora smug: Encora, Goddess of Seconds! "One more second" is a prayer, darling. You rang!',
    'encora sad [show:minnie]: Minnie Mum hid my five stove knobs. She wants every flame in the world on LOW!',
    'max shocked: No flames? No BURGERS? What do I DO?',
    'encora happy: FEED everybody! Win back my knobs! And for luck, a blessing. Geese?',
    choice('goose', 'say', 'For luck',
      opt('one', 'One goose, please.', { toast: 'The geese will remember that.' },
        'max happy: One goose, please?',
        'encora happy [show:geese]: ONE perfect goose!',
        'bandit shocked: That is two geese.'),
      opt('two', 'Could I get two?', { add: { geese: 2 }, toast: 'The geese will remember that. All four.' },
        'max happy: Could I get two?',
        'encora happy [show:geese]: TWO perfect geese!',
        'bandit shocked: That is four geese. Why is it always geese?'),
      opt('none', 'No geese. Thank you.', { toast: 'Encora heard that twice.' },
        'max neutral: No geese. Thank you.',
        'encora smug [show:geese]: Modest! I love it. One tiny goose.',
        'bandit shocked: Still two geese.')));

  // ---- 1. MAX'S DINER ------------------------------------------------------
  scene('0-0-post',
    'ethel happy: Two burgers, dear. One for me, one for my Gerald.',
    'max neutral: Is Gerald running late?',
    'ethel neutral: Three years now. He never could read a clock.',
    choice('ethel', 'tag', 'Who answers Ethel?',
      opt('rosa', '...Extra fries.', { bond: { rosa: 2, ethel: 2 }, toast: 'Rosa will remember that. She remembers.' },
        'rosa sad: ...Extra fries for Gerald. On the house.'),
      opt('baron', 'Madam. Allow me.', { bond: { baron: 2, ethel: 2 }, toast: 'Gerald felt that. A warm little draught.' },
        'baron neutral: Then we shall keep his seat warm, madam. Sir, your chair.',
        'ethel happy: Oh, he will like you. He likes a man who does chairs.'),
      opt('bandit', 'Two burgers. One wallet.', { bond: { bandit: 2, ethel: 2 }, toast: 'Bandit has opened a case file.' },
        'bandit neutral: Two burgers, one wallet, one invisible husband. Classic.',
        'ethel happy: He is not invisible, dear. Just shy.')),
    'gerald happy: Oh, lovely! Thank you!',
    'baron shocked: Did anyone else feel a grateful breeze?');
  scene('0-1-pre',
    'minnie neutral: Good morning, dear. Half a glass of water, please. Not too wet.',
    'max happy: Try the burger! We take it RIGHT to the edge!',
    'minnie sad: I am sure you do. And who is standing near the edge, dear?',
    'minnie happy [show:biscuit]: Have a free Just Enough biscuit. You will never want anything again.',
    choice('biscuit', 'do', 'A free biscuit',
      opt('pocket', 'SAVE IT FOR LATER', { add: { warmth: 1 }, toast: 'Minnie Mum noticed. She notices everything.' },
        'max happy: Thanks! I will save it for later!',
        'minnie happy: Later. How sensible. Most people say "now", dear.'),
      opt('ate', 'EAT IT', { add: { warmth: 1 }, toast: 'You feel... fine. Just fine.' },
        'max neutral: Crunch. ...That will do.',
        'rosa shocked: Max has never said "that will do" in his LIFE.',
        'minnie happy: There. Is that not restful?'),
      opt('no', 'No thanks! I want EVERYTHING.', { add: { trust: 1 }, toast: 'Encora will remember that. From the flour.' },
        'max happy: No thanks! I want EVERYTHING. Twice!',
        'minnie sad: Of course you do, dear. They always do.',
        'encora tipsy: (from inside the flour) Ooh. I LIKE him.')),
    'bandit shocked: I stole one. I have put it BACK. Ask me how often I do that.',
    'rosa neutral: Why is our goddess hiding in the flour?',
    'encora tipsy: I am not hiding. I am breaded.');
  scene('0-1-post',
    'max happy [if:biscuit=ate]: Rosa made me eat nine fries. I am HUNGRY again!',
    'encora sad: Right. Confession. The small beige lady with the biscuit? THAT was Minnie Mum.',
    choice('windowseat', 'say', 'Minnie Mum!',
      opt('seat', 'I gave her the WINDOW SEAT!', {},
        'max shocked: I gave her the WINDOW SEAT!'),
      opt('flour', 'You hid in the flour. From HER?', { toast: 'Encora pretends she did not hear that.' },
        'max neutral: You hid in the flour. From HER?',
        'encora sad: From her handbag, darling. The clasp is like a little guillotine.'),
      opt('okay', 'Hey. Are you okay?', { add: { trust: 1 }, toast: 'Encora will remember that. Twice.' },
        'max neutral: Hey. Are you okay?',
        'encora shocked: ...Nobody asks the goddess that.',
        'encora tipsy: Ask me again in a thousand years. Or Thursday.')),
    'encora neutral [show:stove]: She wants the Great Stove. It lights every flame there is. Your sun? Back left burner.',
    'max shocked: She is going to turn down the SUN?',
    'rosa angry: Not on my shift. Where did she hide the knobs?',
    'encora neutral [show:knobs]: With the five hungriest creatures alive. Who would dare ask for them back?',
    'baron shocked: The soup is trembling. Either thunder, or a very large truck.');
  scene('boss-0-in',
    'brenda angry: BREAKER BREAKER! Table for one! Bring me the menu! ALL of the menu!',
    'max shocked: She is eating the parking lot!',
    'brenda sad: I had one little beige biscuit. Now nothing fills me up. NOTHING!',
    'max sad [if:biscuit=ate]: I had one too. It is like eating a waiting room.',
    'encora neutral: It switches off "full", the wicked thing. And there is my knob, on her keys!',
    'bandit smug: So we rob her.',
    'rosa neutral: So we FEED her. Aprons on.');
  scene('boss-0-down',
    'brenda love: Well, butter my axle. I am full.',
    'max happy: When did you last eat with somebody?',
    'brenda sad: I was nine. Me and Dad, two stools. Since then it has been table for one.',
    choice('stool', 'big', 'Brenda is full',
      opt('rosa', 'Rosa: "A second stool."', { set: { brenda: 'ally' }, bond: { brenda: 3 }, toast: 'Brenda will remember that. Ten-four.' },
        'rosa neutral: Bandit. Get the lady a second stool.',
        'bandit shocked: I am SITTING on the... fine. FINE. Here.'),
      opt('velvet', 'Baron: "Madam. Allow me."', { set: { brenda: 'ally' }, bond: { brenda: 3, baron: 2 }, toast: 'Brenda put Baron on her CB radio.' },
        'baron neutral: Madam. A stool. And may I say, a magnificent moustache.',
        'brenda love: Well, Velvet. Nobody ever noticed the moustache.',
        'baron shocked: ...Velvet?'),
      opt('race', 'Max: "Rematch! Breakfast race!"', { set: { brenda: 'rival' }, bond: { brenda: 3 }, duel: 'brenda', toast: 'Brenda started a rivalry. She is thrilled.' },
        'max happy: You ate my parking lot. Rematch! Breakfast race! Loser buys!',
        'brenda happy: Oh, it is ON, little buddy. Pedal to the metal.')),
    'brenda love: Do not look at me. The moustache is leaking.');
  scene('0-2-post',
    'brenda happy [show:knob]: One stove knob, as promised! Was using it as a hood ornament.',
    'max happy: One down, four to go! How do we reach the others?',
    'brenda smug: Meet Doris. Eighteen wheels. She can go anywhere. ANYWHERE.',
    'brenda smug [if:brenda=rival]: And she gets there FIRST. Just saying.',
    'baron neutral: Even up the garden steps, I notice.',
    'encora tipsy: Road trip! I shall bless the engine!',
    choice('blessing', 'say', 'A blessing for Doris',
      opt('bless', 'Bless it, Encora!', { add: { trust: 1 }, toast: 'Encora will remember that. Twice.' },
        'max happy: Bless it, Encora! Bless it GOOD!',
        'brenda shocked: Why do I have two steering wheels?',
        'encora tipsy: Everything I do comes out twice. It is a condition. Or a gift. Or gravy.'),
      opt('count', 'Just one. Count it out loud.', { add: { trust: 1 }, toast: 'Encora counted. Nearly.' },
        'max neutral: Just one blessing. Count it out loud.',
        'brenda shocked: One steering wheel! And a horn that honks twice!',
        'encora love: Everything I do comes out twice. That was nearly ONCE!'),
      opt('geese', 'Bless the geese instead!', { times: { geese: 2 }, toast: 'The geese will remember that. All of them.' },
        'max happy: Bless the geese instead!',
        'encora happy: Finally, somebody with priorities!',
        'bandit shocked: Twice the geese. And they are wearing tiny goggles.')),
    'brenda shocked [if:geese>=4]: And why are there so many GEESE in my cab?');

  // ---- 2. NEON NOODLE ALLEY ------------------------------------------------
  // C25 (MAX-175): the sign. Ask about it and Bandit's old crew comes to the last fight; take a selfie and it hangs over the till at the end.
  scene('1-0-pre',
    'bandit neutral: Keep your heads down. Nobody here knows me.',
    'max shocked: There is a forty-foot sign that says WELCOME HOME BANDIT.',
    choice('sign', 'say', 'WELCOME HOME BANDIT',
      opt('common', '(Let it go.)', {},
        'bandit smug: Common name.'),
      opt('crew', 'Bandit. Who put that up?', { bond: { bandit: 2 }, toast: 'Bandit will deny this. Six foxes saw it.' },
        'max neutral: Bandit. Who put that up?',
        'bandit sad: The Night Shift. My old crew. Six foxes, one wok, zero receipts.',
        'bandit sad: I left one night without a note. They kept the sign up. Eleven years.'),
      opt('photo', 'SELFIE WITH THE SIGN!', { bond: { bandit: 1 }, toast: 'Bandit will deny this. There is a photo.' },
        'max happy: Selfie with the sign! Everybody say NOODLES!',
        'bandit shocked: Delete that. DELETE it. ...Send me a copy.')),
    'rosa neutral: Is it me, or is this street too quiet for noodles?',
    'baron neutral: "By order of Minnie Mum. Kindly slurp indoors." How chilling.',
    'encora happy: And the floor is moving! ...It IS moving? Oh good. It is not me.');
  scene('1-0-post',
    'dennis neutral: One soup, please. I am Dennis. I cannot eat.',
    choice('dennis', 'say', 'Dennis orders soup',
      opt('why', 'Then why order soup?', { bond: { dennis: 2 } },
        'max shocked: Then why order soup?',
        'dennis neutral: At 12:04 you asked me, "What can I get you?" Nobody had asked before.',
        'dennis happy: I would like to be asked again tomorrow.'),
      opt('asked', 'What would you LIKE, Dennis?', { bond: { dennis: 3 }, toast: 'Dennis saved that. To a folder: HEART.' },
        'max happy: Forget the menu. What would you LIKE, Dennis?',
        'dennis shocked: Two questions in one day. I need to sit down. I am sitting down.',
        'dennis happy: I would like... to be asked again tomorrow.'),
      opt('watch', 'I will eat it FOR you!', { bond: { dennis: 2 }, toast: 'Dennis will watch you eat. Lovingly.' },
        'max happy: Order it, and I will eat it FOR you! Teamwork!',
        'dennis happy: Then I will watch. I have checked. That is almost the same.')),
    'rosa love: Corner stool is yours, Dennis.',
    'dennis shocked: My fan is making a noise. I was not told about this noise.');
  scene('1-1-pre',
    'colette neutral: Colette Pan. Restaurant critic. I do not smile. It is a medical choice.',
    'max happy: Welcome! What did you think of the last place?',
    'colette neutral: "Damp."',
    'baron shocked: The whole review?',
    'colette smug: I cut it down from "Very damp." Mrs Mum pays me by the word I leave out.',
    'colette neutral: Feed me. I may leave you a word. Possibly.',
    'encora tipsy: I reviewed a soup once. I fell in.');
  scene('1-1-post',
    'rosa angry: Bandit! The till is wrong again!',
    'bandit shocked: I was at home! I have eleven witnesses! They are all geese!',
    'rosa shocked: It is wrong by two hundred EXTRA. It goes up every night.',
    'max shocked: You break in every night... and put money IN?',
    'bandit sad: You people left a window open for me. Nobody leaves ME a window open.',
    choice('till', 'tag', 'Bandit\'s window',
      opt('key', 'Rosa: "Get him a key."', { bond: { bandit: 2 }, toast: 'Bandit will deny this ever happened.' },
        'rosa love: Max. Get him a key.',
        'bandit love: ...A key? But then how will I break in?'),
      opt('window', 'Max: "Keep the window."', { bond: { bandit: 3 }, toast: 'Bandit will deny this. Loudly.' },
        'max love: Keep the window, Bandit. It is yours. We will never lock it.',
        'bandit love: ...Nobody ever gave a fox a window before.',
        'rosa neutral: Fine. But wipe your feet on the sill.'),
      opt('sums', 'Max: "How much have you put IN?"', { bond: { bandit: 2, rosa: 1 }, toast: 'Rosa is doing the sums. Lovingly.' },
        'max shocked: Wait. How much have you put IN, in total?',
        'bandit smug: Four thousand two hundred. And a goose. Do not look for the goose.',
        'rosa love: Get him a key. And give him back his goose.')));
  scene('boss-1-in',
    'dj angry: CITY! MAKE! SOME! NOOOOODLES!',
    'max happy: He is the size of a concert! He IS the concert!',
    'dj angry: They told me turn it down! So I ate the speakers! THEN THE STAGE!',
    'baron neutral: There is a beige crumb on his chin. And a stove knob on his mixer.',
    'dj sad: um. also i am really hungry. sorry about your street.',
    'rosa neutral: Plates up! This one needs an encore.');
  scene('boss-1-down',
    'dj love: whoa. so that is what quiet feels like. it is nice. it has soup in it.',
    'max happy: That was the best show I have ever nearly died at!',
    'dj sad: you stayed? everybody always leaves before my last song.',
    choice('lastsong', 'big', 'The last song',
      opt('again', 'Encora: "Play it again."', { set: { dj: 'ally' }, bond: { dj: 3 }, toast: 'DJ Slurpquake will remember that. quietly.' },
        'encora love [look:stage close]: Darling. I am the goddess of encores. Play it again.',
        'dj shocked: like... the whole song? it is nine hours long.',
        'encora tipsy: ...Play the second half.'),
      opt('stay', 'Max: "We will stay. Every song."', { set: { dj: 'ally' }, bond: { dj: 4 }, toast: 'DJ Slurpquake will remember. quietly.' },
        'max happy: We will stay. Every song. Even the nine-hour one.',
        'baron neutral: I shall fetch a pillow. For the first eight hours.',
        'dj love: nobody ever stayed. i am crying into the mixer. it is fine. it is waterproof.'),
      opt('battle', 'Max: "Battle of the bands!"', { set: { dj: 'rival' }, bond: { dj: 3 }, duel: 'dj', toast: 'DJ put you on the bill. In big letters.' },
        'max happy: Battle of the bands! Our kitchen versus your speakers!',
        'dj shocked: like... a rematch? with an AUDIENCE? ...okay. OKAY. LET\'S GO!')));
  scene('1-2-post',
    'dj happy [show:knob]: Knob number two! And you are live on SLURP FM! Say hi, whole world!',
    'dj happy [if:dj=rival]: SLURP FM, home of the REMATCH! The score is one all!',
    'max happy: HI, WHOLE WORLD! COME HUNGRY!',
    'minnie neutral: Hello, dears. So loud. Encora, have you told them why I left the table?',
    choice('radio', 'say', 'Minnie, live on the radio',
      opt('let', '(Let Encora answer.)', {},
        'encora shocked [close]: Wrong number!',
        'rosa neutral: That was a radio.',
        'encora sad: Then it was a VERY wrong number. Where is my gravy?'),
      opt('invite', 'Minnie! Come to dinner!', { add: { warmth: 1 }, toast: 'Minnie Mum went quiet. She is thinking.' },
        'max happy: Minnie! Come to dinner! We will set you a place!',
        'minnie sad: How kind. I do not eat after six, dear. Or before.',
        'encora sad: ...Where is my gravy?'),
      opt('cover', 'Grab the mic: "WRONG NUMBER!"', { add: { trust: 1 }, toast: 'Encora will remember that. Badly.' },
        'max angry: WRONG NUMBER! This is a... SHOE SHOP! Goodbye!',
        'rosa neutral: That was a radio. Live. To the whole world.',
        'encora love: You lied for me, darling. Badly. Beautifully.')));

  // ---- 3. TAQUERIA INFERNO -------------------------------------------------
  scene('2-0-pre',
    'max happy: Taco country! Rosa, why the sunglasses?',
    'rosa neutral: Sun.',
    'max neutral: And the fake moustache?',
    'rosa neutral: Also sun.',
    'bandit smug: There is a giant poster of a masked lady with a spoon. She has your elbows.',
    'rosa angry: Nobody has my elbows! Cook! And watch the burners, they flare out here!',
    // C26 (MAX-175): where the knobs live. Anything but the coat changes how Minnie gets them in 5-1 (4-0-pre~kept). She still gets them.
    'bandit neutral: And you, Max. Two stove knobs in your COAT pocket? In a town full of fans?',
    choice('pockets', 'say', 'Bandit and the knobs',
      opt('coat', 'Relax! Nobody steals a coat.', {},
        'max happy: Relax! Nobody steals a coat.',
        'bandit neutral [close]: I have stolen eleven coats. One was on a horse.'),
      opt('inside', 'Okay. Teach me.', { bond: { bandit: 2 }, toast: 'Bandit will deny teaching you anything.' },
        'max neutral: Okay. Teach me. The quick version.',
        'bandit smug [close]: Inside pocket. Hand on it. Never give your coat to anyone small and polite.'),
      opt('bandit', 'Then YOU hold them.', { bond: { bandit: 3 }, toast: 'Bandit is holding them. Very carefully.' },
        'max happy: Then YOU hold them. You are the expert.',
        'bandit shocked [close]: Me? You trust a FOX with the... I need to sit down. Not on the knobs.')));
  scene('2-0-post',
    'loin happy: HARK! Sir Loin! Nine years have I sought the SACRED GRAVY BOAT!',
    'encora tipsy: Ooh, tricky. What does it look like?',
    'loin smug [show:boat]: Golden! Chipped at the spout! Borne by a goddess in a stained tablecloth!',
    choice('boat', 'tag', 'The Sacred Gravy Boat',
      opt('deny', 'Encora: "Doesn\'t ring a bell."', {},
        'encora neutral [close]: No. Doesn\'t ring a bell.',
        'max shocked: Encora, you are drinking from--',
        'encora happy: Hush, darling, the man is questing. More gravy, Sir Loin?'),
      opt('tell', 'Max: "It is RIGHT THERE."', { toast: 'Sir Loin did not hear that. Heroically.' },
        'max shocked: Sir Loin. Look. It is RIGHT THERE. In her HAND.',
        'loin happy: That? A mere jug! The Sacred Boat is HOLY. That one has lipstick on it!',
        'encora smug: It is very holy lipstick.'),
      opt('tin', 'Encora: "Ooh. A man in tin."', { bond: { encora: 2 }, toast: 'Sir Loin walked into the fridge. Gallantly.' },
        'encora smug: Sir Loin. Is it hot in that armour, or is it you?',
        'loin shocked: MADAM! It is BOTH! I must... quest... elsewhere! Briefly!',
        'baron neutral: He has walked into the fridge. Gallantly.')),
    'loin happy: You are too kind! What a handsome jug! ONWARD!');
  scene('2-1-pre',
    'bandit smug: Rosa. A man just asked you to sign his ladle.',
    'rosa angry: FINE! I was La Cuchara! Tag team champion! Eleven years, one spoon!',
    'max shocked: You were a WRESTLER? You told me you were in "catering"!',
    'rosa smug: I served people. To the floor.',
    'baron neutral: And the gentleman beside you on the poster? The large red vegetable?',
    'rosa sad: My partner. I left in the middle of a match. I never told him why.');
  scene('2-1-post',
    'mayor smug: Citizens! I have signed the Turn It Down Act. All stoves to LOW, for safety!',
    'mayor happy: And I still have the pen! I will sign ANYTHING! Quick! Somebody!',
    choice('pen', 'timed:5', 'The Mayor\'s pen',
      opt('read', 'Did you READ it?', {},
        'max angry: Did you READ it?',
        'mayor shocked: It came with string.'),
      opt('string', 'Mr Mayor. Look. String.', { toast: 'It is the law now.' },
        'max neutral: Mr Mayor. Look. More string. Sign THIS.',
        'mayor happy: Gladly! ...What did I sign?',
        'baron neutral: My lunchbox, sir. It is now a protected building.'),
      opt('apron', '(Say nothing.)', { timeout: true, toast: 'Your apron is the law now.' },
        'mayor happy: No objections? Then I shall sign this too!',
        'rosa shocked: That is Max\'s APRON.',
        'mayor smug: It is the law now. Wear it with pride.')),
    'ethel sad: But the soup is grey now, dear. Gerald hates grey.',
    'gerald sad: I do, rather.',
    'mayor sad: My dinner was beige as well. I said "that will do". I have never said that.',
    'rosa neutral: Then get behind us, Mr Mayor. Something hot is coming.');
  scene('boss-2-in',
    'scorchard angry: I AM SCORCHARD! THE DRAGON! MY MOUTH IS A DESERT AND SO IS MY HEART!',
    'max neutral: You are a pepper.',
    'scorchard angry: I AM A DRAGON!',
    'scorchard sad [show:biscuit]: One beige biscuit, and I taste NOTHING. I ate a candle. I felt only... wax.',
    'rosa sad [look:evening]: Hello, Scorchy.',
    'scorchard shocked: ...Cuchara? Nobody has called me Scorchy since the night you left me.',
    'rosa neutral: Talk after dinner. Max, use ALL the chilies.');
  scene('boss-2-down',
    'scorchard love: I taste it! It HURTS! Oh, how I have missed you, PAIN!',
    'rosa sad: My mama died that night. I had a boy to go home to. I should have told you.',
    'scorchard sad: I stood in that ring for two hours with my hand out. For the tag.',
    choice('tag', 'big', 'Tag',
      opt('tag', 'Max: "Rosa. Tag him."', { set: { scorchard: 'ally' }, bond: { scorchard: 3, rosa: 2 }, toast: 'Scorchard will remember that. LOUDLY.' },
        'max neutral: Rosa. Tag him.',
        'rosa love: I know. I am late.',
        'scorchard love: ...Tag.'),
      opt('me', 'Max: "You left the ring... for ME?"', { set: { scorchard: 'ally' }, bond: { rosa: 3 }, toast: 'Rosa will never mention this again.' },
        'max sad: Wait. You walked out of a title match... for ME?',
        'rosa love: Every time, kid. Every single time.',
        'scorchard love: Then the boy owes me a tag. ...Tag.'),
      opt('match', 'Max: "Finish that match!"', { set: { scorchard: 'rival' }, bond: { scorchard: 3 }, duel: 'scorchard', toast: 'Scorchard booked the ring. Thursdays.' },
        'max happy: You two never finished that match. FINISH IT!',
        'scorchard angry: CUCHARA! ONE FALL! FOR THE BELT AND MY HONOUR!',
        'rosa smug [look:evening]: Same time next week, Scorchy. Wear the cape.')),
    'bandit sad: I am not crying. I am leaking evidence.');
  scene('2-2-post',
    'max neutral [if:tag!=me]: The boy she went home to was me. I was six.',
    'max neutral [if:tag=me]: She walked out of a title match for a six-year-old. For me.',
    'max sad: And the Max on our sign? That is not me. It is Gran. Maxine.',
    'baron neutral: You have been signing autographs under it.',
    'max sad: She fed the whole town. She always said, "Who wants seconds?" I just... kept it on.',
    'encora shocked: Maxine. Red apron? Terrible singing? Sets out one plate too many?',
    'max shocked: You KNEW her?',
    'encora sad: I... need to check on the geese.',
    choice('stay', 'say', 'Encora is leaving',
      opt('go', '(Let her go.)', {},
        'baron neutral: Let her go, Max. People come back. Usually for their shoes.'),
      opt('stay', 'Encora. Stay. Please.', { add: { trust: 1 }, toast: 'Encora will remember. She nearly stayed.' },
        'max neutral: Encora. Stay. Please.',
        'encora sad: ...Not tonight, darling. Ask me in the volcano. I promise.'),
      opt('sit', 'FOLLOW HER', { add: { trust: 2 }, toast: 'The goose will remember that. So will she.' },
        'bandit neutral: She is in my van, crying on a goose. The goose is allowing it.',
        'max neutral: Shove up, goose.',
        'encora sad [close]: Your gran sang to the geese, you know. Terribly. They adored her.')));

  // ---- 4. NONNA'S VOLCANO --------------------------------------------------
  scene('3-0-pre',
    'max happy: A kitchen inside a volcano! Who builds that?',
    'brenda smug: Somebody who hates waiting for the oven. Doris is parked in a tree, by the way.',
    'brenda smug [if:brenda=rival]: I got here first, by the way. Again. I am keeping score.',
    'rosa neutral: Tie down your onions. The floor shakes.',
    'baron shocked: These napkins. Folded like swans. With the left wing down.',
    'bandit neutral: You went pale. Paler. You are see-through, pal.',
    'baron sad: It is nothing. I once knew a little girl who folded them so.',
    choice('swan', 'say', 'Baron and the swans',
      opt('ask', 'Who was the girl?', {},
        'max neutral: Who was the girl?',
        'baron sad: A girl who wanted a restaurant. She folded two hundred swans.'),
      opt('fold', 'FOLD ONE WITH HIM', { bond: { baron: 3 }, toast: 'Baron will remember that. Left wing down.' },
        'max neutral: Show me? I have never folded a swan.',
        'baron love: Left wing down, sir. So it looks like it is waving.'),
      opt('skip', 'Napkins. Riveting.', { toast: 'Baron is fine. Baron is totally fine.' },
        'max happy: Napkins. Riveting. Is the oven hot yet?',
        'baron neutral: Of course, sir. Forgive an old... napkin enthusiast.')));
  scene('3-0-post',
    'gerald sad: Excuse me. Could you tell Ethel I am sitting beside her?',
    'gerald love [pick if:ethel=baron]: In the chair Baron pulled out for me. On the very first day.',
    'bandit smug [pick if:ethel=bandit]: Knew it. I have been on this case since the DINER.',
    'gerald happy [pick]: Rosa still gives me fries. I cannot eat them. I hold them.',
    'max shocked: GERALD? You are real! You are a GHOST!',
    'gerald neutral: Three years. I wave. She says, "Ooh, draughty."',
    'ethel happy: Who are you talking to, dear? I only see a smudge. I have my reading glasses on.',
    'bandit shocked: Lady. Where are your SEEING glasses?',
    'ethel neutral: Gerald looks after those.',
    'gerald shocked: ...They are in my other trousers.',
    // C27 (MAX-175): Ethel's seeing glasses. Pays off at the last table (ending-regulars).
    choice('glasses', 'tag', 'Ethel cannot see Gerald',
      opt('fetch', 'Bandit: "Leave it with me."', { bond: { bandit: 1, ethel: 1 } },
        'bandit smug [close]: Leave it with me. I know my way around a pair of trousers.'),
      opt('tell', 'Max: "Ethel. He is right here."', { bond: { ethel: 2 }, toast: 'Gerald is blushing. Faintly. Like a ghost.' },
        'max love: Ethel. He is right here. Beside you. Holding your hand.',
        'ethel love [close]: I know, dear. I always knew. I just like the draught.'),
      opt('specs', 'Baron: "Madam. My spectacles."', { bond: { baron: 1, ethel: 2 }, toast: 'Baron will want those back. Eventually.' },
        'baron neutral: Madam. Try my spectacles. They have seen worse.',
        'ethel shocked [close]: GERALD! You have let yourself go! ...Oh. Is that a ghost thing?')));
  scene('3-1-pre',
    'minnie neutral: You look tired, Encora. Still carrying that silly boat?',
    'minnie neutral [if:radio=invite]: You asked me to dinner, dear. On the radio. I nearly came.',
    'encora sad: Still carrying that silly grudge?',
    'minnie sad: I asked you for one second. One. Shall I tell them what you gave me?',
    'encora shocked: Please don\'t.',
    'minnie neutral: No. You should. I will give you a little time, dear. I know what it costs.',
    choice('warning', 'say', 'Minnie warns Encora',
      opt('what', 'Encora? What was that?', {},
        'max neutral: Encora? What was that?'),
      opt('with', 'She is with us, Mrs Mum.', { add: { trust: 1 }, toast: 'Encora will remember that. Twice.' },
        'max neutral: She is with us, Mrs Mum. Whatever it was.',
        'minnie sad: I know, dear. That is what worries me.'),
      opt('sit', 'Sit down, Minnie. Eat something.', { add: { warmth: 1 }, toast: 'Minnie Mum noticed. She nearly sat.' },
        'max neutral: Sit down, Minnie. Eat something. You look tired too.',
        'minnie happy: Not today, dear. But you said it as if you meant it.')),
    'max neutral [if:stay=stay]: We are in the volcano, Encora. You promised.',
    'encora tipsy: Old friend! Lovely woman! Who wants a goose?');
  scene('3-1-post',
    'baron sad: I must confess. I am not a baron. Baron is my first name. Baron Dobbs.',
    'rosa neutral: We know. It is on your lunchbox.',
    'baron sad: I was a waiter, at Mum\'s Kitchen. The best little place. Until the fire.',
    'max shocked: Mum\'s? As in MINNIE Mum?',
    'baron sad: Everyone got out. But I was asleep in the coats. I should have smelled the smoke.',
    choice('dobbs', 'tag', 'Baron\'s confession',
      opt('bandit', 'Bandit: "One eye shut."', { bond: { baron: 2 } },
        'bandit love: That is why you only nap with one eye shut.',
        'baron love: ...You noticed?'),
      opt('max', 'Max: "Nap here. We smell the smoke."', { bond: { baron: 3 }, toast: 'Baron will remember that. Wide awake.' },
        'max love: Nap here, Baron. We will smell the smoke for you.',
        'baron love: ...Sir. I may weep into the coats.'),
      opt('rosa', 'Rosa: "Staff get forgiven."', { bond: { baron: 2, rosa: 1 }, toast: 'Baron has a Thursday now. And always.' },
        'rosa love: Staff get forgiven, Dobbs. Thursdays and always.',
        'baron love: Madam. Then I shall nap on Thursdays.')));
  scene('boss-3-in',
    'nonna angry: WHO IS IN MY KITCHEN? You! Skinny! When did you last EAT?',
    'max shocked: About four minutes ago!',
    'nonna angry: FOUR MINUTES! He is STARVING!',
    'rosa shocked: She has my voice. Why does she have my voice?',
    'nonna sad: I raised forty chefs. Not one calls. So I eat alone, and I am never full.',
    'encora neutral: A beige biscuit on the saucer. And my knob, holding down the tablecloth.',
    'nonna angry: Enough talk! Cook! I will tell you what is wrong with it!');
  scene('boss-3-down',
    'nonna neutral: It needed salt.',
    choice('salt', 'big', '"It needed salt."',
      opt('wait', '(Wait for it.)', { set: { nonna: 'ally' }, bond: { nonna: 3 }, toast: 'Nonna will remember that. She remembers ALL.' },
        'max sad: Oh.',
        'nonna love: I am joking. I have waited thirty years for that plate. Come here. All of you.'),
      opt('teach', 'Teach me.', { set: { nonna: 'ally' }, bond: { nonna: 4 }, toast: 'Nonna has a forty-second chef.' },
        'max happy: Then teach me. How much salt?',
        'nonna love: Finally! Somebody ASKS! Come here. All of you. Lesson one is a hug.'),
      opt('argue', 'It did NOT need salt.', { set: { nonna: 'rival' }, bond: { nonna: 3 }, duel: 'nonna', toast: 'Nonna will grade you. Forever. Lovingly.' },
        'max angry: It did NOT need salt.',
        'nonna love: He ARGUES! With NONNA! ...I love him. Taste-off. After the hug.')),
    'bandit shocked: She is hugging me. It is so warm. It is TOO warm. My tail is on fire.',
    'nonna happy: Good! Now you are cooked! Sit! Eat!',
    'rosa love: Yes, ma\'am.');
  scene('3-2-post',
    'dj happy: Nonna, you are on SLURP FM! Say something to your forty chefs!',
    'nonna angry: CALL YOUR NONNA!',
    'dj shocked: um. all forty lines are ringing. all of them. at once.',
    'nonna love: ...Tell them I am busy. Tell them ten minutes. How is my hair?',
    'nonna sad: There was one more. Forty-one. Little Minnie. The best I ever taught.',
    'nonna sad [show:knob]: After the fire she never cooked again. Take the knob. Bring my girl home.',
    choice('girl', 'say', '"Bring my girl home."',
      opt('will', 'We will, Nonna. Promise.', { add: { warmth: 1 }, toast: 'Nonna will remember that. With a spoon.' },
        'max neutral [close]: We will, Nonna. Promise.'),
      opt('like', 'What was she like?', { add: { warmth: 1 }, toast: 'Nonna is finding the photos. All of them.' },
        'max neutral: What was she like? Before?',
        'nonna sad [close]: Bossy. Tidy. Burned nothing, ever. Until the one night.'),
      opt('sun', 'She tried to turn off the SUN!', { toast: 'Nonna has heard worse. From Minnie.' },
        'max shocked: Nonna. She tried to turn off the SUN!',
        'nonna smug [close]: So she is sulking. She always sulked BIG.')));

  // ---- 5. ORBITAL BISTRO ---------------------------------------------------
  scene('4-0-pre',
    'brenda smug: Told you Doris goes ANYWHERE. Next stop, space! Mind the moon.',
    'encora happy: There she is! The Great Stove! And we have four knobs safe in...',
    'max happy: In my coat! Which I gave to the coat check lady!',
    'rosa neutral: What coat check lady?',
    'max neutral: Small. Beige. Very polite. She had a little ticket and everything.',
    'bandit shocked: I have been a professional for years and that is the best I ever saw.',
    'minnie happy [show:knobs]: Thank you for collecting them, dear. My knees are not what they were.');
  scene('4-0-pre~kept', S.scenes['4-0-pre'][0], S.scenes['4-0-pre'][1], // C26: the knobs were not in the coat. Minnie gets them anyway.
    'max smug [pick if:pockets=inside]: My INSIDE pocket. Hand on it. I gave my coat to NOBODY.',
    'bandit smug [pick]: My tail. Nobody ever checks a tail. Professional secret.',
    'minnie happy: Coat check, dears? Hats? Tails? I give out little tickets.',
    'bandit smug: Nice try, lady. I INVENTED that move.',
    'minnie happy [show:knobs]: Of course, dear. Here is your ticket. And here are the knobs. Thank you.',
    'bandit shocked [close]: She picked us while HANDING us a TICKET. I want to be her when I grow up.');
  scene('4-0-post',
    'encora sad: No more geese. You should know what I did.',
    'encora sad: Thirty years ago a girl had her first big night. She whispered, "One more second."',
    'encora sad [close]: I was showing off. I was sauced. I gave her two.',
    'baron shocked: The fire.',
    'encora sad: One second is magic. Two is a fire. I have known the difference ever since.',
    'encora sad [pick if:windowseat=okay]: You asked me if I was okay. In the diner. I was not.',
    'encora sad [pick if:radio=cover]: You lied for me on the radio. I let you. That was wrong too.',
    'encora sad [pick if:stay=sit]: You sat with me and a goose. I nearly told you then.',
    choice('confess', 'say', 'Encora confesses',
      opt('mean', 'You let us think she was just MEAN?', {},
        'max angry: You let us think she was just MEAN?'),
      opt('thanks', 'Thank you for telling us.', { add: { trust: 1 }, toast: 'Encora will remember that. Twice.' },
        'max neutral: Thank you for telling us.',
        'encora sad: Do not thank me, darling. It makes leaving harder.'),
      opt('geese', 'Two seconds. Like the geese.', { add: { trust: 1 }, toast: 'The geese will remember that. Sadly.' },
        'max neutral: Two seconds. Like the geese.',
        'encora sad: One mistake, darling. And it came out twice.')),
    'encora sad [pick if:confess=mean]: Yes. That was the worst bit. ...Keep the boat, darling. I should go.',
    'encora sad [pick]: ...Keep the boat, darling. I should go.');
  scene('4-1-pre',
    'max sad: One more sec... no. Never mind.',
    'rosa neutral: You were hard on her.',
    'max sad: She should have told us. But I hid the truth about the sign for years.',
    'bandit neutral: I rob you backwards. Baron is a Dobbs. Rosa is a SPOON. Who here told anybody?',
    'dennis neutral: There are five of you. I count four. I do not like this soup.',
    'max neutral: Gran always set one plate too many. I thought she could not count.',
    choice('plate', 'big', 'The plate',
      opt('one', 'Set it out. The good plate. By the door.', {},
        'max love: Set it out. The good plate. By the door.'),
      opt('two', 'Set two. One for Encora, one for Minnie.', { add: { warmth: 1 }, toast: 'Two plates. Gran would be proud.' },
        'max love: Set two. One for Encora, one for Minnie.',
        'rosa love: Gran would have set three.'),
      opt('none', 'No. We finish this ourselves.', { toast: 'Somebody is not at the table.' },
        'max neutral: No. We finish this ourselves.',
        'rosa neutral: Okay, kid. Your kitchen.')));
  scene('4-1-post',
    'encora sad: I only came back for my other sandal.',
    'encora love [if:stay=sit]: And the goose. And... fine. Mostly you lot.',
    'max neutral [show:plate]: That plate is yours.',
    'max neutral [if:plate=two]: The other plate is for Minnie. For when she is ready.',
    'encora shocked: ...Chipped blue rim. I know this plate. It was out every night. For YEARS.',
    'max love: Gran knew you were there.',
    'encora love: I thought she could not count.',
    'encora neutral [look:apron]: No boat tonight. I broke it, so I will help fix it. If you will have me.',
    'rosa love: Wash your hands.');
  scene('4-1-post~gone',
    'rosa neutral: No goddess tonight. We cook anyway.',
    'bandit neutral: Her sandal is still under the fryer. I checked. Twice.',
    'baron sad: The kitchen is very quiet without somebody singing badly.',
    'max neutral: Then I will sing badly. ONE MORE SECOND!',
    'dennis neutral: That was very bad. Thank you.',
    'rosa love: Wash your hands. All of you.');
  scene('boss-4-in',
    'minnie neutral [show:stove]: Glorbulon, dear, do have some dinner. It is called the Great Stove.',
    'glorbulon happy: HOW GENEROUS. IS IT VEGETARIAN?',
    'max shocked: If he eats that, every flame goes out! Every kitchen! The SUN!',
    'minnie sad: No flames, no fires. Nobody gets hurt. It will all be just... lukewarm.',
    'glorbulon sad: I AM SO VERY HUNGRY. EVERYONE I INVITE TO DINNER BECOMES DINNER.',
    'encora angry [if:plate!=none]: Then we give him a better dinner! Max! Make it count!',
    'rosa angry [if:plate=none]: Then we give him a BETTER dinner. Max! Make it count!',
    'bandit shocked [if:sign=crew]: Wait. Six foxes in hairnets? The NIGHT SHIFT? In SPACE?',
    'bandit love [if:sign=crew]: You came. I never left a note. ...You lot are on boards. GO!',
    'max happy: One more second, everybody! And take it to the MAX!');
  scene('boss-4-down',
    'glorbulon love: I AM FULL. AND YOU ARE ALL STILL HERE. THIS IS NEW.',
    'max happy: You could come for dinner again. As a guest!',
    'glorbulon shocked: AS A GUEST? SHALL I BRING A BOTTLE? A SALAD? A MOON?',
    choice('guest', 'big', '"Shall I bring a moon?"',
      opt('yourself', 'Rosa: "Just yourself."', { set: { glorbulon: 'ally' }, bond: { glorbulon: 3 }, toast: 'Glorbulon will remember that. FOREVER.' },
        'rosa neutral: Just yourself.',
        'glorbulon love: NOBODY HAS EVER SAID THAT. I MUST POLISH MY MONOCLE. IT IS RAINING IN IT.'),
      opt('moon', 'Bring the moon. We will grill it.', { set: { glorbulon: 'ally' }, bond: { glorbulon: 3 }, toast: 'Glorbulon is bringing two moons.' },
        'max happy: Bring the moon. We will grill it.',
        'glorbulon happy: I WILL BRING TWO. ONE FOR SECONDS.'),
      opt('host', 'Next time, YOU cook for US.', { set: { glorbulon: 'rival' }, bond: { glorbulon: 3 }, duel: 'glorbulon', toast: 'Glorbulon is a rival HOST now.' },
        'max happy: Next time, YOU cook for US.',
        'glorbulon shocked: A RIVAL HOST! THERE WILL BE NAPKINS!')),
    'glorbulon neutral: I HAD A KNOB IN MY HAT. THE SMALL LADY HAS IT NOW. SHE SAID PLEASE.',
    'bandit shocked: Guys? Minnie is at the Stove.');

  // ---- THE ENDING ----------------------------------------------------------
  // C24 is the same choice in both versions of 4-2-post. Then the router (STORY.endings, below) picks the ending.
  const c24 = choice('toast', 'say', 'What you say to Minnie',
    opt('dish', 'Minnie, what was the dish?', { add: { warmth: 1 }, toast: 'Minnie Mum will remember that. Warmly.' },
      'max neutral: Minnie, what was the dish? The one you never got to serve?',
      'minnie sad: Cheese on toast, dear. But it was going to be VERY good.'),
    opt('hungry', 'You were not greedy. You were HUNGRY.', { add: { warmth: 1 }, toast: 'Minnie Mum is trying very hard not to cry.' },
      'max love: You were not greedy, Minnie. You were HUNGRY. What for?',
      'minnie sad: Cheese on toast, dear. It was going to be VERY good.'),
    opt('knobs', 'Hand over the knobs, Minnie.', { toast: 'Minnie Mum handed them over. Politely.' },
      'max neutral: Hand over the knobs, Minnie.',
      'minnie sad: Of course, dear. I only wanted one cheese on toast that did not burn.'));
  scene('4-2-post',
    'minnie sad [show:knobs]: I have all five now. One little click, and nobody is ever burned again.',
    'encora sad [close]: Minnie. It was never your second that burned it. It was mine. I gave you two.',
    'encora sad: I should have said so thirty years ago. I am so sorry.',
    'minnie shocked: ...I thought I was greedy. All this time. I thought I had wanted too much.',
    'baron sad: I thought it was my fault, miss. For napping.',
    'minnie sad: Mr Dobbs? You kept your swan.',
    'max neutral [if:biscuit=pocket show:biscuit]: I kept your biscuit. I never ate it. I wanted to keep wanting.',
    c24);
  scene('4-2-post~gone',
    'minnie sad [show:knobs]: All five, dears. One little click, and nobody is ever burned again.',
    'baron sad: Miss Minnie. The fire was my fault. I was asleep in the coats.',
    'minnie shocked: Mr Dobbs? You kept your swan. ...No. It was me. I wanted too much.',
    'max neutral [if:biscuit=pocket show:biscuit]: I kept your biscuit, Minnie. I never ate it.',
    c24);
  scene('ending-second',
    'max neutral [show:toast]: Here. Your pan. Your toast. Your call.',
    'minnie shocked: Oh, no. No, I could not. It is bubbling. It is GOOD. That will do.',
    'nonna love: Little Minnie. Trust your nose.',
    'minnie shocked: It is perfect. I should stop. I should... Encora? One more second?',
    'encora love [close if:blessing!=count]: One, darling. Just the one. I counted.',
    'encora love [close if:blessing=count]: One, darling. Just the one. I counted. Somebody taught me.',
    'max shocked: IT\'S MAX! SHE PULLED IT AT MAX!',
    'minnie love: Oh. Oh, that is...',
    'minnie love: Might I have seconds?');
  scene('ending-second~oneplate',
    'minnie sad: I believe you, Encora. I do. I simply cannot be hungry yet.',
    'minnie neutral [show:knobs]: Five knobs. Back where they belong. Goodnight, dears.',
    'max neutral: Rosa. One more plate. By the door.',
    'rosa neutral: For who?',
    'max love: For whoever is outside in the cold, pretending they are fine.',
    'encora sad [close]: ...I know that one. I did it for thirty years.');
  scene('ending-regulars',
    'colette smug [pick if:cook.colette=more]: Long ago I gave you one word. "More." I meant it.',
    'colette smug [pick if:cook.colette=correct]: I once called your food "Correct". I have never been so moved.',
    'colette smug [pick if:cook.colette=fine]: I once called your food "Fine". I lied. I went home and cried.',
    'colette smug [pick if:cook.colette=brave]: I once called your food "Brave". It was on fire. I respected that.',
    'colette smug [pick if:cook.colette=absent]: I once called you "Absent". I have been waiting ever since.',
    'colette love [look:blouse]: My review. Ahem. "I finished it, I cried on it, I would like to live in it."',
    'mayor happy: I have signed a new law! I even read it! It says DINNER!',
    'mayor smug [pick if:pen=apron]: Max, your apron is still the law. I checked. I READ it.',
    'baron neutral [pick if:pen=string]: My lunchbox is still a protected building. I eat inside it now.',
    'bandit smug [if:glasses!=tell+glasses!=specs]: Ethel. I went through a ghost\'s trousers for you. Seeing glasses.',
    'ethel love [if:glasses=tell]: Gerald, dear. Shove up. You are sitting in my draught.',
    'ethel smug [if:glasses=specs]: I kept Baron\'s spectacles. Gerald, you have let yourself go. I love it.',
    'ethel love [close if:glasses!=tell+glasses!=specs]: ...Gerald. You are late.',
    'gerald love: Yes, dear. I am the late Gerald.',
    'loin shocked [show:boat]: HOLD! That jug! The chip! The spout! HAS IT BEEN THERE THE WHOLE TIME?',
    'max neutral [if:boat=tell]: I TOLD you. In the desert. I POINTED.',
    'encora happy: It has, sweetheart. Keep it. I find I have my hands full.',
    'loin love [if:boat=tin]: Then I shall quest for a free hand, madam. Thursdays?',
    'dennis neutral [if:dennis=watch]: Max, you may stop eating my soup now. I am doing it myself.',
    'dennis happy: I have licked the soup. It tastes like being asked.');
  scene('ending',
    'rosa neutral [look:evening]: Sit, everybody! Glorbulon, not on the moon. Max, who gets the first plate?',
    'brenda love [if:stool=velvet]: Two stools, Velvet. You brought your own cushion.',
    'scorchard happy [if:scorchard=rival]: After dinner, Cuchara. One fall.',
    'encora neutral: Oh, skip me, darling. I come second. It is in the job.',
    'max love [show:plate]: First plate. Chipped blue rim. It is yours.',
    'encora shocked: I do not get firsts.',
    'max love: You do here.',
    'encora love: ...It is cold, there is a goose in it, and it is the best thing I ever ate.',
    'bandit love [pick if:sign=crew]: The Night Shift is doing the dishes. All six. I left them a note this time.',
    'bandit smug [pick if:sign=photo]: I framed the selfie. It is over the till. Nobody look at it.',
    'max happy: So! WHO WANTS SECONDS?');
  // The other endings (choices.md section 5). Lines shared with the canon table scene are the same line, not a copy.
  const E = S.scenes.ending;
  scene('ending~oneplate', E[0], E[1], E[2], E[3], E[4], E[5], E[6], E[7],
    'baron neutral: There is somebody at the window. Small. Beige. Pretending to read the menu.',
    'minnie sad: Is that plate for anyone, dear?',
    'max love: Come in. It is getting cold, love.',
    'minnie love [close]: ...Might I have seconds? I never had firsts.');
  scene('ending~crash',
    'minnie neutral [show:stove]: Three. Two. One...',
    'encora shocked [look:apron close]: WAIT! Do not click! Sorry! Parking!',
    'brenda smug: Doris goes ANYWHERE. Even through a ceiling.',
    'max shocked: You came back! We did not even set you a plate!',
    'encora love [pick if:radio=cover]: You lied for me on the radio. Badly. I owed you one.',
    'encora love [pick if:stay=sit]: You sat with me and a goose. Nobody sits with me and a goose.',
    'encora love [pick if:windowseat=okay]: You asked if I was okay. I have been thinking about it for weeks.',
    'encora love [pick]: You kept choosing me, darling. Somebody had to choose you back.',
    'encora sad: Minnie, listen. The fire was never your second. It was mine. I gave you two.');
  scene('ending~late', E[0], E[1], E[2],
    'encora happy: Last plate! I come second, and today I came LAST. A personal best.',
    'max love [show:plate close]: Tomorrow, first plate. I am setting it now. Chipped blue rim.',
    ...E.slice(5)); // from the first plate on, with the Night Shift's or the selfie's line (C25)
  scene('ending~click',
    'minnie neutral [show:stove close]: Click.',
    'glorbulon sad: THE SUN IS LUKEWARM. IT IS LIKE A BATH SOMEBODY ELSE HAS USED.',
    'mayor neutral: My soup is beige. I said "that will do". I meant it. That is the scary part.',
    'encora sad [look:apron]: I am late. I am always second. This time I came last.',
    'encora sad: Minnie. Before you go. The fire was mine. I gave you two seconds.',
    'minnie shocked: Thirty years I turned the world down. For a second that was not even MINE?',
    'baron sad: And I thought it was my nap, miss. All this time.');
  scene('ending~lukewarm',
    'minnie sad [show:stove]: Then one notch back up. Just the one. I counted.',
    'max neutral: Medium. ...Okay. I can work with medium.',
    'rosa love: Sit. Eat. Tomorrow we turn it up one more.',
    'minnie love: Might I have... medium seconds?',
    'max love [close]: Medium seconds for EVERYBODY!');
  scene('ending~mums',
    'max love [show:plate]: Two plates. Chipped blue rims, both. Two firsts.',
    'encora love: Everything I do comes out twice. Finally, it is the right thing.',
    'minnie love: Mr Dobbs. Would you wait tables for me again? Across the road?',
    'baron love: Miss Minnie. I kept the swans folded for thirty years. Left wing down.',
    'nonna love: Forty-one chefs. And the best one opens at last.',
    'minnie happy [show:toast]: Cheese on toast. Opening night. ...One more second?',
    'encora love [close]: One, darling. Just the one. I will be at the window with a plate.');
  scene('ending~royale',
    'brenda smug: Hold it, buddy. First plate? We are RACING for it.',
    'scorchard angry: ONE FALL! FOR THE PLATE!',
    'glorbulon happy: I HAVE COOKED A MOON. IT IS STILL A LITTLE FROZEN IN THE MIDDLE.',
    'nonna angry: Needs salt. ALL of it needs salt.',
    'minnie neutral: I shall judge. "That will do" is a one. "Might I have seconds" is a ten.',
    'minnie love: ...Tens. Seconds for everybody. It is a tie, dears. Now eat.',
    'encora smug: And the first plate?',
    'minnie happy [close]: Goes to the goddess who comes second. Judge\'s ruling.');
  scene('stinger-honk',
    'bandit shocked: Guys. The geese have opened a restaurant.',
    'encora tipsy: I blessed them. They came out twice. Then twice again.',
    'max shocked: It is called HONK. There is a QUEUE.',
    'rosa neutral: ...Is it good?',
    'bandit sad [close]: It is SO good.');

  // ---- ENDLESS -------------------------------------------------------------
  scene('endless',
    'dj happy: um. so i said "free seconds" on the radio. the WHOLE galaxy radio.',
    'minnie neutral: The queue goes twice round Saturn, dear. I have given out little tickets.',
    'rosa shocked: When does this shift end?',
    'encora smug: I have blessed the clock! It ends when nobody is hungry!',
    'baron neutral: So, never.',
    'max love: One more second. Forever. LET\'S COOK!');

  // ---- ORDER AND TITLES ----------------------------------------------------
  S.titles = {
    intro: 'A Prayer in the Fridge', '0-0-post': 'Table for Two', '0-1-pre': 'The Free Biscuit', '0-1-post': 'The Window Seat', 'boss-0-in': 'All of the Menu', 'boss-0-down': 'A Second Stool', '0-2-post': 'Doris Goes Anywhere',
    '1-0-pre': 'Nobody Knows Me', '1-0-post': 'Dennis Orders Soup', '1-1-pre': '"Damp."', '1-1-post': 'The Backwards Burglar', 'boss-1-in': 'He Ate the Stage', 'boss-1-down': 'The Last Song', '1-2-post': 'A Very Wrong Number',
    '2-0-pre': 'Also Sun', '2-0-post': 'What a Handsome Jug', '2-1-pre': 'La Cuchara', '2-1-post': 'It Came with String', 'boss-2-in': 'You Are a Pepper', 'boss-2-down': 'Tag', '2-2-post': 'The Name on the Sign',
    '3-0-pre': 'Left Wing Down', '3-0-post': 'The Other Trousers', '3-1-pre': 'One Second. One.', '3-1-post': 'Baron Dobbs', 'boss-3-in': 'You Look Thin', 'boss-3-down': 'It Needed Salt', '3-2-post': 'Forty Lines Ringing',
    '4-0-pre': 'The Coat Check Lady', '4-0-post': 'I Gave Her Two', '4-1-pre': 'One Plate Too Many', '4-1-post': 'The Other Sandal', 'boss-4-in': 'Is It Vegetarian?', 'boss-4-down': 'Just Yourself', '4-2-post': 'One Little Click',
    'ending-second': 'Just the One', 'ending-regulars': 'The Late Gerald', ending: 'The First Plate', endless: 'Free Seconds',
  };
  S.order = Object.keys(S.titles);

  // ---- CHOICES HAVE CONSEQUENCES (MAX-123): the tables the rules in src/sim/plot.js read. Design: docs/story/choices.md ----
  // flags   every flag a condition may read besides the choice ids (a choice id is a flag whose value is the option picked)
  S.flags = {
    trust: { count: true, start: 0, max: 8 }, warmth: { count: true, start: 0, max: 8 }, geese: { count: true, start: 2, max: 16 },
    brenda: { values: ['ally', 'rival'] }, dj: { values: ['ally', 'rival'] }, scorchard: { values: ['ally', 'rival'] }, nonna: { values: ['ally', 'rival'] }, glorbulon: { values: ['ally', 'rival'] },
  };
  // cook    facts from the kitchen (save: story.cook). Values a condition may compare with, and what a fact adds to the flags
  S.cook = { minnie: [1], colette: ['more', 'correct', 'fine', 'brave', 'absent'] };
  S.cookEffects = { minnie: { add: { warmth: 1 } } };
  // when    'key~name' replaces 'key' when its condition holds
  S.when = { '4-1-post~gone': 'plate=none', '4-2-post~gone': 'plate=none', '4-0-pre~kept': 'pockets=inside|pockets=bandit' };
  // endings the router: the first that fits wins; the last always fits. '4-2-post' resolves to its variant by `when`
  S.endings = [
    { id: 'mums', secret: true, when: 'plate=two+biscuit=ate+swan=fold+warmth>=5', scenes: ['4-2-post', 'ending-second', 'ending-regulars', 'ending~mums'], title: "Mum's Kitchen", hint: 'A sign across the road, left wing down.' },
    { id: 'royale', secret: true, when: 'brenda=rival+dj=rival+scorchard=rival+nonna=rival+glorbulon=rival+plate!=none', scenes: ['4-2-post', 'ending-second', 'ending-regulars', 'ending~royale'], title: 'Rival Royale', hint: 'Five rematches at once.' },
    { id: 'seconds', when: 'plate!=none+warmth>=3', scenes: ['4-2-post', 'ending-second', 'ending-regulars', 'ending'], title: 'Who Wants Seconds?', hint: 'Everybody at one table.' },
    { id: 'oneplate', when: 'plate!=none', scenes: ['4-2-post', 'ending-second~oneplate', 'ending-regulars', 'ending~oneplate'], title: 'One Plate Too Many', hint: 'A plate by the door.' },
    { id: 'late', when: 'trust>=4', scenes: ['4-2-post', 'ending~crash', 'ending-second', 'ending-regulars', 'ending~late'], title: 'Fashionably Late', hint: 'She came back with nobody asking.' },
    { id: 'lukewarm', when: '', scenes: ['4-2-post', 'ending~click', 'ending~lukewarm'], title: 'Lukewarm', hint: 'One little click.', after: 'Somebody was missing from the table. Replay a chapter from the STORY screen.' },
  ];
  S.finale = S.endings.find((e) => e.id === 'seconds').scenes; // kept, so older code keeps working
  S.stingers = [{ id: 'honk', when: 'geese>=8', scene: 'stinger-honk', title: 'Honk', hint: 'How many geese is too many?' }];
  S.titles['ending~oneplate'] = 'A Plate by the Door'; S.titles['ending-second~oneplate'] = 'Not Hungry Yet'; S.titles['ending~crash'] = 'Parking'; S.titles['ending~late'] = 'The Last Plate';
  S.titles['ending~click'] = 'Click'; S.titles['ending~lukewarm'] = 'Medium Seconds'; S.titles['ending~mums'] = 'Opening Night'; S.titles['ending~royale'] = 'Judge\'s Ruling'; S.titles['stinger-honk'] = 'HONK';
  S.titles['4-1-post~gone'] = 'We Cook Anyway'; S.titles['4-2-post~gone'] = 'All Five, Dears'; S.titles['4-0-pre~kept'] = 'Little Tickets';
  // helpers  friends a choice sends to a boss fight (MAX-175). src/ui/helpers.js puts the perk into that boss shift and announces them.
  //          { id, when, world, shift, who, name, icon, desc, apply(mods) }   name at most 22, desc at most 70
  S.helpers = [
    { id: 'nightshift', when: 'sign=crew', world: 4, shift: 2, who: 'bandit', name: 'THE NIGHT SHIFT', icon: 'knife', desc: 'Six foxes in hairnets chop on your boards. They tip in noodles.', apply: (m) => { m.autoChop += 0.12; } },
  ];
  // duels   what a rival says after the rematch (MAX-132 builds the duels; until then a rival option folds straight back)
  S.duels = {
    brenda: { win: 'brenda shocked: Beat by a short-order kid! I LOVE it! Rematch, next world!', lose: 'brenda smug: Eat my dust, buddy. Then eat my hash browns.', skip: 'brenda happy: Chicken! Ha! Next world, then. Ten-four.' },
    dj: { win: 'dj happy: you dropped the beat. on purpose. respect.', lose: 'dj smug: and THAT is why they call it the drop.', skip: 'dj sad: soundcheck tomorrow, then. it is a date. a band date.' },
    scorchard: { win: 'scorchard love: THE BOY PINNED ME. WITH A SPATULA. I AM SO PROUD.', lose: 'scorchard smug: STILL CHAMPION! ...Of this kitchen. Of this one kitchen.', skip: 'scorchard happy: SAVE IT FOR THURSDAY!' },
    nonna: { win: 'nonna love: You beat Nonna. Nonna is so proud she could salt something.', lose: 'nonna smug: Needs salt. And practice. Mostly salt.', skip: 'nonna happy: Tomorrow, then. Bring an appetite.' },
    glorbulon: { win: 'glorbulon shocked: DEFEATED BY A SMALL HOST. I SHALL WRITE A THANK-YOU NOTE.', lose: 'glorbulon happy: I WIN. YOU MAY HAVE SECONDS OF MY VICTORY.', skip: 'glorbulon neutral: NEXT TIME. I WILL BRING THE MOON.' },
  };

  // ---- THE DARE: once, on the map after 1-2, Encora challenges the player to ONE MORE SECOND (src/ui/dare.js). One line each, at most 90 characters.
  S.dare = {
    ask: 'You, with the nerve! One egg, two yolks. First to flinch buys the gravy. Dare you?',
    win: 'Beaten! By a mortal! Twice! Keep that nerve, darling. Brenda is worse than I am.',
    lose: 'So close, darling! When my eyes go tiny, pull. Now go and burn something for me.',
    later: 'Wise. Cowardly, but wise. I will be on the title screen, looking expensive.',
  };

  // ---- BARKS ---------------------------------------------------------------
  S.barks = {
    max: {
      shiftstart: ['Doors open! Let\'s get loud!', 'Who is hungry? EVERYBODY!'],
      max: ['ONE MORE SECOND! Told you!', 'THAT is for Gran!', 'Right on the edge! YES!', 'Put my name on it! Gran\'s name!'],
      burnt: ['One second too greedy!', 'It was beautiful for a moment!', 'Okay. TWO more seconds was wrong.'],
      fire: ['That is not garnish!', 'Hot! HOT! Too MAX!'],
      combo: ['Do not blink! Keep serving!', 'We are FLYING!'],
      customer_lost: ['Wait! I had it! I nearly had it!', 'Come back! There will be seconds!'],
      taco_catch: ['TACO TIIIIIME!', 'Best day of my LIFE!'],
      maxready: ['I feel it. I feel it in my hat!'],
      maxstart: ['MAXIMUM MAX!', 'Turn it ALL the way up!'],
      boss_hit: ['Eat up! There is plenty!', 'That one had love in it!'],
      trick: ['I meant to do that! I MEANT to!'],
      hurry: ['Ten seconds? That is AGES!'],
      lose: ['Again! We were so close!', 'Gran burned her first hundred. Again!'],
      win: ['Who wants seconds?'],
    },
    rosa: {
      shiftstart: ['Hands washed? Then move.'],
      max: ['Now THAT is a plate.', 'From the top rope!', 'Good. Do not get proud. Get faster.'],
      burnt: ['We do not cry. We scrape.', 'The bin eats well today.'],
      fire: ['Fire! Walk fast, do not flap!', 'Who is watching that? Nobody? Great.'],
      extinguish: ['And stay out.'],
      combo: ['Tag me in!', 'That is teamwork. Write it down.'],
      customer_lost: ['He left hungry. That one hurts.'],
      wrong: ['Read the ticket, sweetheart.'],
      catch: ['Safe hands. Always.'],
      bump: ['Behind you means BEHIND YOU.'],
      taco_catch: ['Finally, a decent delivery!'],
      maxstart: ['La Cuchara is BACK!'],
      boss_warn: ['Feet! Move your feet!'],
      boss_hit: ['One more bite, big baby.'],
      lose: ['Drink water. Then we go again.'],
      win: ['I am proud. Do not make it weird.'],
    },
    baron: {
      shiftstart: ['I was resting my eyes. Both of them.'],
      max: ['Quite good. I may faint.', 'One is almost moved.', 'Exquisite. Wake me for the next.'],
      burnt: ['A touch on the volcanic side.', 'Shall we call it "rustic"?'],
      fire: ['I SMELL SMOKE! I am AWAKE!', 'Pardon me. We are ablaze.'],
      extinguish: ['Not this time, fire.'],
      combo: ['I appear to be hurrying.'],
      customer_lost: ['He took his hat. Oh, the shame.'],
      taco_in: ['An airborne taco, sir.'],
      taco_catch: ['The taco has been received.'],
      maxstart: ['Hold my moustache.'],
      boss_warn: ['Do step aside. Briskly.'],
      boss_hit: ['Another helping, madam or sir?'],
      lose: ['A nap, then revenge.'],
      win: ['Adequate! Forgive me. I mean SPLENDID.'],
    },
    bandit: {
      shiftstart: ['I have a key now. I used the window.'],
      max: ['That plate is a STEAL. Allegedly.', 'Clean job. No crumbs. No witnesses.', 'Better than a henhouse. High praise.'],
      burnt: ['I have eaten worse. Today.', 'I was never here. Neither was it.'],
      fire: ['It was like that when I got here!', 'Fire! I have an alibi!'],
      combo: ['The perfect heist. With plates.'],
      customer_lost: ['I will tail him with a sandwich.'],
      wrong: ['Wrong mark! Abort! Abort!'],
      catch: ['Yoink!', 'Finders keepers. Fine. Cookers.'],
      bump: ['That was your wallet. Joke. Check.'],
      trick: ['In through the window. My speciality.'],
      taco_in: ['Golden. Flying. Unguarded.'],
      taco_catch: ['Crime of the CENTURY!'],
      taco_miss: ['We never speak of this.'],
      maxstart: ['Nobody saw nothing! Go go GO!'],
      boss_hit: ['Stealing your hunger, pal.'],
      lose: ['Back to the plan. There is a plan?'],
      win: ['I put my share back in the till.'],
    },
    encora: {
      shiftstart: ['I bless this kitchen! Twice!', 'I am fine! Who moved the floor?'],
      max: ['ONE second! That is how it is done!', 'Oh, you DO listen!', 'Seconds, darling! They want SECONDS!', 'I felt that in my good knee!'],
      burnt: ['Ah. That was two seconds.', 'Never mind! You get a second chance!', 'It is not ruined. It is a factory second.'],
      fire: ['That was NOT a blessing!', 'Not again. Not on my watch. Watches.'],
      extinguish: ['My heroes! Hic!'],
      combo: ['And again! And AGAIN!', 'Encore, darlings, ENCORE!'],
      combobreak: ['Streaks end. Seconds do not.'],
      customer_lost: ['They will be back. I do second chances.'],
      wrong: ['I ordered that. Let us say I did.'],
      taco_in: ['Is that a taco, or am I sauced?'],
      taco_catch: ['I only asked for ONE taco!', 'TACO! The old gods are smiling!'],
      taco_miss: ['There were two. You missed both.'],
      // Her kitchen dare (MAX-089, src/ui/encora): she whispers at MAX, and answers what you did with it.
      dare: ['One more second...', 'Leave it. One more second.', 'Wait for my tiny pupils. Then grab.', 'Hold your nerve, darling. Just one more.'],
      dare_won: ['ONE more second! Double, darling!', 'You waited! I could kiss you twice!', 'THAT is how seconds are done!'],
      dare_burnt: ['That was two seconds. My fault.', 'Too long! It always comes out twice.', 'Ah. One second too greedy.'],
      dare_safe: ['Coward. Gorgeous coward.', 'Safe. How dull. I adore you anyway.', 'Next time. One more second.'],
      ignored: ['Hello? Goddess over here?', 'I am being ignored. Twice.', 'Nobody ever looks at the corner.'],
      sauced: ['Another gravy! For luck!', 'Whoo! Who moved the kitchen?', 'I am fine. We are BOTH fine.'],
      maxready: ['Psst. I left you a miracle. Use it.'],
      maxstart: ['Divine intervention! Mind the hem!'],
      boss_warn: ['Duck! Not the geese! YOU! Duck!'],
      boss_hit: ['Look at that little face! Feed it!'],
      gimmick: ['That was the room. Not me.'],
      hurry: ['Ten seconds left! My favourite kind!'],
      lose: ['Have a second chance. I have loads.', 'I fell out of heaven. Twice. Up you get.'],
      win: ['Again! Again! Again!'],
    },
    minnie: {
      shiftstart: ['I shall hold the extinguisher, dears.'],
      max: ['Goodness. May I have that one?', 'More than enough. How lovely.'],
      burnt: ['It happens, dear. I should know.'],
      fire: ['Breathe, dear. Then the red one.'],
      lose: ['That will do. Until tomorrow.'],
    },
    brenda: {
      max: ['HONK HONK! That is the stuff!', 'Ten-four, good flavour!'],
      combo: ['Pedal down, baby!'],
      fire: ['Smokey on the grill!'],
      lose: ['Flat tyre. Not a wreck. Roll on!'],
    },
    dj: {
      max: ['DROP IT! DROP IT! PLATE IT!', 'um. that was really beautiful.'],
      combo: ['That is a REMIX!'],
      taco_catch: ['THIS ONE GOES OUT TO THE TACO!'],
      lose: ['encore? please?'],
    },
    scorchard: {
      max: ['IT BURNS! FIVE STARS!', 'A WORTHY PAIN!'],
      fire: ['Not mine! I am nearly sure!'],
      burnt: ['Too hot for a DRAGON? Impressive!'],
      lose: ['Even dragons tap out. RISE!'],
    },
    nonna: {
      max: ['Fine. FINE! It is perfect!', 'Who taught you that? Me. Good.'],
      burnt: ['Scrape it. Nobody saw. I saw.'],
      customer_lost: ['He left THIN! Call him back!'],
      lose: ['Sit. Eat. Then cook again.'],
    },
    glorbulon: {
      max: ['I HAVE EATEN SUNS. THIS IS BETTER.', 'MAY I LICK THE PLATE? THE TABLE?'],
      burnt: ['I WILL EAT IT. WASTE NOT.'],
      combo: ['I AM CLAPPING WITH ALL MY GRAVITY.'],
      lose: ['TIME IS A CIRCLE. TRY AGAIN.'],
    },
  };
})();

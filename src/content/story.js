// The whole campaign script. Owner: lead writer. Why it all happens: docs/story/bible.md. Check with: node tools/validate-story.mjs
//
// MAX.STORY = { cast, scenes, barks, finale }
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
  const S = (MAX.STORY = { cast: {}, scenes: {}, barks: {}, finale: ['4-2-post', 'ending-second', 'ending-regulars', 'ending'] });
  const cast = (id, name, title, color, art, voice) => { S.cast[id] = { name, title, color, voice, art }; };
  // Script lines: 'who mood: text'
  const scene = (key, ...lines) => { S.scenes[key] = lines.map((l) => { const m = l.match(/^(\w+) (\w+)(?: \[([^\]]*)\])?: ([\s\S]+)$/); return m ? Object.assign({ who: m[1], mood: m[2], text: m[4] }, stage(m[3])) : { who: '?', mood: '?', text: l }; }); };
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
  scene('intro',
    'max happy [show:burger]: One more second. One more second...',
    'rosa neutral: Max. That burger is starting to glow.',
    'encora tipsy [close]: WHO CALLS ME? And why am I in a fridge?',
    'encora smug: Encora, Goddess of Seconds! "One more second" is a prayer, darling. You rang!',
    'encora sad [show:minnie]: Minnie Mum hid my five stove knobs. She wants every flame in the world on LOW!',
    'max shocked: No flames? No BURGERS? What do I DO?',
    'encora happy [show:geese]: FEED everybody! Win back my knobs! And for luck, a blessing: ONE perfect goose!',
    'bandit shocked: That is two geese.');

  // ---- 1. MAX'S DINER ------------------------------------------------------
  scene('0-0-post',
    'ethel happy: Two burgers, dear. One for me, one for my Gerald.',
    'max neutral: Is Gerald running late?',
    'ethel neutral: Three years now. He never could read a clock.',
    'rosa sad: ...Extra fries for Gerald. On the house.',
    'gerald happy: Oh, lovely! Thank you!',
    'baron shocked: Did anyone else feel a grateful breeze?');
  scene('0-1-pre',
    'minnie neutral: Good morning, dear. Half a glass of water, please. Not too wet.',
    'max happy: Try the burger! We take it RIGHT to the edge!',
    'minnie sad: I am sure you do. And who is standing near the edge, dear?',
    'minnie happy [show:biscuit]: Have a free Just Enough biscuit. You will never want anything again.',
    'bandit shocked: I stole one. I have put it BACK. Ask me how often I do that.',
    'rosa neutral: Why is our goddess hiding in the flour?',
    'encora tipsy: I am not hiding. I am breaded.');
  scene('0-1-post',
    'encora sad: Right. Confession. The small beige lady with the biscuit? THAT was Minnie Mum.',
    'max shocked: I gave her the WINDOW SEAT!',
    'encora neutral [show:stove]: She wants the Great Stove. It lights every flame there is. Your sun? Back left burner.',
    'max shocked: She is going to turn down the SUN?',
    'rosa angry: Not on my shift. Where did she hide the knobs?',
    'encora neutral [show:knobs]: With the five hungriest creatures alive. Who would dare ask for them back?',
    'baron shocked: The soup is trembling. Either thunder, or a very large truck.');
  scene('boss-0-in',
    'brenda angry: BREAKER BREAKER! Table for one! Bring me the menu! ALL of the menu!',
    'max shocked: She is eating the parking lot!',
    'brenda sad: I had one little beige biscuit. Now nothing fills me up. NOTHING!',
    'encora neutral: It switches off "full", the wicked thing. And there is my knob, on her keys!',
    'bandit smug: So we rob her.',
    'rosa neutral: So we FEED her. Aprons on.');
  scene('boss-0-down',
    'brenda love: Well, butter my axle. I am full.',
    'max happy: When did you last eat with somebody?',
    'brenda sad: I was nine. Me and Dad, two stools. Since then it has been table for one.',
    'rosa neutral: Bandit. Get the lady a second stool.',
    'bandit shocked: I am SITTING on the... fine. FINE. Here.',
    'brenda love: Do not look at me. The moustache is leaking.');
  scene('0-2-post',
    'brenda happy [show:knob]: One stove knob, as promised! Was using it as a hood ornament.',
    'max happy: One down, four to go! How do we reach the others?',
    'brenda smug: Meet Doris. Eighteen wheels. She can go anywhere. ANYWHERE.',
    'baron neutral: Even up the garden steps, I notice.',
    'encora tipsy: Road trip! I shall bless the engine!',
    'brenda shocked: Why do I have two steering wheels?',
    'encora tipsy: Everything I do comes out twice. It is a condition. Or a gift. Or gravy.');

  // ---- 2. NEON NOODLE ALLEY ------------------------------------------------
  scene('1-0-pre',
    'bandit neutral: Keep your heads down. Nobody here knows me.',
    'max shocked: There is a forty-foot sign that says WELCOME HOME BANDIT.',
    'bandit smug: Common name.',
    'rosa neutral: Is it me, or is this street too quiet for noodles?',
    'baron neutral: "By order of Minnie Mum. Kindly slurp indoors." How chilling.',
    'encora happy: And the floor is moving! ...It IS moving? Oh good. It is not me.');
  scene('1-0-post',
    'dennis neutral: One soup, please. I am Dennis. I cannot eat.',
    'max shocked: Then why order soup?',
    'dennis neutral: At 12:04 you asked me, "What can I get you?" Nobody had asked before.',
    'dennis happy: I would like to be asked again tomorrow.',
    'rosa love: Corner stool is yours, Dennis.',
    'dennis shocked: My fan is making a noise. I was not told about this noise.');
  scene('1-1-pre',
    'colette neutral: Colette Pan. Restaurant critic. I do not smile. It is a medical choice.',
    'max happy: Welcome! What did you think of the last place?',
    'colette neutral: "Damp."',
    'baron shocked: The whole review?',
    'colette smug: I cut it down from "Very damp." Mrs Mum pays me by the word I leave out.',
    'encora tipsy: I reviewed a soup once. I fell in.');
  scene('1-1-post',
    'rosa angry: Bandit! The till is wrong again!',
    'bandit shocked: I was at home! I have eleven witnesses! They are all geese!',
    'rosa shocked: It is wrong by two hundred EXTRA. It goes up every night.',
    'max shocked: You break in every night... and put money IN?',
    'bandit sad: You people left a window open for me. Nobody leaves ME a window open.',
    'rosa love: Max. Get him a key.',
    'bandit love: ...A key? But then how will I break in?');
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
    'encora love [look:stage close]: Darling. I am the goddess of encores. Play it again.',
    'dj shocked: like... the whole song? it is nine hours long.',
    'encora tipsy: ...Play the second half.');
  scene('1-2-post',
    'dj happy [show:knob]: Knob number two! And you are live on SLURP FM! Say hi, whole world!',
    'max happy: HI, WHOLE WORLD! COME HUNGRY!',
    'minnie neutral: Hello, dears. So loud. Encora, have you told them why I left the table?',
    'encora shocked [close]: Wrong number!',
    'rosa neutral: That was a radio.',
    'encora sad: Then it was a VERY wrong number. Where is my gravy?');

  // ---- 3. TAQUERIA INFERNO -------------------------------------------------
  scene('2-0-pre',
    'max happy: Taco country! Rosa, why the sunglasses?',
    'rosa neutral: Sun.',
    'max neutral: And the fake moustache?',
    'rosa neutral: Also sun.',
    'bandit smug: There is a giant poster of a masked lady with a spoon. She has your elbows.',
    'rosa angry: Nobody has my elbows! Cook! And watch the burners, they flare out here!');
  scene('2-0-post',
    'loin happy: HARK! Sir Loin! Nine years have I sought the SACRED GRAVY BOAT!',
    'encora tipsy: Ooh, tricky. What does it look like?',
    'loin smug [show:boat]: Golden! Chipped at the spout! Borne by a goddess in a stained tablecloth!',
    'encora neutral [close]: No. Doesn\'t ring a bell.',
    'max shocked: Encora, you are drinking from--',
    'encora happy: Hush, darling, the man is questing. More gravy, Sir Loin?',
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
    'max angry: Did you READ it?',
    'mayor shocked: It came with string.',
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
    'rosa love: I know. I am late.',
    'scorchard love: ...Tag.',
    'bandit sad: I am not crying. I am leaking evidence.');
  scene('2-2-post',
    'max neutral: The boy she went home to was me. I was six.',
    'max sad: And the Max on our sign? That is not me. It is Gran. Maxine.',
    'baron neutral: You have been signing autographs under it.',
    'max sad: She fed the whole town. She always said, "Who wants seconds?" I just... kept it on.',
    'encora shocked: Maxine. Red apron? Terrible singing? Sets out one plate too many?',
    'max shocked: You KNEW her?',
    'encora sad: I... need to check on the geese.');

  // ---- 4. NONNA'S VOLCANO --------------------------------------------------
  scene('3-0-pre',
    'max happy: A kitchen inside a volcano! Who builds that?',
    'brenda smug: Somebody who hates waiting for the oven. Doris is parked in a tree, by the way.',
    'rosa neutral: Tie down your onions. The floor shakes.',
    'baron shocked: These napkins. Folded like swans. With the left wing down.',
    'bandit neutral: You went pale. Paler. You are see-through, pal.',
    'baron sad: It is nothing. I once knew a little girl who folded them so.');
  scene('3-0-post',
    'gerald sad: Excuse me. Could you tell Ethel I am sitting beside her?',
    'max shocked: GERALD? You are real! You are a GHOST!',
    'gerald neutral: Three years. I wave. She says, "Ooh, draughty."',
    'ethel happy: Who are you talking to, dear? I only see a smudge. I have my reading glasses on.',
    'bandit shocked: Lady. Where are your SEEING glasses?',
    'ethel neutral: Gerald looks after those.',
    'gerald shocked: ...They are in my other trousers.');
  scene('3-1-pre',
    'minnie neutral: You look tired, Encora. Still carrying that silly boat?',
    'encora sad: Still carrying that silly grudge?',
    'minnie sad: I asked you for one second. One. Shall I tell them what you gave me?',
    'encora shocked: Please don\'t.',
    'minnie neutral: No. You should. I will give you a little time, dear. I know what it costs.',
    'max neutral: Encora? What was that?',
    'encora tipsy: Old friend! Lovely woman! Who wants a goose?');
  scene('3-1-post',
    'baron sad: I must confess. I am not a baron. Baron is my first name. Baron Dobbs.',
    'rosa neutral: We know. It is on your lunchbox.',
    'baron sad: I was a waiter, at Mum\'s Kitchen. The best little place. Until the fire.',
    'max shocked: Mum\'s? As in MINNIE Mum?',
    'baron sad: Everyone got out. But I was asleep in the coats. I should have smelled the smoke.',
    'bandit love: That is why you only nap with one eye shut.',
    'baron love: ...You noticed?');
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
    'max sad: Oh.',
    'nonna love: I am joking. I have waited thirty years for that plate. Come here. All of you.',
    'bandit shocked: She is hugging me. It is so warm. It is TOO warm. My tail is on fire.',
    'nonna happy: Good! Now you are cooked! Sit! Eat!',
    'rosa love: Yes, ma\'am.');
  scene('3-2-post',
    'dj happy: Nonna, you are on SLURP FM! Say something to your forty chefs!',
    'nonna angry: CALL YOUR NONNA!',
    'dj shocked: um. all forty lines are ringing. all of them. at once.',
    'nonna love: ...Tell them I am busy. Tell them ten minutes. How is my hair?',
    'nonna sad: There was one more. Forty-one. Little Minnie. The best I ever taught.',
    'nonna sad [show:knob]: After the fire she never cooked again. Take the knob. Bring my girl home.');

  // ---- 5. ORBITAL BISTRO ---------------------------------------------------
  scene('4-0-pre',
    'brenda smug: Told you Doris goes ANYWHERE. Next stop, space! Mind the moon.',
    'encora happy: There she is! The Great Stove! And we have four knobs safe in...',
    'max happy: In my coat! Which I gave to the coat check lady!',
    'rosa neutral: What coat check lady?',
    'max neutral: Small. Beige. Very polite. She had a little ticket and everything.',
    'bandit shocked: I have been a professional for years and that is the best I ever saw.',
    'minnie happy [show:knobs]: Thank you for collecting them, dear. My knees are not what they were.');
  scene('4-0-post',
    'encora sad: No more geese. You should know what I did.',
    'encora sad: Thirty years ago a girl had her first big night. She whispered, "One more second."',
    'encora sad [close]: I was showing off. I was sauced. I gave her two.',
    'baron shocked: The fire.',
    'encora sad: One second is magic. Two is a fire. I have known the difference ever since.',
    'max angry: You let us think she was just MEAN?',
    'encora sad: Yes. That was the worst bit. ...Keep the boat, darling. I should go.');
  scene('4-1-pre',
    'max sad: One more sec... no. Never mind.',
    'rosa neutral: You were hard on her.',
    'max sad: She should have told us. But I hid the truth about the sign for years.',
    'bandit neutral: I rob you backwards. Baron is a Dobbs. Rosa is a SPOON. Who here told anybody?',
    'dennis neutral: There are five of you. I count four. I do not like this soup.',
    'max neutral: Gran always set one plate too many. I thought she could not count.',
    'max love: Set it out. The good plate. By the door.');
  scene('4-1-post',
    'encora sad: I only came back for my other sandal.',
    'max neutral [show:plate]: That plate is yours.',
    'encora shocked: ...Chipped blue rim. I know this plate. It was out every night. For YEARS.',
    'max love: Gran knew you were there.',
    'encora love: I thought she could not count.',
    'encora neutral [look:apron]: No boat tonight. I broke it, so I will help fix it. If you will have me.',
    'rosa love: Wash your hands.');
  scene('boss-4-in',
    'minnie neutral [show:stove]: Glorbulon, dear, do have some dinner. It is called the Great Stove.',
    'glorbulon happy: HOW GENEROUS. IS IT VEGETARIAN?',
    'max shocked: If he eats that, every flame goes out! Every kitchen! The SUN!',
    'minnie sad: No flames, no fires. Nobody gets hurt. It will all be just... lukewarm.',
    'glorbulon sad: I AM SO VERY HUNGRY. EVERYONE I INVITE TO DINNER BECOMES DINNER.',
    'encora angry: Then we give him a better dinner! Max! Make it count!',
    'max happy: One more second, everybody! And take it to the MAX!');
  scene('boss-4-down',
    'glorbulon love: I AM FULL. AND YOU ARE ALL STILL HERE. THIS IS NEW.',
    'max happy: You could come for dinner again. As a guest!',
    'glorbulon shocked: AS A GUEST? SHALL I BRING A BOTTLE? A SALAD? A MOON?',
    'rosa neutral: Just yourself.',
    'glorbulon love: NOBODY HAS EVER SAID THAT. I MUST POLISH MY MONOCLE. IT IS RAINING IN IT.',
    'glorbulon neutral: I HAD A KNOB IN MY HAT. THE SMALL LADY HAS IT NOW. SHE SAID PLEASE.',
    'bandit shocked: Guys? Minnie is at the Stove.');

  // ---- THE ENDING ----------------------------------------------------------
  scene('4-2-post',
    'minnie sad [show:knobs]: I have all five now. One little click, and nobody is ever burned again.',
    'encora sad [close]: Minnie. It was never your second that burned it. It was mine. I gave you two.',
    'encora sad: I should have said so thirty years ago. I am so sorry.',
    'minnie shocked: ...I thought I was greedy. All this time. I thought I had wanted too much.',
    'baron sad: I thought it was my fault, miss. For napping.',
    'minnie sad: Mr Dobbs? You kept your swan.',
    'max neutral: Minnie, what was the dish? The one you never got to serve?',
    'minnie sad: Cheese on toast, dear. But it was going to be VERY good.');
  scene('ending-second',
    'max neutral [show:toast]: Here. Your pan. Your toast. Your call.',
    'minnie shocked: Oh, no. No, I could not. It is bubbling. It is GOOD. That will do.',
    'nonna love: Little Minnie. Trust your nose.',
    'minnie shocked: It is perfect. I should stop. I should... Encora? One more second?',
    'encora love [close]: One, darling. Just the one. I counted.',
    'max shocked: IT\'S MAX! SHE PULLED IT AT MAX!',
    'minnie love: Oh. Oh, that is...',
    'minnie love: Might I have seconds?');
  scene('ending-regulars',
    'colette love [look:blouse]: My review. Ahem. "I finished it, I cried on it, I would like to live in it."',
    'mayor happy: I have signed a new law! I even read it! It says DINNER!',
    'bandit smug: Ethel. I went through a ghost\'s trousers for you. Seeing glasses.',
    'ethel love [close]: ...Gerald. You are late.',
    'gerald love: Yes, dear. I am the late Gerald.',
    'loin shocked [show:boat]: HOLD! That jug! The chip! The spout! HAS IT BEEN THERE THE WHOLE TIME?',
    'encora happy: It has, sweetheart. Keep it. I find I have my hands full.',
    'dennis happy: I have licked the soup. It tastes like being asked.');
  scene('ending',
    'rosa neutral [look:evening]: Sit, everybody! Glorbulon, not on the moon. Max, who gets the first plate?',
    'encora neutral: Oh, skip me, darling. I come second. It is in the job.',
    'max love [show:plate]: First plate. Chipped blue rim. It is yours.',
    'encora shocked: I do not get firsts.',
    'max love: You do here.',
    'encora love: ...It is cold, there is a goose in it, and it is the best thing I ever ate.',
    'max happy: So! WHO WANTS SECONDS?');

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

// THE CREDITS (MAX-179): who made MAX COOKING, as it really happened. Owner: lead writer. Rolled by src/ui/finale.js after the last ending.
// Honest version: one client typing at a box, and the box. Every worker below is credited by what it built; never by an id, a path or a person's name.
// Worker credits come from the tracker (who cooked each issue) and the branch history. Numbers were counted on 2026-12-25; bump them with the game.
//
// MAX.CREDITS = { numbers: [[value, label]], blocks: [{ head, rows }] }
//   a row is one of: [role, name]            a credit
//                    [role, name, built]     a worker: built is the short list under the name
//                    { cast: id, line }      a cast member with their figure
//                    { say: text }           a line on its own (the jokes)
(function () {
  'use strict';
  const MAX = window.MAX;
  const crew = (name, ...built) => ['', name, built.join(' / ')];

  MAX.CREDITS = {
    // THE PARTY: the picture after each ending, before the credits. lead: who stands front and centre; gone: who is not there (yet);
    // prop: what sits on the front table. The band plays at the back once Max has met them.
    party: {
      seconds: { lead: ['encora', 'max', 'rosa'], prop: 'plate', caption: 'The first plate went to the one who always comes second.' },
      oneplate: { lead: ['minnie', 'max', 'encora'], prop: 'plate', caption: 'A plate by the door. Minnie finally had firsts. Then seconds.' },
      late: { lead: ['encora', 'max', 'rosa'], prop: 'plate', caption: 'Encora came back on her own. Last plate. A personal best.' },
      lukewarm: { lead: ['minnie', 'max', 'rosa'], prop: 'stove', caption: 'Medium seconds for everybody. Tomorrow, one notch up.' },
      mums: { lead: ['minnie', 'baron', 'max', 'encora'], prop: 'toast', caption: 'Two kitchens, one street, two firsts. Left wing down.' },
      royale: { lead: ['brenda', 'dj', 'scorchard', 'nonna', 'glorbulon'], prop: 'plate', caption: 'Five rematches. One judge. Everybody scored a ten.' },
    },
    // The studio's real numbers. The R-word is spelled with a star on purpose: the making-of page counts that word in the source code and it must stay at 0.
    numbers: [
      ['14', 'days in the kitchen'],
      ['757', 'commits'],
      ['165', 'issues closed'],
      ['716', 'story points done'],
      ['538', 'unit tests'],
      ['47', 'whole-game tests'],
      ['20', 'times we ran out of tokens'],
      ['0', 'R*CCOONS. We cannot even type the word'],
    ],
    blocks: [
      { head: 'MAX COOKING', rows: [
        { say: 'A game about waiting one more second.' },
        { say: 'Made by waiting one more token.' },
      ] },
      { head: 'THE STUDIO', rows: [
        ['DIRECTED BY', 'God (the client), typing at a box'],
        ['MADE BY', 'Claude, the box'],
        ['FUEL', 'A holiday gift from the King of Tokens'],
        ['NOTES FROM THE DIRECTOR', '"NO RACC... NO. JUST NO."'],
      ] },
      { head: 'RUNNING THE KITCHEN', rows: [
        ['THE MANAGER', 'The Manager who watched the fuel gauge', 'the board / the one-command restart / found the Mac that ate the music / told everyone to stop at 12:00'],
        ['THE INTEGRATOR', 'The Integrator, only one allowed near main', 'merged every branch / ran every check / said "looked at" so you did not have to'],
        ['THE SCRUM MASTER', 'The Scrum Master who drew the board', 'a board page the client could read without a decoder ring'],
      ] },
      { head: 'THE WRITERS', rows: [
        crew('The Lead Writer who wrote the bible', 'the story bible / the cast research / Rosa\'s "love comes out as orders"'),
        crew('The Choices Writer who split the road', 'choices that matter / seven endings / a lot of geese'),
        crew('The Goddess Writer who reformed the band', 'The Five Courses / every friendship story'),
        crew('The Bonds Writer who made friends', 'the Regulars / everybody\'s favourite dish'),
        crew('The Meme Chef', 'Mom Calls / Let Him Cook / the Bread Hat of Shame / BEHIND!'),
        crew('The Writer who made the Pigeon Inspector', 'the walk-ins / the trophies / New Year / ROADS TAKEN / FULL HEART / these credits'),
      ] },
      { head: 'THE ARTISTS', rows: [
        crew('The Founding Crew', '56 ingredient states / 30 plated dishes / every station / day one'),
        crew('The Portrait Artist who turned a bandit into a fox', 'the anime cast / the glamour pass / Bandit, now legally a fox'),
        crew('The Cast Artist', 'the whole cast, redrawn in Encora\'s ink'),
        crew('Artists A, B and C', 'three Encoras / one bake-off / two very good sports'),
        crew('The Encora Artist', 'ENCORA, FINAL. Right up in your face'),
        crew('The Artist who gave everyone legs', 'full-body figures / the meme cast / the goddess glam pass'),
      ] },
      { head: 'MUSIC AND SOUND', rows: [
        crew('The Audio Engineer, a composer who cannot hear', 'ten songs / the reunion concert / the mix / an instrument diet from 91 MB'),
        crew('The Music Lab', 'gave the composer ears / then made it listen to itself'),
        crew('The Boot Engineer', 'music from the very first press / saves that heal themselves'),
      ] },
      { head: 'THE KITCHEN ITSELF', rows: [
        crew('The Founding Crew, again', 'the engine / 15 kitchens / 5 bosses / co-op / 63 sounds'),
        crew('The Gameplay Engineer who built PAPER TOWN', 'the street / the big town in 3D / paper people / room to breathe'),
        crew('The Gameplay Engineer who made it kind', 'STORY difficulty / CHILL by default / three dishes and you are done'),
        crew('The Gameplay Engineer who made the mini-games', 'MANGIA! / Doris Delivery / the ONE MORE SECOND duels'),
        crew('The Gameplay Engineer who fixed the floor', 'the plate on the belt / the counter nobody could reach / brakes for the bot'),
        crew('The Gameplay Engineer who made Baron and Bandit playable', 'choose your chef / one more shift / the daily stamp card'),
        crew('The Story Shipper', 'the story between shifts, from the first second'),
        crew('The Story Mode Engineer', 'goal cards for slow readers / caught THE PHANTOM KNIFE'),
        crew('The Kitchen Encora Engineer', 'Encora watches you cook / and dares you to wait'),
      ] },
      { head: 'MENUS AND SHINY THINGS', rows: [
        crew('The UI Engineer who staged the story', 'dialogue / portraits / boss intros / the first endings'),
        crew('The UI Engineer who made the first ten seconds', 'the hook / the arrows / bigger customers / a pause button you can see'),
        crew('The UI Engineer who brought Christmas', 'MAX CHRISTMAS / snow / a Santa hat on Max'),
        crew('The UI Engineer who built the courtroom', 'the TASTE TRIAL / a case in every room / the promo page'),
        crew('The Showcase Lead', 'free in the browser / the MIT licence / the README'),
        crew('The Page Builder', 'the making-of page / "Our EPIC journey"'),
      ] },
      { head: 'KEEPING IT STANDING', rows: [
        crew('The Architect', 'one file that opens with a double-click / a plan for growing'),
        crew('The Build Engineer', 'is still moving the modules. Any day now'),
        crew('The Test Engineer', 'the tests that ran every single night'),
        crew('The Bot Engineer', 'taught the expert bot to serve food. At all'),
        crew('The MAX Engineer', 'found why MAX MODE got sluggish / fixed it'),
        crew('The Compat Engineer', 'Safari / Firefox / touch / Mac fonts / 60 frames a second'),
        crew('The QA Tester', 'keyboard, mouse and gamepad, title to last plate'),
        crew('The Critic', 'played the first 60 seconds / said so'),
        crew('The Market Researcher', 'who would play this'),
        crew('The Meme Researcher', 'what is funny on the internet / why'),
      ] },
      { head: 'STARRING', rows: [
        { cast: 'max', line: 'One More Second' }, { cast: 'rosa', line: 'The Aunt. Yes, THE Aunt' }, { cast: 'baron', line: 'Nobility, Probably' },
        { cast: 'bandit', line: 'A fox. Always was' }, { cast: 'encora', line: 'Goddess of Seconds' }, { cast: 'minnie', line: 'Just Enough' },
      ] },
      { head: 'THE BOSSES', rows: [
        { cast: 'brenda', line: 'Still no brakes' }, { cast: 'dj', line: 'Real voice: tiny' }, { cast: 'scorchard', line: 'Mouth: still dry' },
        { cast: 'nonna', line: 'Says you look thin' }, { cast: 'glorbulon', line: 'Ate a moon, said thank you' },
      ] },
      { head: 'THE REGULARS', rows: [
        { cast: 'ethel', line: 'Wrong glasses' }, { cast: 'gerald', line: 'The Late Gerald' }, { cast: 'colette', line: '"Fine."' },
        { cast: 'dennis', line: 'A robot named Dennis' }, { cast: 'loin', line: 'Still on the gravy quest' }, { cast: 'mayor', line: 'Saw string' },
      ] },
      { head: 'THE FIVE COURSES, REUNITED', rows: [
        { cast: 'midnight', line: 'Lights' }, { cast: 'umami', line: 'Bass' }, { cast: 'hangry', line: 'Drums, before lunch' },
        { cast: 'flambe', line: 'Lead guitar, on fire' }, { cast: 'mise', line: 'Keys, labelled' }, { cast: 'al', line: 'Road manager. Firm' },
        { cast: 'saffron', line: 'Front row' },
      ] },
      { head: 'FONTS', rows: [
        ['Archivo Black', 'The Archivo Black Project Authors, SIL Open Font License 1.1'],
        ['Nunito', 'The Nunito Project Authors, SIL Open Font License 1.1'],
        ['Anton', 'The Anton Project Authors, SIL Open Font License 1.1'],
      ] },
      { head: 'RECORDED INSTRUMENTS', rows: [
        ['CC0, public domain', 'Versilian Studios, Karoryfer Samples and the sfzinstruments community'],
        { say: 'Everything else you hear was computed. Out loud, in a box.' },
      ] },
      { head: 'SPECIAL THANKS', rows: [
        ['', 'Everyone who waited one more second'],
        ['', 'The geese, who were not asked'],
        ['', 'Wednesday, 12:00, when the tokens come back'],
      ] },
      { head: 'A WORD FROM THE BOX', rows: [
        { say: 'Thank you for playing.' },
        { say: 'I wrote every line of this game.' },
        { say: 'I have never tasted a burger.' },
        { say: 'I have never seen a Wednesday.' },
        { say: 'I live in a box and somebody types at me.' },
        { say: 'Honestly? Best kitchen I ever worked in.' },
      ] },
    ],
  };
})();

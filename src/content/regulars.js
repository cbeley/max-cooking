// The regulars, wave 1 (MAX-042): who they are, where they first turn up, and what they say. Behaviour lives in src/sim/regulars.js.
// Every joke must land for somebody who has never seen the meme it comes from. Original lines only: no real people, brands or catchphrases.
// world: the first kitchen (0 = Max's Diner) where they may walk in. shift: the first shift there. tag: the stamp on their order bubble.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  MAX.REGULARS = {
    pam: {
      name: 'Pam', world: 0, shift: 0, tag: 'FOLLOW-UP',
      how: 'Serve her before the sticky notes pile up.',
      order: ['Circling back on my lunch.', 'Quick one! Per my calendar, I am hungry.', 'Just looping you in on my order.'],
      notes: ['JUST FOLLOWING UP!', 'PER MY LAST ORDER...'],
      fast: ['Great. Moving this to done.', 'Love that for us. Closing the ticket.'],
      late: ['Thanks. Noted. For the record.', 'Received. Eventually.'],
      angry: ['Per my last order, I have left.'],
    },
    wendell: {
      name: 'Well-Done Wendell', world: 0, shift: 1, tag: 'WELL DONE',
      how: 'Wants it cooked as far as it goes: MAX. GOOD is "still mooing".',
      order: ['If I can still see pink, we are not done.', 'Cook it until it has a pension.', 'Well done. Then a bit more. Then stop.'],
      max: ['NOW we are talking. That is COOKED.', 'Crunchy! Like a proper adult!'],
      perfect: ['Hm. Acceptable. Bit shy.'],
      good: ['Is it... still blinking?', 'I asked for dinner, not a pet.'],
      angry: ['You have ruined the debate.'],
    },
    rita: {
      name: 'Rare Rita', world: 0, shift: 1, tag: 'RARE',
      how: 'Wants it barely touched: pull it at GOOD. MAX is "performance art".',
      order: ['Show it a flame, then let it dream.', 'Just wave it past the stove, darling.', 'Rare. Like a good opinion.'],
      good: ['Barely touched. Exquisite.', 'Still dreaming. Perfect.'],
      perfect: ['Mm. A little brave, but fine.'],
      max: ['This is performance art, not dinner.', 'You cooked the DREAM out of it!'],
      angry: ['You have ruined the debate.'],
    },
    debate: {
      // Wendell and Rita, one order between them.
      order: [['WELL DONE!', 'RARE!'], ['Cremate it.', 'Kiss it with fire.'], ['CRUNCHY!', 'DREAMY!']],
      perfect: ['...Fine. It is nice.', '...I suppose it is nice.'],
      good: ['RARE WINS!'], max: ['WELL DONE WINS!'],
      tag: 'SPLIT IT?', how: 'Share an order: PERFECT keeps both happy. Anything else picks a side.',
    },
    fred: {
      name: 'Totally Fine Fred', world: 0, shift: 1, tag: 'CALM',
      how: 'Never minds a fire. Tips more for every station that is burning.',
      order: ['Lovely weather. A little warm.', 'No rush. I love it here.', 'What a cosy little place.'],
      fire: ['Ah. Ambience.', 'Is it me, or is it toasty?', 'Love the lighting.', 'Very warm welcome. Literally.', 'Everything is fine.'],
      happy: ['Great service. Very warm.', 'Ten out of ten. Smoky.'],
      angry: ['I have to go. My eyebrows are leaving.'],
    },
    chad: {
      name: 'Chart Chad', world: 1, shift: 0, tag: 'TIP CHART',
      how: 'His tip rides a live chart. Serve when it is green and high.',
      order: ["I'm going long on your priciest dish.", 'Big position on the fanciest thing. Go.', 'Whatever costs most. For the chart.'],
      peak: ['TO THE MOON! Well, the ceiling.', 'BUY HIGH! That is the saying, right?', 'Green candles! GREEN CANDLES!'],
      dip: ['I sold at the bottom. I always sell at the bottom.', 'This is fine. This is a dip. A dip is a sauce.'],
      max: ['THE CHART WENT VERTICAL! CALL MY ACCOUNTANT!'],
      angry: ['Down bad. And hungry.'],
    },
    blogger: {
      name: 'The Recipe Blogger', world: 1, shift: 0, tag: 'STORY TIME',
      how: 'Tells her life story first. Listen for a big tip, or press ACTION at the pass to JUMP TO RECIPE.',
      story: [
        'It all started in the summer of my grandmother\'s second garden...',
        'Before I order, let me tell you about my aunt\'s windowsill...',
        'This dish reminds me of a rainy Tuesday. There were eleven spoons...',
        'As a mother of three sourdough starters, I always say...',
        'First, a word from my sponsor: me. I am also hungry...',
      ],
      skip: ['You did not even read my introduction!'],
      happy: ['Five stars. I will write 2,000 words about this.', 'Bookmarked. Pinned. Framed.'],
      max: ['I FEEL A SEQUEL COMING ON!'],
      angry: ['I will be writing about this. At length.'],
    },
    annie: {
      name: 'Any% Annie', world: 1, shift: 1, tag: 'SPEEDRUN',
      how: 'Little patience. Beat her split timer for a PERSONAL BEST.',
      order: ['Any percent. Do not let me finish a sente-', 'GO GO GO. That was my order.', 'Timer started. No pressure. Lots of pressure.'],
      pb: ['NEW PERSONAL BEST. It is sweat, not tears.', 'WORLD RECORD! (in this booth)', 'FRAME PERFECT!'],
      slow: ['Run is dead. Eating anyway.', 'Split missed. Still delicious.'],
      angry: ['Run reset. Please compose yourself.'],
    },
    gary: {
      name: 'Gains Gary', world: 2, shift: 0, tag: 'SET',
      how: 'Orders the same dish again and again: a full set. Finish it for a big cheer.',
      order: ['Heavy plate, friend!', 'Time for a set! Same again, three times!', 'Feed the gains, chef!'],
      rep: ['REP {n}! AGAIN!', 'ONE MORE! YOU GOT THIS!', 'FEEL THE BURN! (not literally)'],
      done: ['SET COMPLETE! YOU ARE A LEGEND!', 'NEW PB! HIGH FIVE THE OVEN!'],
      angry: ['I will do the last one myself. Sadly.'],
    },
    inspector: {
      name: 'Inspector Pennywhistle', world: 2, shift: 0, tag: 'INSPECTION',
      how: 'Writes down every fire and every bit of food on the floor while she waits. A clean kitchen pays.',
      order: ['Inspection! Carry on as if I am not here.', 'Do not mind me. Or my clipboard.', 'Routine visit. Very routine. Very visit.'],
      strike: ['*scribble*', 'Noted.', 'Hm.', 'Is that a fire?'],
      clean: ['SPOTLESS. Gold star.', 'Exemplary. I am almost disappointed.'],
      ok: ['Passable. Barely.'],
      dirty: ['I have seen enough. And smelled it.'],
    },
    purist: {
      name: 'The Purist', world: 3, shift: 0, tag: 'NO TRICKS',
      how: 'Only the classic, placed by hand. Thrown plates are "not a frisbee".',
      order: ['The classic, please. Page one.', 'By the book. No tricks. No flair.', 'The original recipe. Nothing new.'],
      hand: ['Correct.', 'As it was written.', 'Finally, someone who is not a monster.'],
      thrown: ['Food is not a frisbee.', 'Did that plate just FLY?'],
      max: ['...I will allow it.'],
      angry: ['I need to lie down. In a classic way.'],
    },
    judge: {
      name: 'The Tasteburst Judge', world: 3, shift: 1, tag: 'JUDGING',
      how: 'Serve MAX for a TASTEBURST. Anything less gets a speech.',
      order: ['Impress me. I dare you.', 'My tongue has judged a thousand dishes.', 'Begin. The judging has begun.'],
      burst: ['THIS BROTH CONTAINS A SUNRISE!', 'I SEE A MOUNTAIN. THE MOUNTAIN IS CRYING!', 'MY TASTEBUDS HAVE LEFT ORBIT!', 'I AM ONE WITH THE SAUCE!'],
      perfect: ['Hm. A good story. No ending.'],
      good: ['It lacks... a story. And salt. Mostly salt.'],
      angry: ['Judgement: absent. Like my lunch.'],
    },
    cat: {
      name: 'Counter Cat', world: 0, shift: 1,
      how: 'Sits on a counter and stares at you. Take the thing, SHOO her with ACTION, or hand her food to make a friend.',
      arrive: ['Mrrp.', 'Mrrp?'], push: ['*bonk*', '*pat pat... bonk*'], shoo: ['MRRP?!', 'Hmph.'], bribe: ['MRRRP!', 'purrrrr'], bored: ['The cat allows it.'],
      card: 'THE CAT HAS REVIEWED THE FOOD: UNIMPRESSED, WILL RETURN.',
    },
  };
  // Meme events, wave 1 (MAX-043). Mom is anybody's mum: warm, worried, never a punchline.
  MAX.MEME_LINES = {
    momSays: ['Did you eat? You never eat.', 'Are you wearing a jacket? Kitchens get cold.', 'I sent you a recipe. Twice. Did you get it?', 'Your cousin got promoted. Anyway! Love you!', 'Are you being careful with the knives?', 'Just calling. No reason. Love you. Eat something.'],
    momText: ['MOM: call me back. Love you. Eat.', 'MOM: (voicemail, 4 minutes long)'],
    momAsk: ['Is that your mother?', 'You should get that. It might be your mum.', 'That phone sounds worried.'],
    hatOn: ['You are wearing a hat now.', 'Bread hat. It suits you.', 'That was not their order. Enjoy the hat.', 'Crowned. With toast.'],
    hatOff: ['Hat off! Redemption!', 'The bread has forgiven you.'],
  };
  // The order they are introduced in, world by world (also the order the codex lists them).
  MAX.REGULAR_IDS = ['pam', 'wendell', 'rita', 'fred', 'chad', 'blogger', 'annie', 'gary', 'inspector', 'purist', 'judge'];
})();

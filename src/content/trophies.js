// TROPHIES (MAX-029): the shelf of silly achievements. Words only; when each one is earned is decided in src/ui/trophies.js.
// name: the title on the shelf (a meme wink is welcome here, never required). how: the plain rule, so nobody has to guess.
// joke: the line underneath once it is earned. Names at most 26 characters, how at most 56, jokes at most 60.
// The rule for every joke: it celebrates the player, even for a mistake (the Bread Hat), and lands for somebody who knows no meme.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const T = (id, name, icon, how, joke) => ({ id, name, icon, how, joke });
  MAX.TROPHIES = [
    // ---- Cooking well ----
    T('first', 'Clocked In', 'clock', 'Finish your first shift.', 'Your apron has seen things now.'),
    T('stars3', 'Ate. Left No Crumbs.', 'star', 'Get 3 stars on any shift.', 'The plates came back cleaner than they left.'),
    T('maxrun', 'Someone Cooked Here', 'max', 'Serve 5 MAX dishes in a row.', 'Police found a chalk outline of a perfect plate.'),
    T('max20', 'Nerves Of Cast Iron', 'thermo', 'Serve 20 MAX dishes in one shift.', 'One more second, every single time. Iconic.'),
    T('combo5', 'Five Alive', 'combo', 'Reach a x5 combo.', 'The multiplier has asked for a pay rise.'),
    T('clean', "Chef's Kiss", 'heart', 'Serve 8 or more with no wrong dish and nobody leaving.', 'Mwah. That is the whole review.'),
    T('maxmode', 'Press Q, Apologise Later', 'bolt', 'Use MAX MODE 3 times in one shift.', 'The Q key has asked for a holiday.'),
    // ---- Glorious chaos ----
    T('fine', 'This Is Fine', 'fire', 'Serve a dish while 3 stations are on fire.', 'The fire is part of the ambience now.'),
    T('smoke', 'Smoke Detective', 'extinguisher', 'Put out 5 fires in one shift.', 'The smoke alarm sent you a thank-you card.'),
    T('trick3', 'Nothing But Plate', 'throwArm', 'Land 3 trick shots in one shift.', 'The pass is a basketball hoop now. We all agreed.'),
    T('legday', 'Never Skip Leg Day', 'dash', 'Dash 40 times in one shift.', 'Your calves have their own fan club.'),
    T('taco', 'It Was Not Tuesday', 'star', 'Catch the golden taco.', 'It did not matter. It never matters.'),
    T('tacothrow', 'Taco Sniper', 'throw', 'Hit the golden taco with a throw.', 'The taco is honoured. And a little dizzy.'),
    T('bread', 'Bread Head', 'hand', 'Wear the Bread Hat of Shame.', 'Honestly? It suits you.'),
    // ---- The people ----
    T('mom', "Yes Mum, I'm Eating", 'heart', "Answer Mom's call in the middle of a shift.", 'She says you sound thin.'),
    T('letcook', 'Let It Cook', 'clock', 'Stand by food at MAX for 10 seconds in one shift.', 'Nobody in the room breathed. Worth it.'),
    T('cat', 'Cat Distribution', 'hand', 'Bribe Counter Cat with food.', 'She took payment and left. A true professional.'),
    T('walkins', 'People Person', 'heart', 'Hear 10 different walk-ins talk.', 'Everybody has a story. Most are about lunch.'),
    T('bday', 'Many Happy Returns', 'star', 'Serve the birthday customer.', 'They are 40. Again. They are always 40.'),
    T('pigeon', 'Pigeon Approved', 'book', 'Serve 3 dishes while the pigeon inspects.', 'Coo. (That is five stars in pigeon.)'),
    T('judge', 'Tasteburst!', 'star', 'Have a dish tasted by Saffron Sparkle.', 'Her coat exploded into croissants. Great sign.'),
    T('twist', 'Plot Twist', 'gear', 'Finish a shift with a TWIST! card in it.', 'Did not see that coming. (It was on a card.)'),
    // ---- Two chefs ----
    T('duo', 'Two Chefs, One Kitchen', 'gamepad', 'Finish a shift with 2 players.', 'Nobody was blamed. Out loud.'),
    T('together', 'Still Together', 'heart', 'Finish a 2-player shift with no bumps.', 'Relationship status: well seasoned.'),
    T('heard', 'Heard, Chef!', 'sound', 'Make 10 clean BEHIND! passes in one shift.', 'Communication in a kitchen! Unheard of. Well. Heard.'),
    // ---- The long run ----
    T('boss', 'Bossed Around', 'boss', 'Beat a boss.', 'They came hungry. They left as friends.'),
    T('bosses', 'Five Course Meal', 'crown', 'Beat all five bosses.', 'Every boss is on your fridge now.'),
    T('crown', 'Bring Pain', 'crown', 'Earn a crown: 3 stars on MAX difficulty.', 'The crown is foil. The respect is real.'),
    T('platinum', 'Platinum Spatula', 'trophy', 'Get 3 stars on all 15 campaign shifts.', 'Nothing left to cook. Kidding. Cook it all again.'),
    T('endless', 'Hall Of Flame', 'fire', 'Reach wave 3 in an endless shift.', 'Your name is on the wall. In grease, but still.'),
    T('serve100', 'Meal Prep', 'plate', 'Serve 100 dishes in total.', 'Somebody has to wash all those. Not you.'),
    T('serve1000', 'Thousand Plate Club', 'plate', 'Serve 1,000 dishes in total.', 'The plates have started a support group.'),
    T('book10', 'Recipe Collector', 'book', 'Cook 10 different dishes.', 'Your cookbook is getting thick. Like gravy.'),
    T('book30', 'Every Single Recipe', 'book', 'Cook every dish in the game.', 'Your cookbook is just a picture of you now.'),
    T('newyear', 'Midnight Dish', 'clock', "Serve a dish in a COUNTDOWN SHIFT's last 10 seconds.", 'Resolution for next year: exactly that, again.'), // MAX NEW YEAR (MAX-174)
    T('swoon-umami', 'Booth Four, Table for Two', 'heart', "Watch Umami's full-heart scene.", 'Colette left a review. It was nearly a sentence.'), // FULL HEART (MAX-177)
    T('swoon-mise', 'Not on the List', 'heart', "Watch Mise's full-heart scene.", 'At 11:54 nothing was planned. It was perfect.'),
    T('midnight', 'Midnight Snack', 'clock', 'Finish a shift between midnight and 4 am.', 'Should you not be asleep? We will not tell.'),
  ];
})();

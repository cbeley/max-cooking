// Starts the game: imports every part, in the order the game has always loaded them. app.html loads this file in development;
// `npm run build` bundles it into one file. Parts that still hang themselves on window.MAX need this exact order (docs/ARCHITECTURE.md).
import './fonts.js'; // three embedded OFL fonts, first (MAX-075)
import '../core/save.js';
import '../core/save-copy.js'; // a second copy of the save in IndexedDB: file:// pages can lose localStorage (MAX-107)
import '../core/season.js'; // MAX CHRISTMAS: is it the season? (MAX-141)
import '../art/core.js';
import '../content/food.js';
import '../content/flavor.js';
import '../content/story.js';
import '../content/regulars.js';
import '../content/trophies.js'; // TROPHIES (MAX-029): names and jokes; rules in ui/trophies.js
import '../content/bonds.js';
import '../content/pantheon.js';
import '../content/credits.js'; // THE CREDITS (MAX-179), rolled by ui/finale.js
import '../content/hearts.js'; // FULL HEART scenes for the Five Courses and Saffron (MAX-177)
import '../art/foodA.js';
import '../art/foodB.js';
import '../art/dishes.js';
import '../art/stations.js';
import '../art/people.js';
import '../art/crew.js'; // Baron and Bandit in the kitchen, after people.js (MAX-085)
import '../art/portraits.js';
import '../art/encora/index.js'; // after portraits.js: adds the live Encora to the cast
import '../art/cast/rosa/index.js'; // and the rest of the live cast, the same way
import '../art/cast/max/index.js';
import '../art/cast/minnie/index.js';
import '../art/cast/colette/index.js';
import '../art/cast/bandit/index.js';
import '../art/cast/baron/index.js';
import '../art/cast/brenda/index.js';
import '../art/cast/dj/index.js';
import '../art/cast/scorchard/index.js';
import '../art/cast/nonna/index.js';
import '../art/cast/glorbulon/index.js';
import '../art/cast/ethel/index.js';
import '../art/cast/gerald/index.js';
import '../art/cast/dennis/index.js';
import '../art/cast/loin/index.js';
import '../art/cast/mayor/index.js';
import '../art/cast/saffron/index.js'; // Saffron Sparkle, the Tasteburst Judge (MAX-044)
import '../art/figures/index.js'; // full-body Encora and Minnie Mum for the kitchen and the town (MAX-072)
import '../art/courses/midnight/index.js'; // the Five Courses, the band (MAX-070)
import '../art/courses/umami/index.js';
import '../art/courses/hangry/index.js';
import '../art/courses/flambe/index.js';
import '../art/courses/mise/index.js';
import '../art/cast-memes.js';
import '../art/scenery.js';
import '../audio/audio.js';
import '../audio/music.js';
import '../sim/mods.js';
import '../sim/chefs.js'; // who each player cooks as, and their perks (MAX-085)
import '../sim/levels.js';
import './input.js';
import '../sim/daily.js'; // TODAY'S SPECIAL, the daily shift's rules (MAX-048)
import '../sim/goal.js'; // STORY's three dishes (MAX-144)
import '../sim/sim.js';
import '../sim/guide.js';
import '../sim/regulars.js';
import '../sim/events.js';
import '../sim/judge.js'; // the Tasteburst Judge (MAX-044), before twists.js which steps her
import '../sim/twists.js'; // TWIST! cards (MAX-044)
import '../sim/countdown.js'; // MAX NEW YEAR: the COUNTDOWN SHIFT (MAX-174)
import '../sim/happenings.js'; // walk-in chatter and happenings (MAX-029), after twists.js
import '../sim/plot.js'; // the branching story's rules (MAX-123)
import '../sim/boss.js';
import '../render/render.js';
import '../render/regulars.js';
import '../render/twists.js'; // TWIST! cards (MAX-044)
import '../render/judge.js'; // the Tasteburst Judge (MAX-044)
import '../render/happenings.js'; // walk-in bubbles, the birthday hat, the Pigeon Inspector (MAX-029)
import '../render/countdown.js'; // MAX NEW YEAR: the crowd counts down, fireworks for the midnight dish (MAX-174)
import '../render/fx.js';
import '../render/doze.js'; // a chef naps with a full MAX meter (MAX-124)
import '../content/upgrades.js';
import '../sim/bonds.js'; // after upgrades.js: registers the friends' perks
import '../ui/ui.js';
import '../ui/overworld3d/street.js'; // the map is FIVE STOVE STREET (MAX-126), drawn as PAPER TOWN; before story.js, which draws the goal on top of it
import '../ui/overworld3d/index.js'; // PAPER TOWN: the street in 3D (MAX-142); no WebGL, no town (MAX-189)
import '../ui/splash.js';
import '../ui/chefs.js'; // PICK YOUR CHEF (MAX-085)
import '../ui/choice.js'; // the tickets of a story choice (MAX-123)
import '../ui/vn.js';
import '../ui/story.js';
import '../ui/plates.js'; // STORY's three plates on the HUD (MAX-144)
import '../ui/onemore.js'; // JUST ONE MORE SHIFT: today's special, the next goal, instant retry (MAX-048)
import '../ui/encora/kitchen.js'; // Encora in the kitchen (MAX-089)
import '../ui/friends.js'; // after story.js: the Regulars (MAX-082)
import '../ui/endings.js'; // the ENDINGS shelf and chapter replay (MAX-123)
import '../ui/helpers.js'; // friends a choice sends to a boss fight (MAX-175)
import '../ui/roads.js'; // ROADS TAKEN: which branches you have seen, from the ENDINGS screen (MAX-175)
import '../ui/trophies.js'; // TROPHIES (MAX-029): unlock toasts and the shelf, after story.js
import '../ui/links.js'; // Settings: links to the making-of and promo pages, in a new tab (MAX-113)
import '../ui/padsound.js'; // gamepad players: how to get sound, while the browser keeps it off (MAX-073)
import '../ui/savefile.js'; // Settings: EXPORT SAVE and IMPORT SAVE, a save file as the last fallback (MAX-157)
import '../ui/fullscreen.js'; // FULL SCREEN button, the turn-your-phone cover, the home-screen manifest (MAX-196)
import '../ui/guests.js'; // Minnie and Colette order in the kitchen, and the story remembers (MAX-123)
import '../ui/dare.js';
import '../ui/trial/index.js'; // TASTE TRIAL: the courtroom comedy after a MISSING SPICE case in PAPER TOWN (MAX-173)
import '../ui/minis.js'; // mini-games between shifts (MAX-125)
import '../ui/visitors.js'; // Al Dente and Saffron stand about in the street (MAX-161)
import '../ui/swoon.js'; // FULL HEART: her scene after a shift, the keepsakes (MAX-177); after friends, trophies and visitors
import '../ui/showdown.js'; // the ONE MORE SECOND finishing move of each boss, and the rivals' rematches (MAX-132)
import '../ui/concert.js'; // THE ENCORE: the reunion concert after the ending, once the five Courses are met (MAX-071)
import '../ui/finale.js'; // THE FINALE (MAX-179): after the last ending, the credits and THE END, never the map
import '../ui/xmas/index.js'; // MAX CHRISTMAS: snow, Santa hats, festive barks, a holiday scene (MAX-141)
import '../ui/clip/index.js'; // CLIP IT: C saves the last 10 s of a shift and a share card (MAX-036)
import './bot.js';
import './touch.js'; // big-thumb touch play, only once a finger is used (MAX-076)
import './view.js'; // render resolution and frame pacing, used by boot.js
import './boot.js';
import '../modes/one-more-second/index.js'; // opened by ui/dare.js, or with ?mode=oms
import '../modes/doris-delivery/index.js'; // MAX-125, opened by ui/minis.js, or with ?mode=doris
import '../modes/mangia/index.js'; // MAX-125, opened by ui/minis.js, or with ?mode=mangia
import '../modes/showdown/index.js'; // MAX-132, the finishing move of a boss fight, opened by ui/showdown.js, or with ?mode=showdown
import '../modes/concert/index.js'; // MAX-071, the reunion concert, opened by ui/concert.js, or with ?mode=concert
import './build-tag.js';

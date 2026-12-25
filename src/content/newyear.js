// MAX NEW YEAR (MAX-174): the words. From 31 December to 2 January the cast's festive barks become New Year's resolutions (src/ui/xmas swaps
// them, never both at once), the title's sticker opens a short countdown scene, and the COUNTDOWN SHIFT's crowd counts down the last ten seconds.
// Same rules as src/content/xmas.js: barks at most 45 characters, scene lines at most 90, plain ASCII, moods from the usual eight.
// Every resolution is about food or the kitchen, and every one is broken within a shift. Teen-rated, no drinking jokes, no toasts with glasses.

/** barks[who][event]: added to MAX.STORY.barks[who][event] on New Year days, taken out again after. */
export const BARKS = {
  max: {
    shiftstart: ['Resolution: one more second. EVERY time.'],
    max: ['New year! Same MAX!', 'First MAX of the year! Frame it!'],
    burnt: ['Resolution broken. It is January 1st.'],
    maxstart: ['MAXIMUM NEW YEAR!'],
    win: ['Best first shift of the year!'],
  },
  rosa: {
    shiftstart: ['My resolution: fewer fires. Watch me.'],
    fire: ['One resolution gone. 364 days to go.'],
    max: ['Fine. That one goes in the new diary.'],
    win: ['Good start. Keep it up for 364 days.'],
  },
  baron: {
    shiftstart: ['I resolve to nap less. From tomorrow.'],
    max: ['Splendid. I resolve to eat that.'],
  },
  bandit: {
    shiftstart: ['Resolution: ask first. Then steal.'],
    catch: ['I asked first! Very quietly!'],
  },
  encora: {
    shiftstart: ['Ten resolutions! All of them are MORE!', 'New year, new me! Same hair. Bigger!'],
    max: ['THAT is my resolution! Exactly that!', 'Happy MAX Year, darling! Again!'],
    burnt: ['We resolve to forget that one.'],
    fire: ['Fireworks! Indoors! Brave choice!'],
    combo: ['Happy new combo, darlings!'],
    taco_catch: ['A golden taco! The year starts RICH!'],
    win: ['Happy MAX Year! Same time next year!'],
  },
  nonna: { max: ['My resolution: you eat more. Done.'] },
  glorbulon: { max: ['ON MY PLANET A YEAR IS NINE MINUTES.'] },
  dj: { combo: ['THREE! TWO! ONE! DROP THE BEET!'] },
};

/** The countdown scene: 'who mood: text', like the story's scripts. No props: everybody already wears a party hat. */
export const SCENE = {
  key: 'newyear', title: 'Happy MAX Year!', place: 'Max\'s Diner, New Year\'s Eve',
  lines: [
    'encora happy: Darlings! Resolutions! I go first! This year I will be MORE fabulous.',
    'rosa neutral: You said that last year.',
    'encora smug: And look how well it went!',
    'max happy: Mine: pull every dish at one more second. Even toast. ESPECIALLY toast.',
    'bandit smug: I resolve to stop stealing fries. Starting... after these fries.',
    'rosa happy: Mine is simple. Fewer fires. Nobody laugh.',
    'encora love [close]: Ten! Nine! Oh, I skipped to the end. HAPPY MAX YEAR, darlings!',
  ],
};

/** What the crowd shouts in a COUNTDOWN SHIFT, from ten to one, then at zero. */
export const COUNT = ['TEN!', 'NINE!', 'EIGHT!', 'SEVEN!', 'SIX!', 'FIVE!', 'FOUR!', 'THREE!', 'TWO!', 'ONE!'];
export const ZERO = 'HAPPY MAX YEAR!';
/** Said over the fireworks when the last dish of the year lands in the final ten seconds. */
export const MIDNIGHT = ['MIDNIGHT DISH! FIREWORKS x2!', 'LAST DISH OF THE YEAR! x2!', 'RIGHT ON MIDNIGHT! x2!'];

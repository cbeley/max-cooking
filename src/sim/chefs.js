// Choose your chef (MAX-085): who each player cooks as, and the one small perk each brings. Owner: gameplay.
//   MAX.CHEFS[cook]            the roster: { id, key, name, title, perk, quirk, col, k: { multipliers }, roundUp, heist }
//   MAX.chefK(ch, key)         a chef's multiplier for `key` (1 when the chef has none). Multiplying by exactly 1 keeps Max and Rosa
//                              bit-for-bit the same as before chefs could be chosen, so the golden replays stay identical.
//   MAX.cleanChefs(list, n)    any value -> a valid list of n cook ids; the default is Max for player 1 and Rosa for player 2.
// The sim gives every chef `cook` (who they look like and what they can do) next to `id` (which player drives them).
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  // A perk is something you feel within a minute; a quirk keeps it fair. Max and Rosa are the classics the game was tuned on.
  const CHEFS = [
    { id: 0, key: 'max', name: 'MAX', title: 'THE ALL-ROUNDER', col: '#f0262e', k: {},
      perk: 'No tricks, no catch. The kitchen was built around him.', quirk: 'Start here if you are not sure.' },
    { id: 1, key: 'rosa', name: 'ROSA', title: 'THE CLASSIC', col: '#12b5a6', k: {},
      perk: 'Same rules as Max. Twice the presence.', quirk: 'Plays it straight. Nobody argues.' },
    { id: 2, key: 'baron', name: 'BARON', title: 'SILVER SERVICE', col: '#f0b430', k: { speed: 0.9 }, roundUp: 0.3,
      perk: 'Pulls food a touch early and it still counts as the next level up.', quirk: 'Never hurries: walks 10% slower.' },
    { id: 3, key: 'bandit', name: 'BANDIT', title: 'THE HEIST', col: '#2f6ef0', k: { dashCd: 0.6, chopSpeed: 0.85 }, heist: 3,
      perk: 'Dash recharges 40% faster. Nab the golden taco for 3s more TACO TIME.', quirk: 'Gloves on, no prints: chops 15% slower.' },
  ];
  MAX.CHEFS = CHEFS;
  MAX.chefK = (ch, key) => { const c = CHEFS[ch.cook]; const v = c && c.k[key]; return v === undefined ? 1 : v; };
  MAX.cleanChefs = (list, n = 2) => { const a = Array.isArray(list) ? list : []; const out = []; for (let i = 0; i < n; i++) { const v = a[i]; out.push(Number.isInteger(v) && v >= 0 && v < CHEFS.length ? v : i); } return out; };

  /** Baron's silver service: the stage a pull counts as. p is the food's doneness at the pull (stages begin at 1, 1.35, 1.6, 1.78). */
  MAX.chefRoundUp = (ch, q, p) => {
    const c = ch && CHEFS[ch.cook], r = c && c.roundUp; if (!r) return q;
    if (q === 'good' && p >= 1.35 - 0.35 * r) return 'perfect';
    if (q === 'perfect' && p >= 1.6 - 0.25 * r) return 'max';
    return q;
  };
})();

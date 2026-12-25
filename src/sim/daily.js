// TODAY'S SPECIAL (MAX-048): one shift a day, the same for everybody. Pure rules, no drawing and no storage.
//   MAX.daily.key(date)    'YYYY-MM-DD' of that day on this computer's calendar (default: now)
//   MAX.daily.of(key, ny)  { key, seed, world, shift, specials: [upgrade ids], name, countdown } for that day
//                          countdown (MAX-174): 31 December to 2 January are the COUNTDOWN SHIFT (src/sim/countdown.js); ny forces it (?newyear=1)
// The day decides everything: the kitchen (a second shift, so the whole menu is on), the dice (startShift's seed) and two house specials
// (upgrades everybody gets that day). Nothing depends on the player's progress, so two friends on the same day play the same shift.
// It is played on the player's own difficulty (STORY: three relaxed dishes, as always), never counts for the campaign, and missing a day costs nothing.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const pad = (n) => String(n).padStart(2, '0');
  /** FNV-1a: a stable 32-bit number from text. */
  const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
  const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  /** House specials: upgrades a newcomer can enjoy. No fire tricks, nothing epic. */
  const specialsPool = () => Object.keys(MAX.UPGRADES || {}).filter((id) => { const u = MAX.UPGRADES[id]; return u.tag !== 'fire' && (u.rarity === 'common' || u.rarity === 'rare'); });
  const NAMES = ['MONDAY MELTDOWN', 'TACO TUESDAY', 'WOKS WEDNESDAY', 'THUNDER THURSDAY', 'FRY-DAY', 'SIZZLE SATURDAY', 'SUNDAY ROAST'];
  function key(date) { const d = date || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  const NEW_YEAR = /-(12-31|01-01|01-02)$/;
  function of(k, ny) {
    const seed = hash('max-cooking:' + k) || 1, r = rng(seed), world = Math.floor(r() * 5), pool = specialsPool(), specials = [];
    while (specials.length < 2 && pool.length) specials.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    const [y, m, d] = k.split('-').map(Number), day = new Date(y, m - 1, d).getDay();
    const countdown = !!ny || NEW_YEAR.test(k); // the dice above stay the same: only the name and the countdown change
    return { key: k, seed, world, shift: 1, specials, name: countdown ? 'COUNTDOWN SHIFT' : NAMES[(day + 6) % 7], countdown };
  }
  MAX.daily = { key, of, hash };
})();

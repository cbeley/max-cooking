// MAX CHRISTMAS (MAX-141): is it the season? On from 20 December to 2 January, or by hand with ?xmas=1 (on), ?xmas=0 (off), ?xmas=again (on, and the holiday scene plays again).
// MAX NEW YEAR (MAX-174): the last three days of it (31 December to 2 January) are the countdown party: `newyear` is true, party hats take over from
// Santa hats, confetti and fireworks from snow. ?newyear=1 forces it (and the season with it), ?newyear=0 keeps plain Christmas, ?xmas=0 turns off both.
//   MAX.season = { on, key, again, newyear, force(v) }   key: the year of that December, so the scene plays once a season.
// Nothing in the simulation reads this. Everything it changes is drawn or said (src/ui/xmas). Tests set it with force() or loadGame({ season }), never by today's date.

/** True from 20 December to 2 January, both included. `date` is any Date. */
export function inSeason(date) {
  const m = date.getMonth(), d = date.getDate();
  return (m === 11 && d >= 20) || (m === 0 && d <= 2);
}
/** True on 31 December, 1 January and 2 January. */
export function inNewYear(date) {
  const m = date.getMonth(), d = date.getDate();
  return (m === 11 && d === 31) || (m === 0 && d <= 2);
}
/** The year of the season's December: 2 January 2027 belongs to the 2026 season. */
export const seasonKey = (date) => String(date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear());

/** What the page asked for and what day it is. search: location.search. Returns { on, key, again, newyear }. */
export function seasonFor(search, date) {
  const m = /[?&]xmas=([^&#]*)/.exec(search || ''), v = m ? m[1] : null, key = seasonKey(date);
  const n = /[?&]newyear=([^&#]*)/.exec(search || ''), nv = n ? n[1] : null, nyAsked = nv !== null && nv !== '0' && nv !== 'off', nyOff = nv === '0' || nv === 'off';
  if (nyAsked) return { on: true, key, again: v === 'again', newyear: true }; // ?newyear=1 is the party, whatever the date
  if (v === '0' || v === 'off') return { on: false, key, again: false, newyear: false };
  const newyear = !nyOff && inNewYear(date);
  if (v === 'again') return { on: true, key, again: true, newyear };
  if (v !== null) return { on: true, key, again: false, newyear };
  return { on: inSeason(date), key, again: false, newyear: inSeason(date) && newyear };
}

const listeners = [];
export const season = {
  on: false, key: '', again: false, newyear: false,
  /** true / false, 'newyear' (the party), or a Date, or { on, key, again, newyear }. Tells everything that listens. */
  force(v) {
    const s = v instanceof Date ? seasonFor('', v) : v && typeof v === 'object' ? v : { on: !!v, key: season.key || '2026', again: false, newyear: v === 'newyear' };
    Object.assign(season, { on: !!s.on, key: s.key || season.key, again: !!s.again, newyear: !!s.on && !!s.newyear });
    for (const f of listeners) f(season);
    return season;
  },
  /** f(season) now and whenever it changes. */
  watch(f) { listeners.push(f); f(season); },
};

if (typeof window !== 'undefined') {
  const MAX = (window.MAX = window.MAX || {});
  let search = ''; try { search = (window.location && window.location.search) || ''; } catch (e) { /* no location */ }
  Object.assign(season, seasonFor(search, new Date()));
  MAX.season = season;
}

// Everybody who speaks in a scene has a face (MAX-192). vn.person() falls back to a grey '?' disc for a speaker with no portrait,
// which is how Al Dente spent the last scene of the game. Every list here is read from the game, so new scenes and new people are checked too.
import { describe, expect, test } from 'vitest';
import { loadGame, makeContext } from '../helpers/load.mjs';
import { SCENE as XMAS, line } from '../../src/content/xmas.js';

const MAX = loadGame(),
  { art } = MAX;
const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'];
/** who -> Set of moods, from every scene line anywhere in the game's data: parsed lines ({ who, mood, text }) and script strings ('who mood [stage]: text'). */
const speakers = {};
const heard = (who, mood, where) => {
  const s = (speakers[who] = speakers[who] || { moods: new Set(), where });
  s.moods.add(mood);
};
const SKIP = new Set(['art', 'song']); // the drawings themselves; the concert's lyrics are sung by 'all' and 'crowd', not said in a scene
function walk(o, path, seen) {
  if (typeof o === 'string') {
    const m = /^([a-z]+) ([a-z]+)(?: \[[^\]]*\])*: /.exec(o);
    if (m && MOODS.includes(m[2])) heard(m[1], m[2], path);
    return;
  }
  if (!o || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  if (typeof o.who === 'string' && typeof o.text === 'string') heard(o.who, o.mood || 'neutral', path);
  for (const k of Object.keys(o)) if (!SKIP.has(k)) walk(o[k], path + '.' + k, seen);
}
const seen = new Set();
for (const k of Object.keys(MAX)) if (!SKIP.has(k) && typeof MAX[k] === 'object') walk(MAX[k], k, seen);
for (const l of XMAS.lines) {
  const o = line(l);
  heard(o.who, o.mood, 'xmas');
}
const who = Object.keys(speakers).sort();

const draw = (fn, o) => {
  const log = [];
  fn(makeContext(log), o);
  return log;
};
const inks = (log) => log.filter(([op]) => /^(fill|stroke|fillRect|strokeRect|fillText|drawImage)$/.test(op)).length;

describe('every speaker has a portrait', () => {
  test('the scenes were found', () => {
    for (const w of ['max', 'encora', 'minnie', 'midnight', 'al', 'saffron']) expect(who, w).toContain(w);
  });
  test.each(who)('%s: a portrait that draws every mood it is given', (w) => {
    const s = speakers[w];
    expect(art.portrait[w], `${w} speaks (${s.where}) but has no portrait: the scene would show a '?'`).toBeTypeOf('function');
    for (const mood of s.moods) expect(inks(draw(art.portrait[w], { t: 1, mood, talk: 0 })), `${w} ${mood}`).toBeGreaterThan(20);
  });
  test('Al Dente: eight moods, eight faces, and the business', () => {
    const looks = MOODS.map((mood) => JSON.stringify(draw(art.portrait.al, { t: 1, mood, talk: 0 })));
    expect(new Set(looks).size, 'two moods share one drawing').toBe(MOODS.length);
    expect(art.cast.al.EXTRAS).toEqual(expect.arrayContaining(['check', 'bill', 'firm']));
  });
});

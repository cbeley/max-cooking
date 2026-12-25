// MAX-064: Roller Skates must never make a player worse. Faster, yes; a longer slide, never.
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';
import { openKitchen } from '../helpers/kitchen.mjs';
import { makeLostPlayer } from '../helpers/lost-player.mjs';

/** The start of the longest clear run of floor, left to right. */
function lane(S) {
  let best = [0, 0, -1];
  for (let r = 0; r < S.ROWS; r++)
    for (let c = 0; c < S.COLS; c++) {
      let n = 0;
      while (c + n < S.COLS && !S.isSolid(c + n, r)) n++;
      if (n > best[2]) best = [c, r, n];
    }
  return best;
}
/** Run right at full speed for a second, let go, and measure how far the chef slides. */
function slide(o) {
  const k = openKitchen({ shift: 1, ...o }),
    ch = k.chef;
  const [c, r] = lane(k.S);
  ch.x = 160 + (c + 0.5) * 80;
  ch.y = 260 + (r + 0.5) * 80;
  ch.vx = ch.vy = 0;
  k.pad[0].x = 1;
  k.run(1);
  const v = Math.hypot(ch.vx, ch.vy), x0 = ch.x;
  k.pad[0].x = 0;
  k.run(1.5);
  return { v, slide: ch.x - x0 };
}

describe('Roller Skates (MAX-064)', () => {
  test('20% faster at full speed, in every kitchen and on every difficulty', () => {
    for (const world of [0, 4]) for (const difficulty of ['story', 'cook']) {
      const plain = slide({ world, difficulty }), sk = slide({ world, difficulty, upgrades: ['skates'] });
      expect(sk.v / plain.v, `${world + 1} ${difficulty}`).toBeCloseTo(1.2, 1);
    }
  });
  test('letting go never slides further than in plain shoes, even on the Orbital Bistro', () => {
    for (const world of [0, 4]) for (const difficulty of ['story', 'chill', 'cook', 'max']) {
      const plain = slide({ world, difficulty }), sk = slide({ world, difficulty, upgrades: ['skates'] });
      expect(sk.slide, `${world + 1} ${difficulty}: ${sk.slide.toFixed(0)} vs ${plain.slide.toFixed(0)} px`).toBeLessThanOrEqual(plain.slide + 4); // a few px of frame rounding; tiles are 80
    }
  });
  test('letting go while facing a station in reach stops you on the spot', () => {
    const k = openKitchen({ shift: 1, world: 4, difficulty: 'cook', upgrades: ['skates'] }), ch = k.chef;
    k.standAt('crate');
    ch.x -= ch.fx * 40; ch.y -= ch.fy * 40; // a step back from the crate, then glide into it
    ch.target = null;
    k.pad[0].x = ch.fx; k.pad[0].y = ch.fy;
    for (let i = 0; i < 120 && !ch.target; i++) k.run(1 / 60);
    expect(Math.hypot(ch.vx, ch.vy)).toBeGreaterThan(50);
    k.pad[0].y = 0;
    expect(ch.target).toBeTruthy();
    k.pad[0].x = 0;
    k.run(1 / 60);
    expect(Math.hypot(ch.vx, ch.vy)).toBe(0);
  });
  test('the slide is measured for real (the chef moves in every kitchen used here)', () => {
    for (const world of [0, 4]) for (const difficulty of ['story', 'cook']) expect(slide({ world, difficulty }).v, `${world + 1} ${difficulty}`).toBeGreaterThan(200);
  });
  test.each([
    ['STORY, 1-2', 'story', 0, 1],
    ['STORY, 5-1', 'story', 4, 0],
    ['CHILL, 5-1', 'chill', 4, 0],
    ['CHILL, 2-1', 'chill', 1, 0],
    ['COOK, 5-1', 'cook', 4, 0],
    ['COOK, 2-1', 'cook', 1, 0],
  ])('%s: a slow arrow-follower (1.5 s behind) does at least as well on Skates', (_, difficulty, world, shift) => {
    const run = (ups) => {
      const MAX = loadGame(), g = MAX.game;
      MAX.startShift({ world, shift, players: 1, seed: 905, difficulty, upgrades: ups });
      MAX.input.override = makeLostPlayer(MAX, { react: 1.5, rest: 2 });
      let end = null;
      MAX.on('shiftend', (d) => (end = d));
      for (let i = 0; i < 240 * 60 && g.mode === 'play'; i++) MAX.step(1 / 60);
      return { served: end ? end.stats.served : g.stats.served, t: g.t, stars: end ? end.stars : 0, score: g.score };
    };
    const plain = run([]), sk = run(['skates']);
    expect(sk.served, JSON.stringify({ plain, sk })).toBeGreaterThanOrEqual(plain.served);
    if (difficulty === 'story') expect(sk.t, JSON.stringify({ plain, sk })).toBeLessThanOrEqual(plain.t * 1.1);
    expect(sk.stars).toBeGreaterThanOrEqual(plain.stars);
  }, 60000);
});

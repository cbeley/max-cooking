// The reunion concert (MAX-071): its rules driven by hand in plain Node, on the real song's layout from src/audio/music.js.
// It must always end with the whole band and a stamp, be kind on STORY and CHILL, reward timing, and keep the song's parts tied to who is on stage.
import { describe, expect, test } from 'vitest';
import { begin } from '../../src/modes/kit.js';
import * as R from '../../src/modes/concert/rules.js';
import { loadGame } from '../helpers/load.mjs';

const DT = 1 / 60, M = loadGame().music, L = M.layout('concert');
/** Plays the whole show. press(g) is called every frame and may press. */
function run(o, press) { const g = R.newGame(Object.assign({ layout: L }, o)); begin(g); for (let t = 0; t < 120 && !g.result; t += DT) { press(g); R.tick(g, DT); } return g; }
/** Presses `late` seconds after each plate reaches the ring (negative: early), and misses every `skip`-th plate. */
const player = (late, skip = 0) => { const done = new Set(); return (g) => { const n = g.notes.find((x) => !x.st && !done.has(x)); if (!n) return; if ((g.pos - n.b) * 60 / g.bpm >= late) { done.add(n); if (!skip || n.k % skip) R.act(g, 'a', true); } }; };

describe('SAVE ME A SEAT, the song', () => {
  test('about 83 seconds of music, then silence; its tune gives plates, none in the intro or the blackout', () => {
    const secs = L.beats * 60 / L.bpm, X = L.secs.find((s) => s.sec === 'X'), Z = L.secs.find((s) => s.sec === 'Z');
    expect(Z.b * 60 / L.bpm).toBeGreaterThan(60); expect(Z.b * 60 / L.bpm).toBeLessThan(90); expect(secs).toBeGreaterThan(80);
    const plates = R.chart(L, false); expect(plates.length).toBeGreaterThan(80); expect(plates.some((n) => n.b < 8 || (n.b >= X.b && n.b < X.b + X.bars * 4))).toBe(false);
    expect(R.chart(L, true).length).toBeLessThan(plates.length);
  });
  test('a part is only heard once its player is on stage; the crowd and the whistled tune need nobody', () => {
    const s = M._.songFor('concert'), bar = (band, sec = 'C') => M._.buildBar(s, sec, 0, { lay: {}, r: M._.rng(1), I: 1, tr: 0, band: band && new Set(band) }).ev;
    const none = bar([]), drums = bar(['hangry']), all = bar(null);
    expect(none.some((e) => /kick|snare|hat/.test(e.dr || ''))).toBe(false); expect(none.some((e) => e.dr === 'crash')).toBe(false); expect(none.some((e) => e.i === 'oca')).toBe(true); expect(none.some((e) => e.dr === 'clap')).toBe(true);
    expect(drums.some((e) => e.dr === 'kick')).toBe(true); expect(drums.some((e) => e.i === 'slapL')).toBe(false);
    expect(all.some((e) => e.i === 'saxA')).toBe(true); expect(all.some((e) => e.i === 'oca')).toBe(false); // Encora sings it, nobody whistles
    expect(bar(null, 'X').length).toBe(0); expect(bar(null, 'Z').length).toBe(0); // the blackout starts in silence; after the show, nothing
  });
});

describe('the concert', () => {
  test('always ends with the whole band and a stamp, even when nobody presses', () => {
    for (const help of [true, false]) { const g = run({ help }, () => {}); expect(g.phase).toBe('stamp'); expect(g.band).toEqual(R.ORDER); expect(g.result.earned).toBe(0); expect(g.result.rank).toBeTruthy(); expect(g.result.missed).toBe(g.notes.length); }
  });
  test('a sharp player brings all six on before the blackout; a slow one on STORY still brings most', () => {
    const sharp = run({ help: false }, player(0.01)), slow = run({ help: true }, player(0.07, 4)), slowCook = run({ help: false }, player(0.07, 4));
    const full = (g) => Object.values(g.joinT).map((t) => (t / 60 * g.bpm / 4).toFixed(0)).join(' '); console.log('concert: sharp COOK', sharp.result.rank, 'band complete at bar', full(sharp), '| slow STORY earned', slow.result.earned, slow.result.rank, '| slow COOK earned', slowCook.result.earned, slowCook.result.rank, 'at bars', full(slowCook), '| slow STORY at bars', full(slow));
    expect(sharp.result.won).toBe(true); expect(sharp.result.rank).toBe('ENCORE! ENCORE!');
    expect(slow.result.earned).toBeGreaterThanOrEqual(4); expect(slow.result.earned).toBeGreaterThanOrEqual(slowCook.result.earned);
  });
  test('late presses burn plates and Flambe says sorry; mashing is not the best plan', () => {
    const lazy = run({ help: false }, player(0.24)); expect(lazy.result.burnt).toBeGreaterThan(lazy.notes.length * 0.8); expect(lazy.result.earned).toBe(0); expect(lazy.sorry).toBe(lazy.result.burnt);
    const mash = run({ help: false }, (g) => { if (Math.round(g.t / DT) % 9 === 0) R.act(g, 'a', true); }), good = run({ help: false }, player(0.02));
    expect(mash.result.score).toBeLessThan(good.result.score * 0.6);
  });
  test('the same presses play the same show', () => { expect(run({ seed: 3 }, player(0.03, 5)).result).toEqual(run({ seed: 3 }, player(0.03, 5)).result); });
  test('nothing to serve in the blackout, and the clock follows the music when there is music', () => {
    const g = R.newGame({ layout: L, help: true }); begin(g); g.pos = g.dark[0] + 1; const before = g.notes.filter((n) => n.st).length; R.act(g, 'a', true); expect(g.notes.filter((n) => n.st).length).toBe(before);
    g.ext = g.pos + 3; R.tick(g, DT); expect(Math.abs(g.pos - g.ext)).toBeLessThan(0.05);
  });
});

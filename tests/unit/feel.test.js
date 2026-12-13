// How the controls feel, through the real key path (MAX.input.key) instead of the input hook.
import { describe, expect, test } from 'vitest';
import { FRAME, openKitchen } from '../helpers/kitchen.mjs';

/** Kitchen 1-2: column 0 is clear from its counter in row 0 down to row 6. */
function atKeys(chef) {
  const k = openKitchen();
  k.MAX.input.override = null;
  Object.assign(k.chef, chef);
  const key = (code, down = true) => k.MAX.input.key(code, down);
  const tap = (code, sec) => {
    key(code);
    k.run(sec);
    key(code, false);
  };
  return { ...k, chef: k.chef, key, tap };
}

describe('controls forgive small mistakes', () => {
  test('a tap of any length up to a throw drops once and stays dropped', () => {
    for (let frames = 1; frames <= 10; frames++) {
      const k = openKitchen();
      Object.assign(k.chef, { x: 320, y: 740, item: k.food('bun') });
      k.run(0.15);
      k.tap('grab', frames * FRAME);
      k.run(0.3);
      expect(k.chef.item, `${frames} frames: back in hand`).toBeNull();
      expect([k.count('drop'), k.count('grab')]).toEqual([1, 0]);
    }
  });
  test.each([20, 40, 60, 80])('pressing GRAB %i px early, at a run, still places on the counter', (gap) => {
    const k = atKeys({ x: 200, y: 440 + gap, fy: -1 });
    k.chef.item = k.food('bun');
    k.key('KeyW');
    k.until(() => k.chef.y <= 365 + gap, 3);
    k.tap('Space', 0.05);
    k.run(0.4);
    expect(k.chef.item).toBeNull();
    expect(k.g.items, 'it fell on the floor').toHaveLength(0);
  });
  test.each([
    [0.1, 0],
    [0.2, 0],
    [0.3, 0],
    [0.5, 1],
  ])('GRAB held for %f s at a counter: %i throws', (sec, throws) => {
    const k = atKeys({ x: 200, y: 366, fy: -1 });
    k.chef.item = k.food('bun');
    k.run(0.05);
    k.tap('Space', sec);
    k.run(0.1);
    expect(k.count('throw')).toBe(throws);
  });
  test('ACTION pressed early with raw food lands it on the board and chops', () => {
    const k = atKeys({ x: 760, y: 480, fy: 1 });
    k.chef.item = k.food('potato');
    k.key('KeyS');
    k.key('KeyE');
    k.run(3);
    expect(k.chef.item).toBeNull();
    expect(k.count('chopdone')).toBe(1);
  });
  test('GRAB in the last moment of a stun counts', () => {
    const k = atKeys({ x: 280, y: 366, fy: -1, stun: 0.1 });
    k.tap('Space', 0.04);
    k.run(0.3);
    expect(k.chef.item).toBeTruthy();
  });
  test.each([5, 15, 25])('pushing %i px from the edge of a counter slides round it', (off) => {
    const k = atKeys({ x: 480 - off, y: 720, fy: -1 });
    k.tap('KeyW', 0.9);
    expect(k.chef.y).toBeLessThan(600);
  });
  test('taps during the countdown are forgotten', () => {
    const k = atKeys({});
    k.g.frozen = true;
    k.tap('ShiftLeft', 0);
    k.MAX.update(0.05);
    k.g.frozen = false;
    k.run(0.1);
    expect(k.count('dash')).toBe(0);
  });
  test('a key let go and pressed again between two frames is a new press', () => {
    const k = atKeys({});
    const pressed = () => k.MAX.input.sample(k.g)[0].action;
    k.key('KeyE');
    expect(pressed()).toBe(true);
    k.key('KeyE', false);
    k.key('KeyE');
    expect([pressed(), pressed()]).toEqual([false, true]);
  });
  test('directions still held after a pause keep walking; buttons need a fresh press', () => {
    const k = atKeys({});
    k.MAX.__fire('keydown', { code: 'KeyD' });
    k.MAX.__fire('keydown', { code: 'KeyE' });
    k.MAX.pause();
    k.MAX.resume();
    expect(k.MAX.input.sample(k.g)[0]).toMatchObject({ x: 1, action: false });
  });
});

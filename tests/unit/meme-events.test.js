// Meme events, wave 1 (MAX-043): Mom Calls, Let It Cook, the Bread Hat of Shame, BEHIND! / HEARD.
import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';

const ring = (k) => { k.g.ev.callAt = k.g.t; k.run(0.1); expect(k.g.call && k.g.call.state).toBe('ring'); };

describe('Mom Calls', () => {
  test('once a shift, somewhere in the middle, never on the very first shift or with a boss', () => {
    const k = openKitchen();
    expect(k.g.ev.callAt).toBeGreaterThan(k.g.duration * 0.3);
    expect(k.g.ev.callAt).toBeLessThan(k.g.duration * 0.65);
    expect(openKitchen({ world: 0, shift: 0 }).g.ev.callAt).toBe(Infinity);
    expect(openKitchen({ world: 1, shift: 2 }).g.ev.callAt).toBe(Infinity);
  });
  test('E answers from anywhere: a bit of MAX meter and a word from Mom', () => {
    const k = openKitchen();
    ring(k);
    k.standFree();
    k.tap('action');
    expect(k.g.call.state).toBe('talk');
    expect(k.g.call.line).toBeTruthy();
    expect(k.g.meter).toBeCloseTo(0.2, 2);
    expect(k.count('momcall', { what: 'answer' })).toBe(1);
    k.run(3.5);
    expect(k.g.call).toBeNull();
  });
  test('ignored, she rings three times, a customer asks about it, then she leaves a message: nothing is lost', () => {
    const k = openKitchen(),
      c = k.customer('smash');
    ring(k);
    const before = { score: k.g.score, meter: k.g.meter, p: c.patienceLeft };
    k.run(5 + 8 + 5 + 8 + 5 + 0.2);
    expect(k.events('momcall', { what: 'ring' })).toHaveLength(3);
    expect(k.count('momcall', { what: 'miss' })).toBe(1);
    expect(k.g.call.state).toBe('gone');
    expect([k.g.score, k.g.meter]).toEqual([before.score, before.meter]);
    k.run(3.2);
    expect(k.g.call).toBeNull();
  });
  test('chopping still chops while the phone rings: E on a board is never stolen by the phone', () => {
    const k = openKitchen(),
      b = k.standAt('board');
    b.item = k.food('chili');
    ring(k);
    k.tap('action');
    expect(b.item.chop).toBeGreaterThan(0);
    expect(k.g.call.state).toBe('ring');
  });
});

describe('Let It Cook', () => {
  test('standing still by food at MAX freezes every waiting customer; walking away lets them go on', () => {
    const k = openKitchen(),
      c = k.customer('smash');
    const grill = k.cook('grill', 'beef', 1.62);
    grill.item.q = 'max';
    k.standAt(grill);
    k.run(0.5);
    expect(k.g.hush).toBe(true);
    const held = c.patienceLeft;
    k.run(0.3);
    expect(c.patienceLeft).toBe(held);
    expect(k.count('letcook', { on: true })).toBe(1);
    k.standFree(800, 700);
    k.run(0.5);
    expect(k.g.hush).toBe(false);
    expect(c.patienceLeft).toBeLessThan(held);
  });
  test('only at MAX: GOOD or PERFECT food does not hold anybody', () => {
    const k = openKitchen();
    k.customer('smash');
    k.standAt(k.cook('grill', 'beef', 1.2));
    k.run(0.4);
    expect(k.g.hush).toBe(false);
  });
});

describe('Bread Hat of Shame', () => {
  test('a wrong dish at the pass puts bread on your head for 10 s and slows you a little on COOK', () => {
    const k = openKitchen();
    k.customer('smash');
    k.standAt('pass');
    const other = Object.keys(k.MAX.RECIPES).find((r) => r !== 'smash' && k.g.level.recipes.includes(r));
    k.chef.item = k.dish(other);
    k.tap('grab');
    expect(k.count('wrong')).toBe(1);
    expect(k.chef.hat).toBeGreaterThan(9);
    expect(k.MAX.memeEvents.speed(k.g, k.chef)).toBe(0.9);
    k.run(10.2);
    expect(k.chef.hat).toBe(0);
  });
  test('the next right serve takes it off, and on CHILL it is only a hat', () => {
    const k = openKitchen();
    k.chef.hat = 8;
    k.serve('smash');
    expect(k.chef.hat).toBe(0);
    const c = openKitchen({ difficulty: 'chill' });
    c.chef.hat = 8;
    expect(c.MAX.memeEvents.speed(c.g, c.chef)).toBe(1);
  });
});

describe('BEHIND! / HEARD', () => {
  test('a dash past the other chef calls BEHIND!, and a clean pass pays a sliver of meter', () => {
    const k = openKitchen({ players: 2 }),
      [a, b] = k.g.chefs;
    Object.assign(a, { x: 500, y: 540, fx: 1, fy: 0 });
    Object.assign(b, { x: 560, y: 620 });
    k.g.bumpT = k.g.t;
    k.hold('dash').hold('x', 1);
    k.run(0.1);
    k.hold('dash', false).hold('x', 0);
    k.run(1);
    expect(k.count('behind', { what: 'call' })).toBe(1);
    expect(k.count('behind', { what: 'clean' })).toBe(1);
    expect(k.g.stats.heard).toBe(1);
  });
  test('solo there is nobody to warn', () => {
    const k = openKitchen();
    k.hold('dash');
    k.run(0.3);
    expect(k.count('behind')).toBe(0);
  });
});

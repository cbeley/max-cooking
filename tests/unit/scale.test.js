// PAPER TOWN's street is sized to people (MAX-185): the client found everybody tiny ("they look like elves"). These ratios come from the
// layout data the drawing uses, so the street cannot drift out of proportion again. Real-world numbers: a person 1.7 m, a door 2.1 m,
// a storey 3 m, a lamp 4 m, a car 4.5 m long and 1.5 to 1.7 m tall, a two-lane road about 7 m with 2 to 3 m pavements, the eye at 1.6 m.
import { describe, test, expect } from 'vitest';
import * as H from '../../src/ui/overworld3d/hood.js';

const m = H.METRE, Z = H.SIZE, person = Z.person * m;
describe('the street is sized to people', () => {
  test('a person is a full adult, and a door is about 1.25 people (a person about 80% of a door)', () => {
    expect(Z.person).toBeGreaterThanOrEqual(1.65); expect(Z.person).toBeLessThanOrEqual(1.8);
    expect(Z.door / Z.person).toBeGreaterThan(1.15); expect(Z.door / Z.person).toBeLessThan(1.35);
  });
  test('a storey is about 1.75 people, and a one-storey shop has room for its door and its sign', () => {
    expect(Z.storey / Z.person).toBeGreaterThan(1.6); expect(Z.storey / Z.person).toBeLessThan(1.95);
    expect(H.storeys(1)).toBeGreaterThan(Z.door * m + 36); expect(H.storeys(3) / H.storeys(1)).toBeGreaterThan(2.6);
  });
  test('a car is about 2.6 people long and about a person tall', () => {
    expect(Z.car.len / Z.person).toBeGreaterThan(2.4); expect(Z.car.len / Z.person).toBeLessThan(2.9);
    expect(Z.car.h / Z.person).toBeGreaterThan(0.85); expect(Z.car.h / Z.person).toBeLessThan(1.05);
  });
  test('Main Street is a two-lane road of about 7 m with pavements of 2 to 3 m, in the layout itself', () => {
    const road = (H.MAIN.y1 - H.MAIN.y0) / m, pave = (H.MAIN.y0 - 450) / m, lane = (H.LANE.x1 - H.LANE.x0) / m;
    expect(road).toBeGreaterThan(6.5); expect(road).toBeLessThan(7.6); expect(Math.abs(road - Z.road)).toBeLessThan(0.3); expect(Math.abs(lane - road)).toBeLessThan(0.3);
    expect(pave).toBeGreaterThanOrEqual(2); expect(pave).toBeLessThanOrEqual(3);
    expect(road / Z.car.len).toBeGreaterThan(1.4); // two cars' widths and more: wide enough to read as a road next to a car
  });
  test('street furniture is real-sized: a lamp about 2.35 people, a fountain basin and a bench round the knee to hip', () => {
    expect(Z.lamp / Z.person).toBeGreaterThan(2.1); expect(Z.lamp / Z.person).toBeLessThan(2.6);
    expect(Z.basin / Z.person).toBeGreaterThan(0.35); expect(Z.basin / Z.person).toBeLessThan(0.6);
    expect(Z.bench / Z.person).toBeGreaterThan(0.4); expect(Z.bench / Z.person).toBeLessThan(0.6);
    expect(Z.pigeon / Z.person).toBeLessThan(0.25);
  });
  test('the eye is at head height, just under the top of a person', () => {
    expect(Z.eye).toBeLessThan(Z.person); expect(Z.eye / Z.person).toBeGreaterThan(0.9);
  });
});
describe('standees', () => {
  test('every kind of standee shows a full adult: its quad is the person over the share of the art they fill', () => {
    for (const kind of ['fig', 'walker', 'crate', 'chef']) { expect(H.standeeH(kind) / H.STANDEE[kind]).toBeCloseTo(person, 5); expect(H.STANDEE[kind]).toBeGreaterThan(1); }
  });
  test('nobody is squashed: a standee keeps its art\'s own aspect (240 x 250)', () => {
    expect(H.STANDEE.aspect).toBeCloseTo(240 / 250, 6);
  });
  test('a passer-by 4 m ahead fills a quarter to a third of the screen, and one 1.5 m ahead about two thirds', () => {
    expect(H.screenShare(4)).toBeGreaterThan(0.25); expect(H.screenShare(4)).toBeLessThan(1 / 3);
    expect(H.screenShare(1.5)).toBeGreaterThan(0.6);
  });
});

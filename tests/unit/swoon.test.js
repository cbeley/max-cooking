// FULL HEART (MAX-177): one more scene for each of the Five Courses and Saffron, when her heart is full. One choice each, and a keepsake.
import { describe, expect, test } from 'vitest';
import { loadGame, makeContext } from '../helpers/load.mjs';

const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'];
const MAX = loadGame(), SW = MAX.SWOON;

describe('the words', () => {
  test('six scenes: the five goddesses and Saffron, each with exactly one choice and the one she is sweet on in it', () => {
    expect(SW.order).toEqual(['midnight', 'umami', 'hangry', 'flambe', 'mise', 'saffron']);
    for (const who of SW.order) {
      const s = SW.scenes[who], nodes = s.lines.filter((l) => l.choice), all = s.lines.filter((l) => !l.choice).concat(nodes[0].options.flatMap((o) => o.lines));
      expect(nodes, who).toHaveLength(1);
      expect(nodes[0].options.length).toBeGreaterThanOrEqual(2); expect(nodes[0].options.length).toBeLessThanOrEqual(3);
      expect(all.some((l) => l.who === s.with), who + ' and ' + s.with).toBe(true);
      expect(all.some((l) => l.who === who)).toBe(true);
      for (const l of all) { expect(l.text.length, l.text).toBeLessThanOrEqual(90); expect(l.text).toMatch(/^[\x20-\x7e]+$/); expect(MOODS, l.who + ': ' + l.text).toContain(l.mood); expect(MAX.vn.castOf(l.who).name).not.toBe(l.who); }
      expect(s.lines.filter((l) => !l.choice).length + 2).toBeLessThanOrEqual(10);
      for (const o of nodes[0].options) { expect(o.label.length).toBeLessThanOrEqual(40); expect(o.toast.length).toBeLessThanOrEqual(45); }
      expect(MAX.STORY.scenes[s.after] || MAX.STORY.order.includes(s.after), s.after).toBeTruthy();
    }
  });
  test('Max is the wingman, never the crush: nobody in these scenes says "love" to Max, and he never says it to them', () => {
    for (const who of SW.order) for (const l of SW.scenes[who].lines.flatMap((x) => (x.choice ? x.options.flatMap((o) => o.lines) : [x]))) expect(l.text, l.text).not.toMatch(/\b(kiss|date with you|marry)\b/i);
  });
  test('every keepsake fits: cameo and poke lines for every option (at most 60 characters), trophies on the shelf', () => {
    const kinds = {};
    for (const who of SW.order) {
      const s = SW.scenes[who], p = s.payoff, ids = s.lines.find((l) => l.choice).options.map((o) => o.id); kinds[p.type] = (kinds[p.type] || 0) + 1;
      if (p.type === 'trophy') expect(MAX.TROPHIES.some((t) => t.id === p.id), p.id).toBe(true);
      else { expect(Object.keys(p.lines).sort()).toEqual(ids.slice().sort()); for (const l of Object.values(p.lines)) { expect(l.length, l).toBeLessThanOrEqual(60); expect(l).toMatch(/^[\x20-\x7e]+$/); } }
    }
    expect(kinds).toEqual({ cameo: 2, poke: 2, trophy: 2 });
  });
});

describe('when she asks', () => {
  const fill = (M) => { const b = M.friends.state(); for (const w of ['midnight', 'umami', 'hangry', 'flambe', 'mise']) { b.pts[w] = 999; b.opened[w] = 5; } const s = M.save.get('story'); for (const k of M.STORY.order) s.seen[k] = 1; };
  test('nobody on a fresh save; a full heart and the campaign far enough, and she is due', () => {
    const M = loadGame(); M.headless = false;
    expect(M.swoon.due()).toEqual([]);
    fill(M); expect(M.swoon.due()).toEqual(['midnight', 'umami', 'hangry', 'flambe', 'mise']);
    M.save.get('swoon').seen.umami = 1; expect(M.swoon.due()).not.toContain('umami');
  });
  test('Saffron: five tasted dishes fill her heart (only once she judges at all), counted from real kitchens', () => {
    const M = loadGame(); M.headless = false; fill(M); M.save.get('stars')['0-1'] = 1;
    for (let i = 0; i < 4; i++) M.emit('judge', { what: 'taste' }); M.emit('judge', { what: 'done' });
    expect(M.save.get('swoon').judged).toBe(4); expect(M.swoon.due()).not.toContain('saffron');
    M.emit('judge', { what: 'taste' }); expect(M.swoon.due()).toContain('saffron');
    const H = loadGame(); H.emit('judge', { what: 'taste' }); expect(H.save.get('swoon').judged, 'headless runs never count').toBe(0);
  });
  test('the poke keepsake joins her lines in town, once', () => {
    const M = loadGame(); M.headless = false; fill(M); const s = M.save.get('swoon'); s.seen.hangry = 1; s.pick.hangry = 'carry'; s.seen.saffron = 1; s.pick.saffron = 'poem';
    M.ui.show('title'); M.ui.age = 1; M.ui.kit.SCREENS.title(makeContext()); M.ui.kit.SCREENS.title(makeContext());
    expect(M.bonds.all.hangry.chat.filter((l) => l === SW.scenes.hangry.payoff.lines.carry)).toHaveLength(1);
    expect(M.visitors.SAFFRON).toContain(SW.scenes.saffron.payoff.lines.poem);
  });
  test('the offer, the keepsake card, the cameo on the title and FRIENDS draw without errors', () => {
    const M = loadGame(); M.headless = false; fill(M); const s = M.save.get('swoon'); s.seen.midnight = 1; s.pick.midnight = 'light';
    for (const who of SW.order) for (const gift of [false, true]) { M.ui.show('swoon', { who, gift, then: () => {} }); M.ui.age = 2; M.ui.kit.SCREENS.swoon(makeContext()); }
    M.ui.show('title'); M.ui.age = 2; M.ui.kit.SCREENS.title(makeContext());
    M.ui.show('friends', { sel: 'midnight' }); M.ui.kit.SCREENS.friends(makeContext());
    M.ui.show('roads'); M.ui.kit.SCREENS.roads(makeContext());
    expect(M.roads.count(M.save.get('story')).scenesOf).toBe(Object.keys(M.STORY.when).length + 6);
  });
});

describe('the save, version 7', () => {
  test('a version 6 save gains an empty swoon book, and damaged values are dropped', () => {
    const { EPOCH } = MAX.save;
    const r = MAX.save.evaluate(JSON.stringify({ version: 6, epoch: EPOCH, stars: { '0-0': 3 }, trophies: { got: { cook: 1 }, met: {}, seen: 1 } }));
    expect(r.status).toBe('migrated'); expect(r.data.swoon).toEqual({ seen: {}, pick: {}, judged: 0 }); expect(r.data.trophies.got).toEqual({ cook: 1 });
    const bad = MAX.save.evaluate(JSON.stringify({ version: 7, epoch: EPOCH, swoon: { seen: { umami: 1, x: 'yes' }, pick: { umami: 'word', y: 'no way!' }, judged: -4 } }));
    expect(bad.data.swoon).toEqual({ seen: { umami: 1 }, pick: { umami: 'word' }, judged: 0 });
  });
});

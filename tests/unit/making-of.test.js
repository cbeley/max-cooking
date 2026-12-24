// The making-of page: bad data is refused with a plain message, and the website copy has working links.
import fs from 'node:fs';
import { expect, test } from 'vitest';
import { dataScript, readMoments, sitePage } from '../../tools/making-of.mjs';

const page = fs.readFileSync(new URL('../../docs/making-of/index.html', import.meta.url), 'utf8');
const one = (o) => JSON.stringify({ moments: [{ when: '2026-12-11 23:22', title: 'T', studio: 'S', tag: 'new tag', ...o }] });

test('moments.json is valid and every picture and sticker exists', () => {
  const moments = readMoments();
  expect(moments.length).toBeGreaterThan(20);
  for (const m of moments.filter((m) => m.image)) {
    expect(m.alt, m.title).toBeTruthy();
    expect(Math.min(...m.image.size), m.title).toBeGreaterThan(50);
  }
});

test('a moment needs only when, title, studio and tag', () => {
  expect(readMoments(one({}))).toHaveLength(1);
});

test('mistakes are named', () => {
  expect(() => readMoments(one({ when: 'yesterday' }))).toThrow(/"T": `when`/);
  expect(() => readMoments(one({ studio: '' }))).toThrow(/`studio` is missing/);
  expect(() => readMoments(one({ image: 'media/nope.webp' }))).toThrow(/there is no media\/nope.webp/);
});

test('quotes survive the trip into data.js, even nasty ones', () => {
  const client = '</script><img src=x onerror=alert(1)> "quoted" \\ dont\'';
  const window = {};
  new Function('window', dataScript({ moments: readMoments(one({ client })) }))(window);
  expect(window.MAKING_OF.moments[0].client).toBe(client);
  expect(page).not.toMatch(/innerHTML\s*=|insertAdjacentHTML|document\.write/);
});

test('the website copy links to the published game and board and has preview tags', () => {
  const site = sitePage(page, 'someone/some-repo');
  expect(site).not.toContain('../../');
  expect(site).toContain('href="../tracker/"');
  expect(site).toContain('content="https://someone.github.io/some-repo/making-of/media/social.jpg"');
});

test('token maxing: naps are silences of two hours or more, and every number comes from the signs (MAX-122)', async () => {
  const { bursts, tokenMaxing } = await import('../../tools/making-of.mjs');
  const list = bursts([
    { when: '2026-12-12 10:00', say: 'first' },
    { when: '2026-12-12 10:30', say: 'Handoff at the fuel limit' },
    { when: '2026-12-12 09:50' }, // a client message, out of order
    { when: '2026-12-12 15:30', say: 'back' },
    { when: '2026-12-14 15:30', say: 'back again' },
  ]);
  expect(list.map((b) => [b.start, b.mins, b.commits, b.napAfter, b.last])).toEqual([
    ['2026-12-12 09:50', 40, 2, 300, 'Handoff at the fuel limit'],
    ['2026-12-12 15:30', 0, 1, 2880, 'back'],
    ['2026-12-14 15:30', 0, 1, null, 'back again'],
  ]);
  const t = tokenMaxing(list);
  expect(t.bar).toEqual({ cook: 40, nap: 3180 });
  expect(t.stats.map((s) => s.value)).toEqual(['2', '2.2', '48 h', '2', '0 min']);
  expect(t.stats[2].small).toMatch(/^from Saturday 3:30 PM to Monday 3:30 PM/);
  expect(tokenMaxing(list.slice(0, 1))).toBeNull();
});

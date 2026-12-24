// The Regulars engine (MAX-082): points, cap, thresholds, campaign gates, Encora's absence, drop-ins, perks and the save.
// Every number comes from MAX.BOND_RULES, so these tests follow the content when the writers retune it.
import { describe, expect, test } from 'vitest';
import { loadGame, makeStorage } from '../helpers/load.mjs';

const MAX = loadGame(), { bonds: E, BOND_RULES: R } = MAX, B = E.all; // the cast's MAX.BONDS and the band's (MAX-133)
/** A pretend campaign: the shifts named have a star. */
const camp = (...keys) => ({ cleared: (k) => keys.includes(k) });
const ALL = [];
for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) ALL.push(w + '-' + s);
const upTo = (k) => camp(...ALL.slice(0, ALL.indexOf(k) + 1));
const NONE = camp();
/** The same campaign, with these band members met (MAX-133). metAll: the whole band. */
const meet = (ctx, ...who) => Object.assign({}, ctx, { met: (w) => who.includes(w) });
const metAll = (ctx) => meet(ctx, ...Object.keys(MAX.PANTHEON.cast));
const likeOf = (who) => B[who].likes[0];
const other = (...who) => Object.keys(MAX.RECIPES).find((r) => who.every((w) => r !== B[w].favourite && !B[w].likes.includes(r)));

describe('points', () => {
  test('a liked dish, the favourite, a MAX plate of anything, and the one-time favourite bonus', () => {
    const st = E.fresh(), ses = E.session(['rosa']);
    expect(E.serve(st, ses, likeOf('rosa'), 'good')[0].add).toBe(R.like);
    expect(E.serve(st, ses, other('rosa'), 'good')).toEqual([]);
    expect(E.serve(st, ses, other('rosa'), 'max')[0].add).toBe(R.maxPlate);
    const f = E.serve(st, ses, B.rosa.favourite, 'max')[0];
    expect(f.found).toBe(true);
    expect(f.add).toBe(R.favourite + R.maxPlate + R.found);
    expect(st.found.rosa).toBe(1);
    expect(E.serve(st, ses, B.rosa.favourite, 'good')[0]).toMatchObject({ add: R.favourite, found: false });
    expect(st.pts.rosa).toBe(R.like + R.maxPlate + R.favourite + R.maxPlate + R.found + R.favourite);
  });
  test('plates count for every seated friend, whoever ordered them', () => {
    const st = E.fresh(), ses = E.session(['rosa', 'baron', 'bandit']);
    E.serve(st, ses, other('rosa', 'baron', 'bandit'), 'max');
    expect(st.pts).toEqual({ rosa: R.maxPlate, baron: R.maxPlate, bandit: R.maxPlate });
  });
  test('plates stop at the cap each shift; the favourite bonus and the end of shift are not capped', () => {
    const st = E.fresh(), ses = E.session(['rosa']);
    for (let i = 0; i < 20; i++) E.serve(st, ses, likeOf('rosa'), 'max');
    expect(st.pts.rosa).toBe(R.plateCap);
    E.serve(st, ses, B.rosa.favourite, 'max');
    expect(st.pts.rosa).toBe(R.plateCap + R.found);
    E.end(st, ses);
    expect(st.pts.rosa).toBe(R.plateCap + R.found + R.stay);
    E.end(st, ses); // a second shiftend for the same shift changes nothing
    expect(st.pts.rosa).toBe(R.plateCap + R.found + R.stay);
  });
  test('the end of a shift gives +stay to each seat, and an empty seat to nobody', () => {
    const st = E.fresh(); E.end(st, E.session(['rosa', null, 'baron']));
    expect(st.pts).toEqual({ rosa: R.stay, baron: R.stay });
  });
  test('Endless: every 5 finished waves count as a shift, with a fresh plate cap', () => {
    const st = E.fresh(), ses = E.session(['rosa']);
    for (let i = 0; i < 20; i++) E.serve(st, ses, likeOf('rosa'), 'max');
    for (let n = 2; n <= R.endlessWaves; n++) expect(E.wave(st, ses, n)).toEqual([]);
    expect(E.wave(st, ses, R.endlessWaves + 1)[0].add).toBe(R.stay);
    expect(E.wave(st, ses, R.endlessWaves + 1)).toEqual([]); // the same wave twice is one shift
    E.serve(st, ses, likeOf('rosa'), 'good');
    expect(st.pts.rosa).toBe(R.plateCap + R.stay + R.like);
    expect(E.wave(st, ses, 2 * R.endlessWaves + 1)[0].add).toBe(R.stay);
  });
  test('points never go down, and a heart reports the moment it fills', () => {
    const st = E.fresh(), ses = E.session(['rosa']); let filled = [];
    for (let s = 0; s < 40; s++) { const before = st.pts.rosa || 0; for (const r of [...E.serve(st, ses, B.rosa.favourite, 'max'), ...E.end(st, ses)]) if (r.heart >= 0) filled.push(r.heart); expect(st.pts.rosa).toBeGreaterThanOrEqual(before); Object.assign(ses, E.session(['rosa'])); }
    expect(filled).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('hearts and the campaign', () => {
  test('thresholds are BOND_RULES.need, opened in order, one at a time', () => {
    const st = E.fresh(), ctx = upTo('4-2');
    st.pts.rosa = R.need[0] - 1; expect(E.heart(st, 'rosa', ctx).state).toBe('filling');
    st.pts.rosa = R.need[1]; expect(E.heart(st, 'rosa', ctx)).toMatchObject({ n: 0, state: 'ready' });
    expect(E.open(st, 'rosa', ctx)).toBe(B.rosa.hearts[0]);
    expect(E.heart(st, 'rosa', ctx)).toMatchObject({ n: 1, state: 'ready' });
    E.open(st, 'rosa', ctx); expect(E.heart(st, 'rosa', ctx)).toMatchObject({ n: 2, state: 'filling' });
    expect(E.open(st, 'rosa', ctx)).toBe(null);
  });
  test('a filled heart waits for its campaign point, then opens', () => {
    const st = E.fresh(); st.pts.rosa = 999;
    const gate = B.rosa.hearts[1].after; expect(gate).not.toBe('');
    st.opened.rosa = 1;
    const before = ALL[ALL.indexOf(gate) - 1];
    expect(E.heart(st, 'rosa', upTo(before)).state).toBe('story');
    expect(E.ready(st, upTo(before))).not.toContain('rosa');
    expect(E.heart(st, 'rosa', upTo(gate)).state).toBe('ready');
  });
  test('every fifth heart waits for the ending', () => {
    for (const who of E.ids) { const st = E.fresh(); st.pts[who] = 999; st.opened[who] = 4; expect(E.heart(st, who, upTo('4-1')).state, who).not.toBe('ready'); }
  });
  test('nobody can be seated before they join', () => {
    for (const who of E.ids) { const j = B[who].joins; if (!j) { expect(E.joined(who, NONE)).toBe(true); continue; } expect(E.joined(who, metAll(upTo(ALL[ALL.indexOf(j) - 1] || 'x')))).toBe(false); expect(E.joined(who, metAll(upTo(j))), who).toBe(true); }
  });
});

describe("Encora's absence (away from 4-0 until 4-1)", () => {
  const gone = upTo('4-0'), back = upTo('4-1');
  test('she is away only between the two shifts', () => {
    expect(E.away('encora', upTo('3-2'))).toBe(false);
    expect(E.away('encora', gone)).toBe(true);
    expect(E.away('encora', back)).toBe(false);
  });
  test('while away she gets no seat, even the saved one, and gets it back afterwards', () => {
    const st = E.fresh(); st.seat = 'encora';
    expect(E.seats(st, gone, null)).not.toContain('encora');
    expect(E.seats(st, gone, null)[0]).toBe(null);
    expect(st.seat).toBe('encora');
    expect(E.seats(st, back, null)[0]).toBe('encora');
  });
  test('scenes she speaks in wait, even in another friend\'s hearts', () => {
    const st = E.fresh(); st.pts.encora = 999; st.opened.encora = 0;
    expect(E.heart(st, 'encora', gone).state).toBe('away');
    const host = E.ids.find((w) => w !== 'encora' && B[w].hearts.some((h, i) => h.scene.some((l) => l.who === 'encora') && (!h.after || ALL.indexOf(h.after) <= ALL.indexOf('4-0'))));
    if (host) { const i = B[host].hearts.findIndex((h) => h.scene.some((l) => l.who === 'encora')), s2 = E.fresh(); s2.pts[host] = 999; s2.opened[host] = i; expect(E.heart(s2, host, gone).state).toBe('away'); }
  });
  test('her perk is off while she is away', () => {
    const st = E.fresh(); st.seat = 'encora'; st.opened.encora = 3;
    expect(E.perk(st, gone)).toBe(null);
    expect(E.perk(st, back)).toBe('perk-encora');
  });
});

describe('who sits at the counter', () => {
  test('the saved seat first, then the one closest to a heart, then the one with the fewest points', () => {
    const st = E.fresh(); st.seat = 'rosa'; st.pts = { rosa: 3, baron: 5, bandit: 0, encora: 1 };
    // gaps to the next heart: baron 1, encora 5, bandit 6. Points: bandit 0
    expect(E.seats(st, NONE, null)).toEqual(['rosa', 'baron', 'bandit']);
  });
  test('ties go by order in the file', () => {
    expect(E.seats(E.fresh(), NONE, null)).toEqual([null, E.ids[0], E.ids[1]]);
  });
  test('drop-ins need a dish on the menu, unless nobody has one', () => {
    const st = E.fresh(), menu = [B.bandit.likes[0]], fans = E.ids.filter((w) => E.joined(w, NONE) && E.likes(w, menu));
    expect(E.seats(st, NONE, menu).slice(1).filter(Boolean).every((w) => fans.includes(w))).toBe(true);
    expect(E.seats(st, NONE, ['no-such-dish']).slice(1).filter(Boolean).length).toBe(2);
  });
  test('friends waiting for the story, and friends with every heart filled, do not drop in', () => {
    const st = E.fresh(); st.pts.encora = R.need[1]; st.opened.encora = 1; st.pts.rosa = R.need[4];
    const s = E.seats(st, NONE, null);
    expect(s).not.toContain('encora'); expect(s).not.toContain('rosa');
  });
  test('the saved seat never also drops in', () => {
    const st = E.fresh(); st.seat = 'baron'; expect(E.seats(st, NONE, null).filter((w) => w === 'baron').length).toBe(1);
  });
  test('the menu of a campaign shift and of an Endless kitchen', () => {
    expect(E.menuOf(0, 0, false)).toEqual(MAX.LEVELS[0][0].recipes);
    expect(E.menuOf(2, 1, true)).toContain(B.rosa.favourite);
  });
});

describe('perks', () => {
  test('each friend has one, registered as an upgrade that is never drafted', () => {
    for (const who of E.ids) {
      const p = B[who].hearts.find((h) => h.reward.type === 'perk').reward, u = MAX.UPGRADES[p.id];
      expect(u, who).toBeTruthy(); expect(u.max).toBe(0);
      const m = MAX.defaultMods(); u.apply(m); expect(JSON.stringify(m), who + ' changes something').not.toBe(JSON.stringify(MAX.defaultMods()));
    }
    for (let i = 0; i < 50; i++) for (const u of MAX.draftUpgrades([], 3, MAX.art.rng(i))) expect(u.max).toBeGreaterThan(0);
  });
  test('only the saved friend, only after the third heart', () => {
    const st = E.fresh(); st.seat = 'rosa'; st.opened = { rosa: 2, baron: 5 };
    expect(E.perk(st, NONE)).toBe(null);
    st.opened.rosa = 3; expect(E.perk(st, NONE)).toBe('perk-rosa');
  });
});

describe('the save', () => {
  const KEY = 'max-cooking-save';
  const load = (save) => loadGame({ storage: makeStorage({ [KEY]: JSON.stringify(save) }) });
  test('a version 1 save migrates with its progress and an empty friendship', () => {
    const M = load({ version: 1, epoch: MAX.save.EPOCH, stars: { '0-0': 2 }, cook: { smash: 4 } });
    expect(M.save.get('stars')).toEqual({ '0-0': 2 });
    expect(M.save.get('bonds')).toEqual(E.fresh());
    expect(M.save.data.version).toBe(MAX.save.VERSION);
  });
  test('a damaged friendship is cleaned: bad numbers, unknown friends, titles and looks not earned', () => {
    const M = load({ version: MAX.save.VERSION, epoch: MAX.save.EPOCH, bonds: { pts: { rosa: 12.7, nobody: 5, baron: -3, bandit: 'lots' }, opened: { rosa: 9, encora: 'x' }, found: { rosa: true, ghost: 1 }, seat: 'nobody', looks: { encora: 'apron' }, title: 'title-fake' } });
    const st = M.bonds.tidy(M.save.get('bonds'));
    expect(st.pts).toEqual({ rosa: 12, baron: 0 });
    expect(st.opened).toEqual({ rosa: 5 });
    expect(st.found).toEqual({ rosa: 1 });
    expect(st.seat).toBe(''); expect(st.looks).toEqual({}); expect(st.title).toBe('');
  });
  test('rubbish in place of the whole friendship gives a fresh one', () => {
    const M = load({ version: MAX.save.VERSION, epoch: MAX.save.EPOCH, bonds: [1, 2, 3] });
    expect(M.bonds.tidy(M.save.get('bonds'))).toEqual(E.fresh());
  });
  test('earned titles and looks are kept', () => {
    const st = Object.assign(E.fresh(), { opened: { rosa: 2, encora: 4 }, title: 'title-tomato', looks: { encora: 'apron' }, seat: 'rosa' });
    expect(E.tidy(st)).toMatchObject({ title: 'title-tomato', looks: { encora: 'apron' }, seat: 'rosa' });
  });
});

describe('the band (MAX-133): the Five Courses as friends', () => {
  const G = MAX.PANTHEON, five = G.friends;
  test('they come after the cast, in the order the player meets them, and MAX.BONDS stays the cast', () => {
    expect(E.ids.slice(-five.length)).toEqual(five);
    expect(five).toEqual(['midnight', 'umami', 'hangry', 'flambe', 'mise']);
    for (const who of five) { expect(E.band(who)).toBe(true); expect(MAX.BONDS[who]).toBeUndefined(); expect(B[who]).toBe(G.bonds[who]); }
    expect(E.band('rosa')).toBe(false);
  });
  test('each knocks once her shift is cleared, in meeting order, until she has been met', () => {
    expect(E.due(upTo('0-1'))).toEqual([]);
    expect(E.due(upTo('0-2'))).toEqual(['midnight']);
    expect(E.due(upTo('1-2'))).toEqual(['midnight', 'umami']);
    expect(E.due(meet(upTo('1-2'), 'midnight'))).toEqual(['umami']);
    expect(E.due(meet(upTo('4-2'), 'midnight', 'umami', 'hangry', 'flambe'))).toEqual(['mise']);
    expect(E.due(metAll(upTo('4-2')))).toEqual([]);
  });
  test('Al is not a friend yet: he never knocks, and nobody waits for him', () => {
    expect(E.ids).not.toContain('al'); expect(E.due(upTo('4-2'))).not.toContain('al');
  });
  test('nobody from the band sits at the counter before she is met', () => {
    const st = E.fresh(); st.seat = 'midnight';
    expect(E.seats(st, upTo('4-2'), null).filter((w) => w && E.band(w))).toEqual([]);
    expect(E.joined('midnight', upTo('4-2'))).toBe(false);
    expect(E.seats(st, meet(upTo('4-2'), 'midnight'), null)[0]).toBe('midnight');
  });
  test('a heart waits while a band member who speaks in it has not been met', () => {
    const i = B.hangry.hearts.findIndex((h) => h.scene.some((l) => l.who === 'mise')); expect(i).toBeGreaterThan(-1);
    const st = E.fresh(); st.pts.hangry = 999; st.opened.hangry = i;
    expect(E.heart(st, 'hangry', meet(upTo('4-2'), 'hangry')).state).toBe('story');
    expect(E.ready(st, meet(upTo('4-2'), 'hangry'))).not.toContain('hangry');
    expect(E.heart(st, 'hangry', meet(upTo('4-2'), 'hangry', 'mise')).state).toBe('ready');
  });
  test('her own first heart cannot open before her meet scene, even with points', () => {
    for (const who of five) { const st = E.fresh(); st.pts[who] = 999; expect(E.heart(st, who, upTo('4-2')).state, who).toBe('story'); expect(E.heart(st, who, metAll(upTo('4-2'))).state, who).toBe('ready'); }
  });
  test('the saved seat gives her perk once her third heart is open, and the save keeps her', () => {
    const st = Object.assign(E.fresh(), { seat: 'flambe', pts: { flambe: 40 }, opened: { flambe: 3 } }), ctx = metAll(upTo('4-2'));
    expect(E.perk(st, ctx)).toBe('perk-flambe');
    expect(E.perk(st, upTo('4-2'))).toBe(null); // not met: not seated
    expect(E.tidy(st)).toMatchObject({ seat: 'flambe', pts: { flambe: 40 }, opened: { flambe: 3 } });
  });
});

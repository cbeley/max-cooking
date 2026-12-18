// The regulars, wave 1 (MAX-042): each quirk does what its pill says, nothing breaks, and they arrive gently.
import { describe, expect, test } from 'vitest';
import { openKitchen } from '../helpers/kitchen.mjs';
import { loadGame } from '../helpers/load.mjs';

/** A waiting customer who is regular `id`, ordering `recipe`. */
function regular(k, id, recipe = 'smash', more = {}) {
  const c = k.customer(recipe, { patienceLeft: 60, maxPatience: 60, ...more });
  k.MAX.regulars.become(k.g, c, id);
  return c;
}
/** Hand customer c a plate of their dish at quality q; returns what it paid. */
function hand(k, c, q = 'perfect') {
  const before = k.g.score, pass = k.standAt('pass');
  c.x = c.tx = pass.x;
  k.chef.item = k.dish(c.recipe, q);
  k.tap('grab');
  return k.g.score - before;
}
/** What a plain customer pays for the same plate in a fresh kitchen. */
const plain = (recipe = 'smash', q = 'perfect') => openKitchen().serve(recipe, q, { patienceLeft: 60, maxPatience: 60 });
const near = (a, b, tol = 0.07) => expect(Math.abs(a / b - 1)).toBeLessThan(tol);

describe('who walks in, and when', () => {
  test('each kitchen introduces its own: Pam first, then the diner crowd, then the rest kitchen by kitchen', () => {
    const MAX = loadGame(),
      roster = (world, shift) => {
        MAX.startShift({ world, shift, seed: 3, difficulty: 'cook' });
        return MAX.regulars.roster(MAX.game);
      };
    expect(roster(0, 0)).toEqual(['pam']);
    expect(roster(0, 1)).toEqual(['pam', 'wendell', 'rita', 'fred']);
    expect(roster(1, 0)).toEqual(expect.arrayContaining(['chad', 'blogger']));
    expect(roster(1, 0)).not.toContain('annie');
    expect(roster(2, 0)).toEqual(expect.arrayContaining(['gary', 'inspector', 'annie']));
    expect(roster(4, 1)).toHaveLength(11);
  });
  test('over many shifts they all turn up, never as the first order, and never more than one at a time early on or when it is easy', () => {
    const MAX = loadGame(),
      seen = new Set();
    for (const [world, shift, difficulty] of [[0, 0, 'cook'], [0, 1, 'cook'], [1, 0, 'chill'], [1, 1, 'story'], [2, 0, 'cook'], [2, 1, 'cook'], [3, 0, 'max'], [3, 1, 'cook'], [4, 0, 'cook'], [4, 1, 'chill']])
      for (let seed = 1; seed <= 4; seed++) {
        MAX.bot.start('average');
        MAX.startShift({ world, shift, seed: seed * 101, difficulty });
        const g = MAX.game;
        let firstOrder = null;
        for (let i = 0; i < 60 * 200 && g.mode === 'play'; i++) {
          MAX.update(1 / 60);
          const here = g.customers.filter((c) => c.special && c.state !== 'leave' && c.state !== 'angry');
          for (const c of here) seen.add(c.special);
          if (firstOrder === null && g.customers.length) firstOrder = g.customers[0];
          expect(here.length).toBeLessThanOrEqual(world >= 2 && difficulty !== 'chill' && difficulty !== 'story' ? 2 : 1);
          if (world === 0 && shift === 0) for (const c of here) expect([c.special, g.t >= 30]).toEqual(['pam', true]);
        }
        expect(firstOrder && firstOrder.special).toBeFalsy();
      }
    for (const id of ['pam', 'wendell', 'fred', 'chad', 'blogger', 'annie', 'gary', 'inspector', 'purist', 'judge']) expect(seen).toContain(id);
  });
  test('a shift plays exactly as before until the first regular walks in: they roll their own dice', () => {
    const run = (withRegulars) => {
      const MAX = loadGame(),
        log = [];
      if (!withRegulars) MAX.regulars = null;
      MAX.on('*', (d, name) => log.push(name + ':' + (d && d.recipe ? d.recipe : '')));
      MAX.bot.start('average');
      MAX.startShift({ world: 1, shift: 1, seed: 77, difficulty: 'cook' });
      for (let i = 0; i < 60 * 130 && MAX.game.mode === 'play'; i++) MAX.update(1 / 60);
      return { log, cut: log.findIndex((e) => e.startsWith('regular:')) };
    };
    const a = run(true),
      b = run(false);
    expect(a.cut).toBeGreaterThan(20);
    expect(a.log.slice(0, a.cut)).toEqual(b.log.slice(0, a.cut));
  });
  test('no regulars at all in boss shifts', () => {
    const MAX = loadGame();
    MAX.bot.start('average');
    MAX.startShift({ world: 0, shift: 2, seed: 5, difficulty: 'cook' });
    for (let i = 0; i < 60 * 90 && MAX.game.mode === 'play'; i++) MAX.update(1 / 60);
    expect(MAX.game.customers.some((c) => c.special)).toBe(false);
    expect(MAX.game.cat).toBeNull();
  });
});

describe('the quirks', () => {
  test('Pam: sticky notes at two thirds and one third of her patience, and she pays less after each', () => {
    const k = openKitchen(),
      c = regular(k, 'pam', 'smash', { patienceLeft: 41, maxPatience: 60 });
    k.run(0.2);
    expect(c.notes).toBe(0);
    k.run(1.5);
    expect(c.notes).toBe(1);
    c.patienceLeft = 19.5;
    k.run(0.2);
    expect(c.notes).toBe(2);
    expect(k.events('regular', { id: 'pam', what: 'note' })).toHaveLength(2);
    expect(c.state).toBe('wait'); // a note is a warning, not a walkout
    const fast = openKitchen();
    near(hand(fast, regular(fast, 'pam')), plain() * 1.1);
    const late = openKitchen(),
      p = regular(late, 'pam');
    p.notes = 2;
    expect(hand(late, p)).toBeLessThan(plain());
  });
  test('Wendell wants MAX, Rita wants GOOD; together, PERFECT keeps the peace', () => {
    const pay = (id, q) => {
      const k = openKitchen();
      return hand(k, regular(k, id), q);
    };
    expect(pay('wendell', 'max')).toBeGreaterThan(plain('smash', 'max'));
    expect(pay('wendell', 'good')).toBeLessThan(plain('smash', 'good'));
    expect(pay('rita', 'good')).toBeGreaterThan(plain('smash', 'good'));
    expect(pay('rita', 'max')).toBeLessThan(plain('smash', 'max'));
    near(pay('debate', 'perfect'), plain('smash', 'perfect') * 1.3);
    near(pay('debate', 'good'), plain('smash', 'good'));
    const k = openKitchen(),
      c = regular(k, 'debate');
    expect([c.type, c.duo]).toEqual(['wendell', 'rita']);
    hand(k, c, 'max');
    expect(c.winner).toBe('wendell');
  });
  test('Totally Fine Fred: half as impatient while something burns, and tips more per fire', () => {
    const k = openKitchen(),
      c = regular(k, 'fred');
    k.run(2);
    const calm = 60 - c.patienceLeft;
    k.station('counter').fire = 1;
    const was = c.patienceLeft;
    k.run(2);
    near(was - c.patienceLeft, calm / 2, 0.1);
    const hot = openKitchen(),
      f = regular(hot, 'fred');
    hot.g.stations.filter((s) => s.type === 'counter').slice(-2).forEach((s) => (s.fire = 1));
    near(hand(hot, f), plain() * 1.5, 0.1);
  });
  test('Chart Chad: his tip rides a chart between x0.2 and x1.5, he orders the priciest dish, and a MAX plate moons it', () => {
    const k = openKitchen(),
      c = regular(k, 'chad');
    let lo = 9,
      hi = 0;
    for (let i = 0; i < 600; i++) {
      k.run(0.05);
      lo = Math.min(lo, c.tip);
      hi = Math.max(hi, c.tip);
    }
    expect(lo).toBeGreaterThanOrEqual(0.2);
    expect(hi).toBeLessThanOrEqual(1.5);
    expect(hi - lo).toBeGreaterThan(0.9); // it really swings
    const paid = hand(k, c, 'perfect');
    near(paid, plain() * c.paid, 0.1);
    const m = openKitchen(),
      mc = regular(m, 'chad');
    near(hand(m, mc, 'max'), plain('smash', 'max') * 1.8);
    const shop = openKitchen({ customers: true });
    shop.run(60);
    const priciest = shop.g.menu.slice().sort((a, b) => shop.MAX.RECIPES[b].price - shop.MAX.RECIPES[a].price)[0];
    const ch = regular(shop, 'chad', shop.g.menu[0]);
    expect(ch.recipe).toBe(priciest);
  });
  test('The Recipe Blogger: no order and no waiting while she tells her story; ACTION at the pass jumps to the recipe', () => {
    const k = openKitchen(),
      c = regular(k, 'blogger');
    expect(c.recipe).toBeNull();
    expect(c.order).toBe('smash');
    k.run(3);
    expect(c.patienceLeft).toBe(60);
    k.run(6.2);
    expect(c.recipe).toBe('smash');
    near(hand(k, c), plain() * 1.1);
    const s = openKitchen(),
      b = regular(s, 'blogger'),
      pass = s.standAt('pass');
    b.x = b.tx = pass.x;
    s.tap('action');
    expect([b.recipe, b.skipped]).toEqual(['smash', true]);
    expect(s.count('regular', { what: 'skip' })).toBe(1);
    near(hand(s, b), plain() * 0.9);
  });
  test('Any% Annie: less patience, and a PERSONAL BEST pays well only when served fast', () => {
    const k = openKitchen(),
      c = regular(k, 'annie');
    expect(c.maxPatience).toBeLessThan(60);
    near(hand(k, c), plain() * 1.4);
    const s = openKitchen(),
      slow = regular(s, 'annie');
    slow.patienceLeft = slow.maxPatience * 0.3;
    slow.patience = 0.3;
    expect(hand(s, slow)).toBeLessThan(plain());
    const story = openKitchen({ difficulty: 'story' }),
      calm = regular(story, 'annie');
    expect(calm.maxPatience).toBe(60); // on STORY she is not in a hurry
  });
  test('Gains Gary: orders the same dish three times, each rep pays a bit more, and the full set fills the meter', () => {
    const k = openKitchen(),
      c = regular(k, 'gary');
    const pays = [];
    for (let rep = 0; rep < 3; rep++) {
      pays.push(hand(k, c));
      k.g.streak = 0;
      k.g.combo = 1;
      k.run(1.3);
    }
    expect(k.events('regular', { what: 'rep' })).toHaveLength(2);
    expect(k.count('regular', { what: 'set' })).toBe(1);
    expect(c.state).toBe('leave');
    expect(pays[2]).toBeGreaterThan(pays[0]);
    expect(k.g.meter).toBeGreaterThan(0.15);
  });
  test('Inspector Pennywhistle: every fire or bit of food on the floor is a strike, and strikes cost her tip', () => {
    const k = openKitchen(),
      c = regular(k, 'inspector');
    k.run(3);
    expect(c.strikes).toBe(0);
    k.S.toFloor(k.food('beef'), 500, 540);
    k.run(3.1);
    expect(c.strikes).toBe(1);
    expect(k.count('regular', { what: 'strike' })).toBe(1);
    const clean = openKitchen();
    near(hand(clean, regular(clean, 'inspector')), plain() * 1.3);
    const messy = openKitchen(),
      m = regular(messy, 'inspector');
    m.strikes = 3;
    near(hand(messy, m), plain() * 0.6);
    const chill = openKitchen({ difficulty: 'chill' }),
      h = regular(chill, 'inspector');
    h.strikes = 3;
    expect(hand(chill, h) / openKitchen({ difficulty: 'chill' }).serve('smash', 'perfect', { patienceLeft: 60 * 1.7, maxPatience: 60 * 1.7 })).toBeGreaterThan(0.8);
  });
  test('The Purist: a plate placed by hand pays more; a thrown one is "not a frisbee"', () => {
    const k = openKitchen();
    near(hand(k, regular(k, 'purist')), plain() * 1.15);
    const t = openKitchen(),
      c = regular(t, 'purist'),
      paid = t.MAX.regulars.serve(t.g, c, { q: 'perfect', trick: true });
    expect(paid).toBe(0.5);
  });
  test('The Tasteburst Judge: MAX sets off a Tasteburst and pays big; GOOD gets a speech', () => {
    const k = openKitchen(),
      c = regular(k, 'judge');
    near(hand(k, c, 'max'), plain('smash', 'max') * 1.6);
    expect(k.events('regular', { what: 'serve' })[0].burst).toBe(true);
    expect(k.g.stats.tasteburst).toBe(1);
    const g = openKitchen();
    expect(hand(g, regular(g, 'judge'), 'good')).toBeLessThan(plain('smash', 'good'));
  });
  test('a regular who is lost says so, and breaks the combo like anybody', () => {
    const k = openKitchen(),
      c = regular(k, 'gary', 'smash', { patienceLeft: 0.5 });
    k.run(1);
    expect(c.state).toBe('angry');
    expect(c.line && c.line.s).toBeTruthy();
    expect(k.count('regular', { what: 'failrep' })).toBe(1);
  });
});

describe('Counter Cat', () => {
  /** A kitchen with one thing on one counter and the cat due now. */
  function catKitchen(o = {}) {
    const k = openKitchen(o),
      st = k.g.stations.find((s) => s.type === 'counter' && [[0, 1], [0, -1]].some(([dx, dy]) => !k.S.isSolid(s.col + dx, s.row + dy)));
    st.item = k.food('beef');
    k.g.reg.catAt = k.g.t;
    k.run(0.1);
    expect(k.g.cat && k.g.cat.st).toBe(st);
    return { k, st, it: st.item };
  }
  test('she hops onto the counter with something on it, stares, then pushes it off: it flies and lands on the floor, not lost', () => {
    const { k, st, it } = catKitchen();
    k.run(1);
    expect(k.g.cat.phase).toBe('stare');
    k.run(4.6);
    expect(st.item).toBeNull();
    k.run(1);
    const l = k.g.items.find((q) => q.item === it);
    expect(l).toBeTruthy();
    expect(l.fly).toBeNull();
    expect(k.g.stats.catPush).toBe(1);
    k.run(5);
    expect(k.g.cat).toBeNull();
    expect(st.cat).toBe(false);
  });
  test('nothing can be put on the counter under her, and the chef is told why', () => {
    const { k, st } = catKitchen();
    st.item = null;
    k.g.cat.item = 0;
    k.standAt(st);
    k.chef.item = k.food('bun');
    k.tap('grab');
    expect(st.item).toBeNull();
    expect(k.events('deny')[0].text).toBe('THE CAT IS SITTING THERE');
  });
  test('take the thing first and she loses interest', () => {
    const { k, st, it } = catKitchen();
    k.run(1);
    k.standAt(st);
    k.tap('grab');
    expect(k.chef.item).toBe(it);
    k.run(4);
    expect(k.g.stats.catPush || 0).toBe(0);
    expect(['loaf', 'leave', null]).toContain(k.g.cat && k.g.cat.phase);
  });
  test('ACTION with empty hands shoos her; ACTION holding food makes a friend who fills the MAX meter and never comes back', () => {
    const a = catKitchen();
    a.k.run(1);
    a.k.standAt(a.st);
    a.k.tap('action');
    expect(a.k.g.cat.phase).toBe('leave');
    expect(a.k.g.stats.catShoo).toBe(1);
    expect(a.st.item).toBe(a.it);
    const b = catKitchen();
    b.k.run(1);
    b.k.standAt(b.st);
    b.k.chef.item = b.k.food('bun');
    b.k.tap('action');
    expect(b.k.chef.item).toBeNull();
    expect(b.k.g.stats.catBribe).toBe(1);
    expect(b.k.g.meter).toBeGreaterThanOrEqual(0.25);
    expect(b.k.g.reg.catFriend).toBe(true);
  });
  test('on STORY she only stares, then lets it be', () => {
    const { k, st, it } = catKitchen({ difficulty: 'story' });
    k.run(12);
    expect(st.item).toBe(it);
    expect(k.g.stats.catPush || 0).toBe(0);
  });
  test('with nothing loose about, she nudges a clean plate off the stack instead', () => {
    const k = openKitchen();
    k.g.reg.catAt = k.g.t;
    k.run(7);
    expect(k.g.stats.catPush).toBe(1);
    expect(k.g.items.some((l) => l.item.kind === 'plate')).toBe(true);
  });
});

// The roguelite upgrade pool and the draft. The save and campaign progress live in src/core/save.js. Owner: Agent 7.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});

  // ================= UPGRADES =================
  // tag = the build it belongs to; the draft leans towards tags already owned.
  const U = (MAX.UPGRADES = {});
  // What a tag means, in words a first-time player gets: shown on the draft cards instead of 'GREED BUILD' (MAX-172).
  MAX.UPGRADE_TAGS = { speed: 'Faster cooking', perfect: 'Perfect dishes', greed: 'Go for MAX', combo: 'Big combos', max: 'More MAX MODE', fire: 'Playing with fire', throw: 'Throwing', cash: 'More points', friend: 'A gift from a friend' };
  const add = (id, name, tag, rarity, max, icon, desc, apply) => { U[id] = { id, name, tag, rarity, max, icon, desc, apply }; };
  const x = (m, k, v) => { m[k] = (m[k] == null ? 1 : m[k]) * v; };
  const p = (m, k, v) => { m[k] = (m[k] || 0) + v; };
  const ck = (m, v, ...ks) => { for (const k of ks) m.cookSpeedBy[k] *= v; };

  const win = (m, v) => { x(m, 'winGood', v); x(m, 'winPerfect', v); x(m, 'winMax', v); };

  // FIRE: leave things burning on purpose.
  add('pyro', 'Pyromaniac', 'fire', 'rare', 2, 'fire', '+25% score for every station on fire. You monster.', (m) => p(m, 'fireBonus', 0.25));
  add('asbestos', 'Asbestos Socks', 'fire', 'common', 1, 'boot', 'Fire can\'t hurt chefs, and you stamp it out fast.', (m) => { m.fireProof = true; });
  add('backdraft', 'Backdraft', 'fire', 'rare', 2, 'fire', 'Each burning station makes all cookers 20% faster. Fire spreads 30% more.', (m) => { p(m, 'fireHeat', 0.2); x(m, 'fireSpread', 1.3); });
  add('charcoal', 'Charcoal Is A Flavour', 'fire', 'epic', 1, 'flame', 'Customers accept burnt food at 60% price.', (m) => { m.burntServe = Math.max(m.burntServe || 0, 0.6); });
  add('sprinkler', 'Dodgy Sprinklers', 'fire', 'common', 1, 'water', 'Fire never spreads. Extinguisher works 50% faster.', (m) => { m.fireSpread = 0; x(m, 'extSpeed', 1.5); });

  // THROW: the pass is merely a suggestion.
  add('cannon', 'Cannon Arm', 'throw', 'common', 2, 'throwArm', 'Throw 35% further and charge 50% faster.', (m) => { x(m, 'throwRange', 1.35); x(m, 'throwCharge', 1.5); });
  add('trickster', 'Showboat', 'throw', 'rare', 2, 'star', 'Trick shots score 50% more and add +1 combo. Walking is 5% slower.', (m) => { x(m, 'trickMult', 1.5); p(m, 'throwCombo', 1); x(m, 'speed', 0.95); });
  add('meteor', 'Meteor Toss', 'throw', 'epic', 1, 'fire', 'Food thrown into a cooker lands 40% cooked.', (m) => p(m, 'throwCook', 0.4));
  add('stickyhands', 'Sticky Mitts', 'throw', 'common', 2, 'magnet', 'Throws home in on stations, and chefs catch from 60% further.', (m) => { p(m, 'magnet', 50); x(m, 'catchRadius', 1.6); });

  // PERFECT: slow, calm, immaculate.
  add('thermo', 'Grandma\'s Thermometer', 'perfect', 'common', 2, 'thermo', 'Food stays PERFECT 35% longer.', (m) => x(m, 'winPerfect', 1.35));
  add('slowlow', 'Low And Slow', 'perfect', 'rare', 1, 'snail', 'Cookers are 10% slower, but PERFECT and MAX last 50% longer.', (m) => { x(m, 'cookSpeed', 0.9); x(m, 'winPerfect', 1.5); x(m, 'winMax', 1.5); });
  add('michelin', 'Critic\'s Darling', 'perfect', 'rare', 2, 'star', 'PERFECT dishes score 35% more. GOOD ones score 20% less.', (m) => { x(m, 'qPerfect', 1.35); x(m, 'qGood', 0.8); });
  add('zen', 'Zen Garnish', 'perfect', 'common', 2, 'heart', 'Customers are 20% more patient.', (m) => x(m, 'patience', 1.2));

  // GREED: ride the MAX window.
  add('edgelord', 'Living On The Edge', 'greed', 'epic', 1, 'max', 'MAX dishes score 50% more. Food stays PERFECT 25% less long.', (m) => { x(m, 'qMax', 1.5); x(m, 'winPerfect', 0.75); });
  add('nerves', 'Nerves Of Steel', 'greed', 'common', 2, 'shield', 'Boss attacks warn you 30% longer and stun you half as long.', (m) => { x(m, 'bossWarn', 1.3); x(m, 'stunTime', 0.5); });
  add('widemax', 'To The MAX', 'greed', 'rare', 2, 'max', 'Food stays MAX 40% longer.', (m) => x(m, 'winMax', 1.4));

  // COMBO: never, ever drop it.
  add('hothands', 'Hot Streak', 'combo', 'common', 2, 'combo', 'Your combo climbs 35% faster.', (m) => x(m, 'comboStep', 1.35));
  add('skyhigh', 'Sky\'s The Limit', 'combo', 'rare', 3, 'combo', 'Your combo can go 2 higher, and climbs 15% faster.', (m) => { p(m, 'comboCap', 2); x(m, 'comboStep', 1.15); });
  add('insurance', 'Combo Insurance', 'combo', 'rare', 2, 'shield', 'Once a shift, a mistake does not break your combo.', (m) => p(m, 'combosave', 1));
  add('snowball', 'Snowball', 'combo', 'epic', 1, 'combo', 'Your combo climbs twice as fast, but customers are 15% less patient.', (m) => { x(m, 'comboStep', 2); x(m, 'patience', 0.85); });
  add('goodvibes', 'Contagious Vibes', 'combo', 'common', 2, 'heart', 'Every serve gives the other customers 3 seconds back.', (m) => p(m, 'serveTime', 3));

  // MAX MODE: press Q, apologise later.
  add('overdrive', 'Overdrive', 'max', 'rare', 2, 'max', 'MAX MODE lasts 3 seconds longer.', (m) => p(m, 'maxTime', 3));
  add('espresso', 'Nine Espressos', 'max', 'common', 2, 'bolt', 'MAX meter fills 30% faster.', (m) => x(m, 'meterGain', 1.3));
  add('preheat', 'Preheated Ego', 'max', 'common', 1, 'bolt', 'Start every shift with half a MAX meter.', (m) => p(m, 'startMeter', 0.5));
  add('triple', 'Triple MAX', 'max', 'epic', 1, 'max', 'MAX MODE scores x3 instead of x2, but is 1 second shorter.', (m) => { p(m, 'maxScore', 1); p(m, 'maxTime', -1); });
  add('knifeshow', 'Knife Show', 'max', 'common', 2, 'knife', 'Finishing a chop adds 2% MAX meter.', (m) => p(m, 'chopMeter', 0.02));

  // SPEED: general kitchen horsepower.
  add('skates', 'Roller Skates', 'speed', 'rare', 1, 'boot', 'Move 20% faster. Let go and you stop on the spot.', (m) => { x(m, 'speed', 1.2); p(m, 'skates', 1); }); // MAX-064: no slide; see sim.js stepChef
  add('sneakers', 'Sensible Clogs', 'speed', 'common', 2, 'boot', 'Move 10% faster with more grip.', (m) => { x(m, 'speed', 1.1); x(m, 'grip', 1.2); });
  add('rocket', 'Rocket Clogs', 'speed', 'common', 2, 'dash', 'Dash 20% harder, 30% more often.', (m) => { x(m, 'dashPower', 1.2); x(m, 'dashCd', 0.7); });
  add('bigknife', 'Comically Large Knife', 'speed', 'common', 2, 'knife', 'Chop 40% faster.', (m) => x(m, 'chopSpeed', 1.4));
  add('robochop', 'Robo-Chop', 'speed', 'rare', 2, 'robotArm', 'Boards slowly chop by themselves.', (m) => p(m, 'autoChop', 0.15));
  add('propane', 'Propane Salesman', 'speed', 'rare', 2, 'fire', 'Pans and grills cook 30% faster. Food also burns 10% sooner.', (m) => { ck(m, 1.3, 'pan', 'grill'); win(m, 0.9); });
  add('bubbles', 'Rolling Boil', 'speed', 'common', 2, 'pot', 'Pots, fryers and ovens cook 25% faster.', (m) => ck(m, 1.25, 'pot', 'fryer', 'oven'));

  // BUSINESS
  add('inflation', 'Inflation', 'cash', 'rare', 2, 'coin', 'Prices +25%. Customers are 10% less patient.', (m) => { x(m, 'priceMult', 1.25); x(m, 'patience', 0.9); });
  add('overtime', 'Unpaid Overtime', 'cash', 'common', 2, 'clock', 'Shifts last 15 seconds longer.', (m) => p(m, 'extraTime', 15));
  add('influencer', 'Gone Viral', 'cash', 'rare', 1, 'star', 'Customers arrive 30% faster.', (m) => x(m, 'spawnRate', 1.3));
  add('tipjar', 'Guilt-Trip Tip Jar', 'cash', 'common', 2, 'coin', 'Speed tips are 60% bigger.', (m) => x(m, 'tipMult', 1.6));
  add('heavyfood', 'Extra Gravy', 'cash', 'common', 2, 'boss', 'Bosses take 25% more damage per dish.', (m) => x(m, 'bossDmg', 1.25));

  const WEIGHT = { common: 10, rare: 6, epic: 2.5 };
  MAX.countUpgrade = (ids, id) => ids.reduce((n, k) => n + (k === id), 0);
  /** n distinct upgrades the run can still take; owned tags are likelier so builds come together. */
  MAX.draftUpgrades = function (owned, n, rand) {
    rand = rand || Math.random; const tags = {}; for (const id of owned) if (U[id]) tags[U[id].tag] = (tags[U[id].tag] || 0) + 1;
    const pool = Object.values(U).filter((u) => MAX.countUpgrade(owned, u.id) < u.max), out = [];
    while (out.length < n && pool.length) {
      const w = pool.map((u) => WEIGHT[u.rarity] * (1 + Math.min(1.5, 0.5 * (tags[u.tag] || 0))) * (out.some((o) => o.tag === u.tag) ? 0.45 : 1));
      let r = rand() * w.reduce((a, b) => a + b, 0), i = 0; while (i < w.length - 1 && (r -= w[i]) > 0) i++;
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  };
})();

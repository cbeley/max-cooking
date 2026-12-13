// Save data (versioned), campaign progression and the roguelite upgrade pool. Owner: Agent 7.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});

  // ================= SAVE =================
  const KEY = 'max-cooking-save', VERSION = 1;
  const fresh = () => ({
    v: VERSION,
    settings: { music: 0.7, sfx: 0.9, mute: false, reduced: null, shake: 1 }, // reduced null = follow the OS
    stars: {}, best: {},            // keyed 'world-shift'
    crowns: {},                     // 'world-shift' -> 1 for a 3-star clear on MAX difficulty
    difficulty: 'cook', players: 1, // last choices
    cook: {},                       // recipeId -> times served
    facts: {},                      // recipeId -> 1 once its fact is earned
    run: { upgrades: [], cleared: {} }, // the current loadout; cleared shifts don't hand out a second draft
    bossLosses: {},                 // world -> defeats in a row; the engine eases the boss with each one
    endless: [],                    // [{name, score, wave, players}] best first, 10 max
    story: { seen: {}, met: {} },   // scenes played and characters introduced (src/ui/story.js)
    learned: {},                    // tutorial steps already done
    totals: { serves: 0, maxes: 0, shifts: 0 },
  });
  // MIGRATE[n] upgrades a version-n save to n+1.
  const MIGRATE = {};
  const obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  function load() {
    const d = fresh();
    try {
      let s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!obj(s) || !(s.v <= VERSION)) return d;
      while (s.v < VERSION) { if (!MIGRATE[s.v]) return d; s = MIGRATE[s.v](s); }
      // Take only fields whose shape matches, so a damaged save can't crash the game.
      for (const k in d) {
        if (Array.isArray(d[k])) { if (Array.isArray(s[k])) d[k] = s[k]; }
        else if (obj(d[k])) { if (obj(s[k])) Object.assign(d[k], s[k]); }
        else if (typeof s[k] === typeof d[k]) d[k] = s[k];
      }
      for (const k of ['stars', 'best', 'cook', 'bossLosses', 'totals']) for (const q in d[k]) if (typeof d[k][q] !== 'number' || !(d[k][q] >= 0) || !isFinite(d[k][q])) d[k][q] = 0; // counts must be counts: text here once made a boss unbeatable
      if (!Array.isArray(d.run.upgrades)) d.run.upgrades = [];
      if (!obj(d.run.cleared)) d.run.cleared = {};
      if (!/^(chill|cook|max)$/.test(d.difficulty)) d.difficulty = 'cook'; if (d.players !== 2) d.players = 1; d.v = VERSION;
      d.endless = d.endless.filter((e) => obj(e) && isFinite(e.score)).slice(0, 10);
    } catch (e) { /* storage blocked or damaged: play with a fresh save */ }
    return d;
  }
  let data = load();
  const write = () => { if (!MAX.noSave) try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode */ } };
  MAX.save = { get: (k) => data[k], set(k, v) { data[k] = v; write(); }, commit: write, reset() { const s = data.settings; data = fresh(); data.settings = s; write(); }, VERSION };

  // ================= PROGRESSION =================
  const key = (w, s) => w + '-' + s;
  const P = (MAX.progress = {
    stars: (w, s) => data.stars[key(w, s)] || 0,
    crown: (w, s) => !!data.crowns[key(w, s)],
    crownCount: () => Object.keys(data.crowns).length,
    best: (w, s) => data.best[key(w, s)] || 0,
    total() { let n = 0; for (const k in data.stars) n += data.stars[k]; return n; },
    unlocked(w, s) { return s > 0 ? P.stars(w, s - 1) > 0 : w === 0 || P.stars(w - 1, 2) > 0; },
    endlessUnlocked: () => P.stars(0, 2) > 0,
    bossLosses: (w) => data.bossLosses[w] || 0,
    /** Where "continue" should go: the first open shift without a star. */
    next() { for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) if (!P.stars(w, s)) return { world: w, shift: s }; return { world: 4, shift: 2 }; },
    /** Record a finished campaign shift. draft = this clear earns an upgrade. */
    record(w, s, stars, score, difficulty) {
      if (stars >= 3 && difficulty === 'max') data.crowns[key(w, s)] = 1;
      const k = key(w, s), newBest = score > P.best(w, s), draft = stars > 0 && !data.run.cleared[k];
      data.stars[k] = Math.max(P.stars(w, s), stars); if (newBest) data.best[k] = score;
      if (stars > 0) data.run.cleared[k] = 1;
      if (s === 2) data.bossLosses[w] = stars > 0 ? 0 : P.bossLosses(w) + 1;
      data.totals.shifts++; write(); return { newBest, draft };
    },
    addUpgrade(id) { data.run.upgrades.push(id); write(); },
    newRun() { data.run = { upgrades: [], cleared: {} }; write(); },
    hasCooked: (id) => MAX.RECIPES[id].parts.some((k) => /\.(pan|pot|grill|fryer|oven)$/.test(k)),
    /** Count a serve. Facts need an all-MAX plate (or any serve, for dishes with nothing to cook). Returns {recipe, fact} for new unlocks. */
    served(recipe, q, allMax) { if (!recipe || !MAX.RECIPES[recipe]) return {}; const fact = !data.facts[recipe] && (allMax || !P.hasCooked(recipe)); if (fact) data.facts[recipe] = 1; const first = !data.cook[recipe]; data.cook[recipe] = (data.cook[recipe] || 0) + 1; data.totals.serves++; if (q === 'max') data.totals.maxes++; if (first || fact) write(); return { recipe: first, fact }; },
    endlessRank: (score) => { const i = data.endless.findIndex((e) => score > e.score); return i >= 0 ? i : data.endless.length < 10 ? data.endless.length : -1; },
    addEndless(e) { data.endless.push(e); data.endless.sort((a, b) => b.score - a.score); data.endless.length = Math.min(10, data.endless.length); write(); },
  });

  // ================= UPGRADES =================
  // tag = the build it belongs to; the draft leans towards tags already owned.
  const U = (MAX.UPGRADES = {});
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
  add('thermo', 'Grandma\'s Thermometer', 'perfect', 'common', 2, 'thermo', 'PERFECT window 35% wider.', (m) => x(m, 'winPerfect', 1.35));
  add('slowlow', 'Low And Slow', 'perfect', 'rare', 1, 'snail', 'Cookers are 10% slower, but PERFECT and MAX last 50% longer.', (m) => { x(m, 'cookSpeed', 0.9); x(m, 'winPerfect', 1.5); x(m, 'winMax', 1.5); });
  add('michelin', 'Critic\'s Darling', 'perfect', 'rare', 2, 'star', 'PERFECT dishes score 35% more. GOOD ones score 20% less.', (m) => { x(m, 'qPerfect', 1.35); x(m, 'qGood', 0.8); });
  add('zen', 'Zen Garnish', 'perfect', 'common', 2, 'heart', 'Customers are 20% more patient.', (m) => x(m, 'patience', 1.2));

  // GREED: ride the MAX window.
  add('edgelord', 'Living On The Edge', 'greed', 'epic', 1, 'max', 'MAX dishes score 50% more. PERFECT window shrinks by 25%.', (m) => { x(m, 'qMax', 1.5); x(m, 'winPerfect', 0.75); });
  add('nerves', 'Nerves Of Steel', 'greed', 'common', 2, 'shield', 'Boss attacks warn you 30% longer and stun you half as long.', (m) => { x(m, 'bossWarn', 1.3); x(m, 'stunTime', 0.5); });
  add('widemax', 'To The MAX', 'greed', 'rare', 2, 'max', 'MAX window 40% wider.', (m) => x(m, 'winMax', 1.4));

  // COMBO: never, ever drop it.
  add('hothands', 'Hot Streak', 'combo', 'common', 2, 'combo', 'Combo multiplier climbs 35% faster.', (m) => x(m, 'comboStep', 1.35));
  add('skyhigh', 'Sky\'s The Limit', 'combo', 'rare', 3, 'combo', 'Combo multiplier cap +2, and it climbs 15% faster.', (m) => { p(m, 'comboCap', 2); x(m, 'comboStep', 1.15); });
  add('insurance', 'Combo Insurance', 'combo', 'rare', 2, 'shield', 'Forgives one combo break per shift.', (m) => p(m, 'combosave', 1));
  add('snowball', 'Snowball', 'combo', 'epic', 1, 'combo', 'Multiplier climbs twice as fast, but customers are 15% less patient.', (m) => { x(m, 'comboStep', 2); x(m, 'patience', 0.85); });
  add('goodvibes', 'Contagious Vibes', 'combo', 'common', 2, 'heart', 'Every serve gives the other customers 3 seconds back.', (m) => p(m, 'serveTime', 3));

  // MAX MODE: press Q, apologise later.
  add('overdrive', 'Overdrive', 'max', 'rare', 2, 'max', 'MAX MODE lasts 3 seconds longer.', (m) => p(m, 'maxTime', 3));
  add('espresso', 'Nine Espressos', 'max', 'common', 2, 'bolt', 'MAX meter fills 30% faster.', (m) => x(m, 'meterGain', 1.3));
  add('preheat', 'Preheated Ego', 'max', 'common', 1, 'bolt', 'Start every shift with half a MAX meter.', (m) => p(m, 'startMeter', 0.5));
  add('triple', 'Triple MAX', 'max', 'epic', 1, 'max', 'MAX MODE scores x3 instead of x2, but is 1 second shorter.', (m) => { p(m, 'maxScore', 1); p(m, 'maxTime', -1); });
  add('knifeshow', 'Knife Show', 'max', 'common', 2, 'knife', 'Finishing a chop adds 2% MAX meter.', (m) => p(m, 'chopMeter', 0.02));

  // SPEED: general kitchen horsepower.
  add('skates', 'Roller Skates', 'speed', 'rare', 1, 'boot', 'Move 20% faster. Stopping is a little harder.', (m) => { x(m, 'speed', 1.2); x(m, 'grip', 0.85); });
  add('sneakers', 'Sensible Clogs', 'speed', 'common', 2, 'boot', 'Move 10% faster with more grip.', (m) => { x(m, 'speed', 1.1); x(m, 'grip', 1.2); });
  add('rocket', 'Rocket Clogs', 'speed', 'common', 2, 'dash', 'Dash 20% harder, 30% more often.', (m) => { x(m, 'dashPower', 1.2); x(m, 'dashCd', 0.7); });
  add('bigknife', 'Comically Large Knife', 'speed', 'common', 2, 'knife', 'Chop 40% faster.', (m) => x(m, 'chopSpeed', 1.4));
  add('robochop', 'Robo-Chop', 'speed', 'rare', 2, 'robotArm', 'Boards slowly chop by themselves.', (m) => p(m, 'autoChop', 0.15));
  add('propane', 'Propane Salesman', 'speed', 'rare', 2, 'fire', 'Pans and grills cook 30% faster. Every doneness window is 10% shorter.', (m) => { ck(m, 1.3, 'pan', 'grill'); win(m, 0.9); });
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

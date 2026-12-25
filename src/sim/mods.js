// Engine foundations: event bus, tunables (upgrades mutate these) and the MAX.game shape. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});

  // ---- Event bus ------------------------------------------------------------------------------
  // MAX.on('*', (data, evt) => {}) hears everything. Returns an unsubscribe function.
  const subs = MAX._subs || (MAX._subs = {});
  MAX.on = (evt, fn) => { (subs[evt] = subs[evt] || []).push(fn); return () => { subs[evt] = subs[evt].filter((f) => f !== fn); }; };
  MAX.emit = (evt, data) => {
    data = data || {};
    for (const key of [evt, '*']) for (const fn of subs[key] || []) { try { fn(data, evt); } catch (e) { console.error('[event ' + evt + ']', e); } }
  };

  // ---- Tunables -------------------------------------------------------------------------------
  // Fresh copy per shift; each owned upgrade's apply(mods) mutates it.
  // Unless noted: 1 = normal and it multiplies, 0 = off and it adds.
  MAX.defaultMods = () => ({
    // Movement
    speed: 1,            // x walking speed
    dashCd: 1,           // x dash cooldown (lower is better)
    dashPower: 1,        // x dash speed
    grip: 1,             // x acceleration and friction; also resists lowgrav and belts
    skates: 0,           // Roller Skates (MAX-064): hold their line and stop like plain shoes (sim.js skate)
    stunTime: 1,         // x time stunned by boss attacks
    reach: 1,            // x interaction distance
    // Chop
    chopSpeed: 1,        // x progress per hit
    chopCrit: 0,         // + chance (0..1) that any hit crits; on-the-beat taps always do
    chopMeter: 0,        // + meter (0..1) per finished chop
    autoChop: 0,         // progress/s that boards chop by themselves (0.15 = about 7s)
    // Cook
    cookSpeed: 1,        // x speed until done, all cookers
    cookSpeedBy: { pan: 1, pot: 1, grill: 1, fryer: 1, oven: 1 }, // x speed until done, per cooker
    winGood: 1, winPerfect: 1, winMax: 1, // x time spent in each doneness window
    // Fire
    fireSpread: 1,       // x spread rate (0 = never)
    fireProof: false,    // true: chefs are not singed by burning stations and stamp fires out fast
    fireBonus: 0,        // + score fraction per burning station
    fireHeat: 0,         // + cook speed fraction per burning station
    burntServe: 0,       // price fraction at which burnt food may be plated and sold (0 = not accepted)
    extSpeed: 1,         // x extinguishing speed
    // Throw
    throwRange: 1,       // x max distance
    throwCharge: 1,      // x charge speed
    trickMult: 1,        // x the x1.5 trick-shot bonus
    throwCombo: 0,       // + streak per trick shot
    magnet: 0,           // + px of landing assist
    throwCook: 0,        // + cook progress when a throw lands in a cooker
    catchRadius: 1,      // x distance at which the other chef catches
    // Orders
    patience: 1,         // x customer patience
    combosave: 0,        // combo breaks forgiven per shift
    comboStep: 1,        // x how fast the multiplier climbs
    comboCap: 5,         // multiplier cap
    extraTime: 0,        // + seconds per shift
    serveTime: 0,        // seconds of patience given back to the other orders per serve
    spawnRate: 1,        // x customer arrival rate
    // Score
    priceMult: 1,        // x base price
    tipMult: 1,          // x speed tip
    qGood: 1, qPerfect: 1, qMax: 1, // x on top of the base quality values (1 / 1.5 / 2.25)
    bossDmg: 1,          // x damage per dish
    bossWarn: 1,         // x telegraph time
    // MAX MODE
    meterGain: 1,        // x meter gains
    maxTime: 8,          // seconds
    maxScore: 2,         // x score while active
    startMeter: 0,       // 0..1 meter at shift start
  });

  // ---- Live state ------------------------------------------------------------------------------
  // Everything outside js/engine treats this as read-only.
  //  chef     {id, x,y (feet), vx,vy, fx,fy (unit facing), dir, walk, item (= carry), target, stun, dashT, dashCd, chopT (0..1 anim), charge (0..1 or 0), aim:{x,y,lock}|null, spray, sad}
  //  item     {uid, kind:'food'|'plate'|'ext', ...}   food {ing,state,q:null|'good'|'perfect'|'max',p,cooker,chop,crits,burnt}   plate {parts:[food-ish], dish:recipeId|null}
  //  loose    items[]: {item, x,y,z, fly:null|{...}, vx,vy, age}
  //  station  {id, type, col,row, x,y (centre), item, ing (crates), dir (belts), fire 0..1, p, stage, flare 0..1, warn 0..1}
  //  customer {uid, type, recipe, slot, x,y, state:'enter'|'wait'|'eat'|'leave'|'angry', patience 0..1, patienceLeft s, maxPatience s, mood 0..1, eat 0..1, boss:bool}
  //  boss     {world, hp 0..1, hpMax, attack 0..1, hurt 0..1, eat 0..1, state, kind, x,y}
  //  hazard   {kind, shape:'circle'|'row'|'col'|'all', x,y,r, t, warn, live, phase:'warn'|'live'}
  // TWIST! cards (MAX-044): what a live twist multiplies. Every field is exactly 1 (float 0) when no twist runs, so the plain rules are untouched.
  MAX.TWIST_NONE = Object.freeze({ cook: 1, dwell: 1, maxDwell: 1, drain: 1, spawn: 1, speed: 1, dashCd: 1, grip: 1, throw: 1, catch: 1, score: 1, maxPay: 1, clock: 1, float: 0, dogs: 0 }); // clock: the shift clock, MAX MODE and TACO TIME (0 while a card or the judge has the screen)
  MAX.blankGame = () => ({
    mode: 'title', shift: 0, world: 0, worldId: 'diner', endless: false, players: 1,
    frozen: false,            // ui.js sets true during its countdown; the sim holds still
    t: 0, timeLeft: 0, duration: 0, over: false,
    chefs: [], stations: [], grid: [], items: [], customers: [], hazards: [], boss: null,
    menu: [],                 // recipe ids that can be ordered this shift
    score: 0, stars: [0, 0, 0], // thresholds for 1, 2, 3 stars
    combo: 1, streak: 0,      // multiplier, consecutive correct serves
    meter: 0, maxT: 0, maxDur: 8,
    lives: 0, wave: 0,        // endless only
    gimmick: null,            // {kind, warn 0..1, live 0..1} while active
    difficulty: 'chill',      // 'chill' | 'cook' | 'max'; g.diff holds its multipliers
    taco: null,               // {x,y,life 1..0} while the golden taco flies
    tacoTime: 0,              // seconds of x2 score left
    twist: null, tw: MAX.TWIST_NONE, // TWIST! (src/sim/twists.js): the card in play, and what it multiplies
    bossLosses: 0,            // consecutive defeats by this boss; each shrinks it 10%, up to 30%
    stats: {}, mods: MAX.defaultMods(), upgrades: [], level: null,
  });
  MAX.game = MAX.blankGame();
})();

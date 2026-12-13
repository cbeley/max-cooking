// ONE MORE SECOND: a duel over one pan. The acting, the rules, the input and the contact sheet.
// World space: x 0 is the middle, y 0..900. World(o) is self-contained, so the sheet can make many of them.
(function () {
  'use strict';
  const E = window.ENC, { TAU, clamp, lerp, css } = E, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs;
  const PARAMS = new URLSearchParams(location.search);

  // where hands go. Figure space (0,0 is the collar, head centre about 0,-222), or w:1 for screen space.
  const R = { pan: null,
    counter: { w: 1, x: 250, y: 792, a: 2.75, pose: 'drape' }, chin: { x: 112, y: -16, a: -2.96, pose: 'chin', over: 1 }, one: { x: 214, y: -70, a: -1.45, pose: 'point' }, two: { x: 214, y: -70, a: -1.45, pose: 'two' },
    cheek: { x: 136, y: -46, a: -1.82, pose: 'rest', over: 1 }, gasp: { x: 128, y: -20, a: -2.0, pose: 'open', over: 1 }, nails: { x: 188, y: 24, a: -1.5, pose: 'claw' }, up: { x: 262, y: -150, a: -1.2, pose: 'open' }, blow: { x: 120, y: -54, a: -0.35, pose: 'open', over: 1 },
    claws: { x: 196, y: -30, a: -1.7, pose: 'claw' }, hip: { x: 132, y: 236, a: 2.2, pose: 'rest' }, heart: { x: 42, y: 108, a: 3.5, pose: 'rest', over: 1 }, boat: { x: 92, y: -352, a: -2.5, pose: 'drape', over: 1 }, knock: { x: 168, y: -70, a: -1.75, pose: 'point', over: 1 }, hide: { x: 70, y: -195, a: -2.5, pose: 'open', over: 1 },
    flip: { x: 176, y: -200, a: -1.9, pose: 'mudra', over: 1 },
  };
  // second and third pairs, drawn behind her. Left side; the right side is mirrored.
  const B = {
    mudra: { x: -330, y: -110, a: -1.75, pose: 'mudra' }, open: { x: -352, y: -150, a: -1.95, pose: 'open' }, one: { x: -318, y: -160, a: -1.62, pose: 'point' }, claws: { x: -330, y: -170, a: -1.2, pose: 'claw' }, shrug: { x: -350, y: -10, a: -2.5, pose: 'open' }, eyes: { x: -60, y: -205, a: -0.6, pose: 'open' }, low: { x: -330, y: 60, a: -2.9, pose: 'rest' }, watch: { x: -250, y: -60, a: -1.1, pose: 'grip' },
    lowopen: { x: -380, y: 40, a: -2.75, pose: 'open' }, high: { x: -250, y: -310, a: -1.75, pose: 'mudra' }, gone: { x: -70, y: 110, a: 0, pose: 'grip' },
  };
  const mir = (q) => ({ ...q, x: -q.x, a: Math.PI - q.a });

  function World(o = {}) {
    let seed = o.seed || 7; const rnd = () => E.hash((seed += 1.37)), pick = (a) => a[Math.floor(rnd() * a.length)], rr = (a, b) => a + rnd() * (b - a);
    const L = E.LINES, used = {};
    const w = { t: 0, sauce: o.sauce || 0, shown: o.sauce || 0, crowned: o.sauce === 5 ? 1 : 0, nerve: 5, phase: o.still ? 'still' : 'title', pt: 0, cook: 0, burnAt: 14, maxAt: 10, stage: 0, clk: 0, mx: 120, my: 420, idle: 0, hers: 1, yours: 1, round: 0, moodN: 'lounge', say: { a: '', b: '', k: 0, kb: 0, n: 0, t: 9 }, shout: ['', 9], flash: 0, shake: 0, fire: 0, gfire: 0, pokes: 0, pokeT: 0, hitS: 0, hitN: 0, events: [] };
    const pose = E.Springs({ ...E.REST }), G = E.Springs({ ...E.REST }), vs = E.Springs({ ...E.REST }), v2 = E.Springs({ ...E.REST }), lv = E.Springs({ lv: w.sauce, fl: 0, two: w.sauce >= 5 ? 1 : 0, out: 0, gx: 0, pull: 0 });
    let raw = E.rawPal(E.MOODS.lounge), wipe = { from: 'lounge', to: 'lounge', k: 1 }, act = null, blink = 3, sac = { x: 0, y: 0, t: 0 }, fid = 3, hist = [], backPose = 'mudra', timers = [], truth = 'dead';
    const arms = {}; for (const k of ['fL', 'fR', 'bL', 'bR', 'cL', 'cR']) arms[k] = { sp: E.Springs({ x: k[1] === 'L' ? -70 : 70, y: 100, a: k[1] === 'L' ? 0 : 3.1, k: 0 }), pose: 'rest', over: 0 };

    const emit = (e, d) => w.events.push([e, d]);
    const after = (s, f) => timers.push([w.t + s, f]);
    function say(key, i) { const a = Array.isArray(key) ? key : null; let q = a; if (!a) { const s = L[key]; if (i == null) { used[key] = ((used[key] == null ? Math.floor(rnd() * s.length) : used[key] + 1)) % s.length; i = used[key]; } q = s[i]; } w.say = { a: q[0], b: q[1], k: 0, kb: 0, n: 0, t: 0 }; emit('say'); }
    /** Act for a while: face, seconds, {r: right hand, l: left hand, b: back hands, zoom, zy, x, truth}. */
    function play(face, d, x = {}) { act = { face, until: w.t + d, from: w.t, ...x }; if (x.truth) truth = x.truth; }
    const mood = (m) => { if (w.moodN === m) return; wipe = { from: w.moodN, to: m, k: 0 }; w.moodN = m; };
    const shout = (s) => { w.shout = [s, 0]; };
    w.mood = mood; w.say_ = say; w.play = play;

    // ---------------- the duel
    function ready() {
      w.phase = 'ready'; w.pt = 0; w.cook = 0; w.stage = 0; w.burnt = false; w.hers = 1; w.yours = 1; w.fire = 0; w.round++; w.over = null; act = null; mood(w.sauce >= 5 ? 'divine' : 'lounge'); w.shout = ['', 9];
      w.burnAt = rr(11, 19); w.maxAt = w.burnAt - rr(2.4, 4.8); w.chicken = rnd() < 0.42 ? w.maxAt + rr(-0.6, 2.2) : 99; w.cheats = [rr(3.4, 5), rr(7, 9), w.maxAt + rr(0.8, 1.6)]; w.lean = 0;
      say('start'); play(pick(['flirt', 'smug', 'wink']), 2.4, { r: pick(['one', 'chin', 'blow']) });
    }
    const pullable = () => w.phase === 'cook' || w.phase === 'theirs' || w.phase === 'yours';
    function pull() { // you let go
      if (w.phase === 'title') return ready(); if (w.phase === 'over') { if (w.sauce >= 5) w.sauce = w.crowned = 0; w.nerve = 5; return ready(); } if (w.phase === 'result' && w.pt > w.resLen - 1.4) return next();
      if (w.phase === 'cook') { w.yours = 0; w.phase = 'theirs'; w.pt = 0; w.sheStops = max(w.cook + rr(0.8, 2.4), w.maxAt + rr(0, 1.2)); say('youleft'); play('greed', 9, { b: 'claws', r: 'claws', truth: 'awe' }); emit('pull'); }
      else if (w.phase === 'yours') { w.yours = 0; win('youwin'); emit('pull'); }
    }
    function sheLets() { w.hers = 0; w.phase = 'yours'; w.pt = 0; say('sheleft'); play('wince', 9, { r: 'gasp', truth: 'shock' }); emit('pull'); w.shake = 0.6; }
    function win(key) { w.sauce = min(5, w.sauce + 1); w.hitS = 1; result('you', key); }
    function lose(key) { w.nerve--; w.hitN = 1; result('her', key); }
    function result(who, key) {
      w.phase = 'result'; w.pt = 0; w.over = who; w.lean = 0; say(key);
      if (who === 'you') { shout(w.burnt ? 'SAUCED!' : 'YOUR POT!'); if (w.burnt) { mood('fire'); play('shock', 0.9, { r: 'up', b: 'open', zoom: 1.12 }); after(0.95, () => { mood('blue'); play('cry', 2.2, { r: 'cheek', truth: 'laugh' }); }); } else { mood('blue'); play('shock', 0.7, { r: 'gasp' }); after(0.75, () => play(pick(['fury', 'sulk', 'cry']), 2.2, { r: 'claws', b: 'claws', truth: 'wink' })); }
        const s = w.sauce; after(3.0, () => { say('level', s); mood(s >= 5 ? 'divine' : 'love'); emit('level', s); w.flash = 1; w.shake = 1; play(['', 'dizzy', 'tongue', 'meme', 'awe', 'love'][s], 2.6, { r: 'boat', b: 'open', truth: ['', 'side', 'smug', 'wink', 'love', 'laugh'][s], zoom: s >= 5 ? 0.94 : 1.1 }); }); w.resLen = 6; } else if (who === 'her') { shout(w.burnt ? 'BURNT!' : 'HER POT!'); mood(w.burnt ? 'fire' : 'love'); play('laugh', 1.6, { r: 'up', b: 'open', truth: 'love' }); after(1.65, () => play('kiss', 1.6, { r: 'blow', b: 'mudra', truth: 'awe' })); w.resLen = 4; }
      else { shout('TWO BURNT!'); mood('fire'); play('meme', 1.3, { r: 'up', b: 'shrug', zoom: 1.15, truth: 'shock' }); after(1.35, () => play('laugh', 1.8, { r: 'heart', truth: 'love' })); w.resLen = 4.4; }
    }
    function next() { timers = []; if (w.nerve <= 0) { w.phase = 'over'; w.pt = 0; say('over'); mood('love'); play('kiss', 2, { r: 'blow', truth: 'love' }); shout('SECOND CHANCE?'); } else if (w.sauce >= 5 && !w.crowned) { w.crowned = 1; w.phase = 'over'; w.pt = 0; mood('divine'); shout('GODDESS OUTWAITED'); } else ready(); }
    function burn() { w.burnt = true; w.fire = 1; w.shake = 1; w.flash = 1; emit('burn'); const h = w.hers, y = w.yours; w.hers = w.yours = 0; if (h && y) { w.sauce = min(5, w.sauce + 1); w.nerve--; w.hitS = w.hitN = 1; result('both', 'burnboth'); } else if (h) win('burnher'); else { lose('burnyou'); } }
    function cheat() {
      const k = w.forceCheat || pick(w.cook > w.maxAt ? ['second', 'fakepull', 'fakefire'] : ['second', 'fakepull', 'taunt', 'flinch', 'taunt']); say(k === 'taunt' ? 'cook' : k); emit('cheat', k);
      if (k === 'second') { play('kiss', 1.9, { r: 'one', b: 'one', truth: 'side' }); w.flash = 0.5; w.warp = 1; after(0.35, () => { w.burnAt -= 0.5; w.maxAt -= 0.5; w.warp = 1; }); after(0.7, () => { w.burnAt -= 0.5; w.maxAt -= 0.5; w.warp = 1; w.flash = 0.5; }); }
      else if (k === 'fakepull') { w.decoy = w.t + 1.9; play('shock', 0.8, { truth: 'wink', r: 'up' }); after(0.85, () => play('side', 1.3, { r: 'nails', truth: 'smug' })); }
      else if (k === 'fakefire') { w.gfire = 1; play('shock', 1.7, { r: 'gasp', b: 'open', truth: 'bored' }); } else if (k === 'flinch') { play('wince', 0.6, { r: 'claws', truth: 'side' }); w.shake = 0.5; after(0.65, () => play('smug', 1.5, { r: 'nails' })); } else play(pick(['flirt', 'smug', 'wink', 'side']), 2.2, { r: pick(['chin', 'nails', 'flip', 'one']), truth: pick(['dead', 'side', 'bored']) });
    }
    w.poke = function (place) {
      w.pokes = w.t - w.pokeT < 2.4 ? w.pokes + 1 : 1; w.pokeT = w.t; w.shake = max(w.shake, 0.25); emit('poke', w.pokes); const n = w.pokes; pose.vel.tilt += (w.mx > pose.v.x ? -1 : 1) * 3; pose.vel.hy += 260;
      if (n === 4) { say('pokes', 0); return play('fury', 1.8, { r: 'one', truth: 'awe' }); } if (n === 7) { say('pokes', 1); return play('meme', 2, { r: 'claws', b: 'claws', zoom: 1.2, truth: 'laugh' }); } if (n >= 10) { say('pokes', 2); w.pokes = 0; return play('love', 2.6, { r: 'cheek', b: 'mudra', truth: 'love' }); } if (n > 4) return play(pick(['wince', 'shock', 'tongue', 'fury']), 0.8, { r: pick(['gasp', 'up', 'hide']) });
      say(place in L ? place : 'cheek'); const F = { boat: ['shock', 'boat'], nose: ['dizzy', 'up'], eye: ['wince', 'cheek'], lips: ['kiss', 'blow'], cheek: ['pout', 'cheek'], hair: ['smug', 'flip'], gown: ['side', 'heart'], forehead: ['awe', 'gasp'] }[place] || ['pout', 'cheek']; if (place === 'boat') pose.vel.boat = 5; if (place === 'nose') pose.vel.cross = 12; play(F[0], 1.9, { r: F[1], truth: pick(['side', 'laugh', 'dead']) });
    };
    w.pull = pull; w.hit = (x, y) => { const z = pose.v.zoom; return E.hit(pose.v, x / z, (y - 345 - pose.v.zy) / z + 345); };

    function stepDuel(dt) {
      w.pt += dt;
      if (w.phase === 'ready' && w.pt > 2.3) { w.phase = 'cook'; w.pt = 0; shout('HOLD!'); }
      if (pullable()) {
        w.cook += dt; const c = w.cook, st = c > w.maxAt ? 3 : c > w.maxAt * 0.72 ? 2 : c > w.maxAt * 0.42 ? 1 : 0;
        if (st > w.stage) { w.stage = st; emit('stage', st); shout(['', 'GOOD', 'PERFECT', 'MAX!!!'][st]); if (w.sauce < 5 || st === 3) mood(['', 'good', 'perfect', 'max'][st]); w.flash = st === 3 ? 1 : 0.4; if (w.phase === 'cook') { if (st < 3) { say(st === 1 ? 'good' : 'perfect'); play(st === 1 ? 'bored' : 'flirt', 2, { r: st === 1 ? 'nails' : 'chin', truth: st === 1 ? 'awe' : 'side' }); } else { play('love', 0.7, { b: 'open' }); after(0.75, () => { if (w.phase === 'cook') { w.lean = 1; say('max'); } }); } } }
        if (w.phase === 'cook') { if (w.cheats.length && c > w.cheats[0]) { w.cheats.shift(); cheat(); } if (c > w.chicken && !(act && act.until > w.t && act.face === 'shock')) sheLets(); }
        if (w.phase === 'theirs' && c > w.sheStops && c < w.burnAt) { w.hers = 0; lose('shewins'); }
        if (w.phase === 'yours' && w.cook > w.burnAt + 0) { /* falls through to burn */ }
        if (pullable() && c > w.burnAt) burn();
      }
      if (w.phase === 'result' && w.pt > w.resLen) next();
      const M = w.maxAt, c = w.cook, target = w.burnt ? 1.02 : c < M * 0.42 ? c / (M * 0.42) * 0.35 : c < M * 0.72 ? 0.35 + (c / M - 0.42) / 0.3 * 0.25 : c < M ? 0.6 + (c / M - 0.72) / 0.28 * 0.2 : 0.8 + 0.185 * (1 - Math.exp(-(c - M) / 2.2)); w.clk = lerp(w.clk, target, 1 - Math.exp(-dt * 9));
    }

    // ---------------- acting
    w.step = function (dt) {
      w.t += dt; const t = w.t; for (const q of timers.filter((a) => a[0] <= t)) { timers = timers.filter((a) => a !== q); q[1](); }
      if (!o.still) stepDuel(dt); else if (o.clk != null) w.clk = o.clk;
      if (o.still || w.phase !== 'result' || w.pt > 2.95 || w.over !== 'you') w.shown = w.sauce; // the new level shows at the reveal, not before
      for (const k of ['flash', 'shake', 'hitS', 'hitN', 'warp']) w[k] = max(0, (w[k] || 0) - dt * (k === 'flash' ? 3 : 1.6)); w.gfire = max(0, w.gfire - dt * 0.6); if (w.phase === 'result' || w.phase === 'still') { } else w.fire = max(0, w.fire - dt * 2); w.shout[1] += dt / 1.5; wipe.k = min(1, wipe.k + dt * 2.6);
      const S = w.say; S.t += dt; S.k = S.t < 3.9 ? min(1, S.t * 5) : max(0, 1 - (S.t - 3.9) * 4); S.n = S.t * 38; const len = S.a.length / 38; S.kb = S.t < 3.9 ? clamp((S.t - len - 0.45) * 5) : S.k; const talking = S.t < len && S.a && S.a[Math.floor(S.n)] !== ' ' ? 1 : 0;
      w.idle += dt; const bored = (w.phase === 'title' || w.phase === 'ready' || w.phase === 'cook' || w.phase === 'over' || (w.phase === 'still' && !o.face)) && !o.calm ? w.idle : 0;
      if (bored > 6 && !w.b1) { w.b1 = 1; say('bored'); play('bored', 3.2, { r: 'nails', b: 'shrug', truth: 'bored' }); } if (bored > 11 && !w.b2) { w.b2 = 1; say('knock'); play('side', 1, { r: 'knock', zoom: 1.3, zy: 30 }); after(0.9, () => play('dare', 3, { r: 'knock', b: 'one', zoom: 1.75, zy: 10, truth: 'awe', stare: 1 })); } if (bored > 18) { w.idle = 3; w.b1 = w.b2 = 0; play('pout', 2.5, { r: 'cheek' }); }
      if (act && t > act.until) act = null;
      // what the base face is when nothing special is going on
      let face = o.face || (w.phase === 'cook' ? (w.lean ? 'dare' : w.stage === 2 ? 'flirt' : w.stage === 1 ? 'smug' : 'flirt') : w.phase === 'theirs' ? 'greed' : w.phase === 'title' ? 'flirt' : w.shown >= 5 ? 'love' : 'rest'), r = w.lean ? 'chin' : 'counter', b = w.shown >= 1 ? backPose : 'gone', zoom = w.lean && pullable() ? 1.42 : 1, zy = w.lean && pullable() ? -14 : 0, stare = w.lean;
      if (o.r) r = o.r; if (o.b && w.shown >= 1) b = o.b;
      if (act) { face = act.face; if (act.r) r = act.r; if (act.b) b = act.b; if (act.zoom) zoom = act.zoom; if (act.zy) zy = act.zy; if (act.stare) stare = 1; } else if (!o.face && (fid -= dt) < 0) { fid = rr(2.6, 5); backPose = pick(['mudra', 'open', 'watch', 'low', 'high', 'shrug']); if (!w.lean) play(pick(['flirt', 'smug', 'side', 'wink', 'bored', 'rest']), rr(1.4, 2.4), { r: pick(['nails', 'chin', 'flip', 'boat', 'counter', 'heart']), truth: pick(['dead', 'side', 'bored', 'smug', 'awe']) }); }
      if (w.shown < 1 && b !== 'gone' && b !== 'mudra' && act && w.phase !== 'title' && b === 'one') { /* even sober, the second finger slips out */ } else if (w.shown < 1) b = 'gone';
      const T = E.faceOf(face), lev = lv.v.lv, fx = clamp((w.mx - pose.v.x) / 800, -1, 1), fy = clamp((w.my - 345) / 450, -1, 1), lazy = face === 'bored' || face === 'sulk' || face === 'side' ? 0.25 : 1;
      if ((sac.t -= dt) < 0) { sac = { x: rr(-0.12, 0.12), y: rr(-0.12, 0.12), t: rr(0.5, 1.8) }; } if ((blink -= dt) < -0.13) blink = rnd() < 0.25 ? 0.12 : rr(1.6, 4.4); const shut = blink < 0 && !stare && !o.noblink;
      T.yaw += fx * 0.42 * lazy; T.pitch -= fy * 0.3 * lazy; T.gx += fx * 0.85 * lazy + sac.x; T.gy += fy * 0.8 * lazy + sac.y; T.tilt += fx * 0.07 + sin(t * 0.8) * 0.02; T.x += fx * 46 * lazy + sin(t * 0.62) * 9 + sin(t * 0.43) * 6 * lev; T.hx += fx * 20 * lazy; T.y += sin(t * 1.9) * 3 + (stare ? 0 : 0); T.hy += sin(t * 1.9 - 0.6) * 3 + (talking ? sin(t * 21) * 2.5 : 0); T.roll += sin(t * 0.62) * 0.012 - fx * 0.02; T.zoom = zoom + (stare ? 0.03 * sin(t * 1.4) : 0); T.zy = zy;
      if (stare) { T.gx = fx * 0.25 + sac.x * 0.5; T.gy = 0.05 + sac.y * 0.3; T.yaw *= 0.4; }
      if (shut) T.oL = T.oR = 0; if (talking) { T.mo = min(1, T.mo * 0.5 + 0.16 + 0.34 * abs(sin(t * 17 + sin(t * 9)))); T.grit = 0; T.pk *= 0.4; T.tout = 0; }
      if (face === 'laugh') { T.hy += sin(t * 22) * 9; T.y += abs(sin(t * 11)) * -9; } if (face === 'fury' || face === 'wince') { T.hx += sin(t * 61) * 3; } if (face === 'cry') T.hy += sin(t * 13) * 5;
      T.clk = w.clk + (w.warp || 0) * 2; T.boat = 0; T.cross += 0;
      pose.step(T, dt, 3.4, 0.62); // everything is a spring; eyes are faster
      const fast = (q) => { const k = 1 - Math.exp(-dt * 34); pose.v[q] = lerp(pose.v[q], T[q], k); pose.vel[q] *= 0.6; }; ['oL', 'oR', 'sL', 'sR', 'gx', 'gy', 'mo', 'tout', 'spin'].forEach(fast); pose.v.mo = max(0, pose.v.mo); pose.v.clk = T.clk; pose.v.ir = clamp(pose.v.ir, 0.4, 1.5); pose.v.tr = max(0, pose.v.tr);
      hist.unshift([t, pose.v.x + pose.v.hx, pose.v.y + pose.v.hy, { ...pose.v }]); if (hist.length > 90) hist.pop();
      // level
      lv.step({ lv: w.shown, fl: clamp((w.shown - 2) / 2.4) + (w.lean ? 0.12 : 0), two: w.shown >= 5 ? 1 : 0, out: (S.kb > 0.1 || (act && w.shown >= 2) ? 1 : w.shown >= 2 ? 0.8 : o.ghost || 0) * (w.shown >= 5 ? 0 : 1) }, dt, 1.3, 0.7); lv.v.lv = clamp(lv.v.lv, 0, 5.4);
      // the afterimage does its own thing
      const D = hist[min(hist.length - 1, 30)][3], F2 = E.faceOf(act && act.truth ? act.truth : truth), keep = ['x', 'y', 'roll', 'hx', 'hy', 'tilt', 'yaw', 'pitch']; for (const k of keep) F2[k] = D[k] * 0.6 + F2[k] * 0.4; const ou = clamp(lv.v.out, 0, 1.2); F2.x = D.x - (330 + (D.zoom - 1) * 330) * ou; F2.y = D.y + 22 * ou; F2.roll = D.roll - 0.1 * ou; F2.tilt -= 0.08 * ou; F2.gx += (S.kb > 0.1 ? 0.6 : fx); F2.clk = w.clk - 0.03; if (S.kb > 0.1 && S.kb < 1) F2.mo = 0.3; G.step(F2, dt, 3, 0.75);
      v2.step({ ...E.faceOf(w.lean ? 'shock' : truth), gx: T.gx }, dt, 4, 0.7); const V = E.faceOf(['wink', 'flirt', 'kiss', 'side', 'awe'][Math.floor(t / 1.7) % 5]); V.gx += fx; V.gy += fy; if (talking) V.mo = pose.v.mo; vs.step(V, dt, 5, 0.7);
      // arms
      const toFig = (x, y) => { const z = pose.v.zoom, X = x / z, Y = (y - 345 - pose.v.zy) / z + 345, dx = X - pose.v.x, dy = Y - pose.v.y, c = cos(-pose.v.roll), s = sin(-pose.v.roll); return [dx * c - dy * s, dx * s + dy * c]; };
      const put = (k, q, on, f = 4.2) => { const A = arms[k]; let x = q.x, y = q.y; if (q.w) { const r = toFig(x, y); x = r[0]; y = r[1]; } let a = q.a; const cur = A.sp.v.a; a = cur + Math.atan2(sin(a - cur), cos(a - cur)); A.sp.step({ x, y, a, k: on }, dt, f, 0.68); A.pose = q.pose; A.over = !!q.over; };
      const grip = { w: 1, x: -300, y: 806, a: 0.12, pose: 'grip' }, lh = act && act.l ? mir(R[act.l]) : o.l ? mir(R[o.l]) : w.phase === 'title' || w.phase === 'over' || w.phase === 'still' ? { w: 1, x: -250, y: 792, a: 0.4, pose: 'drape' } : w.hers ? grip : w.phase === 'result' ? mir(R[act && act.face === 'laugh' ? 'up' : act && act.face === 'cry' ? 'cheek' : 'claws']) : mir(R.gasp);
      let rh = { ...R[r] }; if (r === 'counter') rh.y += max(0, sin(t * 9)) * -7 * (bored > 4 ? 1.6 : 0.5); if (r === 'nails' || r === 'one') rh.a += sin(t * 5) * 0.08; if (r === 'up') rh.x += sin(t * 14) * 14; if (r === 'knock') rh.y += max(0, sin(t * 15)) * 22; if (r === 'claws') rh.x += sin(t * 30) * 4;
      put('fL', lh, 1, 6); put('fR', rh, 1);
      const bq = B[b] || B.mudra, tk = Math.floor(t * 2) % 2 ? 1 : -1, bob = { ...bq, y: bq.y + sin(t * 1.3) * 10, a: bq.a + tk * 0.05 }; put('bL', bob, b === 'gone' ? 0 : 1, 3); put('bR', mir({ ...bob, y: bob.y + sin(t * 1.3 + 2) * 14 }), b === 'gone' ? 0 : 1, 2.6);
      const cq = { ...B[w.shown >= 4 ? (b === 'high' ? 'mudra' : 'lowopen') : 'gone'] }; cq.y += sin(t * 1.1 + 1) * 14; put('cL', cq, w.shown >= 4 ? 1 : 0, 2.2); put('cR', mir({ ...cq, pose: 'mudra' }), w.shown >= 4 ? 1 : 0, 2);
      const tgt = E.rawPal(E.MOODS[w.moodN]); raw = E.blendPal(raw, tgt, 1 - Math.exp(-dt * 16));
    };

    const lagOf = (z) => (sec) => { const i = min(hist.length - 1, Math.round(sec * 60)); if (i < 0) return [0, 0]; const h = hist[i], n = hist[0]; return [clamp((h[1] - n[1]) * 1.1, -110, 110), clamp((h[2] - n[2]) * 0.9, -80, 80)]; };
    /** Draw everything. W is the visible width in world units. bare: no words and meters. */
    w.draw = function (c, W, bare) {
      const t = w.t, p = E.cook(raw), q = (w.night = w.night || E.cook(E.rawPal(E.NIGHT), true)), g = E.ghostPal(raw), v = pose.v, L5 = lv.v.lv;
      c.save(); if (w.shake > 0.01) c.translate(sin(t * 80) * 9 * w.shake, cos(t * 67) * 7 * w.shake);
      E.backdrop(c, E.rawPal(E.MOODS[wipe.from]), wipe.from, t, W); if (wipe.k > 0) { c.save(); if (wipe.k < 1) { c.beginPath(); c.arc(0, 600, E.ease(wipe.k) * (W * 0.62 + 400), 0, TAU); c.clip(); } E.backdrop(c, E.rawPal(E.MOODS[wipe.to]), wipe.to, t, W); c.restore(); }
      E.frame(c, p, W);
      const zones = [[0.35, 0.6, p.lid], [0.6, 0.8, p.hairH], [0.8, 1, p.spot]], hz = 1 + (v.zoom - 1) * 0.45;
      c.save(); c.translate(v.x * 0.25, 330 + v.zy); c.scale(hz * (1 + 0.16 * clamp(L5 - 4)), hz * (1 + 0.16 * clamp(L5 - 4))); E.halo(c, p, { t, lv: L5, clk: w.clk + (w.warp || 0) * 2 + (w.stage === 3 && !w.burnt ? sin(t * 31) * 0.004 : 0), clk2: (hist[min(hist.length - 1, 55)] || [0, 0, 0, v])[3].clk - 0.012, zones }); c.restore();
      const zoomed = (k) => { c.translate(0, 345 + v.zy); c.scale(k, k); c.translate(0, -345); };
      const base = c.getTransform();
      if (lv.v.out > 0.04) { c.save(); zoomed(1 + (v.zoom - 1) * 0.5); E.figure(c, { v: G.v, p: g, lv: 0, fl: lv.v.fl, two: 0, arms: [], t: t - 0.5, lag: lagOf(1), base, ghost: 1 }); c.restore(); }
      const list = []; const add = (k, s, x) => { const A = arms[k], a = A.sp.v; if (x.back && a.k < 0.05) return; const left = k[1] === 'L'; list.push({ s, x: a.x, y: a.y, a: a.a, pose: A.pose, over: A.over, flip: left ? 1 : -1, bend: left ? 1 : -1, sz: x.back ? (x.sz || 1) * clamp(a.k, 0.3, 1.1) : 1, ...x }); };
      add('cL', [-120, 90], { back: 1, night: 1, eye: 1, sz: 0.95 }); add('cR', [120, 90], { back: 1, night: 1, eye: 1, sz: 0.95 }); add('bL', [-140, 66], { back: 1, night: 1, eye: clamp(L5 - 2.4) }); add('bR', [140, 66], { back: 1, night: 1, eye: clamp(L5 - 2.4) });
      add('fL', [-158, 66], { watch: 1 }); add('fR', [158, 66], { watch: 2 });
      const st = { v, v2: v2.v, vs: vs.v, p, cosmic: q, lv: L5, fl: clamp(lv.v.fl, 0, 1.1), two: lv.v.two, arms: list, t, lag: lagOf(1), base, counterY: E.COUNTER };
      E.steam(c, p, t, w.phase === 'still' || w.phase === 'title' ? 0.35 : clamp(w.clk) * (w.burnt ? 0 : 1), css(E.mix(raw.bg, [255, 255, 255], 0.35)));
      c.save(); zoomed(v.zoom); E.figure(c, st, 'back'); c.restore();
      E.counter(c, p, W, t); E.fire(c, p, t, w.gfire > 0.02 ? min(1, w.gfire * 2) * 0.9 : 0, g); E.fire(c, p, t, w.fire);
      if (!w.eat) E.pan(c, p, { clk: w.clk, burnt: w.burnt, heat: pullable() ? 0.4 + w.stage * 0.5 : 0.1, shake: w.shake }, t);
      const eggs = () => E.pan(c, p, { clk: w.clk, burnt: w.burnt, heat: 0.1, shake: w.shake, eat: w.eat, tx: w.over === 'her' ? v.x + v.hx : 340, ty: w.over === 'her' ? -345 : 260 }, t);
      if (w.decoy > t) { const u = 1 - (w.decoy - t) / 1.9, e = E.backOut(u * 3); c.save(); E.handAt(c, lerp(-300, -450, e), lerp(806, 640, e), lerp(0.12, -1.6, e), 'open', 1, 1.15, g, st); c.restore(); }
      c.save(); zoomed(v.zoom); E.figure(c, st, 'front'); c.restore(); if (w.eat) eggs();
      if (!o.still) E.mitt(c, p, lv.v.pull, t, w.nerve / 5); if (w.flash > 0.01) { c.fillStyle = css(E.mix(raw.gold, [255, 255, 255], 0.6), min(0.8, w.flash * 0.8)); c.fillRect(-W / 2 - 20, -20, W + 40, 940); }
      if (!bare) { if (!o.still) E.meters(c, p, W, w, t); E.speech(c, p, g, W, w.say); E.shout(c, p, w.shout[0], w.phase === 'over' ? min(0.5, w.shout[1]) : w.shout[1], t, w.shout[0].length > 11 ? { px: min(120, W / 10) } : { px: min(190, W / 6) });
        if (w.phase === 'title') { E.shout(c, p, 'ONE MORE SECOND', 0.5, t, { px: min(124, W / 10), y: 724 }); }
        const tip = w.phase === 'title' ? 'Let go AFTER she does, BEFORE it burns. CLICK to start.' : w.phase === 'ready' && w.round < 3 ? 'Keep holding...' : w.phase === 'cook' ? 'CLICK THE PAN or SPACE to let go' : w.phase === 'yours' ? 'SHE LET GO! Take it NOW!' : w.phase === 'theirs' ? 'You are out. Pray for fire.' : w.phase === 'over' ? 'Click for another helping' : ''; if (tip && W > 900) { E.tip(c, p, tip, w.phase === 'yours'); } }
      c.restore();
    };
    const s0 = w.step; w.step = (dt) => { s0(dt); lv.step({ pull: w.yours && w.phase !== 'title' && w.phase !== 'over' ? 1 : 0 }, dt, 4, 0.75); w.eat = w.phase === 'result' && !w.burnt && w.over ? min(1, (w.eat || 0) + dt * 1.3) : 0; };
    if (o.mood) { w.moodN = o.mood; wipe = { from: o.mood, to: o.mood, k: 1 }; raw = E.rawPal(E.MOODS[o.mood]); }
    if (o.still && o.say) say(...[].concat(o.say));
    w.run = (s) => { for (let i = 0; i < s * 60; i++) w.step(1 / 60); w.events.length = 0; return w; };
    // springs start where they belong
    Object.assign(pose.v, E.faceOf(o.face || 'flirt')); Object.assign(G.v, pose.v);
    return w;
  }
  E.World = World;
  E.PARAMS = PARAMS;
})();

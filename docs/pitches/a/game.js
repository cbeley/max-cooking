// ONE MORE SECOND. One pan, two yolks, two fools.
// Pull your yolk = a call. The one left holding must last ONE MORE SECOND: survive it and win the pot, burn and take the sauce.
(function () {
  'use strict';
  const K = window.PITCH, G = K.G, C = K.C, { clamp, lerp, rnd, pick } = K, L = K.LINES, sin = Math.sin, cos = Math.cos, q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d);
  const ONOFF = new Set(['star', 'spiral', 'flame', 'boat', 'lf', 'rf', 'soot', 'tilt', 'cr', 'gr', 'mq']), SND = K.snd;
  K.newGame = function (sauce) {
    const g = { S: K.make(), T: K.make(), t: 0, beat: 0, boil: 0, mode: 'attract', mt: 0, sauce: sauce || 0, sauceV: sauce || 0, sauceAge: 9, nerve: 5, nerveAge: 9, heat: 0, clock: 0, base: 12, fireAt: 99, maxEnd: 1, danger: 0, fire: 0, burnt: false, eggDrop: 0, eggSq: 0, eggV: 0, panJ: 0, panV: 0, yolk: [{ in: true }, { in: true }], fly: [], script: [], words: [], bub: null, bub2: null, shake: 0, flash: 0, zoom: 1, zoomV: 0, zoomT: 1, look: { x: 0, y: 0 }, mouse: { x: 800, y: 500, idle: 0, spd: 0 }, fid: 2, stage: 0, blinkT: 1.5, face: 'sultry', hold: null, pokes: 0, pokeT: 0, drag: null, splat: [], boop: -1, lastStage: 0, used: {}, hist: [], next: 4, sleep: 0, rounds: 0, smoke: [] };
    g.S.sauce = g.T.sauce = g.sauce; g.T.phase = 2.2; return g;
  };
  // ---------------------------------------------------------------- acting: anticipation, extreme, settle. For free, on every face.
  function setFace(g, name, o, S) {
    S = S || g.S; o = o || {}; const f = K.FACES[name] || {}, B = { ...K.BASE, ...f, ...(o.mod || {}) }; if (S === g.S) g.face = name;
    const v0 = { ...S.v }, A = { ...B }, X = { ...B }; let big = 0;
    for (const k of K.KEYS) { const d = B[k] - v0[k]; if (ONOFF.has(k) || /^[LR]\d/.test(k)) { if (k === 'boat') A[k] = S.v.boat > .5 ? 1 : 0; continue; } A[k] = v0[k] - d * .34; X[k] = B[k] + d * .3; big += Math.abs(d) / (k === 'x' || k === 'y' || k[0] === 'h' ? 60 : 1) * .02; }
    A.sq -= .16; A.bsq = -.1; X.sq += .12; X.bsq = .08; if (o.soft) { S.acts = [[0, B, .5]]; S.actT = 0; return; }
    A.speed = 2.2; X.speed = 1.9; B.speed = 1; for (const Z of [A, X, B]) { Z.noLook = f.noLook; Z.still = f.still; }
    const a = o.antic == null ? .1 : o.antic; S.acts = [[0, A], [a, X], [a + .13, B]]; S.actT = 0; S.second = a + .46;
  }
  function runActs(S, dt) {
    if (!S.acts) return; S.actT += dt; while (S.acts.length && S.actT >= S.acts[0][0]) { const a = S.acts.shift(); S.tgt = a[1]; if (a[2]) S.tgt.speed = a[2]; }
    if (S.second && S.actT > S.second) { S.second = 0; S.d.sq += 2.6; S.d.y -= 190; S.d.hy -= 150; S.d.ha += (rnd() - .5) * 1.4; } // it happens again, smaller
  }
  function say(g, key, o) {
    o = o || {}; const a = L[key] || [key]; let s = a.length ? pick(a) : key; if (s === g.lastSay && a.length > 1) s = a[(a.indexOf(s) + 1) % a.length]; if (!s) return; g.lastSay = s; const h = K.headAt(g.S.v), side = o.side || (g.sauceV > 4.4 ? 1 : rnd() < .7 ? 1 : -1);
    g.bub = { text: s, age: 0, life: o.life || clamp(1.1 + s.length * .05, 1.8, 3.6), side, x: h.x + side * (360 + 60 * g.S.v.lean), y: 250 + rnd() * 60, shout: /[A-Z]{3,}/.test(s) && s.length < 46 };
    if (g.sauceV > 4.4) g.bub2 = { text: s.replace(/[.!?]+$/, '').split(' ').slice(-2).join(' ') + '...', age: -.7, life: 1.5, side: -1, x: 190, y: 215 };
  }
  K.setFace = setFace; K.say = say;
  const word = (g, s, col, size, y, life) => g.words.push({ s, col, size: size || 150, y: y || 690, age: 0, life: life || 1.1 });
  const at = (g, t, fn) => g.script.push({ t: g.t + t, fn });
  const kick = (g, a) => { g.shake = Math.max(g.shake, a); };
  function setSauce(g, n) { g.sauce = clamp(n, 0, 5); g.sauceAge = 0; }

  // ---------------------------------------------------------------- the round
  function newRound(g) {
    g.mode = 'intro'; g.mt = 0; g.heat = g.clock = 0; g.burnt = false; g.fire = 0; g.eggDrop = 520; g.eggV = 0; g.eggSq = 0; g.yolk = [{ in: true }, { in: true }]; g.fly = []; g.hold = null; g.stage = 0; g.rounds++; g.script = [];
    g.base = 10.5 + rnd() * 3; g.fireAt = g.base * (.84 + rnd() * .42); const brave = rnd(); g.herPull = brave < .22 ? 999 : g.fireAt - .25 - rnd() * (1.5 + g.sauce * .25) + (rnd() - .5) * .5; g.herPull = Math.max(g.herPull, g.base * .66); g.next = 2.2 + rnd(); g.cheats = 0;
    setFace(g, 'hunger'); say(g, 'intro');
  }
  function pull(g, who) { // who: 0 her, 1 you
    if (g.mode !== 'cook') return; g.yolk[who].in = false; g.panV += 420; g.eggSq = .35; kick(g, 10); SND.pop();
    g.fly.push({ who, t: 0, x0: 800 + (who ? 68 : -68), y0: 820, x1: who ? 1160 : 430, y1: 760 });
    g.mode = 'hold'; g.mt = 0; g.hold = { who: 1 - who, t: 0, n: 1 }; g.zoomT = 1.07; g.script = [];
    if (who) { g.say = 0; setFace(g, g.fireAt - g.clock < 1 ? 'flinch' : 'dare'); say(g, 'youPull', { life: 1.3 }); } else { setFace(g, 'smug'); say(g, 'shePulls', { life: 1.5 }); }
  }
  function ignite(g) {
    g.fire = 1.15; g.burnt = true; g.flash = 1; kick(g, 34); SND.boom(); g.danger = 0; g.zoomT = 1; word(g, 'ON FIRE', C.RED, 190, 640, 1.2);
    const h = g.hold; g.mode = 'result'; g.mt = 0; g.yolk.forEach((y) => (y.in = false)); g.script = [];
    if (!h) { at(g, .0, () => setFace(g, 'mindblown', { antic: .05 })); at(g, 1.15, () => { singe(g); say(g, 'both'); }); hurtYou(g, 1.5); takeSauce(g, 2.9); return; }
    if (h.who === 0) { setFace(g, 'mindblown', { antic: .05 }); at(g, 1.2, () => singe(g)); at(g, 1.75, () => say(g, 'sheBurns')); takeSauce(g, 3.2); } else { setFace(g, 'scandal', { antic: .05 }); hurtYou(g, .5); at(g, 1.1, () => { setFace(g, 'thrilled'); say(g, 'youBurn'); SND.laugh(); }); at(g, 2.5, () => setFace(g, 'wink')); at(g, 3.2, () => setFace(g, 'wink', { mod: K.face({ eo: [0, .8], lowR: 0, lowL: -1.8 }) })); end(g, 4.1); }
  }
  function singe(g) { setFace(g, 'soot'); for (let i = 0; i < 2; i++) at(g, .35 + i * .3, () => { g.S.blink = .09; }); }
  function survive(g) { // the holder lasted the second
    const h = g.hold; g.mode = 'result'; g.mt = 0; g.zoomT = 1; g.script = []; g.yolk[h.who].in = false; g.fly.push({ who: h.who, t: 0, x0: 800 + (h.who ? 68 : -68), y0: 820, x1: h.who ? 1240 : 350, y1: 760 }); g.danger = 0; SND.ding();
    if (h.who === 0) {
      word(g, 'SHE HELD', C.GOLD, 150, 650, 1); setFace(g, 'bite', { antic: .2 }); at(g, .35, () => g.fly.forEach((f, i) => { f.eat = 0; f.d = i * .16; f.sx = f.x1; f.sy = f.y1; })); at(g, .82, () => { setFace(g, 'smug', { mod: { cheek: 1.6, mw: .6 }, antic: .02 }); kick(g, 12); SND.chomp(); g.fly = []; }); at(g, 1.02, () => { g.S.d.cheek += 9; SND.chomp(); }); at(g, 1.55, () => { setFace(g, 'bliss'); }); at(g, 1.7, () => say(g, 'sheWins')); hurtYou(g, 2.4, true); at(g, 3.1, () => setFace(g, 'kiss')); at(g, 3.5, () => setFace(g, 'kiss', { mod: { ha: -.12 } })); end(g, 4.5);
    } else { word(g, 'YOU HELD', C.TEAL, 150, 650, 1); setFace(g, 'scandal'); at(g, .95, () => { setFace(g, 'devastated'); say(g, 'youWin'); SND.sad(); }); at(g, 2.3, () => { setFace(g, 'rage'); kick(g, 14); }); takeSauce(g, 3.1); }
  }
  function hurtYou(g, t, soft) { at(g, t, () => { g.nerve--; g.nerveAge = 0; if (!soft) for (let i = 0; i < 6; i++) g.splat.push({ x: 800 + (rnd() - .5) * 1200, y: 120 + rnd() * 500, r: 50 + rnd() * 80, age: 0, s: rnd() * 9 }); kick(g, 20); SND.hurt(); }); }
  function takeSauce(g, t) {
    if (g.sauce >= 5) { at(g, t, () => over(g, true)); return; }
    at(g, t, () => { setFace(g, 'chug'); say(g, 'chug', { life: 1.5, side: -1 }); SND.gulp(); }); for (let i = 1; i < 5; i++) at(g, t + .25 * i, () => { g.S.d.sq += i % 2 ? 3.2 : -3; g.S.d.cheek += 8; SND.gulp(); });
    at(g, t + 1.25, () => { setSauce(g, g.sauce + 1); g.flash = .6; kick(g, 22); setFace(g, ['', 'thrilled', 'wink', 'dizzy', 'kiss', 'feral'][g.sauce]); word(g, 'SAUCIER', '#ff9d1c', 150, 690, 1.1); SND.up(g.sauce); }); at(g, t + 1.75, () => say(g, L.level[g.sauce])); end(g, t + 3.4);
  }
  function end(g, t) { at(g, t, () => { if (g.nerve <= 0) over(g, false); else newRound(g); }); }
  function over(g, won) { g.mode = 'over'; g.mt = 0; g.won = won; g.script = []; g.fly = []; if (won) { setFace(g, 'dizzy'); at(g, 1, () => { setFace(g, 'passout'); say(g, L.over[0], { life: 5, side: 1 }); }); word(g, 'YOU WIN', C.GOLD, 200, 600, 9); } else { setFace(g, 'thrilled'); say(g, L.over[1], { life: 5 }); word(g, 'SHE WINS', C.RED, 200, 660, 9); at(g, 2.4, () => setFace(g, 'feral')); } }

  function idle(g, dt) { // between beats she cannot leave it alone
    g.next -= dt; if (g.next > 0 || g.drag) return; const s = g.heat, m = g.mode; g.next = 1.5 + rnd() * 1.6;
    if (m === 'attract') { if (g.mouse.idle > 7) { const n = g.bored = (g.bored || 0) + 1; if (n % 3 === 1) { setFace(g, 'bored'); g.next = 2.6; if (rnd() < .6) say(g, 'ignored'); } else if (n % 3 === 2) { setFace(g, 'glass'); say(g, 'ignored', { life: 2.4 }); g.next = 3; for (const d of [.5, .72, 1.4, 1.62]) at(g, d, () => { kick(g, 9); SND.knock(); g.S.d.sq -= 3; }); } else { setFace(g, 'dare'); } } else { const f = pick(['sultry', 'tempt', 'wink', 'smug', 'kiss', 'suspicious', 'innocent']); setFace(g, f); if (rnd() < .65) say(g, 'attract'); g.next = 2.4 + rnd() * 1.4; } return; }
    if (m !== 'cook') return;
    if (g.sauce + g.rounds > 1 && g.clock > 3 && g.cheats < 2 && rnd() < .42) {
      g.cheats++; const c = pick(['bluff', 'blow', 'fake', g.sauce > 1 ? 'gravy' : 'bluff']);
      if (c === 'bluff') { setFace(g, 'reach'); say(g, 'bluff'); at(g, 1, () => setFace(g, 'smug')); g.next = 2.1; }
      if (c === 'blow') { setFace(g, 'kiss', { mod: K.face({ eo: [.5, .45], lowR: 0, gy: .9 }) }); for (const d of [.4, .75]) at(g, d, () => { g.fireAt -= .55; g.S.d.lp += 14; g.S.d.hy += 260; g.puff = 1; kick(g, 5); SND.blow(); }); at(g, .85, () => say(g, 'blow')); at(g, 1.6, () => setFace(g, 'innocent')); g.next = 3; }
      if (c === 'gravy') { setFace(g, 'wink'); g.fireAt += 1; g.herPull += 1; say(g, 'gravy'); g.pour = 1.2; SND.gulp(); g.next = 2.2; }
      if (c === 'fake') { setFace(g, 'scandal'); kick(g, 14); say(g, 'fake'); SND.hurt(); at(g, 1, () => setFace(g, 'smug')); g.next = 2.2; } return;
    }
    const f = s > .75 ? pick(['dare', 'tempt', 'feral', 'dare']) : s > .55 ? pick(['hunger', 'tempt', 'suspicious', 'smug']) : pick(['sultry', 'suspicious', 'bored', 'hunger', 'innocent', 'wink']);
    setFace(g, f); if (rnd() < .6) say(g, s > .75 ? 'max' : s > .55 ? 'perfect' : 'cook');
  }

  K.update = function (g, dt) {
    g.t += dt; g.mt += dt; const S = g.S, bpm = 104 + g.sauceV * 9 + (g.mode === 'cook' && g.heat > .75 ? 24 : 0), ob = Math.floor(g.beat * 2); g.beat += dt * bpm / 60; if (Math.floor(g.beat * 2) !== ob) SND.beat(Math.floor(g.beat * 2), g); g.boil = Math.floor(g.t * 11);
    g.sauceV += clamp(g.sauce - g.sauceV, -dt * 1.6, dt * 1.6); g.sauceAge += dt; g.nerveAge += dt; g.mouse.idle += dt; g.pokeT -= dt; if (g.pokeT < -3) g.pokes = 0;
    const lk = K.headAt(S.v), tx = clamp((g.mouse.x - lk.x) / 520, -1, 1), ty = clamp((g.mouse.y - lk.y) / 420, -1, 1), id = g.mouse.idle > 4 ? 0 : 1; g.look.x += (tx * id + (1 - id) * sin(g.t * .7) * .2 - g.look.x) * Math.min(1, dt * 9); g.look.y += (ty * id - g.look.y) * Math.min(1, dt * 9);
    for (let i = 0; i < g.script.length; i++) if (g.t >= g.script[i].t) { const f = g.script.splice(i, 1)[0].fn; f(); i = -1; }
    if (!g.frozen) idle(g, dt);
    if (g.mode === 'intro') { if (g.mt > .8) { g.mode = 'cook'; g.mt = 0; } }
    if (g.mode === 'cook' || g.mode === 'hold') {
      g.clock += dt; g.heat = g.clock / g.base; const left = g.fireAt - g.clock; g.danger = clamp(1 - left / 3.2, 0, 1) * (g.heat > .5 ? 1 : 0); const st = g.heat > .75 ? 3 : g.heat > .55 ? 2 : g.heat > .3 ? 1 : 0;
      if (st > g.stage) { g.stage = st; if (g.mode === 'cook') { word(g, ['', 'GOOD', 'PERFECT', 'MAX!!!'][st], ['', C.TEAL, C.GOLD, C.RED][st], [0, 120, 150, 230][st], st === 3 ? 640 : 700, 1.1); SND.stage(st); if (st === 3) { kick(g, 16); setFace(g, 'dare'); say(g, 'max'); g.next = 2.2; } else if (st === 2) { setFace(g, 'hunger'); g.next = 1.8; } } }
      if (left <= 0) ignite(g); else if (g.mode === 'cook' && g.clock > g.herPull && !g.frozen) { setFace(g, 'reach', { antic: .02 }); pull(g, 0); }
      else if (g.mode === 'hold') { const h = g.hold; h.t += dt; if (h.t >= 1.15) { if (h.who === 1 && h.n === 1 && g.sauce > 0 && rnd() < .4) { h.n = 2; h.t = 0; say(g, 'cheatSecond', { life: 1.3 }); setFace(g, 'feral'); SND.ding(); } else survive(g); } else if (h.t > .5 && !h.f) { h.f = 1; if (h.who === 0) setFace(g, left < 1.4 ? 'flinch' : 'dare'); else setFace(g, 'hunger'); } }
    } else g.danger *= 1 - Math.min(1, dt * 6);
    S.tick = g.danger * 2.4; S.sauce = g.sauceV; S.beat = g.beat;
    // blink, and blink again
    g.blinkT -= dt; if (g.blinkT < 0) { S.blink = .085; g.blinkT = g.dbl ? 1.6 + rnd() * 2.6 : .2; g.dbl = !g.dbl; } S.blink -= dt;
    if (g.bub) { g.bub.age += dt; const b = g.bub, spk = b.age * 34 < b.text.length; S.talk = spk ? Math.max(0, sin(b.age * 23) * .6 + sin(b.age * 37) * .4) : 0; if (spk && Math.floor(b.age * 11) !== b.sy) { b.sy = Math.floor(b.age * 11); SND.voice(g.sauceV, b.text.charCodeAt(b.sy * 3 % b.text.length)); } if (b.age > b.life) g.bub = null; } else S.talk = 0;
    if (g.bub2) { g.bub2.age += dt; if (g.bub2.age > g.bub2.life) g.bub2 = null; }
    runActs(S, dt); const pu = S.tgt.pu; if (g.danger > 0 && (g.mode === 'cook' || g.mode === 'hold')) S.tgt.pu = pu * (1 - .72 * g.danger); // her pupils cannot lie
    K.step(S, dt, g.look); S.tgt.pu = pu;
    const T = g.T; if (g.sauceV > 4.2) { T.sauce = 2; T.beat = g.beat - .5; T.blink = S.blink; T.talk = g.bub2 && g.bub2.age > 0 && g.bub2.age < .6 ? Math.abs(sin(g.t * 20)) : 0; if (g.face !== T.last) { T.last = g.face; T.due = .38; } if (T.due > 0) { T.due -= dt; if (T.due <= 0) setFace(g, K.TWIN[T.last] || T.last, { mod: { lean: 0, boat: 0 } }, T); } runActs(T, dt); K.step(T, dt, g.look); g.twin = lerp(g.twin || 0, 1, Math.min(1, dt * 4)); } else g.twin = lerp(g.twin || 0, 0, Math.min(1, dt * 5));
    // props
    if (g.eggDrop > 0) { g.eggV += 3600 * dt; g.eggDrop -= g.eggV * dt; if (g.eggDrop <= 0) { if (g.eggV > 500) { g.eggV *= -.32; g.eggDrop = 1; kick(g, 9); g.eggSq = -.3; SND.sizzle(); } else { g.eggDrop = 0; g.eggV = 0; } } }
    g.eggSqV = (g.eggSqV || 0) + (-260 * g.eggSq - 9 * (g.eggSqV || 0)) * dt; g.eggSq += g.eggSqV * dt; g.panV += (-420 * g.panJ - 16 * g.panV) * dt; g.panJ += g.panV * dt;
    if (g.fire > 0) g.fire = Math.max(0, g.fire - dt * (g.mt < 1.2 ? .1 : 1.4)); g.shake = Math.max(0, g.shake - dt * 60 * (g.shake * .03 + .1)); g.flash = Math.max(0, g.flash - dt * 4.5); g.zoomV += ((g.zoomT - g.zoom) * 170 - 15 * g.zoomV) * dt; g.zoom += g.zoomV * dt; if (g.puff) g.puff = Math.max(0, g.puff - dt * 2.5); if (g.pour) g.pour = Math.max(0, g.pour - dt); if (g.boop >= 0) { g.boop += dt; if (g.boop > 1.5) g.boop = -1; }
    for (const f of g.fly) { f.t += dt; if (f.eat != null) { f.eat += dt; } } for (const w of g.words) w.age += dt; g.words = g.words.filter((w) => w.age < w.life); for (const s of g.splat) s.age += dt; g.splat = g.splat.filter((s) => s.age < 4);
    G.t = g.t; G.wav = Math.max(0, g.sauceV - 2.2) * 2.1; for (const r of G.ripples) r.t += dt; G.ripples = G.ripples.filter((r) => r.t < 1.2);
    for (const r of G.grabs) if (r.free) { r.vx += (-620 * r.dx - 7 * r.vx) * dt; r.vy += (-620 * r.dy - 7 * r.vy) * dt; r.dx += r.vx * dt; r.dy += r.vy * dt; r.age += dt; } G.grabs = G.grabs.filter((r) => !r.free || r.age < 1.1);
    g.ht = (g.ht || 0) + dt; if (g.ht > .03) { g.ht = 0; g.hist.push(K.snap(S)); if (g.hist.length > 8) g.hist.shift(); }
  };
  K.TWIN = { dare: 'scandal', thrilled: 'deadpan', rage: 'innocent', feral: 'kiss', smug: 'suspicious', sultry: 'wink', tempt: 'smug', hunger: 'tempt', scandal: 'smug', devastated: 'thrilled', soot: 'thrilled', mindblown: 'bored', kiss: 'bliss', bliss: 'suspicious', bite: 'flinch', bored: 'bored', wink: 'sultry', innocent: 'feral' };

  // ================================================================ a frame
  K.render = function (c, g, W, H, dpr) {
    const z = Math.max(H / 900, Math.min(W / 1000, H / 900)) * Math.min(1, W / (H / 900) / 1000), w = W / z, h0 = H / z, x0 = 800 - w / 2, oy = h0 - 900; c.setTransform(dpr * z, 0, 0, dpr * z, -x0 * dpr * z, oy * dpr * z); g.view = { z, x0, oy, w }; const ST = K.stage, S = g.S;
    G.begin(c); c.save(); const sh = g.shake; c.translate(800 + sin(g.t * 83) * sh, 520 + cos(g.t * 97) * sh); c.scale(g.zoom, g.zoom); c.rotate(sin(g.t * .8) * .004 * g.sauceV + sin(g.t * 71) * sh * .0006); c.translate(-800, -520);
    if (oy > 0) { c.fillStyle = '#0b6f6d'; c.fillRect(x0, -oy - 40, w, oy + 60); }
    const sv = G.wav, gr = G.grabs, rp = G.ripples; G.wav = sv; G.grabs = []; G.ripples = []; ST.back(c, g, x0 - 60, w + 120); ST.clock(g); G.grabs = gr; G.ripples = rp;
    const lw = 1 + g.sauceV * .05; G.setBoil(g.boil, .8 + g.sauceV * .55, lw);
    if (g.twin > .02) { const cx = K.CX; c.save(); c.translate(0, (1 - g.twin) * 700 + 60); c.translate(Math.max(x0 + 215, 290), 0); c.scale(-.86, .86); c.translate(-800, 40); const gg = G.grabs, rr = G.ripples; G.grabs = []; G.ripples = []; K.draw(g.T, 'back'); K.draw(g.T, 'front'); G.grabs = gg; G.ripples = rr; c.restore(); K.CX = cx; }
    c.save(); c.translate(800, 860); c.scale(1.09, 1.09); c.translate(-800, -860);
    // the echo: a flat ink ghost of where she was, one beat late
    const sp = Math.hypot(S.hv[0], S.hv[1]), n = g.hist.length; if (n > 6 && (sp > 160 || g.sauceV > 2.6)) { const off = 6 + g.sauceV * 5; c.save(); c.translate(-off, off * .5); K.draw(g.hist[n - 6], 'front', C.RED); c.restore(); c.save(); c.translate(off, 0); K.draw(g.hist[n - 3], 'front', C.TEAL); c.restore(); }
    K.draw(S, 'back'); c.restore(); const a = G.grabs, b = G.ripples, wv = G.wav; G.grabs = []; G.ripples = []; G.wav = 0; ST.counter(c, g, x0 - 60, w + 120); G.grabs = a; G.ripples = b; G.wav = wv;
    c.save(); c.translate(800, 860); c.scale(1.09, 1.09); c.translate(-800, -860); K.draw(S, 'front'); smoke(g); c.restore();
    G.grabs = []; G.ripples = []; G.wav = 0; G.setBoil(g.boil, 1, 1); ST.pan(g);
    if (g.pour > 0) { const k = g.pour; G.tube([[930, 560, 8], [880, 640, 13], [850, 810, 11]], '#a3480c', 5); G.dot(850, 816, 50 * k, 14, '#a3480c', 4); }
    if (g.puff > 0) { const k = g.puff; for (let i = 0; i < 3; i++) G.brush([[760 + i * 40, 600 + (1 - k) * 130], [770 + i * 30, 660 + (1 - k) * 130], [750 + i * 50, 720 + (1 - k) * 120]], 20 * k, C.WHITE); }
    for (const f of g.fly) { let x, y, s = 1; const u = clamp(f.t / .55, 0, 1); x = lerp(f.x0, f.x1, u); y = lerp(f.y0, f.y1, u) - sin(u * Math.PI) * 330; if (f.eat != null) { const k = clamp((f.eat - f.d) / .28, 0, 1), m = K.headAt(S.v); x = lerp(f.sx, m.x, k); y = lerp(f.sy, m.y + 110 * m.s, k) - sin(k * Math.PI) * 160; s = 1 - k * .25; } if (f.eat == null) G.dot(f.x1, 792, 58, 15, C.TEAL, 5); G.push(x, y, f.t < .55 ? f.t * 13 : 0, s, s); G.dot(0, 0, 62, 34, C.WHITE, 5); G.dot(0, -6, 30, 22, f.who ? C.GOLD : C.RED, 4.5); G.dot(-10, -14, 8, 4, C.WHITE, 0); G.pop(); }
    if (g.hold && g.mode === 'hold') { const h = g.hold, k = 1 - clamp(h.t / 1.15, 0, 1), x = 800 + (h.who ? 68 : -68), y = 716; c.lineCap = 'butt'; c.lineWidth = 30; c.strokeStyle = C.INK; c.beginPath(); c.arc(x, y, 54, 0, 7); c.stroke(); c.lineWidth = 18; c.strokeStyle = h.n > 1 ? C.GOLD : C.RED; c.beginPath(); c.arc(x, y, 54, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke(); G.dot(x, y, 41, 41, C.WHITE, 0); ST.text(h.n > 1 ? '2' : '1', x, y + 3, 62, C.INK, K.HF, sin(g.t * 30) * .08); ST.text(h.who ? 'YOU ARE HOLDING' : 'SHE IS HOLDING', 800, 884, 34, C.RED2, K.HF); }
    if (g.danger > .5 && g.mode === 'cook') ST.speed(c, g, x0, w, (g.danger - .5) * .8); ST.vignette(c, g, x0, w);
    for (const wd of g.words) ST.word(wd.s, 800, wd.y, wd.size, wd.col, wd.age, wd.life, g.t);
    if (g.bub && !g.frozenQuiet) ST.bubble(g.bub, g.t, x0, w); if (g.bub2 && g.bub2.age > 0) ST.bubble(g.bub2, g.t, x0, w);
    for (const s of g.splat) { const k = clamp(s.age * 9, 0, 1), o = clamp(4 - s.age, 0, 1); c.globalAlpha = o; const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = s.r * k * (i % 2 ? .62 : 1 + .3 * sin(i * 5 + s.s)); p.push([s.x + cos(a) * r, s.y + sin(a) * r + (cos(a - 1.57) > .8 ? s.age * 50 : 0)]); } G.loop(p, '#8a3a0a', 5); G.tube([[s.x, s.y, s.r * .3], [s.x + 4, s.y + s.r + s.age * 60, s.r * .13], [s.x + 4, s.y + s.r + s.age * 85, s.r * .2]], '#8a3a0a', 0); G.brush([[s.x - s.r * .4, s.y - s.r * .1], [s.x - s.r * .1, s.y - s.r * .4]], s.r * .16, '#e08a3a'); c.globalAlpha = 1; }
    if (g.boop >= 0) boopBack(g); if (g.flash > 0) { c.globalAlpha = g.flash * .8; c.fillStyle = C.WHITE; c.fillRect(x0 - 80, -80, w + 160, 1100); c.globalAlpha = 1; } c.restore();
    if (!g.noHud) { ST.hud(c, g, x0, w); if (g.mode === 'attract') { ST.word('ONE MORE SECOND', 800, 700, Math.min(118, w * .085), C.GOLD, Math.max(.001, g.t - .2), 1e9, g.t); pill(c, 'Pull last and win the pot. Burn and take the sauce. CLICK THE PAN', 800, 872, w); } else if (g.mode === 'cook' && g.rounds < 3) pill(c, 'CLICK THE PAN or SPACE = pull your yolk. Watch her pupils.', 800, 880, w); else if (g.mode === 'over' && g.mt > 1.5) pill(c, 'CLICK for seconds', 800, 872, w); }
  };
  function pill(c, s, x, y, w) { c.font = '900 27px ' + K.HF; const m = Math.min(w - 20, c.measureText(s).width + 50); G.loop([[x - m / 2, y - 18], [x, y - 23], [x + m / 2, y - 18], [x + m / 2 + 8, y], [x + m / 2, y + 18], [x, y + 22], [x - m / 2, y + 18], [x - m / 2 - 8, y]], C.INK, 0); K.stage.text(s, x, y + 1, 27, C.CREAM, K.HF); }
  function smoke(g) { if (g.S.v.soot < .4) return; const h = K.headAt(g.S.v); for (let i = 0; i < 6; i++) { const u = (g.t * .5 + i / 6) % 1, x = h.x + (i % 3 - 1) * 70, y = h.y - 200 - u * 160, c = G.ctx(); c.globalAlpha = (1 - u) * .8 * g.S.v.soot; G.dot(x + sin(g.t * 2 + i) * 20, y, 14 + u * 34, 12 + u * 28, '#5d4a63', 0); c.globalAlpha = 1; } }
  function boopBack(g) { const t = g.boop, k = (u) => (u < .16 ? u / .16 : u < .3 ? 1 : Math.max(0, 1 - (u - .3) / .22)), a = t < .62 ? k(t) : k(t - .62), e = a * a * (3 - 2 * a); if (a <= 0) return; const s = .4 + 2.2 * e, x = lerp(1100, 830, e), y = lerp(760, 430, e); G.tube([[x + 520 * s * .5, 1100, 90 * s], [x + 170 * s * .5, y + 260, 66 * s], [x + 30, y + 80 * s * .6, 50 * s], [x, y, 46 * s]], C.GOLD, 9, 10); G.dot(x - 6 * s, y + 2, 30 * s, 33 * s, '#ffc94a', 3); for (let i = 1; i < 4; i++) G.dot(x - 6 * s, y + 4, 8 * s * i, 9 * s * i, null, 0); G.brush([[x - 22 * s, y - 6 * s], [x - 6 * s, y - 20 * s], [x + 12 * s, y - 8 * s]], 4 * s, C.GOLD2); G.brush([[x - 16 * s, y + 6 * s], [x - 5 * s, y - 6 * s], [x + 8 * s, y + 5 * s]], 4 * s, C.GOLD2); G.brush([[x + 40 * s, y + 90 * s], [x + 60 * s, y + 70 * s], [x + 86 * s, y + 84 * s]], 9 * s, C.GOLD2); }

  // ================================================================ hands on
  const toHer = (g, x, y) => ({ x: (x - 800) / 1.09 + 800, y: (y - 860) / 1.09 + 860 });
  K.zone = function (g, x, y) {
    const p = toHer(g, x, y), v = g.S.v, h = K.headAt(v), dx = (p.x - h.x) / h.s, dy = (p.y - h.y) / h.s, X = dx * cos(-h.a) - dy * sin(-h.a), Y = dx * sin(-h.a) + dy * cos(-h.a), J = v.jaw * 80;
    for (const [hx, hy, f] of [[v.lx, v.ly, v.lf], [v.rx, v.ry, v.rf]]) { const ax = f > .5 ? h.x + hx * h.s : 800 + hx, ay = f > .5 ? h.y + hy * h.s : 622 + hy; if (Math.hypot(p.x - ax, p.y - ay + 25) < 52) return 'hand'; }
    if (Math.abs(X - v.turn * 27) < 26 && Math.abs(Y - 40) < 26) return 'nose'; for (const s of [-1, 1]) { if (Math.hypot(X - s * 56, Y + 6) < 42) return 'eye'; if (Math.hypot(X - s * 124, Y - 76) < 32) return 'ear'; }
    if (Math.abs(X) < 48 && Math.abs(Y - 96 - J * .4) < 32 + J * .3) return 'mouth'; if (Math.abs(X) < 118 && Y > -70 && Y < 150 + J) return 'cheek'; if (Math.hypot(X, Y + 110) < 165 || Math.hypot(X - 10, Y + 236) < 95) return 'hair'; if (Math.abs(p.x - 800 - v.x) < 160 && p.y > 510 && p.y < 800) return 'body'; return null;
  };
  K.poke = function (g, x, y, z) {
    const p = toHer(g, x, y); G.ripples.push({ x: p.x, y: p.y, a: 15, t: 0 }); SND.boing(g.pokes); g.pokes++; g.pokeT = 1.4; const S = g.S; S.d.hx += (S.v.x + 800 - p.x) * 6; S.d.ha += (S.v.x + 800 - p.x) * .03; S.d.hy -= 160; g.next = Math.max(g.next, 2);
    if (g.mode === 'result' || g.mode === 'over') return; const n = g.pokes;
    if (n >= 11) { g.pokes = 0; setFace(g, 'smug'); g.boop = 0; say(g, 'back'); at(g, .16, () => { kick(g, 30); SND.boing(0); }); at(g, .78, () => { kick(g, 30); SND.boing(3); }); g.next = 2.5; return; }
    if (n >= 8) { setFace(g, 'rage'); if (n === 8) say(g, 'angry'); kick(g, 6 + n); return; } if (n === 5 || n === 6) { setFace(g, n === 5 ? 'deadpan' : 'suspicious'); return; }
    const f = { nose: 'boop', eye: 'flinch', cheek: n % 2 ? 'scandal' : 'boop', mouth: 'bite', hair: 'rage', body: 'scandal', hand: 'suspicious', ear: 'dizzy' }[z]; setFace(g, f, { antic: .03 }); say(g, z, { life: 1.8 });
  };
  K.down = function (g, x, y) {
    g.mouse.idle = 0; if (g.mode === 'over') { if (g.mt > 1.5) { const n = K.newGame(0); for (const k in n) if (k !== 'S' && k !== 'T' && k !== 't' && k !== 'beat') g[k] = n[k]; newRound(g); } return; }
    const pan = ((x - 800) / 240) ** 2 + ((y - 836) / 78) ** 2 < 1 || (x > 980 && x < 1260 && y > 850); if (pan) { if (g.mode === 'attract') newRound(g); else if (g.mode === 'cook') pull(g, 1); return; }
    const z = K.zone(g, x, y); if (z) g.drag = { x, y, z, on: false };
  };
  K.move = function (g, x, y) {
    const m = g.mouse; m.spd += Math.hypot(x - m.x, y - m.y); m.x = x; m.y = y; m.idle = 0; g.bored = 0; const d = g.drag; if (!d) return; const dx = x - d.x, dy = y - d.y, l = Math.hypot(dx, dy);
    if (!d.on && l > 14) { d.on = true; const p = toHer(g, d.x, d.y); d.g = { x: p.x, y: p.y, dx: 0, dy: 0, vx: 0, vy: 0, r: 120, age: 0 }; G.grabs.push(d.g); SND.stretch(); if (g.mode !== 'result') setFace(g, d.z === 'hair' ? 'rage' : 'scandal', { mod: { hx: 0, hy: 0, turn: 0 }, antic: .02 }); }
    if (d.on) { const k = 330 * Math.tanh(l / 330) / l; d.g.dx = dx * k; d.g.dy = dy * k; d.len = l; }
  };
  K.up = function (g) { const d = g.drag; if (!d) return; g.drag = null; if (d.on) { d.g.free = true; kick(g, Math.min(16, d.len * .07)); SND.twang(); g.next = 2.4; if (g.mode !== 'result') { at(g, .25, () => { setFace(g, d.len > 190 ? 'dizzy' : 'deadpan'); say(g, 'stretch'); }); } } else K.poke(g, d.x, d.y, d.z); };
  K.space = (g) => { if (g.mode === 'cook') pull(g, 1); else if (g.mode === 'attract' || g.mode === 'over') K.down(g, 800, 836); };
  K.newRound = newRound; K.pull = pull; K.at = at; K.ignite = ignite;
})();

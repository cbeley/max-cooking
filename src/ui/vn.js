// The visual novel stage: big live portraits, a world behind them, text that types, a log and a skip button. Owner: story engineer.
// It only knows how to perform lines. Which scene plays when is src/ui/story.js; the words are src/content/story.js.
//
// MAX.vn.play(lines, o, done)   lines [{ who, mood, text, look?, show?, close?, side? }]; done({ skipped }) is called once
//   o.bg     'diner' | 'neon' | 'inferno' | 'volcano' | 'orbit'   world behind the cast. Without it the current screen is dimmed instead
//   o.tone   'night' | 'boss' | 'warm'     light of the scene
//   o.looks  { encora: 'apron' }           what people wear when the scene starts
//   o.place, o.title                       caption in the corner while the scene opens
//   o.met(who) -> true the first time somebody is ever seen: they get a name card
//   o.goal   { text, sub, knobs, gain, lost, head } card after the last line: what to do now
//   o.hold   keep the last picture up after done(), until the next screen covers it (ui.show closes it)
//   o.weather(c)  drawn over the world, behind the people: the Christmas snow (src/ui/xmas)
// Portraits: MAX.art.portrait[who](ctx, { t, mood, talk, look }), bottom centre at 0,0, about 420 wide and 520 tall, facing right.
// They are drawn every frame, never cached. One with `live = true` moves by itself, so the stage leaves out its own breathing.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { W, H, TAU, OUT, C, WORLDS, LOUD, BODY, clamp, lerp, backOut, easeOut, reduced, sfx, measure, txt, wrap, rr, panel, at, keycap, rawBoss } = K, art = MAX.art;
  const CPS = 62, GOAL_MIN = 0.6, GOAL_ASK = 1.1, SKIP_HOLD = 0.6, FAST_AFTER = 0.38, FAST_LINE = 0.13, BASE = 772, LIFT = 64, SCALE = 1.38, PANEL = { x: 60, y: 694, w: 1480, h: 184 };
  const SKIP = { x: 1318, y: 24, w: 254, h: 58 }, LOG = { x: 1150, y: 24, w: 152, h: 58 };
  let q = null; // the scene being played
  const history = []; // everything said since the game was opened, for the log

  // ---- Who they are -------------------------------------------------------------------------------------
  // v: pitch of the typing blips. eye: height of the eyes above the bottom of the portrait, to frame the face. s: size next to the others. side: where they like to stand.
  // y: how far below the line they stand (Midnight's hair is a cloud: standing lower keeps her magnet letters off the LOG button).
  const ACT = {
    max: { v: 430, eye: 255, side: 0 }, rosa: { v: 310, eye: 326, side: 0 }, baron: { v: 170, eye: 240, side: 0 }, bandit: { v: 270, eye: 260, side: 0, s: 0.95 }, encora: { v: 370, eye: 328, side: 1, s: 1.05 }, minnie: { v: 560, eye: 249, side: 1, s: 1.14 }, brenda: { v: 190, eye: 340, side: 1, s: 1.06 }, dj: { v: 500, eye: 270, side: 1, s: 1.04 },
    // The Five Courses (MAX-133). Hangry is the tallest, Flambe the shortest, Mise sits on her throne of drawers. Below 220 the blips buzz.
    midnight: { v: 205, eye: 312, side: 1, s: 0.92, y: 34 }, umami: { v: 265, eye: 340, side: 1, s: 1.04 }, hangry: { v: 200, eye: 342, side: 1, s: 1.08 }, flambe: { v: 540, eye: 314, side: 1, s: 0.95 }, mise: { v: 410, eye: 316, side: 1, s: 1.0 },
    scorchard: { v: 150, eye: 284, side: 1, s: 1.04 }, nonna: { v: 230, eye: 257, side: 1, s: 1.04 }, glorbulon: { v: 95, eye: 267, side: 1, s: 1.08 }, ethel: { v: 470, eye: 257, side: 1, s: 0.94 }, gerald: { v: 250, eye: 265, side: 1 }, colette: { v: 340, eye: 322, side: 1 }, dennis: { v: 620, eye: 286, side: 1 }, loin: { v: 180, eye: 260, side: 1 }, mayor: { v: 290, eye: 260, side: 1 },
  };
  const castOf = (who) => {
    const k = (MAX.STORY && MAX.STORY.cast[who]) || (MAX.PANTHEON && MAX.PANTHEON.cast[who]) || {}, b = MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[who], w = WORLDS.find((r) => r.id === who);
    return { name: k.name || (b && b.name) || String(who || '').replace(/[_-]+/g, ' '), title: k.title || '', color: k.color || (w && w.a) || C.purple, noFlip: k.noFlip, art: k.art };
  };
  const actOf = (who) => ACT[who] || { v: 330 };

  /** One person, bottom centre at 0,0, facing right. Falls back to the kitchen art, big, for anybody without a portrait. */
  function person(c, who, o) {
    const f = art.portrait && art.portrait[who]; if (f) { f(c, o); return; }
    const spec = castOf(who).art, sp = /^(chef|boss|customer):(\w+)$/.exec(spec || ''); if (sp) who = sp[1] === 'chef' ? 'chef' + sp[2] : sp[2];
    const m = String(o.mood || ''), sad = m === 'sad', mad = m === 'angry', hype = /max|hype|love/.test(m), sq = (o.talk || 0) * 0.02, ch = who === 'max' ? 0 : /^chef[0-3]$/.test(who) ? +who[4] : -1; c.scale(1 - sq, 1 + sq);
    if (ch >= 0) { c.translate(0, 70); c.scale(4.5, 4.5); MAX.drawChef(c, ch, { t: o.t, id: ch, dir: 'down', walk: 0, act: 0, sad, max: hype }); }
    else if (art.boss[who]) { c.translate(0, -14); c.scale(1.55, 1.55); rawBoss(c, who, { t: o.t, hp: sad ? 0.2 : 1, attack: mad ? 0.8 : (o.talk || 0) * 0.5, hurt: sad ? 0.5 : 0, eat: hype ? 1 : 0 }); }
    else if (art.customer[who]) { c.translate(0, 70); c.scale(4.3, 4.3); MAX.drawCustomer(c, who, { t: o.t, mood: mad ? 0 : sad ? 0.3 : 1, eat: 0, angry: mad }); }
    else { c.beginPath(); c.arc(0, -330, 120, 0, TAU); c.moveTo(-190, 40); c.quadraticCurveTo(-190, -200, 0, -200); c.quadraticCurveTo(190, -200, 190, 40); c.closePath(); c.lineWidth = 16; c.strokeStyle = OUT; c.stroke(); c.fillStyle = '#6d5a7c'; c.fill(); txt(c, '?', 0, -325, 150); }
  }
  /** Somebody's face in a round frame. Used by the log, the kitchen corner and the STORY screen. */
  function face(c, who, x, y, r, o) {
    const k = castOf(who); c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r + 5, 0, TAU); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(0, 0, r + 1, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(0, 0, r - 3, 0, TAU); c.fillStyle = k.color; c.fill(); c.clip();
    const s = r / 130; c.translate(-6 * s, (actOf(who).eye || 330) * s); c.scale(s, s); person(c, who, Object.assign({ t: ui.t, mood: 'neutral', talk: 0 }, o)); c.restore();
  }

  // ---- Big pictures that pop up for one line. Names are used by the script: [show:knobs] ---------------------
  const prop = (c, id, x, y, s, o, rot) => at(c, x, y, rot || 0, s, () => { const f = art.prop && art.prop[id]; if (f) f(c, Object.assign({ t: ui.t }, o)); });
  const knobRow = (c, n, w, s) => { for (let i = 0; i < n; i++) prop(c, 'knob', (i - (n - 1) / 2) * w, Math.sin(ui.t * 3 + i) * 7, s, { world: i, turn: 0.5 + 0.5 * Math.sin(ui.t * 2 + i) }); };
  const PROPS = {
    burger: (c) => at(c, 0, 0, Math.sin(ui.t * 30) * 0.02, 1, () => K.dish(c, 'smash', 0, 0, 250)),
    minnie: (c) => { face(c, 'minnie', 0, -44, 118, { mood: 'happy' }); c.save(); c.translate(0, 112); knobRow(c, 5, 66, 0.66); c.restore(); },
    geese: (c) => { prop(c, 'goose', -100, 0, 1.75, { honk: Math.max(0, Math.sin(ui.t * 9)) }, -0.06); at(c, 100, 10, 0, 1, () => { c.scale(-1, 1); prop(c, 'goose', 0, 0, 1.75, { honk: Math.max(0, Math.sin(ui.t * 9 + 2)) }, 0.06); }); },
    stove: (c) => prop(c, 'greatStove', 0, 14, 1.28, { dial: 0.5 + 0.5 * Math.sin(ui.t * 1.6) }),
    knobs: (c) => knobRow(c, 5, 88, 0.95),
    knob: (c) => prop(c, 'knob', 0, 0, 2.2, { world: q && q.o.world || 0, turn: 0.5 + 0.5 * Math.sin(ui.t * 3) }, Math.sin(ui.t * 2) * 0.1),
    biscuit: (c) => prop(c, 'biscuit', 0, 0, 3, {}, Math.sin(ui.t * 2) * 0.06),
    boat: (c) => prop(c, 'gravyBoat', 0, 0, 2.3, { spill: 1 }, Math.sin(ui.t * 1.5) * 0.08),
    plate: (c) => prop(c, 'plate', 0, 0, 3.4, {}),
    toast: (c) => { K.food(c, 'bread.raw', 0, 12, 190); K.food(c, 'cheese.grill', 0, -20, 150); },
  };
  if (!(MAX.RECIPES || {}).smash) PROPS.burger = () => {};

  // ---- Playing ---------------------------------------------------------------------------------------------------
  const shouting = (l) => l.who !== 'glorbulon' && (l.text.match(/\b[A-Z]{3,}\b/g) || []).length;
  function play(lines, o, done) {
    lines = (lines || []).filter((l) => l && (l.text || l.choice)); o = o || {}; if (!lines.length) { if (done) done({ skipped: false }); return; }
    if (q && !q.held) { q.next.push([lines, o, done]); return; }
    const g = MAX.game, was = !!g && g.mode === 'play'; if (was) { g.mode = 'play:scene'; if (MAX.input) MAX.input.clear(); } // the sim only steps in 'play'
    q = { lines, o, done, i: -1, t: 0, age: 0, n: 0, talk: 0, out: 0, was, skipped: false, front: [null, null], back: null, leaving: [], on: -1, cam: { z: 1, x: W / 2, y: H / 2 }, kick: 0, flash: 0, card: null, goal: 0, esc: null, held: false, held_keys: new Set(), press: null, fast: 0, log: null, next: [], looks: Object.assign({}, o.looks) };
    if (history.length) history.push(null); // a rule between scenes
    MAX.emit('scene_start', { n: lines.length, key: o.key }); if (o.tone === 'boss') sfx('boss_in'); go(0);
  }
  // ---- Choices (MAX-123): o.keep(lines, i) says if a line shows on this road; a choice node puts tickets on the rail (src/ui/choice.js) ----
  const vis = (i) => !q.o.keep || q.o.keep(q.lines, i), nextVis = (from) => { for (let j = from; j < q.lines.length; j++) if (vis(j)) return j; return -1; };
  /** The next thing from i on that shows: a line, a choice, or the end. */
  function go(i) { const j = nextVis(i); if (j < 0) { if (q.i < 0) { const r = q; q = null; release(r); return; } ending(); return; } if (q.lines[j].choice) ask(j); else say(j); }
  function ask(j) {
    const node = q.lines[j], CH = MAX.choiceUI; q.held_keys.clear(); q.esc = null; q.fast = 0; q.press = null;
    const auto = q.o.autopick && q.o.autopick(node), o = node.options.find((x) => x.id === auto);
    if (o || !CH) { picked(j, o || node.options[0]); return; }
    q.ch = { at: j, node }; CH.start(node, q.o); MAX.emit('choice_start', { id: node.choice, n: node.options.length });
  }
  /** An option was picked: its lines take the choice's place, then the scene goes on. */
  function picked(j, o) {
    const node = q.lines[j]; q.ch = null; if (q.o.choose) q.o.choose(node, o); else if (o.toast && MAX.choiceUI) MAX.choiceUI.toast(o.toast);
    q.lines.splice(j, 1, ...o.lines); MAX.emit('choice', { id: node.choice, option: o.id }); go(j);
  }
  /** Puts the speaker of line i on stage and starts typing. The new face takes the seat of whoever was not talking; that person steps back. */
  function say(i) {
    const l = q.lines[i], prev = q.on; q.i = i; q.t = 0; q.n = 0; q.talk = 0; q.rest = 0; q.showT = 0; q.react = 0;
    if (l.who) {
      let s = q.front.findIndex((p) => p && p.who === l.who), p = s >= 0 ? q.front[s] : null;
      if (!p) {
        const want = l.side ? +(l.side === 'right') : actOf(l.who).side, free = [0, 1].filter((k) => !q.front[k]);
        s = want != null && free.includes(want) ? want : free.length ? free[0] : want != null && want !== prev ? want : prev === 0 ? 1 : 0;
        const old = q.front[s], from = q.back && q.back.who === l.who ? q.back : null; if (from) q.back = null;
        if (old) { if (q.back) q.leaving.push(Object.assign(q.back, { gone: 0 })); old.seat = 2; q.back = old; }
        p = from || { who: l.who, in: 0, x: s ? W + 260 : -260, sc: 1, hop: 0, vh: 0, sh: 0, lean: 0 }; if (!from) sfx('whoosh'); p.seat = s; q.front[s] = p;
        if (q.o.met && q.o.met(l.who)) { q.card = { who: l.who, t: 0, side: s }; sfx('stamp'); }
      }
      q.on = s; p.mood = l.mood; p.age = 0;
      if (l.look && q.looks[l.who] !== l.look) { q.looks[l.who] = l.look; q.poof = { t: 0, side: s }; sfx('trick'); }
      react(p, l);
    } else q.on = -1;
    const loud = shouting(l); if (loud) { q.kick = Math.min(1, 0.45 + loud * 0.15); q.flash = 0.35; const other = q.front[1 - q.on]; if (other) { other.vh = -260; other.sh = 0.3; } }
    if (q.card && q.card.who !== l.who) q.card.t = Math.max(q.card.t, 2.95); // the card leaves before it can cover the next face
    q.close = !!l.close || (i > 0 && nextVis(i + 1) < 0);
    if (l.show) sfx('card'); history.push({ who: l.who, text: l.text }); if (history.length > 240) history.splice(0, 40);
    MAX.emit('scene_line', { i, who: l.who, mood: l.mood });
  }
  const EMOTE = { shocked: 'bang', happy: 'spark', angry: 'vein', sad: 'drop', smug: 'glint', tipsy: 'bubbles', love: 'hearts' };
  function react(p, l) {
    p.emote = EMOTE[l.mood] ? { kind: EMOTE[l.mood], t: 0 } : /^\.\.\./.test(l.text) ? { kind: 'dots', t: 0 } : null;
    if (l.mood === 'shocked') { p.vh = -620; } else if (l.mood === 'happy') { p.vh = -430; p.again = 1; } else if (l.mood === 'angry') p.sh = 0.5; else if (l.mood === 'love' || l.mood === 'smug') p.leanT = 1; else if (l.mood === 'neutral') p.vh = -170;
  }
  function next() {
    if (!q || q.out || q.held) return;
    if (q.goal) { if (q.goal > GOAL_MIN) finish(); return; } // MAX-119: the card waits for the player, but a press already on its way does not throw it away
    if (q.ch) return; if (q.age < 0.2) return; const s = q.lines[q.i].text; if (q.n < s.length) { q.n = s.length; return; }
    if (q.t < 0.1) return; sfx('ui_move'); advance();
  }
  function advance() { go(q.i + 1); }
  function ending() { if (q.o.goal && !q.goal) { q.goal = 0.001; q.esc = null; q.press = null; q.fast = 0; q.held_keys.clear(); q.log = null; sfx('boss_wind'); } else finish(); }
  /** Skips to the next choice (skipping never chooses for you, choices.md 8.3), or to the end. */
  function skip() {
    if (!q || q.out || q.held || q.ch) return; if (q.goal) { if (q.goal > GOAL_MIN) { sfx('ui_back'); finish(); } return; } sfx('ui_back');
    for (let j = q.i + 1; j < q.lines.length; j++) if (q.lines[j].choice) { q.n = q.lines[q.i].text.length; ask(j); return; }
    q.skipped = true; ending();
  }
  function finish() {
    if (q.o.hold) { const r = q; r.held = true; release(r); return; }
    q.out = 0.001;
  }
  /** Gives the game back and tells whoever asked for the scene. */
  function release(r) {
    if (r.was && MAX.game.mode === 'play:scene') { MAX.game.mode = 'play'; MAX.input.clear(); }
    MAX.emit('scene_end', { skipped: r.skipped }); if (r.done) r.done({ skipped: r.skipped });
    if (r.next.length && (!q || q === r)) { q = null; play(...r.next.shift()); q.next = r.next; }
  }

  function update(dt, wiping) {
    const chosen = MAX.choiceUI && !(q && (q.log || (wiping && !q.held))) ? MAX.choiceUI.update(dt) : null; // the tickets, their confetti and the toast
    if (!q) return; if (wiping && !q.held) return; const r = q; r.age += dt; r.t += dt; r.showT += dt; r.kick = Math.max(0, r.kick - dt * 2.6); r.flash = Math.max(0, r.flash - dt * 1.8);
    for (const p of [r.front[0], r.front[1], r.back, ...r.leaving]) if (p) stepPerson(p, dt);
    r.leaving = r.leaving.filter((p) => (p.gone += dt) < 0.45); if (r.card && (r.card.t += dt) > 3.2) r.card = null; if (r.poof && (r.poof.t += dt) > 0.7) r.poof = null;
    r.up = reduced() ? (r.ch ? 1 : 0) : (r.up || 0) + ((r.ch ? 1 : 0) - (r.up || 0)) * Math.min(1, dt * 7); // everybody stands up a little while the tickets hang (MAX-137)
    stepCamera(dt); if (r.held) return;
    if (r.out) { if ((r.out += dt) > 0.24) { q = null; release(r); } return; }
    if (r.goal) { r.goal += dt; if (r.o.goal.gain != null && !r.stamped && r.goal > 0.75) { r.stamped = true; r.kick = 1; sfx('stamp'); sfx('star', { n: 3 }); if (MAX.fx) MAX.fx.burst('confetti', 800, 380, { n: 60, power: 1.3 }); } return; } // the card stays until a press (MAX-119)
    if (r.ch && chosen) { picked(r.ch.at, chosen); return; }
    if (r.log || r.ch) return;
    if (r.esc != null && (r.esc += dt) >= SKIP_HOLD) { r.esc = null; skip(); return; }
    r.press = r.held_keys.size ? (r.press || 0) + dt : null; const fast = r.press > FAST_AFTER;
    const s = r.lines[r.i].text, had = r.n | 0;
    if (fast) { r.n = s.length; r.fast += dt; if (r.fast > FAST_LINE) { r.fast = 0; if (r.i + 1 >= r.lines.length) r.held_keys.clear(); advance(); if (!q || q !== r || r.goal || r.out || r.held || r.ch) return; } return; }
    if (r.age > 0.3 && r.n < s.length) {
      const ch = s[had - 1], rest = /[.!?]/.test(ch) && s[had] === ' ' ? 0.13 : ch === ',' ? 0.35 : 1; r.n = Math.min(s.length, r.n + dt * CPS * rest);
      if ((r.n | 0) !== had && (r.n | 0) % 3 === 0 && /\w/.test(s[(r.n | 0) - 1])) blip(r.lines[r.i].who);
    }
    const open = r.n < s.length && r.age > 0.3 ? 0.5 + 0.5 * Math.sin(r.t * 24) : 0; r.talk += (open - r.talk) * Math.min(1, dt * 24);
  }
  const SEAT = [410, 1190, 800];
  function stepPerson(p, dt) {
    const on = q.on === p.seat, k = Math.min(1, dt * 9); p.in += dt; const tx = p.gone != null ? (p.x < 800 ? -420 : W + 420) : SEAT[p.seat] + (on ? (p.seat ? -34 : 34) : p.seat === 2 ? 0 : p.seat ? 34 : -34);
    p.x += (tx - p.x) * (reduced() ? 1 : k); const ts = p.seat === 2 ? 0.74 : on ? 1 : 0.9; p.sc += (ts - p.sc) * k; p.dim = (p.dim == null ? (on ? 0 : 1) : p.dim) + ((on ? 0 : 1) - (p.dim || 0)) * Math.min(1, dt * 8);
    p.vh += 2600 * dt; p.hop += p.vh * dt; if (p.hop > 0) { if (p.again && p.vh > 200) { p.vh = -280; p.again = 0; } else { p.vh = 0; } p.hop = 0; } p.sh = Math.max(0, (p.sh || 0) - dt); p.leanT = on ? p.leanT : 0; p.lean += ((p.leanT || 0) - p.lean) * Math.min(1, dt * 6); if (p.emote) p.emote.t += dt;
  }
  function stepCamera(dt) {
    const c = q.cam, p = q.front[q.on], still = reduced(), close = q.close && q.t > 0.05 && !q.goal, z = close ? 1.2 : 1, x = p ? lerp(W / 2, SEAT[q.on], close ? 0.72 : 0.12) : W / 2, y = close ? 380 : H / 2, k = Math.min(1, dt * (close ? 5 : 4));
    if (still) { c.z = 1; c.x = W / 2; c.y = H / 2; return; } c.z += (z - c.z) * k; c.x += (x - c.x) * k; c.y += (y - c.y) * k; if (!close && Math.abs(c.z - 1) < 0.004) c.z = 1;
  }
  /** A short blip per few letters, pitched for the speaker. Goes through the sound effects slider. */
  function blip(who) {
    const A = MAX.audio, ac = A && A.context, bus = A && A.sfxBus; if (!ac || !bus || A.muted || ac.state !== 'running') return;
    try {
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = actOf(who).v * (0.94 + Math.random() * 0.14); o.type = f < 220 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f * 1.08, t); o.frequency.exponentialRampToValueAtTime(f * 0.9, t + 0.05);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f < 220 ? 0.05 : 0.11, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.06); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.07); o.onended = () => g.disconnect();
    } catch (e) { /* sound is optional */ }
  }

  // ---- Keys, mouse, pad --------------------------------------------------------------------------------------------
  function toggleLog() { if (!q || q.goal || q.out) return; q.log = q.log ? null : { up: 0 }; q.held_keys.clear(); q.esc = null; sfx(q.log ? 'card' : 'ui_back'); }
  const scroll = (k) => { const n = history.filter(Boolean).length; q.log.up = clamp(q.log.up + k, 0, Math.max(0, n - 5)); sfx('ui_move'); };
  function key(code) {
    if (!q || q.held) return;
    if (q.log) { if (code === 'ArrowUp' || code === 'KeyW') scroll(1); else if (code === 'ArrowDown' || code === 'KeyS') scroll(-1); else toggleLog(); return; }
    if (code === 'KeyL' || code === 'ArrowUp' || code === 'KeyW') { toggleLog(); return; }
    if (q.ch) { if (code !== 'Escape') MAX.choiceUI.key(code); return; }
    if (code === 'Escape') { if (q.goal) { if (q.goal > GOAL_MIN) finish(); } else if (q.esc == null) q.esc = 0; return; }
    q.held_keys.add(code); next();
  }
  function keyup(code) { if (!q) return; if (code === 'Escape') { if (q.esc != null && !q.out && !q.goal) { q.esc = null; next(); } } else q.held_keys.delete(code); }
  const inside = (b, x, y) => x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8;
  function pointer(type, x, y) {
    if (!q) return; if (type === 'up') { q.held_keys.delete('mouse'); return; } if (q.ch && !q.log && !q.held) { if (type === 'down' && inside(LOG, x, y)) toggleLog(); else MAX.choiceUI.pointer(type, x, y); return; } if (type !== 'down' || q.held) return;
    if (q.log) { if (inside({ x: 220, y: 110, w: 1160, h: 330 }, x, y)) scroll(1); else if (inside({ x: 220, y: 440, w: 1160, h: 330 }, x, y)) scroll(-1); else toggleLog(); return; }
    if (!q.goal && inside(SKIP, x, y)) { skip(); return; } if (!q.goal && inside(LOG, x, y)) { toggleLog(); return; } q.held_keys.add('mouse'); next();
  }
  /** now, was: what ui.js read from the pad this frame and the last. A or X: on. Hold B or Start: skip. Y: log. */
  function pad(now, was, y) {
    if (!q || q.held) return; const down = (k) => now[k] && !was[k], up = (k) => !now[k] && was[k];
    if (y && !was.y) key('KeyL'); was.y = y; if (q.log) { if (down('Up')) scroll(1); if (down('Down')) scroll(-1); if (down('ok') || down('back')) toggleLog(); return; }
    if (q.ch) { for (const k of ['Left', 'Right', 'ok']) if (down(k)) MAX.choiceUI.pad(k); return; }
    if (down('ok')) key('pad'); if (up('ok')) keyup('pad'); for (const k of ['back', 'start']) { if (down(k)) key('Escape'); if (up(k)) keyup('Escape'); }
  }
  window.addEventListener('keyup', (e) => keyup(e.code)); window.addEventListener('blur', () => { if (q) { q.esc = null; q.held_keys.clear(); } });

  // ---- Background -------------------------------------------------------------------------------------------------------
  // A poster, not a photograph: the room of the world printed in the colour of the speaker's mood, rays from behind them, halftone at the feet.
  // The same colour lights everybody on stage (see lit below), so people drawn in different ways share one light.
  const INK = [43, 16, 48], hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), css = (a, o) => `rgba(${a.join()},${o == null ? 1 : o})`;
  /** Encora's own mood colours (src/art/encora/palette.js), so the stage and her afterimage are one print. */
  const MOOD = { happy: ['#ffc21f', '#ff9a14'], love: ['#ff8fbc', '#ff5f9c'], tipsy: ['#ff8fbc', '#c45be0'], angry: ['#e0220e', '#a30a1c'], sad: ['#2d48c9', '#2036a3'], smug: ['#128078', '#0d5f66'], shocked: ['#f4dcb0', '#f0a878'] };
  const CALM = { diner: ['#e8684a', '#c23c56'], neon: ['#5a3fd0', '#b02ab0'], inferno: ['#d8482a', '#8c1c3c'], volcano: ['#c8562a', '#7a2a5c'], orbit: ['#4a3fb8', '#2a5fb0'] };
  const colours = {};
  /** { a, b: the two inks, light: the rim light, dark: the shadow side } for a mood in this scene. */
  function inks(mood) {
    const id = MOOD[mood] ? mood : 'calm/' + q.o.bg, tone = q.o.tone || 'day', key = id + '/' + tone; if (colours[key]) return colours[key];
    let [a, b] = (MOOD[mood] || CALM[q.o.bg] || CALM.diner).map(hex); if (tone === 'night') { a = mix(a, [28, 22, 92], 0.5); b = mix(b, [22, 14, 66], 0.6); } else if (tone === 'boss') { a = mix(a, [150, 10, 40], 0.3); b = mix(b, [70, 6, 40], 0.45); } else if (tone === 'warm') { a = mix(a, [255, 176, 60], 0.25); b = mix(b, [230, 90, 60], 0.25); }
    return (colours[key] = { key, a, b, light: mix(a, [255, 246, 214], 0.62), dark: mix(b, INK, 0.62) });
  }
  let room = null; const posters = new Map(), PK = 0.8, PW = W + 60, PH = H + 34; // a little larger than the screen, so it can drift
  /** The dining room of a world, close up, in greys. */
  function roomOf(id) {
    if (room && room.id === id) return room; const v = document.createElement('canvas'); v.width = W * PK; v.height = H * PK; const g = v.getContext('2d');
    g.scale(PK * 1.5, PK * 1.5); g.translate(-266, 0); MAX.drawBackdrop(g, id, 2); g.save(); g.translate(160, 260); MAX.drawFloor(g, id); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, v.width, v.height); v.id = id; return (room = v);
  }
  function posterOf(ink) {
    const pr = Math.min(1.25, MAX.pixelRatio || 1), key = q.o.bg + '/' + ink.key + '/' + pr; let v = posters.get(key); if (v) { posters.delete(key); posters.set(key, v); return v; } if (posters.size > 4) { const old = posters.keys().next().value; v = posters.get(old); posters.delete(old); } else v = document.createElement('canvas');
    v.width = Math.round(PW * pr); v.height = Math.round(PH * pr); const g = v.getContext('2d'); g.scale(v.width / W, v.height / H); g.drawImage(roomOf(q.o.bg), 0, 0, W, H); const all = (op, f) => { g.globalCompositeOperation = op; g.fillStyle = f; g.fillRect(0, 0, W, H); };
    all('multiply', css(mix(ink.a, [255, 255, 255], 0.18))); all('lighten', css(mix(ink.b, INK, 0.16))); const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, css(ink.a, 0.62)); l.addColorStop(1, css(ink.b, 0.72)); all('source-over', l);
    g.fillStyle = css(mix(ink.b, INK, 0.45), 0.5); for (let j = 0; j < 15; j++) for (let i = 0; i < 48; i++) { g.beginPath(); g.arc(i * 34 + (j % 2) * 17, 470 + j * 19, 1.5 + j * 0.85, 0, TAU); g.fill(); } // halftone
    const r = g.createRadialGradient(800, 380, 300, 800, 430, 1050); const deep = mix(ink.b, INK, 0.42); r.addColorStop(0, css(deep, 0)); r.addColorStop(1, css(deep, 0.6)); all('source-over', r);
    posters.set(key, v); return v;
  }
  function print(c, ink, x, t) {
    const v = posterOf(ink), pr = MAX.pixelRatio || 1, snap = (n) => Math.round(n * pr) / pr; c.drawImage(v, snap(-30 + Math.sin(t * 0.13) * 24), snap(-17 + Math.cos(t * 0.1) * 13), pr > 1.25 ? PW : v.width / pr, pr > 1.25 ? PH : v.height / pr); // whole pixels: many times cheaper
    const boss = q.o.tone === 'boss', n = boss ? 18 : 13, far = 1500; c.fillStyle = css(boss ? [255, 176, 46] : ink.light, q.o.tone === 'night' ? 0.1 : boss ? 0.2 : 0.17); c.beginPath();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * (boss ? 0.12 : 0.05), w = Math.PI / n / 2 + 0.02; c.moveTo(x, 400); c.lineTo(x + Math.cos(a - w) * far, 400 + Math.sin(a - w) * far); c.lineTo(x + Math.cos(a + w) * far, 400 + Math.sin(a + w) * far); } c.fill();
  }
  /** The colour changes with the mood: it opens as a circle from behind whoever speaks. */
  function background(c) {
    const t = reduced() ? 0 : ui.t, p = q.front[q.on], ink = inks(p ? p.mood : null), x = p ? SEAT[q.on] : W / 2; if (!q.ink) q.ink = ink; if (q.ink !== ink) { q.was_ink = q.ink; q.ink = ink; q.open = 0; q.ox = x; }
    q.rx = q.rx == null || reduced() ? x : q.rx + (x - q.rx) * 0.12; if (q.was_ink) { const k = reduced() ? 1 : (ui.t - (q.inkT || (q.inkT = ui.t))) / 0.36; if (k >= 1) { q.was_ink = null; q.inkT = 0; } else { print(c, q.was_ink, q.rx, t); const r = easeOut(k) * 1500; c.beginPath(); c.arc(q.ox, 400, r + 26, 0, TAU); c.fillStyle = css(ink.light); c.fill(); c.save(); c.beginPath(); c.arc(q.ox, 400, r, 0, TAU); c.clip(); print(c, ink, q.rx, t); c.restore(); return; } }
    print(c, ink, q.rx, t);
  }

  // ---- People -------------------------------------------------------------------------------------------------------------
  const isLive = (who) => !!(art.portrait && art.portrait[who] && art.portrait[who].live), facing = (p) => p.seat === 1 || (p.seat === 2 && q.on === 0);
  /** Squash, sway and breath. A `live` person sways by herself (and turning her would make her clipping slow). */
  function pose(c, p) {
    const on = q.on === p.seat && p.gone == null, still = reduced(), a = actOf(p.who), right = facing(p), live = isLive(p.who), breathe = still || live ? 0 : Math.sin(ui.t * 2.1 + a.v) * 0.006, s = p.sc * (1 + p.lean * 0.05);
    const sway = still ? 0 : p.mood === 'tipsy' ? Math.sin(ui.t * 1.7) * 0.03 : Math.sin(ui.t * 0.9 + a.v) * 0.005, sq = still ? 0 : clamp(-p.vh / 9000, -0.05, 0.05); if (!live) c.rotate(sway + (on ? (right ? -0.012 : 0.012) : 0) + p.lean * (right ? -0.02 : 0.02)); c.scale(s * (1 - sq - breathe), s * (1 + sq + breathe));
  }
  /** Where they stand this frame. */
  const spot = (p) => ({ x: p.x + (p.sh > 0 && !reduced() ? Math.sin(ui.t * 70) * 10 * Math.min(1, p.sh * 3) : 0), y: BASE + (actOf(p.who).y || 0) - LIFT * (q.up || 0) + (p.seat === 2 ? -16 : 0) + (reduced() ? 0 : p.hop * 0.6) });
  function figure(c, p) {
    const on = q.on === p.seat && p.gone == null, s = SCALE * (actOf(p.who).s || 1); c.scale(facing(p) && !castOf(p.who).noFlip ? -s : s, s);
    person(c, p.who, { t: ui.t, mood: p.mood, talk: on ? q.talk : 0, look: q.looks[p.who], ghost: on ? 1 : 0 });
  }
  // Everybody has a picture of their own, lit for this scene: shadow from below, and one light that catches every edge that faces the middle.
  // Speakers are painted every frame. Listeners ten times a second, one person per frame, and they sink into the colour of the scene.
  // Pictures are put on the stage pixel for pixel where possible: stretching one costs ten times as much.
  const SW = 960, SH = 900, IDLE = 0.1; let edge = null, turn = 0;
  const fit = (v, w, h) => { v = v || document.createElement('canvas'); if (v.width !== w || v.height !== h) { v.width = w; v.height = h; } const g = v.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); return g; };
  const ratio = () => Math.min(1.25, MAX.pixelRatio || 1);
  function paint(p) {
    const pr = ratio(), w = Math.round(SW * pr), h = Math.round(SH * pr), ink = q.ink || inks(p.mood), v = (p.pic = p.pic || document.createElement('canvas')), g = fit(v, w, h), d = p.seat === 2 ? 0 : p.seat ? -1 : 1, off = Math.round(8 * pr), dim = (p.seat === 2 ? 0.74 : 0.58) * p.dim; p.drawn = ui.t; p.key = keyOf(p); p.was = p.sc;
    g.setTransform(pr, 0, 0, pr, w / 2, h); g.save(); pose(g, p); figure(g, p); g.restore(); g.setTransform(pr, 0, 0, pr, 0, 0); g.globalCompositeOperation = 'source-atop';
    if (dim > 0.02) { g.fillStyle = css(ink.dark, dim.toFixed(3)); g.fillRect(0, 0, SW, SH); } const l = g.createLinearGradient(0, SH - 430, 0, SH - 120); l.addColorStop(0, css(ink.dark, 0)); l.addColorStop(1, css(ink.dark, 0.36)); g.fillStyle = l; g.fillRect(0, SH - 430, SW, 430);
    edge = edge || document.createElement('canvas'); const e = fit(edge, w, h); e.drawImage(v, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = css(ink.light); e.fillRect(0, 0, w, h); e.globalCompositeOperation = 'destination-out'; e.drawImage(v, -d * off, off); // the figure minus the figure moved away from the light
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.92 - 0.3 * p.dim; g.drawImage(edge, 0, 0);
  }
  const keyOf = (p) => [q.ink && q.ink.key, p.mood, facing(p), q.looks[p.who], p.seat].join();
  function lit(c, p) {
    const on = q.on === p.seat && p.gone == null, age = ui.t - p.drawn, moving = !p.pic || p.key !== keyOf(p) || (p.dim > 0.03 && p.dim < 0.97) ? 0.04 : IDLE; if (!p.pic || on) paint(p); else if (turn < 1 && (age > moving || age < 0)) { turn++; paint(p); }
    const { x, y } = spot(p), pr = MAX.pixelRatio || 1, n = (v) => Math.round(v * pr) / pr, k = Math.abs(p.sc / p.was - 1) > 0.004 ? p.sc / p.was : 1; if (k === 1) c.drawImage(p.pic, n(x - SW / 2), n(y - SH), p.pic.width / ratio(), p.pic.height / ratio()); else c.drawImage(p.pic, x - (SW / 2) * k, y - SH * k, SW * k, SH * k);
  }
  /** Encora brings her own light (clock and afterimage in the mood's colour) when she speaks, so she is drawn straight on the stage. */
  const ownLight = (p) => isLive(p.who) && q.on === p.seat && p.gone == null;
  function people(c) {
    turn = 0; const all = [...q.leaving, q.back, ...(q.on === 0 ? [q.front[1], q.front[0]] : [q.front[0], q.front[1]])];
    for (const p of all) { if (!p) continue; c.save(); c.globalAlpha *= clamp(p.in / 0.12, 0, 1) * (p.gone != null ? 1 - p.gone / 0.45 : 1); if (ownLight(p)) { const o = spot(p); c.translate(o.x, o.y); pose(c, p); figure(c, p); } else lit(c, p); c.restore(); }
    for (const p of q.front) if (p && q.on === p.seat && p.emote && !q.goal) emote(c, p);
    if (q.poof) { const k = q.poof.t / 0.7; c.save(); c.globalAlpha *= 1 - k; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, r = 60 + 340 * easeOut(k); at(c, SEAT[q.poof.side] + Math.cos(a) * r, 480 + Math.sin(a) * r, a, 1, () => { MAX.fx.starPath(c, 26 * (1 - k) + 8, 4, 0.36); c.fillStyle = i % 2 ? C.yellow : '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }); } c.restore(); }
  }
  /** Manga marks beside the head. */
  function emote(c, p) {
    const e = p.emote, d = p.seat ? -1 : 1, s = (actOf(p.who).s || 1), x = p.x + d * 205 * s, y = BASE + (actOf(p.who).y || 0) - LIFT * (q.up || 0) - 490 * s + p.hop, k = backOut(e.t / 0.25), t = reduced() ? 0 : ui.t, line = (col, w) => { c.lineCap = c.lineJoin = 'round'; c.lineWidth = w + 12; c.strokeStyle = OUT; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    const heart = (hx, hy, r) => at(c, hx, hy, 0, r, () => { c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-18, -3, -9, -16, 0, -6); c.bezierCurveTo(9, -16, 18, -3, 0, 9); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.fillStyle = '#ff4f8e'; c.fill(); });
    at(c, x, y, 0, Math.max(0.01, k), () => {
      if (e.kind === 'bang') at(c, 0, 0, d * 0.16 + Math.sin(t * 24) * 0.04, 1, () => txt(c, '!', 0, 0, 150, { fill: C.yellow, lw: 30 }));
      else if (e.kind === 'vein') { c.beginPath(); const g = 1 + Math.sin(t * 14) * 0.12; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(a * 34 * g, b * 10 * g); c.quadraticCurveTo(a * 9, b * 9, a * 10 * g, b * 34 * g); } line('#ff3b3b', 13); }
      else if (e.kind === 'drop') { const f = (e.t * 0.5) % 1; c.translate(-d * 30, 40 + f * 70); c.globalAlpha *= 1 - f * f; c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(34, 6, 24, 34, 0, 34); c.bezierCurveTo(-24, 34, -34, 6, 0, -40); c.lineWidth = 12; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#7fd4ff'; c.fill(); c.beginPath(); c.ellipse(-8, 12, 5, 10, 0.3, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
      else if (e.kind === 'hearts') for (let i = 0; i < 4; i++) { const f = (e.t * 0.45 + i / 4) % 1; c.globalAlpha = 1 - f; heart(Math.sin(i * 2.1 + e.t * 2) * 34 - d * 20, 70 - f * 190, 1.5 + (i % 3) * 0.6); }
      else if (e.kind === 'glint' || e.kind === 'spark') for (const [a, b, r] of [[0, 0, 44], [d * 46, 52, 22], [-d * 34, -44, 18]]) at(c, a, b, t * 0.6, 0.8 + 0.25 * Math.sin(t * 7 + r), () => { MAX.fx.starPath(c, r, 4, 0.3); c.lineWidth = 10; c.lineJoin = 'round'; c.strokeStyle = OUT; c.stroke(); c.fillStyle = e.kind === 'glint' ? '#fff' : C.yellow; c.fill(); });
      else if (e.kind === 'bubbles') for (let i = 0; i < 5; i++) { const f = (e.t * 0.35 + i / 5) % 1; c.globalAlpha = 1 - f; c.beginPath(); c.arc(Math.sin(i * 2 + f * 5) * 30 - d * 24, 80 - f * 210, 9 + (i % 3) * 8, 0, TAU); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.fillStyle = 'rgba(255,170,235,.75)'; c.fill(); }
      else if (e.kind === 'dots') { rr(c, -62, -34, 124, 68, 30, '#fff', 8); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((i - 1) * 32, reduced() ? 0 : -Math.max(0, Math.sin(t * 6 - i * 0.8)) * 8, 8, 0, TAU); c.fillStyle = OUT; c.fill(); } }
    });
  }
  function drawShow(c) {
    const l = q.lines[q.i], f = l.show && PROPS[l.show]; if (!f || q.goal || q.ch) return; const k = backOut(q.showT / 0.32), t = reduced() ? 0 : ui.t, x = q.on === 0 ? 1010 : q.on === 1 ? 590 : 800;
    at(c, x, 300, (reduced() ? 0 : Math.sin(t * 1.4) * 0.03), Math.max(0.01, k), () => { c.save(); c.rotate(t * 0.25); MAX.fx.starPath(c, 262, 16, 0.84); c.fillStyle = OUT; c.fill(); MAX.fx.starPath(c, 246, 16, 0.84); c.fillStyle = '#fff'; c.fill(); MAX.fx.starPath(c, 230, 16, 0.84); c.fillStyle = l.mood === 'happy' ? C.pink : C.yellow; c.fill(); c.restore(); f(c); });
  }

  // ---- Text ---------------------------------------------------------------------------------------------------------------------
  /** A line of dialogue, up to n letters of it. Shouted words are pink and a little restless. */
  function speech(c, s, n, x, y, z, loud) {
    const f = 'bold ' + z + 'px ' + BODY, gap = measure(c, ' ', f); let i = 0;
    for (const w of s.split(' ')) { if (i >= n) return; const hot = loud && /^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(w), part = w.slice(0, n - i), j = hot && !reduced() ? Math.sin(ui.t * 22 + i) * 1.6 : 0; txt(c, part, x, y + j, z, { body: true, align: 'left', fill: hot ? '#e0206a' : OUT }); x += measure(c, w, f) + gap; i += w.length + 1; }
  }
  function textBox(c) {
    const l = q.lines[q.i], who = l.who ? castOf(l.who) : null, { x, y, w, h } = PANEL, k = reduced() ? 1 : easeOut(Math.min(q.age / 0.35, 1)), pop = reduced() ? 0 : Math.max(0, 1 - q.t * 7) * 0.012, loud = l.who !== 'glorbulon'; c.save(); c.translate(W / 2, y + h / 2 + (1 - k) * 260); c.scale(1 + pop, 1 + pop); c.translate(-W / 2, -y - h / 2);
    panel(c, x, y, w, h, C.cream, { r: 34, drop: 10 });
    if (who) { const s = who.name.toUpperCase(), nw = clamp(measure(c, s, '900 40px ' + LOUD) + 84, 220, 660), nx = q.on ? x + w - 46 - nw : x + 46; at(c, nx + nw / 2, y - 8, q.on ? 0.02 : -0.02, 1, () => { panel(c, -nw / 2, -37, nw, 74, who.color, { r: 20, drop: 6 }); txt(c, s, 0, 1, 40, { max: nw - 50 }); }); }
    // Wrap the whole line first, then reveal it, so words never jump to the next row while typing.
    let z = shouting(l) ? 54 : 50; const max = w - 150; let ln = wrap(c, l.text, z, max, true); while (ln.length > 2 && z > 30) { z -= 1; ln = wrap(c, l.text, z, max, true); }
    let left = q.n | 0; const lh = z * 1.24, y0 = y + h / 2 + 13 - ((ln.length - 1) * lh) / 2; ln.forEach((s, i) => { if (left > 0) speech(c, s, left, x + 58, y0 + i * lh, z, loud); left -= s.length + 1; });
    if (q.n >= l.text.length && !q.goal) { const b = reduced() ? 0 : Math.sin(ui.t * 6) * 5, ax = x + w - 48, ay = y + h - 40 + b; c.beginPath(); c.moveTo(ax - 17, ay - 11); c.lineTo(ax + 17, ay - 11); c.lineTo(ax, ay + 13); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); c.fillStyle = C.pink; c.fill(); }
    c.restore();
  }
  function buttons(c) {
    const m = K.mouse(), btn = (b, label, cap, hot) => { const over = inside(b, m.x, m.y); panel(c, b.x, b.y, b.w, b.h, over ? C.orange : C.purple, { r: 18, drop: 5 }); if (hot) { c.save(); c.beginPath(); c.roundRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12, 12); c.clip(); c.fillStyle = C.pink; c.fillRect(b.x, b.y, b.w * hot, b.h); c.restore(); } const kw = measure(c, cap, '900 15.2px ' + LOUD) + 34; txt(c, label, b.x + (b.w - kw) / 2 + 4, b.y + b.h / 2, 26, { max: b.w - kw - 26 }); keycap(c, cap, b.x + b.w - kw / 2 - 12, b.y + b.h / 2 - 1, 33); };
    btn(LOG, 'LOG', 'L', 0); btn(SKIP, 'SKIP', 'HOLD ESC', q.esc != null ? clamp(q.esc / SKIP_HOLD, 0, 1) : 0);
    if (q.press > FAST_AFTER) { const a = reduced() ? 0 : Math.sin(ui.t * 16) * 4; txt(c, '>>', 1090 + a, 53, 44, { fill: C.yellow }); }
  }
  /** Where we are, for the first seconds. */
  function caption(c) {
    if (!q.o.title || q.age > 3.4) return; const a = Math.min(clamp((q.age - 0.1) / 0.3, 0, 1), clamp((3.4 - q.age) / 0.4, 0, 1)), w = Math.max(measure(c, q.o.title, '900 34px ' + LOUD), measure(c, q.o.place || '', 'bold 22px ' + BODY)) + 70;
    c.save(); c.globalAlpha *= a; c.translate((1 - easeOut(a)) * -80, 0); rr(c, -30, 26, w + 30, 92, 18, 'rgba(43,16,48,.86)'); c.fillStyle = C.yellow; c.fillRect(0, 26, 10, 92); txt(c, q.o.place || '', 34, 52, 22, { body: true, align: 'left', fill: C.yellow }); txt(c, q.o.title, 34, 87, 34, { align: 'left' }); c.restore();
  }
  /** The first time anybody walks in: name and title, slammed across the screen. */
  function nameCard(c) {
    const d = q.card; if (!d || q.goal) return; const k = d.who === 'max' ? Object.assign(castOf('max'), { title: 'This is you!' }) : castOf(d.who), a = Math.min(easeOut(d.t / 0.22), clamp((3.2 - d.t) / 0.25, 0, 1)), dir = d.side ? -1 : 1, name = k.name.toUpperCase(), w = Math.max(measure(c, name, '900 64px ' + LOUD), measure(c, k.title, 'bold 32px ' + BODY)) + 110; if (a <= 0) return;
    const bw = Math.min(w, 820), x = d.side ? 60 + (1 - a) * -900 : W - 60 - bw + (1 - a) * 900, cy = q.lines[q.i].show ? 560 : 470;
    at(c, x + bw / 2, cy, dir * -0.035, 1, () => { rr(c, -bw / 2 + 6, -64 + 9, bw, 132, 16, 'rgba(30,8,36,.5)'); rr(c, -bw / 2, -64, bw, 132, 16, '#fff', 10); rr(c, -bw / 2 + 8, -56, bw - 16, 116, 10, k.color); txt(c, name, 0, -20, 64, { max: bw - 60 }); txt(c, k.title, 0, 34, 32, { body: true, fill: '#fff', max: bw - 60 }); });
  }
  /** What to do now. One line, always the last thing a scene says. */
  /** 'Press to continue', once the card has had a moment on its own. */
  function goalAsk(c, t, y) {
    if (t < GOAL_ASK) return; const a = clamp((t - GOAL_ASK) / 0.3, 0, 1) * (reduced() ? 1 : 0.88 + 0.12 * Math.sin(ui.t * 4)); c.save(); c.globalAlpha *= a;
    const s = MAX.touch && MAX.touch.used ? 'TAP TO CONTINUE' : 'PRESS SPACE, ENTER OR A TO CONTINUE'; c.font = '900 30px ' + LOUD; const pw = Math.min(1100, c.measureText(s).width) + 70; K.rr(c, 800 - pw / 2, y - 28, pw, 56, 28, 'rgba(43,16,48,.86)', 0); // MAX-169: a dark pill, so it reads over any floor
    txt(c, s, 800, y, 30, { fill: '#fff', max: 1100 }); c.restore();
  }
  ui.cardAsk = goalAsk; // the shift card in ui.js asks the same way
  function goalCard(c) {
    const o = q.o.goal, t = q.goal, k = Math.max(0.01, backOut(t / 0.3)), n = 5; c.save(); c.globalAlpha *= clamp(t / 0.2, 0, 1); c.fillStyle = 'rgba(30,8,36,.6)'; c.fillRect(0, 0, W, H); c.restore();
    if (o.family) { o.family(c, t); goalAsk(c, t - 3, 186); return; }
    goalAsk(c, t, 730);
    at(c, 800, 452, -0.02, k, () => {
      panel(c, -600, -224, 1200, 448, C.pink, { r: 40, drop: 16 }); txt(c, o.head || 'YOUR GOAL', 0, -164, 42, { fill: C.yellow, max: 1080 });
      for (let i = 0; i < n; i++) {
        const x = (i - 2) * 168, got = i < o.knobs && !(o.gain === i && t < 0.75), cur = i === o.knobs && !o.lost; c.beginPath(); c.arc(x, -54, 64, 0, TAU); c.fillStyle = 'rgba(43,16,48,.4)'; c.fill(); if (cur) { c.lineWidth = 7; c.setLineDash([16, 12]); c.lineDashOffset = reduced() ? 0 : -ui.t * 40; c.strokeStyle = C.yellow; c.stroke(); c.setLineDash([]); }
        if (got) { const s = o.gain === i ? Math.max(1, 3.4 - (t - 0.75) * 12) : 1; prop(c, 'knob', x, -54, s * 1.16, { world: i, turn: 1 }); } else txt(c, o.lost ? '?' : i + 1, x, -54, 58, { fill: cur ? C.yellow : '#e9a9c8' });
      }
      const z = 50; K.para(c, o.text, 0, 90, z, 1100, { body: false, lines: 2, middle: true, lh: 1.14 }); if (o.sub) txt(c, o.sub, 0, 176, 30, { body: true, fill: '#fff', max: 1080 });
    });
  }
  function drawLog(c) {
    c.fillStyle = 'rgba(30,8,36,.72)'; c.fillRect(0, 0, W, H); panel(c, 200, 60, 1200, 780, C.cream, { r: 34 }); txt(c, 'WHAT THEY SAID', 800, 110, 44, { fill: C.yellow, max: 900 });
    const all = history.slice(); let y = 790, cut = q.log.up; c.save(); c.beginPath(); c.rect(214, 146, 1172, 640); c.clip();
    for (let i = all.length - 1; i >= 0 && y > 120; i--) {
      const e = all[i]; if (!e) { if (!cut) { c.fillStyle = 'rgba(43,16,48,.2)'; c.fillRect(260, y - 10, 1080, 4); y -= 26; } continue; } if (cut > 0) { cut--; continue; }
      const k = castOf(e.who), ln = wrap(c, e.text, 28, 940, true), h = Math.max(92, ln.length * 35 + 52); y -= h; if (e.who) face(c, e.who, 284, y + 44, 34); txt(c, k.name, 344, y + 22, 26, { align: 'left', fill: k.color, lw: 6 }); ln.forEach((s, j) => txt(c, s, 344, y + 56 + j * 35, 28, { body: true, align: 'left' }));
    }
    c.restore(); txt(c, 'Up and down to read back. Any other key returns.', 800, 872, 26, { max: 1100 });
  }

  function draw(c) {
    if (!q) return; const r = q, a = r.held ? 1 : Math.min(r.o.bg ? 1 : clamp(r.age / 0.2, 0, 1), r.out ? 1 - r.out / 0.24 : 1), m = r.cam, kick = reduced() ? 0 : r.kick * r.kick * 14;
    c.save(); c.globalAlpha = a; if (!r.o.bg) { c.fillStyle = 'rgba(30,8,36,.62)'; c.fillRect(0, 0, W, H); } else { c.fillStyle = OUT; c.fillRect(0, 0, W, H); }
    const px = clamp(m.x, W / 2 / m.z, W - W / 2 / m.z), py = clamp(m.y, H / 2 / m.z, H - H / 2 / m.z), view = () => { c.translate(W / 2 + Math.sin(ui.t * 61) * kick, H / 2 + Math.cos(ui.t * 53) * kick); c.scale(m.z, m.z); c.translate(-px, -py); };
    if (r.o.bg) background(c); // the camera moves the people only, which gives the stage some depth
    if (r.o.weather) r.o.weather(c); // o.weather(c): snow and the like, behind the people (MAX-141)
    c.save(); c.beginPath(); c.rect(0, 0, W, r.goal ? H : PANEL.y + 91); c.clip(); view(); if (r.goal) c.translate(0, 136 * easeOut(Math.min(1, r.goal / 0.3))); people(c); c.restore(); drawShow(c);
    if (r.flash > 0 && !reduced()) { c.fillStyle = `rgba(255,255,255,${(r.flash * 0.5).toFixed(3)})`; c.fillRect(0, 0, W, H); }
    nameCard(c); if (!r.goal) { textBox(c); if (r.ch) MAX.choiceUI.draw(c); buttons(c); caption(c); } else goalCard(c); if (MAX.choiceUI) { if (!r.ch) MAX.choiceUI.draw(c); MAX.choiceUI.drawToast(c); } if (r.goal && MAX.fx) MAX.fx.drawOver(c); if (r.log) drawLog(c); c.restore();
  }

  MAX.vn = {
    play, update, draw, key, keyup, pointer, pad, skip, face, person, castOf, history, PROPS,
    /** Taking input. False again as soon as the last word is said, even while the picture is still up. */
    get active() { return !!q && !q.held; },
    /** Hides whatever is underneath, so nobody needs to draw it. */
    get covers() { return !!q && !!q.o.bg && !q.out; },
    /** For tests: which scene, and which line is up. */
    get scene() { return q && q.o.key; },
    get line() { return q && !q.held && q.i >= 0 ? { i: q.i, of: q.lines.length, done: q.n >= q.lines[q.i].text.length, goal: !!q.goal, choice: !!q.ch } : null; },
    /** The choice on the rail now, or null (MAX-123). */
    get choice() { return q && q.ch ? MAX.choiceUI.state : null; },
    /** Where the speaker stands: 0 left, 1 right, 2 middle, -1 narration. The choice rail puts its hint on the other side (MAX-137). */
    get seat() { return q ? q.on : -1; },
    close() { if (q && q.held) q = null; },
  };

  const DEMO = [
    { who: 'max', mood: 'happy', text: 'Placeholder line one. I run the kitchen, I talk on the left, and my text types itself out.' },
    { who: 'brenda', mood: 'angry', text: 'And I am the hungry one on the right. Feed me, or I start on the FURNITURE!' },
    { who: 'ethel', mood: 'happy', text: 'A third speaker takes the seat of whoever is not talking, dear.' },
    { who: 'mystery', text: 'Nobody has drawn me yet. I get a silhouette.' },
    { text: 'And a line with no speaker is narration. Hold Esc to skip the whole scene.' },
  ];
  // index.html?scene=demo, or any key from story.js: ?scene=boss-1-in
  window.addEventListener('load', () => { const m = /[?&]scene=([\w-]+)/.exec(location.search); if (!m) return; if (MAX.STORY.scenes[m[1]]) MAX.story.replay(m[1]); else ui.scene(DEMO); });
})();

// All screens and the HUD, drawn in canvas. Immediate-mode widgets, sticker-book styling. Owner: Agent 7.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const art = MAX.art, W = 1600, H = 900, TAU = Math.PI * 2, OUT = '#2b1030';
  const LOUD = '"Archivo Black","Arial Black","Arial-Black",Impact,"Helvetica Neue",sans-serif', BODY = 'Nunito,"Arial Rounded MT Bold","Trebuchet MS","Helvetica Neue",Arial,sans-serif';
  const C = { pink: '#ff2f7e', yellow: '#ffd42e', cyan: '#2fd6ff', lime: '#8ee53f', orange: '#ff8a1f', cream: '#fff6e0', purple: '#6a2fb5', red: '#ff3b3b', grey: '#b9a9c4', white: '#ffffff', ink: OUT };
  const WORLDS = [
    { id: 'diner', name: "Max's Diner", a: '#ff5a7a', b: '#ff7d6b' }, { id: 'neon', name: 'Neon Noodle Alley', a: '#5a2bc4', b: '#7436e0' },
    { id: 'inferno', name: 'Taqueria Inferno', a: '#f2601a', b: '#ff8128' }, { id: 'volcano', name: "Nonna's Volcano", a: '#b92a46', b: '#d8434f' }, { id: 'orbit', name: 'Orbital Bistro', a: '#2438a0', b: '#3a54cf' },
  ];
  const RARITY = { common: '#2fb8e6', rare: '#b04dff', epic: '#ff8a1f' };
  const DIFFS = [
    { id: 'story', name: 'STORY', tag: 'Here for the story', desc: 'No clock: serve 3 dishes and the shift is done. Arrows always on.', col: '#9b5de5' },
    { id: 'chill', name: 'CHILL', tag: 'Just vibes', desc: 'Nobody walks out. Bosses wait for you. All of the glory.', col: '#22b8a0' },
    { id: 'cook', name: 'COOK', tag: 'The real deal', desc: 'Customers can walk out. Hot, fast, fair.', col: '#ff8a1f' },
    { id: 'max', name: 'MAX', tag: 'Bring pain', desc: 'Scores x1.5. Three stars here earn a crown.', col: '#e02a5a' },
  ];
  const STEP_VERB = { chopped: 'Chop', pan: 'Fry', pot: 'Boil', grill: 'Grill', fryer: 'Deep-fry', oven: 'Bake' };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const backOut = (t) => { t = clamp(t, 0, 1) - 1; return 1 + t * t * (2.7 * t + 1.7); }, easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const pick = (a) => a[(Math.random() * a.length) | 0], reduced = () => !!(MAX.fx && MAX.fx.reduced());
  const sfx = (n, o) => { try { if (MAX.audio && MAX.audio.sfx) MAX.audio.sfx(n, o); } catch (e) { /* audio is optional */ } };
  const wname = (i) => WORLDS[i].name, recipe = (id) => (MAX.RECIPES && MAX.RECIPES[id]) || null;
  const recipesOf = (wid) => Object.values(MAX.RECIPES || {}).filter((r) => r.world === wid);

  // ================= TEXT + SHAPES =================
  const widths = new Map();
  MAX.onFonts = () => { widths.clear(); wraps.clear(); cache.clear(); }; // MAX-075: widths measured before the embedded fonts came in are wrong
  function measure(c, s, font) { const k = font + '|' + s; let w = widths.get(k); if (w == null) { c.font = font; w = c.measureText(s).width; if (widths.size > 3000) widths.clear(); widths.set(k, w); } return w; }
  /** Outlined text that shrinks to fit o.max. Returns the drawn width. */
  function txt(c, s, x, y, size, o) {
    o = o || {}; s = String(s); const fam = o.body ? BODY : LOUD, wt = o.body ? 'bold ' : '900 ';
    let f = wt + size + 'px ' + fam, w = measure(c, s, f);
    const rim = o.lw === 0 || o.body ? 0 : Math.max(4, size * 0.24) * 0.8; // the outline takes room too
    if (o.max && w + rim > o.max) { size = Math.max(9, (size * o.max) / (w + rim)); f = wt + size.toFixed(1) + 'px ' + fam; w = measure(c, s, f); }
    c.font = f; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.lw !== 0 && !o.body) { c.lineWidth = o.lw || Math.max(4, size * 0.24); c.strokeStyle = o.stroke || OUT; c.strokeText(s, x, y + size * 0.05); }
    c.fillStyle = o.fill || (o.body ? OUT : '#fff'); c.fillText(s, x, y); return w;
  }
  const wraps = new Map();
  function wrap(c, s, size, max, body, tight) {
    const k = size + '|' + max + '|' + body + '|' + s; let r = wraps.get(k); if (r) return r;
    const f = (body ? 'bold ' : '900 ') + size + 'px ' + (body ? BODY : LOUD); r = []; let line = '';
    for (const word of String(s).split(/\s+/)) { const t = line ? line + ' ' + word : word; if (line && measure(c, t, f) > max) { r.push(line); line = word; } else line = t; }
    if (line) r.push(line);
    if (r.length > 1 && !tight) for (let m = max * 0.94; m > max * 0.5; m *= 0.94) { const q = wrap(c, s, size, m, body, true); if (q.length > r.length || q.some((l) => measure(c, l, f) > m)) break; r = q; } // even out the lines: no orphan words
    if (wraps.size > 1500) wraps.clear(); wraps.set(k, r); return r;
  }
  /** Wrapped block; shrinks until it fits maxLines. y is the first line's middle. Returns the y after it. */
  function para(c, s, x, y, size, max, o) {
    o = Object.assign({ body: true }, o); let lines = wrap(c, s, size, max, o.body);
    while (o.lines && lines.length > o.lines && size > 13) { size -= 1; lines = wrap(c, s, size, max, o.body); }
    const lh = size * (o.lh || 1.25); if (o.middle) y -= ((lines.length - 1) * lh) / 2;
    for (const l of lines) { txt(c, l, x, y, size, o); y += lh; } return y;
  }
  function rr(c, x, y, w, h, r, fill, lw, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke || OUT; c.lineJoin = 'round'; c.stroke(); } }
  /** Sticker panel: hard shadow, white die-cut rim, plum outline. */
  function panel(c, x, y, w, h, fill, o) {
    o = o || {}; const r = o.r == null ? 22 : o.r, d = o.drop == null ? 9 : o.drop;
    if (d) rr(c, x + d * 0.6, y + d, w, h, r, 'rgba(30,8,36,.45)');
    rr(c, x, y, w, h, r, '#fff', 10); const i = Math.min(10, h * 0.12); rr(c, x + i, y + i, w - i * 2, h - i * 2, Math.max(4, r - i), fill);
  }
  const at = (c, x, y, rot, sc, fn) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sc !== 1) c.scale(sc, sc); fn(c); c.restore(); };
  function star(c, x, y, r, fill, lw) { c.save(); c.translate(x, y); MAX.fx.starPath(c, r, 5, 0.52); c.lineJoin = 'round'; c.lineWidth = lw || r * 0.28; c.strokeStyle = OUT; c.stroke(); c.fillStyle = fill; c.fill(); c.restore(); }
  function keycap(c, label, x, y, h, o) { o = o || {}; const size = h * 0.46, w = Math.max(h, measure(c, label, '900 ' + size + 'px ' + LOUD) + h * 0.5); rr(c, x - w / 2, y - h / 2 + 4, w, h, 9, OUT); rr(c, x - w / 2, y - h / 2, w, h - 2, 9, o.fill || '#fff', 3.5); txt(c, label, x, y - 1, size, { fill: OUT, lw: 0 }); return w; }
  const padCap = (c, l, x, y, r) => { const col = { A: '#5fce3c', B: '#ff4a4a', X: '#3aa0ff', Y: '#ffc32e' }[l] || '#ddd'; c.beginPath(); c.arc(x, y + 3, r, 0, TAU); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke(); txt(c, l, x, y, r, { lw: 4 }); };
  // Offscreen cache for static composites (tickets, world thumbnails, silhouettes).
  const cache = new Map(), CACHED_PX = 12 * 1048576; let cachedPx = 0; // 48 MB of bitmaps at most
  function cached(c, key, w, h, fn) {
    const pr = Math.min(2.5, MAX.pixelRatio || 1.5), k = key + '@' + pr; let v = cache.get(k);
    if (!v) { v = document.createElement('canvas'); v.width = Math.ceil(w * pr); v.height = Math.ceil(h * pr); const g = v.getContext('2d'); g.scale(pr, pr); fn(g); cachedPx += v.width * v.height; while ((cache.size > 160 || cachedPx > CACHED_PX) && cache.size) { const k0 = cache.keys().next().value, o = cache.get(k0); cache.delete(k0); cachedPx -= o.width * o.height; o.width = o.height = 0; } cache.set(k, v); } // MAX-081: capped by pixels too (a thumbnail is up to 1 MB), oldest out
    else { cache.delete(k); cache.set(k, v); } // least recently used goes first
    c.drawImage(v, 0, 0, w, h);
  }
  function icon(c, name, x, y, size) { c.save(); c.translate(x, y); MAX.drawIcon(c, name, size); c.restore(); }
  function food(c, part, x, y, size) { const i = part.indexOf('.'); c.save(); c.translate(x, y); MAX.drawFood(c, part.slice(0, i), part.slice(i + 1), size); c.restore(); }
  function dish(c, id, x, y, size) { c.save(); c.translate(x, y); MAX.drawDish(c, id, size); c.restore(); }
  /** 'potato.chopped.fryer' -> ['chopped','fryer'] */
  const steps = (part) => part.split('.').slice(1).filter((s) => s !== 'raw');
  function shadowDish(c, id, x, y, size) {
    c.save(); c.translate(x - size / 2, y - size / 2);
    cached(c, 'sil/' + id + size, size, size, (g) => { g.translate(size / 2, size / 2); MAX.drawDish(g, id, size * 0.95); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#6d5a7c'; g.fillRect(-size, -size, size * 2, size * 2); });
    c.restore(); txt(c, '?', x, y, size * 0.42);
  }
  function rays(c, a, b, cx, cy) {
    c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; const t = reduced() ? 0 : ui.t * 0.06; c.beginPath();
    for (let i = 0; i < 18; i++) { const q = t + (i / 18) * TAU; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(q) * 1900, cy + Math.sin(q) * 1900); c.lineTo(cx + Math.cos(q + TAU / 36) * 1900, cy + Math.sin(q + TAU / 36) * 1900); c.closePath(); }
    c.fill();
    cached(c, 'dots', W, H, (g) => { g.fillStyle = 'rgba(255,255,255,.13)'; for (let y = 0; y < 34; y++) for (let x = 0; x < 58; x++) { const r = 10 * Math.pow(y / 34, 2); if (r < 0.8) continue; g.beginPath(); g.arc(x * 28 + (y % 2) * 14, 10 + y * 27, r, 0, TAU); g.fill(); } });
  }
  function heading(c, s, sub) { const k = backOut(ui.age / 0.35); at(c, 800, 74, -0.02, k, () => { txt(c, s, 0, 0, 72, { fill: C.yellow, lw: 20, max: 1100 }); if (sub) txt(c, sub, 0, 56, 26, { max: 1200 }); }); }

  // ================= WIDGETS =================
  let widgets = [], prev = [], focus = null, mouseDown = null, downAt = { x: 0, y: 0 }, mouse = { x: -1, y: -1 }, usedMouse = false;
  const springs = new Map();
  const spring = (id) => { let s = springs.get(id); if (!s) springs.set(id, (s = { f: 0, v: 0, p: 0 })); return s; };
  /** Register a hit area. o: {fn, adj(dir), disabled, first}. Returns its spring. */
  function hit(id, x, y, w, h, o) { widgets.push({ id, x, y, w, h, o }); const s = spring(id); s.seen = ui.t; return s; }
  function button(c, id, label, x, y, w, h, col, o) {
    o = o || {}; const s = hit(id, x - w / 2, y - h / 2, w, h, o), on = focus === id, enter = o.delay == null ? 1 : backOut((ui.age - o.delay) / 0.35);
    at(c, x, y, (o.rot || 0) + s.f * -0.02, enter * (1 + s.f * 0.07 - s.p * 0.06), () => {
      panel(c, -w / 2, -h / 2, w, h, o.disabled ? C.grey : on ? C.yellow : col, { r: Math.min(26, h / 2.4) });
      const ix = o.face ? h * 1.1 : o.icon ? h * 0.62 : 0; if (o.face) MAX.duel.face(c, -w / 2 + h * 0.52, -4, h * 0.56, on); if (o.icon) icon(c, o.icon, -w / 2 + h * 0.55, 0, h * 0.62);
      txt(c, label, ix / 2, o.sub ? -h * 0.13 : 0, o.size || h * (o.sub ? 0.36 : 0.44), { max: w - 40 - ix }); if (o.sub) txt(c, o.sub, o.face ? ix / 2 : 0, h * 0.24, h * 0.23, { body: true, fill: on && !o.disabled ? OUT : '#fff', max: w - 50 - (o.face ? ix : 0) });
    });
  }
  function moveFocus(dx, dy) {
    const list = prev.filter((w) => !w.o.disabled), cur = list.find((w) => w.id === focus); usedMouse = false;
    if (!cur) { const f = list.find((w) => w.o.first) || list[0]; if (f) setFocus(f.id); return; }
    if (dx && cur.o.adj) { cur.o.adj(dx); sfx('ui_move'); return; }
    if (dy && cur.o.adjY) { cur.o.adjY(dy); sfx('ui_move'); return; }
    const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let best = null, bs = 1e9;
    for (const w of list) { if (w === cur) continue; const ex = w.x + w.w / 2 - cx, ey = w.y + w.h / 2 - cy, along = ex * dx + ey * dy, side = Math.abs(ex * dy) + Math.abs(ey * dx); if (along < 8) continue; const sc = along + side * 2.4; if (sc < bs) { bs = sc; best = w; } }
    if (best) setFocus(best.id);
  }
  function setFocus(id) { if (focus !== id) { focus = id; sfx('ui_move'); } }
  function activate(w) { if (!w || w.o.disabled) { if (w) { spring(w.id).v = 6; sfx('ui_back'); } return; } spring(w.id).p = 1; sfx('ui_ok'); if (w.o.fn) w.o.fn(); }
  const findAt = (x, y) => { for (let i = prev.length - 1; i >= 0; i--) { const w = prev[i]; if (x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h) return w; } return null; };

  // ================= FLOW =================
  const ui = (MAX.ui = {
    t: 0, age: 0, screen: 'title', data: {}, demo: false, players: 1, countdown: 0,
    /** True when a menu fully covers the world, so the engine may skip rendering it. */
    get opaque() { return !!ui.screen && ui.screen !== 'pause' && !(under() && ui.screen !== 'title'); },
    show(name, data) {
      if (MAX.vn) MAX.vn.close(); ui.screen = name || null; ui.data = data || {}; ui.age = 0; focus = null; widgets = []; prev = []; mouseDown = null; idle = 0;
      if (name === 'title') ui.back = []; else if (MAX.save.notice) MAX.save.ack(); // the "we reset your progress" line shows on the title only
      const m = under() ? null : TRACK[name]; if (m && MAX.audio && MAX.audio.music) { try { MAX.audio.music(m); } catch (e) { /* audio is optional */ } }
    },
    update, draw, onPointer, onKey, go, onPauseButton: (x, y) => onPauseButton(x, y),
  });
  let wipe = null, idle = 0, toasts = [], tickets = new Map(), shown = { score: 0, meter: 0, comboPop: 0, goalPop: 0, combo: 1 }, banner = null, bossLine = null, lost = [], goal = null, stamps = [];
  ui.back = [];
  const TRACK = { title: 'title', players: 'title', map: 'map', endless: 'map', draft: 'map', results: 'results' };
  /** 1 on each musical beat, decaying to 0. Falls back to a steady 120 bpm. */
  const beat = () => { if (reduced()) return 0; const b = MAX.music && typeof MAX.music.beat === 'number' && MAX.music.beat > 0 ? MAX.music.beat : ui.t * 2; return Math.pow(1 - (b - Math.floor(b)), 3); };
  const under = () => ui.back.includes('pause') || ui.screen === 'pause';
  /** Wipe to another screen (or run fn at the covered midpoint). */
  function go(name, data, fn) { if (wipe) return; wipe = { t: 0, fn: () => { if (fn) fn(); else ui.show(name, data); }, done: false }; sfx('whoosh'); }
  function push(name, data) { ui.back.push(ui.screen); const b = ui.back; ui.show(name, data); ui.back = b; }
  function pop() { const b = ui.back.pop(); if (b) { const keep = ui.back; ui.show(b); ui.back = keep; } else go('title'); sfx('ui_back'); }
  /** o.quick: straight back in, without the title card. */
  function play(cfg, o) {
    if (MAX.story && MAX.story.before(cfg, () => play(cfg, o))) return;
    const run = MAX.save.get('run');
    go(null, null, () => { ui.back = []; ui.demo = false; ui.show(null); ui.quick = !!(o && o.quick); MAX.startShift(Object.assign({ calm: MAX.save.get('settings').calm === true /* MAX-038: ORDERS WAIT, acts on CHILL only */, players: ui.players, chefs: MAX.chefPick ? MAX.chefPick.ids() : undefined, difficulty: MAX.save.get('difficulty'), upgrades: (cfg.endless ? [] : run.upgrades.slice()).concat(MAX.friends ? MAX.friends.perks() : []) /* + the saved friend's perk, src/ui/friends.js */.concat(MAX.storyHelp ? MAX.storyHelp.perks(cfg) : []) /* + friends a story choice sent to this boss (MAX-175) */, bossLosses: cfg.shift === 2 && !cfg.endless ? MAX.progress.bossLosses(cfg.world) : 0, twists: true /* TWIST! cards (MAX-044): only the real game deals them, never a replay */ }, cfg)); ui.last = cfg; });
  }
  const diff = () => DIFFS.find((d) => d.id === MAX.save.get('difficulty')) || DIFFS[0];
  const setDiff = (id) => { MAX.save.set('difficulty', id); };
  const cycleDiff = (k) => setDiff(DIFFS[(DIFFS.indexOf(diff()) + k + DIFFS.length) % DIFFS.length].id);
  /** The same difficulty button on every screen: shows the choice in its colour, and a press (or left/right) changes it. */
  function diffButton(c, x, y, w, h, o) { const d = diff(); button(c, 'diff', d.name, x, y, w, h, d.col, Object.assign({ sub: 'Difficulty - press to change', adj: cycleDiff, fn: () => cycleDiff(1) }, o)); }
  const storyMode = () => (MAX.game && MAX.game.level && !ui.demo ? MAX.game.difficulty : diff().id) === 'story'; // STORY keeps the arrows on, whatever the switch says
  const arrowsSaved = () => MAX.save.get('settings').arrows !== false, arrowsOn = () => storyMode() || arrowsSaved(), setArrows = (v) => { MAX.save.get('settings').arrows = v; MAX.save.commit(); };
  const chatterOn = () => MAX.save.get('settings').barks !== false;
  /** Back to the kitchen. An easier difficulty picked in the pause menu starts now; a harder one starts with the next shift. */
  function resume() { if (MAX.setDifficulty && !ui.demo && MAX.setDifficulty(diff().id)) toast(diff().name + ' IT IS!', 'Starting right now'); ui.back = []; ui.show(null); if (MAX.resume) MAX.resume(); else MAX.game.mode = 'play'; }
  function pause() { if (MAX.pause) MAX.pause(); else MAX.game.mode = 'pause'; ui.back = []; ui.show('pause'); sfx('ui_ok'); }
  function leave(to, data) { go(to, data, () => { if (MAX.quitToTitle) MAX.quitToTitle(); else MAX.game.mode = 'title'; ui.demo = false; if (MAX.bot && MAX.bot.stop) MAX.bot.stop(); if (MAX.fx) MAX.fx.reset(); ui.show(to, data); }); }
  function startDemo() {
    if (!MAX.startShift || !MAX.bot || !MAX.bot.start) return;
    go(null, null, () => { ui.show(null); ui.demo = true; const w = (Math.random() * 5) | 0; MAX.startShift({ world: w, shift: 1, players: 1, upgrades: [] }); ui.countdown = 0; MAX.game.frozen = false; MAX.bot.start(); });
  }
  function applySettings() { const s = MAX.save.get('settings'), a = MAX.audio; if (!a) return; try { if (a.volume) { a.volume('music', s.music); a.volume('sfx', s.sfx); } if (a.mute) a.mute(!!s.mute); } catch (e) { /* optional */ } }
  ui.applySettings = applySettings;

  // ================= EVENTS =================
  const bot = () => ui.demo || (MAX.bot && MAX.bot.active);
  function wire() {
    if (wire.done || !MAX.on) return; wire.done = true; const on = (e, f) => MAX.on(e, (d) => { if (!MAX.headless) f(d || {}); });
    on('shiftstart', () => {
      const g = MAX.game; tickets.clear(); toasts = []; banner = null; bossLine = null; lost = []; shown = { score: 0, meter: 0, comboPop: 0, goalPop: 0, combo: g.combo || 1, hp: null }; endT = null;
      if (!ui.demo) { ui.countdown = ui.quick ? 2.15 : g.level && g.boss ? 5.2 : 3.6; ui.quick = false; g.frozen = true; ui.lastBeat = 9; } tip = null; tipGap = 2; ui.cardT = 0; ui.cardGo = false;
      stamps = []; goal = !ui.demo && !g.endless && (g.dishGoal || (!g.boss && g.stars && g.stars[0])) ? { t: 0, n: g.dishGoal ? 0 : g.stars[0] } : null; // MAX-057; STORY: the dishes (MAX-144)
    });
    on('customer_in', (d) => { if (d.uid != null) stamps.push({ uid: d.uid, t: 0, big: !stamps.length, done: false });
    });
    on('shiftend', (d) => {
      if (ui.demo) { leave('title'); return; }
      endT = { t: 0, d }; banner = { s: MAX.game.endless ? 'KITCHEN CLOSED!' : MAX.game.boss && d.stars ? 'SERVED!' : MAX.game.dishGoal ? 'ALL SERVED!' : "TIME'S UP!", t: 0, life: 1.8, y: MAX.game.dishGoal && !MAX.game.boss ? 660 : null }; // STORY: under the last dish's cheer
    });
    on('serve', (d) => { const r = d.recipe; if (!r || bot() || !recipe(r)) return; const n = MAX.progress.served(r, d.q, d.allMax); if (n.recipe) toast('NEW RECIPE!', recipe(r).name, r); if (n.fact) toast('SECRET FACT FOUND', 'Read it in the cookbook', r); });
    on('combo', () => { shown.comboPop = 1; });
    on('boss_attack', () => taunt());
    on('boss_in', () => taunt());
    on('boss_hungry', (d) => { if (chatterOn()) bossLine = says(HUNGRY[(d.n - 1) % HUNGRY.length], -1); });
    on('boss_defeat', () => { const b = bossInfo(MAX.game); if (b && b.defeat) bossLine = says(b.defeat); });
    on('wave', (d) => { banner = { s: 'WAVE ' + d.n, t: 0, life: 1.4 }; });
    on('taco_in', () => { banner = { s: 'GOLDEN TACO!', t: 0, life: 1.1, size: 84, y: 420 }; sfx('trick'); });
    ui.players = MAX.save.get('players'); applySettings();
  }
  let endT = null;
  // A boss without a clock just gets hungrier, and says so.
  const HUNGRY = ['I could eat a table. I am LOOKING at a table.', 'My tummy has started a petition.', 'Is that a chair, or a very big breadstick?', 'I have named my napkin Kevin. I may have to eat Kevin.', 'I licked the menu. Four stars.', 'I am now mostly echo. Echo... echo...', 'Goodbye, Kevin. You were delicious.', 'One bite and I will sing for you. Two, and I will stop.'];
  const toast = (a, b, dishId) => { toasts.push({ a, b, dish: dishId, t: 0 }); };
  function taunt() { if (!chatterOn()) return; const g = MAX.game, b = bossInfo(g); if (b && b.taunts && b.taunts.length) bossLine = says(pick(b.taunts)); }
  /** MAX-119: long enough for somebody who reads 4 words a second, plus a moment to look up. */
  const says = (s, t = 0) => ({ s, t, life: Math.max(3.6, String(s).split(/\s+/).length / 4 + 1.2) });
  const bossInfo = (g) => (g && MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[WORLDS[g.world || 0].id]) || null;
  function finish() {
    const g = MAX.game, d = endT.d; endT = null; // MAX-120: the results come first, also after a boss; its scene plays when the player leaves them
    if (g.endless) { const r = bot() ? -1 : MAX.progress.endlessRank(g.score, g.difficulty); go('results', { endless: true, difficulty: g.difficulty, score: g.score, stats: d.stats || g.stats || {}, wave: d.wave || g.wave, rank: r, world: g.world, name: r >= 0 ? ['M', 'A', 'X'] : null, slot: 0 }); return; }
    if (g.daily && MAX.oneMore) { MAX.oneMore.finish(g, d); return; } // TODAY'S SPECIAL (MAX-048, src/ui/onemore.js): its own results, never the campaign's
    const rec = bot() ? { newBest: false, draft: false } : MAX.progress.record(g.world, g.shift, d.stars || 0, d.score || 0, g.difficulty);
    const F = MAX.FLAVOR || {};
    go('results', { score: d.score || 0, starsN: d.stars || 0, crown: d.stars === 3 && g.difficulty === 'max', stats: d.stats || {}, goals: g.dishGoal ? MAX.dishGoal.LABELS.slice() : (g.stars || []).slice(), world: g.world, shift: g.shift, players: g.players, newBest: rec.newBest, draft: rec.draft, head: headline(F.newspaper, d, g), rankName: rankName(F.ranks, d, g), boss: !!g.boss, bossHp: g.boss ? g.boss.hp : 1, mercy: g.boss && !d.stars && !bot() ? Math.min(30, MAX.progress.bossLosses(g.world) * 10) : 0 });
  }
  function headline(list, d, g) {
    if (list && g.players === 1) list = list.filter((q) => !/\b(two|both) chefs\b/i.test(typeof q === 'string' ? q : q.text || q.headline || q.head || '')); // a solo chef shares the front page with nobody
    let h = list && list.length ? list : d.stars ? ['LOCAL KITCHEN SOMEHOW STILL STANDING'] : ['CHEF DISCOVERS NEW SHADE OF BLACK'];
    if (typeof h[0] === 'object') { const n = d.stars || 0, m = h.filter((q) => (q.stars == null || q.stars === n || (Array.isArray(q.stars) && q.stars.includes(n))) && (q.min == null || n >= q.min) && (q.max == null || n <= q.max)); h = m.length ? m : h; }
    let q = pick(h); if (typeof q === 'object') q = q.text || q.headline || q.head || '';
    return String(q).replace(/\{score\}/g, (d.score || 0).toLocaleString()).replace(/\{world\}/g, wname(g.world)).replace(/\{\w+\}/g, '');
  }
  function rankName(list, d, g) {
    const tm = MAX.FLAVOR && MAX.FLAVOR.tokenMaxxer; if (tm && ((d.stats && d.stats.maxModes) || 0) >= tm.maxModes && (d.stars || 0) >= tm.stars) return tm.name; // MAX-124
    if (!list || !list.length) return ['DISHWASHER', 'LINE COOK', 'SOUS CHEF', 'MAX CHEF'][d.stars || 0];
    const goal = (g.stars && g.stars[2]) || 1, top = g.endless ? list.length - 1 : Math.min(list.length - 1, 5 + (g.world || 0) * 2 + (g.shift || 0)), i = clamp(Math.floor(((d.score || 0) / goal) * (list.length - 1) * 0.85), 0, top), r = list[i]; // MAX-061: the big names wait for the later kitchens (1-1 tops out at Sizzle Sergeant, GOD OF MAX from 5-2) return typeof r === 'object' ? r.name || r.title : r;
  }

  // ================= UPDATE + INPUT =================
  const padPrev = {};
  function pollPads() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue; const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0, ay = p.axes[1] || 0, st = (padPrev[p.index] = padPrev[p.index] || {});
      const now = { Left: b(14) || ax < -0.6, Right: b(15) || ax > 0.6, Up: b(12) || ay < -0.6, Down: b(13) || ay > 0.6, ok: b(0), back: b(1), start: b(9) };
      if (talking()) { if (!wipe) MAX.vn.pad(now, st, b(3)); Object.assign(st, now); continue; }
      for (const k in now) { if (now[k] && !st[k]) padPress(k); st[k] = now[k]; }
    }
  }
  function padPress(k) {
    if (!ui.screen) { if (ui.demo) onKey('Enter'); else if (k === 'start') onKey('Escape'); else if (k === 'ok' && ui.countdown > 2.15) cardGo(); return; }
    if (k === 'start') { onKey(ui.screen === 'pause' ? 'Escape' : 'Enter'); return; }
    onKey(k === 'ok' ? 'Enter' : k === 'back' ? 'Escape' : 'Arrow' + k);
  }
  /** The shift card goes once it has been up a moment and the player presses something (MAX-119). */
  const CARD_HOLD = 2.3, GO_KEYS = new Set(['Space', 'Enter', 'NumpadEnter', 'KeyE']);
  function cardGo() { if (ui.cardGo || ui.cardT < 0.6) return; ui.cardGo = true; ui.countdown = Math.min(ui.countdown, CARD_HOLD); sfx('ui_ok'); }
  Object.defineProperty(ui, 'cardWaits', { get: () => !ui.screen && ui.countdown > 2.15 && !ui.cardGo });
  const KEYS_OF = {}; let wantR = false;
  const NAV = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  /** Returns true when the UI used the key. */
  function onKey(code) {
    idle = 0; if (MAX.audio && MAX.audio.unlock) MAX.audio.unlock(); if (wipe) return true;
    if (talking() && code !== 'KeyM') { MAX.vn.key(code); return true; }
    if (code === 'KeyM' && !(ui.screen === 'results' && ui.data.name) && !(ui.screen === 'townmap' || (ui.screen === 'map' && MAX.overworld && MAX.overworld.town && MAX.overworld.town.area))) { /* M is the town map in PAPER TOWN (MAX-181) */ const s = MAX.save.get('settings'); s.mute = !s.mute; MAX.save.commit(); applySettings(); toast(s.mute ? 'MUTED' : 'SOUND ON', 'Press M to switch'); return true; }
    if (!ui.screen) {
      if (ui.demo) { leave('title'); return true; }
      if ((code === 'Escape' || code === 'KeyP') && MAX.game.mode === 'play' && !endT) { pause(); return true; }
      if (ui.countdown > 2.15 && GO_KEYS.has(code)) { cardGo(); return true; }
      return false;
    }
    const d = ui.data;
    if (ui.screen === 'results' && d.name && !d.saved) {
      const m = /^Key([A-Z])$/.exec(code); if (m) { d.name[d.slot] = m[1]; d.slot = Math.min(3, d.slot + 1); focus = d.slot < 3 ? 'ini' + d.slot : 'save'; sfx('ui_move'); return true; }
      if (code === 'Backspace') { d.slot = Math.max(0, d.slot - 1); focus = 'ini' + d.slot; return true; }
    }
    if (ui.screen === 'results' && ui.age < tallyEnd() && (code === 'Enter' || code === 'Space')) { ui.age = tallyEnd(); return true; }
    if (code === 'KeyR' && (ui.screen === 'results' || ui.screen === 'pause')) { const r = prev.find((w) => w.id === (ui.screen === 'pause' ? 're' : d.endless ? 'again' : 'retry')); if (r) { activate(r); return true; } if (ui.screen === 'results' && !d.endless) { ui.age = tallyEnd(); wantR = true; return true; } } // one key, straight back in (MAX-048)
    if (KEYS_OF[ui.screen] && KEYS_OF[ui.screen](code)) return true; // a screen that reads keys itself (src/ui/chefs.js; the overworld, MAX-126)
    if (NAV[code]) { moveFocus(NAV[code][0], NAV[code][1]); return true; }
    if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { if (!focus) moveFocus(0, 1); activate(prev.find((w) => w.id === focus)); return true; }
    if (ui.screen === 'draft' && /^(Digit|Numpad)[123]$/.test(code)) { activate(prev.find((w) => w.id === 'card' + (+code.slice(-1) - 1))); return true; }
    if (code === 'Escape' || code === 'Backspace' || (code === 'KeyP' && ui.screen === 'pause')) { const f = BACK[ui.screen]; if (f) f(); return true; }
    return false;
  }
  function onPointer(type, x, y) {
    idle = 0; mouse.x = x; mouse.y = y; if (type === 'down' && MAX.audio && MAX.audio.unlock) MAX.audio.unlock(); if (wipe) return;
    if (talking()) { MAX.vn.pointer(type, x, y); return; }
    if (!ui.screen) { if (type === 'down') { if (ui.demo) leave('title'); else if (onPauseButton(x, y) && MAX.game.mode === 'play' && !endT) pause(); else if (ui.countdown > 2.15) cardGo(); } return; }
    const w = findAt(x, y); usedMouse = true;
    if (type === 'move') { if (mouseDown && mouseDown.o.drag) mouseDown.o.drag(x); else if (w && !w.o.disabled) setFocus(w.id); }
    if (type === 'down') { if (ui.screen === 'results' && ui.age < tallyEnd()) { ui.age = tallyEnd(); return; } mouseDown = w; downAt = { x, y }; if (w) { spring(w.id).p = 1; if (w.o.drag) w.o.drag(x); } }
    // A click is what was under the press. If the pointer barely moved, it counts even when something walked in under it before the release
    // (MAX-152: a passer-by on the street ate clicks on the ground); dragging off a button still cancels it.
    if (type === 'up') { const m = mouseDown; mouseDown = null; if (m && !m.o.drag && ((w && w.id === m.id) || Math.hypot(x - downAt.x, y - downAt.y) < 16)) activate(m); }
  }
  const BACK = {
    title() {}, players: () => go('title'), map: () => go('title'), endless: () => go('title'), howto: pop, cookbook: pop, settings: pop, pause: resume,
    results: () => { if (!ui.data.name || ui.data.saved) onward(ui.data, () => go(ui.data.endless ? 'endless' : 'map', null, null))(); }, draft() {},
  };
  function update(dt) {
    dt = Math.min(dt, 0.05); ui.t += dt; if (MAX.splash && MAX.splash.blocking) return; // the splash owns the input until the first press
    ui.age += dt; pollPads(); if (!wire.done) wire(); if (MAX.vn) { if (talking()) idle = 0; MAX.vn.update(dt, !!wipe); MAX.story.update(dt); }
    const g = MAX.game;
    for (const [id, s] of springs) { const to = focus === id ? 1 : 0; s.v += (to - s.f) * 420 * dt; s.v *= Math.max(0, 1 - 20 * dt); s.f += s.v * dt; s.p = Math.max(0, s.p - dt * 6); if (ui.t - (s.seen || 0) > 2) springs.delete(id); }
    if (!focus && prev.length && ui.age > 0.05 && !usedMouse) { const f = prev.find((w) => w.o.first) || prev.find((w) => !w.o.disabled); if (f) focus = f.id; }
    if (wipe) { wipe.t += dt / 0.62; if (wipe.t >= 0.5 && !wipe.done) { wipe.done = true; wipe.fn(); } if (wipe.t >= 1) wipe = null; }
    if (ui.screen === 'title' && !talking()) { if (MAX.xmas) MAX.xmas.update(); if ((idle += dt) > 25 && !wipe) { idle = 0; startDemo(); } }
    if (!ui.screen && g && g.mode !== 'pause') {
      if (ui.countdown > 0 && !wipe && !talking()) {
        if (ui.countdown > 2.15 && !ui.cardGo && !bot()) { ui.cardT += dt; ui.countdown = Math.max(CARD_HOLD, ui.countdown - dt); } else ui.countdown -= dt; // MAX-119: the shift card waits for a press
        const b = Math.ceil(ui.countdown / 0.8 - 0.75);
        if (b !== ui.lastBeat && ui.countdown < 2.2) { ui.lastBeat = b; sfx(b <= 0 ? 'go' : 'ready'); if (b <= 0) { g.frozen = false; MAX.fx.shake(0.4); MAX.fx.burst('confetti', 800, 420, { n: 40 }); } }
        if (ui.countdown <= 0) { ui.countdown = 0; g.frozen = false; }
      }
      const sc = g.score || 0; shown.score += (sc - shown.score) * Math.min(1, dt * 9); if (Math.abs(sc - shown.score) < 1) shown.score = sc;
      shown.meter += ((g.meter || 0) - shown.meter) * Math.min(1, dt * 8); shown.comboPop = Math.max(0, shown.comboPop - dt * 3);
      updateTickets(g, dt); updateTips(g, dt); updateHook(dt);
    }
    if (endT && !talking() && (endT.t += dt) > 1.9 && !wipe) finish();
    if (banner && (banner.t += dt) > banner.life) banner = null;
    if (bossLine && (bossLine.t += dt) > bossLine.life) bossLine = null;
    if (toasts[0] && (toasts[0].t += dt) > 2.8) toasts.shift();
  }

  // ================= DRAW =================
  function draw(c) {
    widgets = []; c.save();
    const s = MAX.vn && MAX.vn.covers ? 'scene' : ui.screen;
    if (!s || under()) { if (MAX.fx) MAX.fx.drawScreen(c); hud(c); if (MAX.fx) MAX.fx.drawScreenText(c); if (MAX.countdownHud) MAX.countdownHud(c); /* MAX NEW YEAR's count, in the clock corner (MAX-174) */ }
    if (s && SCREENS[s]) { if (s !== 'pause' && under()) { c.fillStyle = 'rgba(30,8,36,.6)'; c.fillRect(0, 0, W, H); } SCREENS[s](c); if (MAX.fx && !under()) MAX.fx.drawOver(c); }
    drawToasts(c); if (MAX.vn) { MAX.story.draw(c); MAX.vn.draw(c); } if (wipe) drawWipe(c); c.restore(); prev = widgets;
  }
  function drawWipe(c) {
    const cols = [C.pink, C.yellow, C.cyan], t = wipe.t; if (reduced()) { c.globalAlpha = 1 - Math.abs(t - 0.5) * 2; c.fillStyle = OUT; c.fillRect(0, 0, W, H); c.globalAlpha = 1; return; }
    for (let i = 0; i < 3; i++) {
      const q = clamp(t * 1.24 - i * 0.04, 0, 1), x0 = q < 0.5 ? -420 : lerp(-420, W + 420, easeOut((q - 0.5) * 2)), x1 = q < 0.5 ? lerp(-420, W + 420, easeOut(q * 2)) : W + 420; if (x1 - x0 < 2) continue;
      c.beginPath(); c.moveTo(x0 + 200, 0); c.lineTo(x1 + 200, 0); c.lineTo(x1 - 200, H); c.lineTo(x0 - 200, H); c.closePath(); c.fillStyle = cols[i]; c.fill(); c.lineWidth = 12; c.strokeStyle = OUT; c.stroke();
    }
  }
  // ================= STORY =================
  // Dialogue lives in vn.js (the stage) and story.js (which scene plays when). These are the only places where this file knows about them.
  const talking = () => !!(MAX.vn && MAX.vn.active);
  /** MAX-120, one calm order between shifts, everywhere: results, then the story (the boss's last word, the scene after the shift and, when
   *  the player goes on, the one before the next), then the upgrade draft, then where the player asked to go. `next`: the shift that comes next. */
  const onward = (d, fn, next) => () => {
    if (next && MAX.story && MAX.story.toMap(d)) { next = null; fn = () => go('map'); } // somebody waits on the map (the dare)
    const draft = () => { if (!d.draft || d.drafted) return fn(); d.drafted = true; go('draft', { then: fn }); };
    return MAX.story ? MAX.story.after(d, draft, next) : draft();
  };
  ui.scene = (lines, done) => MAX.vn.play(lines, {}, done);
  Object.defineProperty(ui, 'inScene', { get: talking });

  function drawToasts(c) {
    const q = toasts[0]; if (!q) return; const k = backOut(q.t / 0.3) * (q.t > 2.5 ? 1 - (q.t - 2.5) / 0.3 : 1);
    at(c, 1420, (!ui.screen && tip ? 774 : 850) + (1 - k) * 160, -0.02, 1, () => { panel(c, -160, -46, 320, 92, C.purple); if (q.dish) dish(c, q.dish, -112, 0, 78); txt(c, q.a, q.dish ? 40 : 0, -17, 24, { fill: C.yellow, max: q.dish ? 190 : 280 }); txt(c, q.b, q.dish ? 40 : 0, 17, 20, { body: true, fill: '#fff', max: q.dish ? 190 : 280 }); });
  }

  // ----------------- HUD -----------------
  function updateTickets(g, dt) {
    const list = (g.customers || []).filter((u) => u.recipe && isFinite(u.x) && (u.state === 'wait' || u.state === 'enter')).sort((a, b) => a.x - b.x), seen = new Set();
    for (const u of list) { seen.add(u.uid); if (!tickets.has(u.uid)) tickets.set(u.uid, { x: null, y: -170, w: 0, u }); tickets.get(u.uid).u = u; }
    const lay = layoutTickets(list);
    for (const [id, t] of tickets) {
      if (!seen.has(id)) { t.y -= dt * 900; if (t.y < -190) tickets.delete(id); continue; }
      const L = lay.get(id); if (t.x == null) t.x = L.x; t.x += (L.x - t.x) * Math.min(1, dt * 12); t.y += (0 - t.y) * Math.min(1, dt * 11); t.sc = L.sc; t.w = L.w;
    }
  }
  const ticketH = 118, cellW = (p) => (steps(p).length > 1 ? 64 : 49), ticketW = (r) => r.parts.reduce((n, p) => n + cellW(p), 98);
  function layoutTickets(list) {
    if (MAX.game.boss) { const m = layoutSpan(list.filter((u) => u.x < 800), TICK0, 632 - TICK0, 0); for (const [k, v] of layoutSpan(list.filter((u) => u.x >= 800), 976, 452, 1)) m.set(k, v); return m; }
    return layoutSpan(list, TICK0, 1428 - TICK0);
  }
  /** align: 0 left, 0.5 centre, 1 right. Boss tickets hug the outer edges to leave room beside the boss. */
  function layoutSpan(list, x0, span, align) {
    const gap = 10; let tot = -gap; const ws = list.map((u) => { const r = recipe(u.recipe); return r ? ticketW(r) : 190; }); for (const w of ws) tot += w + gap;
    const sc = Math.min(1, span / Math.max(1, tot)), m = new Map(); let x = x0 + Math.max(0, span - tot * sc) * (align == null ? 0.5 : align); list.forEach((u, i) => { m.set(u.uid, { x, w: ws[i], sc }); x += (ws[i] + gap) * sc; }); return m;
  }
  // Drawn from y 0 to 118; the ticket sits at y 6 so it never touches the screen edge.
  function ticketFace(c, r, dare) {
    const w = ticketW(r); c.translate(6, 3); rr(c, 0, 0, w, ticketH, 14, dare ? '#ffe14d' : r.legendary ? '#ffe9a3' : C.cream, 5);
    c.fillStyle = dare ? C.red : r.legendary ? C.orange : C.pink; c.beginPath(); c.roundRect(2.5, 2.5, w - 5, 27, [12, 12, 0, 0]); c.fill();
    txt(c, dare ? 'DARE! ALL MAX = x3' : r.name, w / 2, 16, 18, { max: w - 18, lw: 4, fill: dare ? C.yellow : '#fff' }); dish(c, r.id, 47, 65, 74);
    let x0 = 90; for (const p of r.parts) {
      const cw = cellW(p), x = x0 + cw / 2, st = steps(p), n = st.length; x0 += cw; food(c, p, x, n ? 50 : 64, n ? 41 : 50);
      st.forEach((q, j) => icon(c, q, x + (j - (n - 1) / 2) * 31, 85, n > 1 ? 31 : 34));
    }
  }
  function drawTicket(c, t) {
    const r = recipe(t.u.recipe), u = t.u; if (!r || t.x == null) return; const w = ticketW(r), pt = clamp(u.patience == null ? 1 : u.patience, 0, 1), low = pt < 0.28;
    const held = (MAX.game.chefs || []).some((h) => h.item && h.item.dish === u.recipe), wob = low && !reduced() ? Math.sin(ui.t * 34) * 2 : 0;
    const sq = squash(u.uid); c.save(); c.translate(t.x + wob, t.y + 6); c.scale(t.sc * (1 + sq), t.sc * (1 - sq * 1.4));
    if (held) rr(c, -5, -5, w + 10, ticketH + 10, 18, C.lime); else if (u.dare) { const p = reduced() ? 5 : 4 + beat() * 2; rr(c, -p, -p, w + p * 2, ticketH + p * 2, 18, reduced() ? C.red : 'hsl(' + ((ui.t * 220) % 360) + ' 100% 60%)'); }
    c.save(); c.translate(-6, -3); cached(c, 'tick/' + r.id + (u.dare ? '/dare' : ''), w + 12, ticketH + 6, (g) => ticketFace(g, r, u.dare)); c.restore();
    // Seat tag: same colour and number as the customer's bubble, on the corner nearest the dining side (MAX-058).
    const tag = MAX.seatTag && !u.boss && u.slot != null, bx = tag ? 30 : 9;
    rr(c, bx, 102, w - 9 - bx, 11, 5, '#5b4668', 2.5); const bw = (w - 12 - bx) * pt; if (bw > 4) rr(c, bx + 1.5, 103.5, bw, 8, 4, pt > 0.55 ? '#63d13e' : pt > 0.28 ? '#ffb81f' : C.red);
    if (tag) MAX.seatTag(c, u.slot, 12, 106, 17);
    c.restore();
  }
  // ----- MAX-057: the first seconds of a shift. A stamp slams onto each new ticket, and a goal line says what a star costs -----
  const STAMP_HIT = 0.14, stampLife = (q) => (q.big ? 1.5 : 0.95);
  function updateHook(dt) {
    for (const q of stamps) {
      const t = tickets.get(q.uid); if (q.done || !t || t.x == null || t.y < -30) continue; // wait until the ticket has dropped in
      const was = q.t; q.t += dt; if (was < STAMP_HIT && q.t >= STAMP_HIT && !q.hit) { q.hit = true; if (q.big) { sfx('stamp'); const p = stampAt(t); MAX.fx.burst('stars', p.x, p.y + 22, { n: 12 }); MAX.fx.shake(0.18); } }
      if (q.t > stampLife(q)) q.done = true;
    }
    if (stamps.length > 12) stamps = stamps.filter((q) => !q.done || q.big);
    shown.goalPop = Math.max(0, (shown.goalPop || 0) - dt * 3);
    if (goal && ui.countdown <= 0 && !endT) { const was = goal.t; goal.t += dt; if (was < GOAL_FLY + 0.55 && goal.t >= GOAL_FLY + 0.55) { shown.goalPop = 1; sfx('ui_ok'); } if (goal.t > GOAL_FLY + 0.6) goal = null; }
  }
  const stampAt = (t) => { const r = recipe(t.u.recipe), w = (r ? ticketW(r) : 190) * (t.sc || 1); return { x: t.x + w * 0.5, y: t.y + (6 + ticketH + 10) * (t.sc || 1) }; }; // its top edge, under the ticket and its patience badge: the recipe, the bar and the seat number stay readable (MAX-170)
  function squash(uid) { const q = stamps.find((s) => s.uid === uid && !s.done); if (!q || reduced() || q.t < STAMP_HIT) return 0; const k = (q.t - STAMP_HIT) / 0.3; return k > 1 ? 0 : Math.sin(k * Math.PI * 2) * (1 - k) * (q.big ? 0.07 : 0.04); }
  function drawStamps(c) {
    for (const q of stamps) {
      const t = tickets.get(q.uid); if (q.done || !t || t.x == null || q.t <= 0) continue; const p = stampAt(t), life = stampLife(q);
      const k = q.t < STAMP_HIT ? 2.6 - 1.6 * (q.t / STAMP_HIT) : 1 + (reduced() ? 0 : 0.12 * Math.max(0, 1 - (q.t - STAMP_HIT) / 0.25)), a = q.t < STAMP_HIT ? q.t / STAMP_HIT : clamp((life - q.t) / 0.25, 0, 1);
      const s = q.big ? 'FIRST ORDER!' : 'NEW ORDER!', size = q.big ? 26 : 19, bw = Math.min(q.big ? 270 : 200, measure(c, s, '900 ' + size + 'px ' + LOUD) + 30), bh = size + 18;
      c.globalAlpha = a; at(c, p.x, p.y, -0.03, k * (t.sc || 1), () => { rr(c, -bw / 2 + 3, 4, bw, bh, 10, 'rgba(30,8,36,.45)'); rr(c, -bw / 2, 0, bw, bh, 10, C.red, 5, '#fff'); txt(c, s, 0, bh / 2 + 1, size, { max: bw - 20, lw: Math.round(size * 0.22) }); }); c.globalAlpha = 1; // the slam grows down from its top edge, never up over the ticket
    }
  }
  const GOAL_FLY = 3.2, BARE = new Set(['counter', 'extinguisher', 'belt']);
  /** The goal sits on the emptiest kitchen row near the bottom, never the top two rows (the pass), so it hides no crate or cooker. */
  function goalY(g, w) { let best = 836, low = 1e9; [7, 5, 6, 4].forEach((r, i) => { const cy = 300 + r * 80, n = g.stations.filter((s) => !BARE.has(s.type) && Math.abs(s.y - cy) < 60 && Math.abs(s.x - 800) < w / 2 + 40).length * 10 + g.chefs.filter((h) => Math.abs(h.y - 30 - cy) < 70 && Math.abs(h.x - 800) < w / 2).length + i * 0.5; if (n < low) { low = n; best = cy - 24; } }); return best; }
  function drawGoal(c, g) {
    if (!goal || ui.countdown > 0 || endT) return; const t = goal.t, fly = easeOut((t - GOAL_FLY) / 0.55), s = g.dishGoal ? 'SERVE ' + g.dishGoal + ' DISHES!' : goal.n.toLocaleString() + ' POINTS = A STAR!', w = Math.min(640, measure(c, s, '900 38px ' + LOUD) + 150);
    if (goal.y == null) goal.y = goalY(g, w);
    const k = t < GOAL_FLY ? backOut(t / 0.3) * (1 + (reduced() ? 0 : 0.025 * Math.sin(t * 7))) : 1 - fly * 0.8, x = 800 + ((g.dishGoal ? 82 : 1515) - 800) * fly, y = goal.y + (40 - goal.y) * fly; // then it flies into the score box
    at(c, x, y, -0.02, Math.max(0.01, k), () => {
      panel(c, -w / 2, -40, w, 80, C.purple, { r: 22, drop: 6 }); star(c, -w / 2 + 52, 0, 28, C.yellow, 6);
      rr(c, -w / 2 + 14, -62, 96, 34, 12, C.yellow, 4); txt(c, 'GOAL', -w / 2 + 62, -45, 22, { fill: OUT, lw: 0, max: 84 });
      txt(c, s, 38, 2, 38, { fill: '#fff', max: w - 130 });
    });
  }
  // Pause: big, top left beside the clock, where mouse players look first (MAX-063). Tickets start to its right.
  const PB = { x: 210, y: 58, w: 80, h: 88 }, TICK0 = PB.x + PB.w / 2 + 12;
  const onPauseButton = (x, y) => Math.abs(x - PB.x) < PB.w / 2 + 8 && Math.abs(y - PB.y) < PB.h / 2 + 8;
  function pauseButton(c, g) {
    if (g.mode !== 'play' || endT) return; const hov = onPauseButton(mouse.x, mouse.y);
    at(c, PB.x, PB.y, 0.03, hov ? 1.08 : 1, () => {
      panel(c, -PB.w / 2, -PB.h / 2, PB.w, PB.h, hov ? C.pink : C.purple, { r: 20, drop: 5 });
      for (const bx of [-13, 13]) rr(c, bx - 8, -30, 16, 40, 5, '#fff', 4);
      txt(c, 'ESC', 0, 27, 18, { max: PB.w - 14 });
    });
  }
  function hud(c) {
    const g = MAX.game; if (!g || !g.level && !g.stations.length) return; const red = reduced();
    if (g.boss) { rr(c, -30, -30, 662, 162, 24, 'rgba(43,16,48,.72)'); rr(c, 968, -30, 662, 162, 24, 'rgba(43,16,48,.72)'); } else { c.fillStyle = 'rgba(43,16,48,.72)'; c.fillRect(0, 0, W, 130); }
    for (const t of tickets.values()) drawTicket(c, t);
    drawStamps(c);
    // timer
    const left = Math.max(0, g.timeLeft || 0), urgent = left < 15 && left > 0 && !g.frozen, beat = urgent && !red ? 1 + 0.08 * Math.max(0, Math.sin(ui.t * 10)) : 1;
    if (g.dishGoal && MAX.storyPlates) MAX.storyPlates.hud(c, g); else at(c, 82, 64, -0.03, beat, () => { // STORY: plates, not a clock (MAX-144)
      panel(c, -72, -52, 144, 104, urgent ? C.red : C.purple, { r: 20, drop: 5 }); if (g.boss && MAX.sim.noClock()) { txt(c, 'NO', 0, -18, 40, { max: 124 }); txt(c, 'RUSH', 0, 20, 34, { max: 124 }); } else txt(c, Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'), 0, g.endless ? -14 : 2, 46, { max: 124 });
      if (g.endless) txt(c, 'WAVE ' + (g.wave || 1), 0, 28, 20, { fill: C.yellow, max: 120 });
    });
    // score + star goals
    at(c, 1515, 64, 0.025, 1 + shown.goalPop * 0.22, () => {
      panel(c, -76, -52, 152, 104, C.pink, { r: 20, drop: 5 }); txt(c, Math.round(shown.score).toLocaleString(), 0, -16, 42, { max: 132 });
      if (g.endless && g.diff.noLose) txt(c, 'OPEN LATE', 0, 27, 22, { max: 126, fill: C.yellow });
      else if (g.endless) { for (let i = 0; i < Math.max(g.lives, 3); i++) icon(c, 'heart', -34 + i * 34, 27, i < g.lives ? 30 : 14); }
      else if (g.dishGoal && MAX.storyPlates) { const n = MAX.storyPlates.starsNow(g); for (let i = 0; i < 3; i++) star(c, -40 + i * 40, 24, 14, i < n ? C.yellow : '#7c3157', 5); }
      else { const s = g.stars || []; for (let i = 0; i < 3; i++) star(c, -40 + i * 40, 20, 14, g.score >= s[i] && s[i] ? C.yellow : '#7c3157', 5); const i = s.findIndex((v) => g.score < v); if (i >= 0 && s[i]) { const lo = i ? s[i - 1] : 0; rr(c, -58, 37, 116, 8, 4, '#7c3157'); rr(c, -58, 37, Math.max(6, 116 * clamp((g.score - lo) / (s[i] - lo), 0, 1)), 8, 4, C.yellow); } }
    });
    meterTube(c, g); comboBadge(c, g); ownedIcons(c, g); if (MAX.encora) MAX.encora.draw(c, g); if (g.boss) bossBar(c, g);
    if (!ui.demo) { drawGoal(c, g); hints(c, g); drawTip(c); } // the arrows outrank the goal line
    tacoBar(c, g);
    if (!ui.demo) pauseButton(c, g);
    if (ui.demo) { const b = 0.5 + 0.5 * Math.sin(ui.t * 4); at(c, 800, 842, -0.015, 1 + b * 0.03, () => { panel(c, -260, -34, 520, 68, C.pink); txt(c, tapMode() ? 'TAP TO COOK' : 'PRESS ANYTHING TO COOK', 0, 0, 30, { max: 480 }); }); }
    if (ui.countdown > 0 && !ui.screen) countdown(c, g);
    if (banner) { const k = backOut(banner.t / 0.3), o = clamp((banner.life - banner.t) / 0.2, 0, 1); at(c, 800, banner.y || 470, -0.05, k, () => { c.globalAlpha = o; txt(c, banner.s, 0, 0, banner.size || 130, { fill: C.yellow, lw: 34, max: 1300 }); c.globalAlpha = 1; }); }
  }
  function meterTube(c, g) {
    const on = g.maxT > 0, v = on ? clamp(g.maxT / (g.maxDur || 8), 0, 1) : clamp(shown.meter, 0, 1), full = !on && (g.meter || 0) >= 1, x = 46, y = 356, w = 56, h = 400, pu = on || full ? beat() : 0;
    at(c, x + w / 2, 318, -0.06, 1 + (full ? 0.08 * pu : 0), () => txt(c, 'MAX', 0, 0, 42, { fill: full || on ? C.yellow : '#fff', max: 120 }));
    rr(c, x, y, w, h, 28, '#3a1a48', 10, '#fff'); c.save(); c.beginPath(); c.roundRect(x + 5, y + 5, w - 10, h - 10, 23); c.clip(); const fh = (h - 10) * v;
    c.fillStyle = on ? 'hsl(' + ((ui.t * 260) % 360) + ' 100% 60%)' : full ? C.pink : '#ff6aa8'; c.fillRect(x, y + h - 5 - fh, w, fh); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 11, y + 10, 8, h - 20);
    c.fillStyle = '#ffd42e'; if (v > 0 && v < 1) c.fillRect(x, y + h - 7 - fh, w, 5); c.restore();
    c.strokeStyle = 'rgba(43,16,48,.6)'; c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + w - 20, y + (h * i) / 4); c.lineTo(x + w - 5, y + (h * i) / 4); c.stroke(); }
    // Full: a big key on its own panel, above the corner decor, so nobody misses it (MAX-063).
    if (full) at(c, x + w / 2, 812, 0, 1 + 0.1 * pu, () => { const two = g.players > 1; panel(c, -64, -50, 128, 100, C.pink, { r: 20, drop: 5 }); if (tapMode()) { txt(c, 'TAP', 0, -30, 17, { max: 110 }); txt(c, 'MAX!', 0, 12, 34, { fill: C.yellow, max: 110 }); return; } txt(c, 'PRESS', 0, -30, 17, { max: 110 }); keycap(c, 'Q', two ? -28 : 0, 12, 52, { fill: C.yellow }); if (two) keycap(c, '.', 30, 12, 52, { fill: C.yellow }); });
  }
  function comboBadge(c, g) {
    const n = g.combo || 1, x = 1520, hot = clamp((n - 1) / 4, 0, 1); if (!(g.streak > 1) && n <= 1) return;
    at(c, x, 360, 0.07, 1 + shown.comboPop * 0.35 + hot * 0.08, () => { if (hot > 0.4) { c.save(); c.rotate(reduced() ? 0 : ui.t * 0.8); MAX.fx.starPath(c, 66, 12, 0.8); c.fillStyle = hot > 0.9 ? C.orange : C.pink; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(); c.restore(); } txt(c, 'x' + (Number.isInteger(n) ? n : n.toFixed(1)), 0, 0, 58, { fill: hot > 0.4 ? C.yellow : '#fff', max: 100 }); });
    txt(c, (g.streak || 0) + ' IN A ROW', x, 440, 19, { max: 136 });
  }
  function ownedIcons(c, g) { if (MAX.encora && MAX.encora.shelf(c, g)) return; const ids = [...new Set(g.upgrades || [])]; ids.slice(0, 12).forEach((id, i) => { const u = MAX.UPGRADES[id]; if (!u) return; const x = 1480 + (i % 2) * 56, y = 520 + ((i / 2) | 0) * 52, n = MAX.countUpgrade(g.upgrades, id); icon(c, u.icon, x, y, 42); if (n > 1) txt(c, 'x' + n, x + 17, y + 15, 17); }); }
  // The boss art is up to 336 tall but the dining side has 250 above the pass: fit it, or every hat is cut off by the screen edge.
  const rawBoss = (c, id, o) => MAX.drawBoss(c, id, o); // the art at full size; the kitchen fits it to the dining side itself (src/render/render.js, MAX-080)
  function bossBar(c, g) {
    if (ui.countdown > 2.15 && !ui.screen) return; // the intro card has the stage
    const b = bossInfo(g) || {}, hp = clamp(g.boss.hp, 0, 1); shown.hp = shown.hp == null ? hp : shown.hp + (hp - shown.hp) * 0.08;
    // Appetite: across the boss's lap, clear of the face above, the order bubbles at the sides and the pass below.
    const jolt = g.boss.hurt > 0 && !reduced() ? Math.sin(ui.t * 60) * 4 * g.boss.hurt : 0, bx = 545 + jolt;
    rr(c, bx, 205, 510, 33, 15, OUT, 9, '#fff'); rr(c, bx, 205, 510, 33, 15, OUT, 4); if (shown.hp > 0.01) rr(c, bx + 5, 210, 500 * shown.hp, 23, 10, '#fff'); if (hp > 0.01) rr(c, bx + 5, 210, 500 * hp, 23, 10, hp > 0.3 ? C.orange : C.red);
    txt(c, (b.name || 'THE BOSS').toUpperCase(), bx + 18, 222, 20, { align: 'left', max: 370, lw: 5 }); txt(c, Math.ceil(hp * 100) + '%', bx + 494, 222, 24, { align: 'right', lw: 6 });
    if (bossLine && ui.countdown <= 0) { // speak from whichever side of the head has more free space between boss and tickets
      let lx = TICK0, rx = 1428; const busy = {}; for (const t of tickets.values()) { if (t.x == null) continue; const e = t.x + t.w * t.sc; if (t.u.x < 800) lx = Math.max(lx, e); else rx = Math.min(rx, t.x); if (t.u.slot != null) busy[t.u.slot] = 1; }
      let right = rx - 985 >= 615 - lx, x0 = right ? 985 : lx + 14, x1 = right ? rx - 14 : 615, w = Math.min(300, x1 - x0), cy = 72;
      if (w < 150) { right = !busy[5] || !!busy[0]; w = busy[right ? 5 : 0] ? 196 : 300; x0 = 1588 - w; x1 = 12 + w; cy = 186; } // four orders fill the strip: speak from the side of the dining room
      const bxx = right ? x0 : x1 - w, k = backOut(bossLine.t / 0.25) * clamp((bossLine.life - bossLine.t) / 0.2, 0, 1); let z = 22, ln = wrap(c, bossLine.s, z, w - 24, true); while ((ln.length * z * 1.18 > 104 || ln.some((q) => measure(c, q, 'bold ' + z + 'px ' + BODY) > w - 20)) && z > 13) { z--; ln = wrap(c, bossLine.s, z, w - 24, true); }
      const h = ln.length * z * 1.18 + 22, tip = right ? -1 : 1, ex = right ? bxx : bxx + w;
      at(c, ex, cy, 0, Math.max(0.01, k), () => { c.translate(-ex, -cy); c.beginPath(); c.moveTo(ex - tip * 4, cy - 13); c.lineTo(ex + tip * 26, cy + 10); c.lineTo(ex - tip * 4, cy + 15); c.closePath(); c.lineWidth = 9; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); rr(c, bxx, cy - h / 2, w, h, 16, '#fff', 5); c.beginPath(); c.moveTo(ex - tip * 5, cy - 12); c.lineTo(ex + tip * 24, cy + 10); c.lineTo(ex - tip * 5, cy + 14); c.closePath(); c.fillStyle = '#fff'; c.fill(); ln.forEach((q, i) => txt(c, q, bxx + w / 2, cy + (i - (ln.length - 1) / 2) * z * 1.18, z, { body: true })); });
    }
  }
  function countdown(c, g) {
    const t = ui.countdown, b = bossInfo(g), info = t > 2.15;
    if (info) {
      const full = g.boss ? 5.2 : 3.6, k = Math.min(backOut((full - t) / 0.35), clamp((t - 2.15) / 0.15, 0, 1)); c.fillStyle = 'rgba(30,8,36,.45)'; c.fillRect(0, 130, W, H - 130);
      if (g.boss) at(c, 800, 316 + (1 - k) * 160, 0, 1, () => { c.globalAlpha = clamp(k, 0, 1); rawBoss(c, g.worldId, { t: ui.t, hp: 1, attack: 0.5 + 0.5 * Math.sin(ui.t * 2), hurt: 0, eat: 0 }); c.globalAlpha = 1; }); // looms over the card
      at(c, 800, g.boss ? 500 : 480, -0.025, Math.max(0.001, k), () => {
        panel(c, -430, -180, 860, 360, WORLDS[g.world].a); txt(c, g.endless ? 'ENDLESS SHIFT' : g.boss ? 'BOSS SHIFT' : 'WORLD ' + (g.world + 1) + '  -  SHIFT ' + (g.shift + 1), 0, -126, 32, { fill: C.yellow, max: 780 });
        if (g.boss && b) { txt(c, b.name || 'THE BOSS', 0, -58, 72, { max: 780 }); txt(c, b.title || '', 0, 0, 26, { max: 780, fill: C.cream }); para(c, '"' + (b.intro || 'Feed me.') + '"', 0, 68, 28, 740, { fill: '#fff', lines: 3, middle: true }); if (g.dishGoal) txt(c, 'SERVE ' + g.dishGoal + ' DISHES. NO CLOCK.', 0, 146, 30, { fill: C.yellow, max: 780 }); }
        else {
          txt(c, (g.level && g.level.name) || wname(g.world), 0, -56, 68, { max: 780 });
          const s = g.stars || []; if (g.dishGoal && MAX.storyPlates) MAX.storyPlates.card(c, g, 10); else if (!g.endless && s[0]) for (let i = 0; i < 3; i++) { const x = (i - 1) * 230; star(c, x - 52, 28, 26, C.yellow); txt(c, s[i].toLocaleString(), x - 14, 28, 32, { align: 'left', max: 130 }); }
          const m = (g.menu && g.menu.length ? g.menu : (g.level && g.level.recipes) || []).slice(0, 7); m.forEach((id, i) => dish(c, id, (i - (m.length - 1) / 2) * 104, 112, 88));
        }
      });
      if (ui.cardAsk && !ui.cardGo) ui.cardAsk(c, ui.cardT, g.boss ? 740 : 722);
    } else { const i = t > 1.4 ? 0 : t > 0.6 ? 1 : 2, st = [2.15, 1.4, 0.6][i], s = ['READY', 'SET', 'COOK!'][i], k = backOut((st - t) / 0.2); c.globalAlpha = i === 2 ? clamp(t / 0.2, 0, 1) : 1; at(c, 800, 470, [-0.05, 0.04, -0.06][i], k * (i === 2 ? 1.25 : 1), () => txt(c, s, 0, 0, 190, { fill: [C.cyan, C.yellow, C.pink][i], lw: 46, max: 1300 })); c.globalAlpha = 1; }
  }
  // ----- next-step arrows: at full strength in every difficulty and every shift, until the player turns them off -----
  const tapMode = () => !!(MAX.touch && MAX.touch.used); // MAX-076: a finger is playing, so say TAP, never name keys
  const VERB_KEY = { grab: 0, place: 0, serve: 0, trash: 0, chop: 1, extinguish: 1 }, KEYS_BY = [['SPACE', 'E'], ['ENTER', '/']];
  const fresh = []; // ten times a second is plenty, and at once when something changes hands
  function hintFor(g, ch, i) { const f = fresh[i]; if (f && f.g === g.seed && f.item === ch.item && g.t >= f.t && g.t - f.t < 0.1) return f.n; const n = MAX.nextStep(i); fresh[i] = { g: g.seed, t: g.t, item: ch.item, n }; return n; }
  function hints(c, g) {
    if (!arrowsOn() || ui.countdown > 0 || g.mode !== 'play' || ui.screen || endT || bot()) return;
    const two = g.players > 1, all = g.chefs.map((ch, i) => hintFor(g, ch, i));
    const L = all.map((n, i) => { if (!n) return null; const o = all[1 - i], d = two && o && Math.abs(o.x - n.x) < 250 && Math.abs(o.y - n.y) < 70 ? (n.x === o.x ? i * 2 - 1 : Math.sign(n.x - o.x)) : 0; return layArrow(c, n, i, d); });
    const px = g.stations.filter((q) => q.type === 'pass').map((q) => q.x), p0 = Math.min(...px) - 46, p1 = Math.max(...px) + 46;
    const push = L.map((q) => (!q || q.up || q.by > 344 || q.bx + q.w / 2 < p0 || q.bx - q.w / 2 > p1 ? 0 : q.x < (p0 + p1) / 2 ? p0 - q.bx - q.w / 2 : p1 - q.bx + q.w / 2));
    const both = L[0] && L[1] && L[0].split ? (Math.abs(push[0]) > Math.abs(push[1]) ? push[0] : push[1]) : null;
    L.forEach((q, i) => { if (q) stepArrow(c, q, all[i].verb === 'run' ? '#ff8fc0' : two ? [C.yellow, C.cyan][i] : C.yellow, both == null ? push[i] : both); });
  }
  /** Where the pointer (x, ty) and the label pill (centre bx, top by) go. split -1/1 moves the pill aside when both chefs are sent to neighbouring spots. */
  function layArrow(c, h, i, split) {
    const bob = reduced() ? 0 : beat() * 8, verb = String(h.verb || '').toLowerCase(), s = String(h.label).toUpperCase(), kI = VERB_KEY[verb], k = kI == null || tapMode() ? null : KEYS_BY[i][kI], kw = k ? (k.length > 1 ? 92 : 48) : 0, w = Math.min(400, measure(c, s, '900 22px ' + LOUD) + 44 + kw), bh = 54;
    // Top row: point up from below, so customers, order bubbles, the boss and the pass stay visible. Elsewhere: from above, clear of gauges and chop bars.
    const up = h.y < 345 || verb === 'run', gauge = verb === 'chop' || verb === 'wait' || (h.station && h.station.item && h.station.item.cooker), x = h.x + split * 14, ty = up ? h.y + 50 + bob : h.y - (verb === 'chop' ? 112 : gauge ? 136 : 66) - bob;
    return { s, k, kw, w, bh, up, split, x, ty, bx: clamp(split ? h.x + split * (w / 2 + 5) : x, w / 2 + 122, W - w / 2 - 122), by: up ? ty + 13 : ty - 16 - bh };
  }
  function stepArrow(c, q, col, dx) {
    const { s, k, kw, w, bh, by, x, ty } = q, bx = q.bx + dx, d = q.up ? -1 : 1;
    panel(c, bx - w / 2, by, w, bh, col, { r: 18, drop: 5 }); if (k) keycap(c, k, bx - w / 2 + 16 + kw / 2, by + bh / 2, 36); txt(c, s, bx + kw / 2, by + bh / 2, 22, { fill: OUT, lw: 0, max: w - kw - 34 });
    c.beginPath(); c.moveTo(x - 18, ty - 16 * d); c.lineTo(x + 18, ty - 16 * d); c.lineTo(x, ty + 12 * d); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = col; c.fill();
  }
  /** TACO TIME: countdown bar along the bottom and a x2 badge on the score. */
  function tacoBar(c, g) {
    const s = g.tacoTime || 0; if (!(s > 0)) return; const p = beat(), y = 878;
    at(c, 1424, 122, -0.12, 1 + p * 0.15, () => { MAX.fx.starPath(c, 40, 12, 0.78); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); txt(c, 'x2', 0, 0, 32, { fill: C.red }); });
    at(c, 800, y, 0, 1 + p * 0.02, () => { panel(c, -330, -18, 660, 34, s < 3 && !reduced() && Math.sin(ui.t * 18) > 0 ? C.orange : C.red, { r: 15, drop: 0 }); rr(c, -108, -9, 356, 16, 8, OUT); const f = 350 * clamp(s / 10, 0, 1); if (f > 8) rr(c, -105, -6, f, 10, 5, C.yellow); txt(c, 'TACO TIME x2', -216, 0, 22, { max: 196, fill: C.yellow }); txt(c, s.toFixed(1), 284, 0, 22, { max: 60 }); c.save(); c.translate(-342, -6); c.scale(0.62, 0.62); if (art.goldenTaco) art.goldenTaco(c, { t: ui.t }); c.restore(); });
  }
  // One-time tips: each shows the first time its situation comes up, then never again.
  const cooking = (g, lo) => g.stations.some((s) => s.item && s.item.cooker && s.item.p >= lo && !s.item.burnt);
  const TIPS = [
    ['fire', (g) => g.stations.some((s) => s.fire > 0), 'FIRE! Hold ACTION with the extinguisher. No extinguisher? Flap at it bare-handed.', 'E'],
    ['burnt', (g) => g.chefs.some((h) => h.item && h.item.burnt), 'Burnt to a crisp. Drop it in the trash and start again.', null],
    ['maxready', (g) => g.meter >= 1, 'MAX meter full! Instant chops, fast cookers, no burning, double score.', 'Q'],
    // MAX-063: taught on first need, not on a timer. The meter is explained while it fills; dash the first time somebody walks a long way.
    ['maxsoon', (g) => g.meter >= 0.45 && !MAX.save.get('learned').maxready, 'Good serves fill the MAX meter. When it is full, press Q for MAX MODE!', 'Q'],
    ['dash', (g) => g.chefs.some((h) => (walked[h.id] || 0) > 1.1), 'Long way to go? Dash!', 'SHIFT'],
    ['dare', (g) => g.customers.some((u) => u.dare), 'DOUBLE DARE ticket: every cooked part at MAX pays triple.', null],
    ['encoradare', () => !!(MAX.encora && MAX.encora.daring()), 'ENCORA DARES YOU: leave it until her pupils go tiny, then grab it for x2. Or grab it now: no harm done.', null],
    ['greed', (g) => cooking(g, 1), 'It is GOOD already. Wait for PERFECT or MAX to score more. Wait too long and it burns!', null],
    ['chop', (g) => g.chefs.some((h) => h.chopping), 'Hold to chop, or tap in rhythm for crits.', 'E'],
    ['throw', (g) => g.stats.served >= 3 && g.chefs.some((h) => h.item), 'While carrying, hold then let go to throw. Aim at a station!', 'SPACE'],
    ['trick', (g) => g.stats.served >= 5 && g.chefs.some((h) => h.item && h.item.dish), 'Throw a finished plate at the pass for a TRICK SHOT.', 'SPACE'],
  ];
  const TAP_SKIP = new Set(['throw', 'trick', 'dash']), TAP_WORDS = {
    fire: 'FIRE! Tap the burning station and hold the extinguisher on it. No extinguisher? Flap at it bare-handed.',
    maxready: 'MAX meter full! Tap the MAX! button: instant chops, fast cookers, no burning, double score.',
    maxsoon: 'Good serves fill the MAX meter. When it is full, tap the MAX! button for MAX MODE!',
    chop: 'Tap the chopping board and Max chops until it is done.',
  };
  let tip = null, tipGap = 0; const walked = [];
  function updateTips(g, dt) {
    for (const h of g.chefs) walked[h.id] = h.moving && !h.dashing && !g.frozen ? (walked[h.id] || 0) + dt : 0;
    if (tip) { if ((tip.t += dt) > 6) { tip = null; tipGap = 4; } return; }
    if ((tipGap -= dt) > 0 || bot() || g.frozen || g.over || !g.stats || goal /* the goal line has the bottom of the screen first */) return; const L = MAX.save.get('learned');
    const fing = tapMode(); // MAX-076: touch has no throw or dash, and no keys to show
    for (const [id, when, s0, key] of TIPS) if (!L[id] && !(fing && TAP_SKIP.has(id)) && when(g)) { const s = fing ? TAP_WORDS[id] || s0 : s0; L[id] = 1; MAX.save.commit(); tip = { s, key: fing ? null : key, t: 0 }; sfx('ui_ok'); return; }
  }
  function drawTip(c) {
    if (!tip || ui.countdown > 0 || endT) return; const kw = !tip.key ? 0 : tip.key.length > 1 ? 120 : 70, w = Math.min(980, measure(c, tip.s, 'bold 23px ' + BODY) + 60 + kw), y = MAX.game.tacoTime > 0 ? 824 : 868, k = backOut(tip.t / 0.3) * clamp((6 - tip.t) / 0.2, 0, 1);
    at(c, 800, y, 0, Math.max(0.01, k), () => { panel(c, -w / 2, -26, w, 52, C.cyan, { r: 18, drop: 4 }); if (tip.key) keycap(c, tip.key, -w / 2 + 22 + kw / 2, 0, 36); txt(c, tip.s, kw / 2, 1, 23, { body: true, max: w - 44 - kw }); });
  }

  // ================= SCREENS =================
  const SCREENS = {};
  const FLOATERS = ['beef.grill', 'cheese.raw', 'lobster.pot', 'tomato.raw', 'egg.pan', 'shrimp.fryer', 'avocado.raw', 'chili.raw', 'strawberry.raw', 'pineapple.raw'];
  function logo(c, x, y, sc) {
    const t = reduced() ? 0 : ui.t; at(c, x, y, -0.06, sc, () => {
      const L = ['M', 'A', 'X'], cols = [C.yellow, C.orange, C.pink]; c.save(); c.rotate(Math.sin(t * 0.5) * 0.05); c.scale(1.12, 0.84); MAX.fx.starPath(c, 398, 18, 0.86); c.fillStyle = OUT; c.fill(); MAX.fx.starPath(c, 380, 18, 0.86); c.fillStyle = C.purple; c.fill(); c.restore();
      L.forEach((l, i) => at(c, (i - 1) * 236, -70 + Math.sin(t * 3.2 + i * 0.9) * 12, Math.sin(t * 2.3 + i) * 0.04 + (i - 1) * 0.07, 1, () => { txt(c, l, 0, 10, 310, { fill: OUT, lw: 78, stroke: OUT, max: 290 }); txt(c, l, 0, 0, 310, { lw: 46, stroke: '#fff', fill: cols[i], max: 290 }); }));
      at(c, 0, 142, 0.02, 1 + beat() * 0.03, () => { txt(c, 'COOKING', 0, 8, 142, { fill: OUT, lw: 40, max: 740 }); txt(c, 'COOKING', 0, 0, 142, { lw: 26, stroke: OUT, fill: '#fff', max: 740 }); });
    });
  }
  SCREENS.title = (c) => {
    rays(c, '#ff4f6d', '#ff6f5a', 580, 400); const t = ui.t, X = MAX.xmas; if (X) X.snow(c, 'back');
    FLOATERS.forEach((f, i) => { const a = (i / FLOATERS.length) * TAU + t * 0.1, x = 580 + Math.cos(a) * 505, y = 418 + Math.sin(a) * 352; at(c, x, y, Math.sin(t + i) * 0.3, 1, () => food(c, f, 0, 0, 112)); });
    logo(c, 580, 380, Math.max(0.01, backOut(ui.age / 0.5))); if (X) X.snow(c, 'bank');
    at(c, 190, 884, 0, 1.75, () => MAX.drawChef(c, 0, { t, id: 0, dir: 'down', walk: 0, act: 0 })); at(c, 960, 884, 0, 1.75, () => MAX.drawChef(c, 1, { t: t + 1, id: 1, dir: 'down', walk: 0, act: 0, max: true }));
    if (X) { X.snow(c, 'front'); X.sticker(c, 330, 112); } // MAX CHRISTMAS (src/ui/xmas): big flakes in front of the art, behind the buttons
    const x = 1330, n = MAX.progress.total(), eu = MAX.progress.endlessUnlocked();
    button(c, 'play', n ? 'CONTINUE' : 'PLAY', x, 200, 400, 122, C.pink, { first: ui.data.from !== 'oms', rot: -0.03, delay: 0.15, size: 58, fn: () => MAX.story && MAX.story.begin() || go('players', { next: 'map' }) });
    button(c, 'oms', 'ONE MORE SECOND', x, 338, 440, 106, '#d8246e', { first: ui.data.from === 'oms', rot: 0.015, delay: 0.2, face: true, size: 34, sub: 'Dare the goddess. One button!', fn: () => MAX.duel.open() });
    button(c, 'endless', 'ENDLESS', x, 456, 360, 88, C.orange, { rot: 0.02, delay: 0.22, disabled: !eu, sub: eu ? null : 'Beat the first boss to unlock', fn: () => go('players', { next: 'endless' }) });
    button(c, 'book', 'COOKBOOK', x - 112, 566, 212, 82, '#22a7d8', { rot: -0.015, size: 29, delay: 0.29, fn: () => push('cookbook') });
    button(c, 'how', 'HOW TO PLAY', x + 112, 566, 212, 82, '#4fb52f', { rot: 0.015, size: 29, delay: 0.36, fn: () => push('howto') });
    button(c, 'set', 'SETTINGS', x, 676, 360, 88, C.purple, { rot: -0.02, delay: 0.43, fn: () => push('settings') });
    diffButton(c, 575, 826, 400, 92, { rot: 0.01, delay: 0.5 });
    const sx = MAX.story && MAX.story.seen('intro') ? x - 172 : x - 62; star(c, sx, 782, 24, C.yellow); txt(c, n + ' / 45', sx + 34, 782, 34, { align: 'left', max: 130 });
    txt(c, tapMode() ? 'Tap anything. Touch is all you need.' : 'Arrows + Enter, mouse, or gamepad', x, 846, 22, { max: 420 });
    if (MAX.save.notice) txt(c, MAX.save.notice, 575, 30, 30, { max: 860, fill: C.yellow, lw: 8 }); // save was reset (src/core/save.js)
  };
  SCREENS.players = (c) => {
    rays(c, '#ff8a1f', '#ffa13a', 800, 460); heading(c, "WHO'S COOKING?");
    [1, 2].forEach((n) => {
      const x = n === 1 ? 470 : 1130, id = 'p' + n, s = hit(id, x - 270, 136, 540, 396, { first: ui.players === n, fn: () => { ui.players = n; MAX.save.set('players', n); go(SCREENS.chefs ? 'chefs' : ui.data.next || 'map', { next: ui.data.next || 'map' }); } });
      at(c, x, 334, (n === 1 ? -1 : 1) * 0.012, backOut((ui.age - n * 0.08) / 0.35) * (1 + s.f * 0.04), () => {
        panel(c, -270, -198, 540, 396, focus === id ? C.yellow : C.cream, { r: 36, drop: 14 }); txt(c, n === 1 ? 'SOLO' : '2 PLAYERS', 0, -150, 52, { fill: n === 1 ? C.cyan : C.pink, max: 480 });
        for (let i = 0; i < n; i++) at(c, n === 1 ? 0 : (i ? 120 : -120), 68, 0, 1.45, () => { const k = MAX.chefPick ? MAX.chefPick.ids()[i] : i; MAX.drawChef(c, k, { t: ui.t + i, id: k, dir: 'down', walk: focus === id ? ui.t * 8 : 0, act: 0 }); });
        if (n === 1) { keyRow(c, ['W', 'A', 'S', 'D'], 'or', ['↑', '←', '↓', '→'], 0, 110); txt(c, 'One chef. Every key works. No excuses.', 0, 160, 24, { body: true, max: 470 }); }
        else { keyRow(c, ['W', 'A', 'S', 'D'], null, null, -120, 110); keyRow(c, ['↑', '←', '↓', '→'], null, null, 120, 110); txt(c, 'Same kitchen. Blame available.', 0, 160, 24, { body: true, max: 470 }); }
      });
    });
    const cur = diff(); DIFFS.forEach((d, i) => { // STORY first, then easiest to hardest
      const x = 215 + i * 390, id = 'd_' + d.id, on = cur === d, s = hit(id, x - 185, 566, 370, 196, { fn: () => setDiff(d.id) });
      at(c, x, 664, 0, backOut((ui.age - 0.25 - i * 0.06) / 0.3) * (1 + s.f * 0.03) * (on ? 1 : 0.96), () => {
        if (focus === id) rr(c, -196, -109, 392, 218, 34, C.yellow); panel(c, -185, -98, 370, 196, on ? d.col : '#77648a', { r: 28 });
        txt(c, d.name, 0, -56, 44, { max: 260 }); txt(c, d.tag, 0, -12, 26, { body: true, fill: on ? '#fff' : '#ffe9a8', max: 340 }); para(c, d.desc, 0, 43, 23, 336, { fill: '#fff', lines: 2, middle: true });
        if (on) { c.save(); c.translate(-30, 0); c.beginPath(); c.arc(184, -76, 24, 0, TAU); c.fillStyle = C.lime; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(173, -76); c.lineTo(182, -67); c.lineTo(196, -86); c.stroke(); c.restore(); }
      });
    });
    button(c, 'back', 'BACK', 800, 836, 220, 68, C.purple, { fn: BACK.players });
  };
  function keyRow(c, a, mid, b, x, y) { const n = a.length + (b ? b.length + 1 : 0), w = 50; let q = x - ((n - 1) * w) / 2; for (const k of a) { keycap(c, k, q, y, 42); q += w; } if (b) { txt(c, mid, q, y, 20, { body: true }); q += w; for (const k of b) { keycap(c, k, q, y, 42); q += w; } } }

  const thumb = (c, i, w, h) => cached(c, 'th' + i + w, w, h, (g) => { g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 14); g.clip(); g.scale(w / 1600, w / 1600); MAX.drawBackdrop(g, WORLDS[i].id, 2); g.translate(160, 260); MAX.drawFloor(g, WORLDS[i].id); g.restore(); });
  SCREENS.map = (c) => {
    const P = MAX.progress, nx = P.next(), d = ui.data; if (!d.sel) d.sel = { w: nx.world, s: nx.shift }; rays(c, WORLDS[d.sel.w].a, WORLDS[d.sel.w].b, 800, 420); heading(c, 'PICK A KITCHEN');
    diffButton(c, 190, 74, 320, 96);
    const cr = P.crownCount(); if (cr) { icon(c, 'crown', 1270, 70, 52); txt(c, cr, 1304, 70, 34, { align: 'left', max: 60 }); } star(c, 1440, 70, 28, C.yellow); txt(c, P.total() + '/45', 1480, 70, 36, { align: 'left', max: 110 });
    c.beginPath(); for (let i = 0; i < 5; i++) { const x = 168 + i * 316, y = i % 2 ? 420 : 350; i ? c.bezierCurveTo(x - 158, i % 2 ? 350 : 420, x - 158, y, x, y) : c.moveTo(x, y); } c.setLineDash([26, 20]); c.lineWidth = 18; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.setLineDash([]);
    WORLDS.forEach((w, i) => {
      const x = 168 + i * 316, y = i % 2 ? 420 : 350, open = P.unlocked(i, 0), k = backOut((ui.age - i * 0.06) / 0.35), act = d.sel.w === i;
      at(c, x, y, (i % 2 ? 1 : -1) * 0.018, k * (act ? 1.03 : 1), () => {
        panel(c, -145, -190, 290, 390, open ? w.a : '#8d7b99', { r: 26, drop: 12 }); c.save(); c.translate(-129, -174); if (!open) c.globalAlpha = 0.35; thumb(c, i, 258, 145); c.restore();
        if (!open) { icon(c, 'lock', 0, -100, 92); }
        txt(c, i + 1 + '. ' + w.name, 0, -2, 27, { max: 258 }); if (!open) para(c, 'Beat the world ' + i + ' boss to unlock', 0, 92, 22, 230, { fill: '#fff', middle: true });
      });
      if (open) for (let s = 0; s < 3; s++) {
        const ok = P.unlocked(i, s), sx = x - 88 + s * 88, sy = y + 70, id = 'n' + i + s, n = P.stars(i, s), f = hit(id, sx - 40, sy - 42, 80, 124, { first: i === nx.world && s === nx.shift, disabled: !ok, fn: () => play({ world: i, shift: s }) });
        if (focus === id) d.sel = { w: i, s }; at(c, sx, sy, 0, k * (1 + f.f * 0.16), () => {
          c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fillStyle = !ok ? '#a394ad' : focus === id ? C.yellow : s === 2 ? C.red : C.cream; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
          if (!ok) icon(c, 'lock', 0, 0, 44); else if (s === 2) icon(c, 'skull', 0, 0, 50); else txt(c, s + 1, 0, 0, 40);
          if (P.crown(i, s)) icon(c, 'crown', 0, -46, 44);
          for (let q = 0; q < 3; q++) star(c, (q - 1) * 25, 60 - (q === 1 ? -4 : 0), 12, q < n ? C.yellow : 'rgba(43,16,48,.45)', 4);
        });
      }
    });
    const q = d.sel, rs = recipesOf(WORLDS[q.w].id), best = P.best(q.w, q.s);
    panel(c, 60, 664, 1040, 196, C.cream, { r: 28 }); txt(c, q.s === 2 ? 'BOSS: ' + ((MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[WORLDS[q.w].id] || {}).name || '???') : wname(q.w) + ' - Shift ' + (q.s + 1), 92, 706, 36, { align: 'left', max: 640, fill: C.yellow });
    txt(c, best ? 'Best ' + best.toLocaleString() : 'Not cleared yet', 1070, 706, 26, { align: 'right', max: 300 }); rs.slice(0, 6).forEach((r, i) => { const x = 150 + i * 165; if (MAX.save.get('cook')[r.id]) dish(c, r.id, x, 790, 110); else shadowDish(c, r.id, x, 790, 110); });
    const run = MAX.save.get('run').upgrades; panel(c, 1130, 664, 410, 110, C.purple, { r: 24 }); if (run.length) [...new Set(run)].slice(0, 7).forEach((id, i) => MAX.UPGRADES[id] && icon(c, MAX.UPGRADES[id].icon, 1172 + i * 54, 734, 44)); else txt(c, 'Clear shifts to earn upgrades', 1335, 734, 23, { body: true, fill: '#fff', max: 370 });
    txt(c, 'YOUR UPGRADES', 1335, 692, 22, { max: 360, fill: C.yellow });
    button(c, 'back', 'BACK', 1220, 826, 180, 66, C.pink, { fn: BACK.map }); button(c, 'newrun', d.sure ? 'SURE?' : 'FRESH RUN', 1440, 826, 220, 66, C.orange, { disabled: !run.length, fn: () => { if (!d.sure) { d.sure = 1; return; } d.sure = 0; P.newRun(); toast('FRESH RUN', 'Stars kept, upgrades reset'); } }); if (focus !== 'newrun') d.sure = 0;
  };
  SCREENS.endless = (c) => {
    rays(c, '#3a1a5e', '#4b2478', 800, 460); heading(c, 'ENDLESS SHIFT'); const d = ui.data, L = MAX.progress.endlessWall(diff().id), cosy = diff().id === 'chill' || diff().id === 'story'; if (d.w == null) d.w = 0;
    panel(c, 70, 160, 700, 620, C.cream, { r: 30 }); txt(c, cosy ? 'COZY HALL OF FLAME' : 'HALL OF FLAME', 420, 212, 44, { fill: C.orange, max: 620 });
    for (let i = 0; i < 10; i++) { const y = 272 + i * 49, e = L[i]; if (i % 2 === 0) rr(c, 94, y - 23, 652, 46, 10, 'rgba(255,138,31,.17)'); txt(c, i + 1, 130, y, 28, { fill: i < 3 ? C.yellow : '#fff' }); if (!e) { txt(c, '---', 190, y, 26, { align: 'left', fill: '#d9c7b0', lw: 0 }); continue; } txt(c, e.name, 180, y, 30, { align: 'left', fill: C.pink }); txt(c, 'wave ' + (e.wave || 1), 420, y, 22, { body: true }); txt(c, (e.players || 1) + 'P' + (e.difficulty ? ' ' + e.difficulty : ''), 528, y, 22, { body: true, max: 100 }); txt(c, e.score.toLocaleString(), 728, y, 30, { align: 'right', max: 170 }); }
    panel(c, 830, 160, 700, 400, WORLDS[d.w].a, { r: 30 }); c.save(); c.translate(860, 190); thumb(c, d.w, 640, 280); c.restore(); txt(c, wname(d.w), 1180, 514, 42, { max: 450 });
    const open = [0, 1, 2, 3, 4].filter((i) => MAX.progress.unlocked(i, 0)), mv = (k) => { d.w = open[(open.indexOf(d.w) + k + open.length) % open.length]; };
    button(c, 'wl', '<', 896, 514, 70, 64, C.yellow, { fn: () => mv(-1) }); button(c, 'wr', '>', 1464, 514, 70, 64, C.yellow, { fn: () => mv(1) });
    para(c, diff().id === 'chill' || diff().id === 'story' ? 'It only gets busier, and nobody walks out. Close up when you like: pause, then CLOSE UP.' : 'Three hearts. It only gets busier. Last until the kitchen wins.', 1180, 604, 26, 640, { fill: '#fff', lines: 2 });
    button(c, 'start', 'START', 1260, 742, 420, 110, C.pink, { first: true, size: 54, fn: () => play({ world: d.w, shift: 1, endless: true }) }); button(c, 'back', 'BACK', 930, 742, 180, 76, C.purple, { fn: BACK.endless });
  };
  // Shared by how-to and settings: P1, P2 and pad bindings as the engine reads them.
  const CONTROLS = [['Move', ['W', 'A', 'S', 'D'], ['↑', '←', '↓', '→'], 'L'], ['Grab / hold to throw', ['SPACE'], ['ENTER'], 'A'], ['Chop / spray', ['E'], ['/'], 'X'], ['Dash', ['L SHIFT'], ['R SHIFT'], 'B'], ['MAX MODE', ['Q'], ['.'], 'Y']];
  SCREENS.howto = (c) => {
    if (!under()) rays(c, '#3fa52a', '#4fb838', 800, 460); heading(c, 'HOW TO PLAY');
    const F = [['GRAB', 'potato.raw', null], ['CHOP', 'potato.chopped', 'chopped'], ['COOK', 'potato.chopped.fryer', 'fryer'], ['PLATE', null, null], ['SERVE', null, null]];
    F.forEach(([n, f, ic], i) => { const x = 172 + i * 314; at(c, x, 222, (i % 2 ? 1 : -1) * 0.02, backOut((ui.age - i * 0.07) / 0.35), () => { panel(c, -126, -84, 252, 172, C.cream); if (f) food(c, f, 0, -18, 108); else if (i === 3) dish(c, 'cheesefries', 0, -18, 118); else { MAX.save && at(c, -44, 42, 0, 0.95, () => MAX.drawCustomer(c, Object.keys(art.customer)[0] || 'x', { t: ui.t, mood: 1, eat: 0 })); txt(c, '+50', 56, -22, 38, { fill: C.yellow }); } if (ic) icon(c, ic, 86, -44, 54); txt(c, i + 1 + '. ' + n, 0, 60, 32, { fill: C.yellow, max: 230 }); }); if (i < 4) txt(c, '>', x + 157, 222, 44); });
    panel(c, 46, 336, 1508, 152, '#4a1c5c'); txt(c, 'THE LATER YOU PULL IT, THE MORE IT SCORES', 800, 370, 30, { fill: C.yellow, max: 1400 });
    const seg = [['COOKING', 360, '#8a7598', ''], ['GOOD', 320, '#63c93c', 'x1'], ['PERFECT', 290, '#ffc21f', 'x1.5'], ['MAX!!!', 220, C.pink, 'x2.25'], ['ON FIRE', 230, '#ff5a1f', 'oops']]; let sx = 90; for (const [n, w, col, m] of seg) { rr(c, sx, 402, w - 6, 62, 10, col, 4); txt(c, n + (m ? '  ' + m : ''), sx + w / 2 - 3, 433, 27, { max: w - 26 }); sx += w; }
    const mk = 90 + ((ui.t * 0.16) % 1) * 1414; c.beginPath(); c.moveTo(mk - 14, 388); c.lineTo(mk + 14, 388); c.lineTo(mk, 410); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    panel(c, 46, 512, 1010, 356, C.cream); ['PLAYER 1', 'PLAYER 2', 'GAMEPAD'].forEach((h, i) => txt(c, h, [480, 740, 950][i], 548, 24, { fill: [C.cyan, C.pink, C.lime][i], max: 190 }));
    CONTROLS.forEach(([n, a, b, p], i) => { const y = 602 + i * 55; txt(c, n, 80, y, 23, { body: true, align: 'left', max: 270 }); keyList(c, a, 480, y); keyList(c, b, 740, y); if (p === 'L') txt(c, 'Stick / D-pad', 950, y, 20, { body: true, max: 180 }); else padCap(c, p, 950, y, 21); });
    panel(c, 1084, 512, 470, 252, C.pink); ['Solo? Both key sets drive your chef.', 'Throw food to a station or a friend.', 'Plate thrown at the pass: TRICK SHOT!', 'No mistakes? The combo keeps growing.', 'Esc or P pauses. M mutes.'].forEach((s, i) => txt(c, s, 1110, 546 + i * 46, 21, { body: true, align: 'left', fill: '#fff', max: 424 }));
    button(c, 'back', 'GOT IT', 1319, 826, 300, 78, C.orange, { first: true, fn: pop });
  };
  function keyList(c, ks, x, y) { const w = ks.length > 1 ? 47 : 0; ks.forEach((k, i) => keycap(c, k, x + (i - (ks.length - 1) / 2) * w, y, 40)); }
  SCREENS.cookbook = (c) => {
    if (!under()) rays(c, '#1c8fc0', '#2aa3d6', 420, 480); const d = ui.data, cook = MAX.save.get('cook'), all = Object.values(MAX.RECIPES || {}), got = all.filter((r) => cook[r.id]).length; heading(c, 'COOKBOOK'); txt(c, got + ' / ' + all.length + ' DISHES', 1400, 74, 30, { max: 300 });
    WORLDS.forEach((w, i) => {
      const y = 216 + i * 126; panel(c, 40, y - 56, 806, 114, w.a, { r: 20, drop: 5 });
      recipesOf(w.id).forEach((r, j) => { const x = 108 + j * 134, id = 'r_' + r.id, s = hit(id, x - 62, y - 54, 124, 110, { first: d.sel ? d.sel === r.id : !i && !j, fn() {} }); if (focus === id) d.sel = r.id; at(c, x, y, 0, 1 + s.f * 0.12, () => { if (d.sel === r.id) { c.beginPath(); c.arc(0, 0, 53, 0, TAU); c.fillStyle = C.yellow; c.fill(); } if (cook[r.id]) dish(c, r.id, 0, 0, 100); else shadowDish(c, r.id, 0, 0, 96); if (r.legendary) star(c, 40, -34, 13, C.yellow); }); });
    });
    const r = recipe(d.sel) || all[0]; if (!r) return; const on = !!cook[r.id]; panel(c, 880, 150, 680, 716, C.cream, { r: 30 });
    if (on) dish(c, r.id, 1020, 290, 230); else shadowDish(c, r.id, 1020, 290, 220);
    para(c, on ? r.name : '???', 1345, 228, 40, 380, { body: false, fill: C.yellow, lines: 2, lh: 1.1 }); txt(c, wname(WORLDS.findIndex((w) => w.id === r.world)), 1345, 318, 22, { body: true, max: 380 }); txt(c, r.price + ' coins' + (r.legendary ? ', boss only' : ''), 1345, 350, 22, { body: true, max: 380 }); if (on) txt(c, 'Served ' + cook[r.id] + ' time' + (cook[r.id] > 1 ? 's' : ''), 1345, 382, 22, { body: true, max: 380 });
    if (!on) { para(c, r.legendary ? 'A legendary dish. Only a boss will order it.' : 'Serve it once to unlock the recipe.', 1220, 540, 30, 540, { middle: true }); }
    else {
      const rh = Math.min(78, 264 / r.parts.length), y0 = 552 - ((r.parts.length - 1) * rh) / 2; r.parts.forEach((p, i) => { const y = y0 + i * rh, ing = p.split('.')[0], I = (MAX.INGREDIENTS || {})[ing]; food(c, ing + '.raw', 946, y, rh * 0.92); const st = steps(p); let x = 1150; txt(c, (I && I.name) || ing, 980, y, 22, { body: true, align: 'left', max: 140 }); if (!st.length) txt(c, 'straight on the plate', x - 16, y, 20, { body: true, align: 'left', fill: '#8b7494' }); for (const s of st) { icon(c, s, x, y, rh * 0.74); txt(c, STEP_VERB[s], x + 30, y, 20, { body: true, align: 'left', max: 80 }); x += 138; } if (st.length) { txt(c, '=', 1432, y, 34); food(c, p, 1496, y, rh * 0.92); } });
      para(c, '"' + r.blurb + '"', 1220, 722, 24, 620, { lines: 1, fill: C.pink }); const f = MAX.save.get('facts')[r.id]; rr(c, 904, 750, 632, 96, 14, f ? '#ffe08a' : '#d9cbe2'); if (f) para(c, 'TRUE STORY: ' + r.fact, 1220, 798, 20, 600, { middle: true, lines: 3 }); else { icon(c, 'lock', 948, 798, 50); para(c, 'SECRET FACT: serve this with every cooked part at MAX to reveal it.', 1244, 798, 20, 530, { middle: true, lines: 2 }); }
    }
    button(c, 'back', 'BACK', 160, 846, 200, 64, C.pink, { fn: pop });
  };
  SCREENS.draft = (c) => {
    const d = ui.data; rays(c, '#4a1c8c', '#5c28a6', 800, 480); heading(c, 'PICK AN UPGRADE', 'Pick one. It helps in every shift from now on.'); const own = MAX.save.get('run').upgrades; if (!d.cards) { d.cards = MAX.draftUpgrades(own, 3); d.n = 0; }
    d.cards.forEach((u, i) => {
      const x = 800 + (i - 1) * 440, id = 'card' + i, t = ui.age - 0.15 - i * 0.16, flip = clamp(t / 0.45, 0, 1), face = flip > 0.5, s = hit(id, x - 190, 168, 380, 530, { first: i === 1, disabled: flip < 1 || d.picked != null, fn: () => { d.picked = i; d.at = ui.age; MAX.progress.addUpgrade(u.id); MAX.fx.burst('confetti', x, 420, { n: 70, power: 1.4 }); MAX.fx.burst('stars', x, 420, { n: 30, power: 1.5 }); sfx('stamp'); } });
      if (t > 0 && d.n === i) { d.n++; sfx('card'); } let sc = 1 + s.f * 0.05, dy = (1 - easeOut(t / 0.35)) * 700; if (d.picked != null) { const q = (ui.age - d.at) * 2.2; if (d.picked === i) sc += 0.12 * backOut(q * 2); else dy += q * q * 900; }
      c.save(); c.translate(x, 433 + dy + (reduced() ? 0 : Math.sin(ui.t * 2 + i) * 5)); c.rotate((i - 1) * 0.03); c.scale(Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))) * sc, sc);
      const col = RARITY[u.rarity]; panel(c, -190, -265, 380, 530, face ? C.cream : C.pink, { r: 32, drop: 16 });
      if (!face) txt(c, 'MAX', 0, 0, 110, { fill: C.yellow }); else { c.beginPath(); c.roundRect(-182, -257, 364, 210, [24, 24, 0, 0]); c.fillStyle = col; c.fill(); c.save(); c.translate(0, -152); c.rotate(reduced() ? 0 : ui.t * 0.4); MAX.fx.starPath(c, 92, 12, 0.8); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.restore(); icon(c, u.icon, 0, -152, 124); txt(c, u.rarity.toUpperCase(), 0, -54, 24, { fill: C.yellow }); txt(c, u.name, 0, 4, 38, { max: 344 }); const quip = MAX.QUIPS && MAX.QUIPS[u.id]; if (quip) { para(c, u.desc, 0, 78, 23, 330, { middle: true, lines: 3 }); para(c, quip, 0, 140, 19, 320, { middle: true, lines: 2, fill: C.pink }); } else para(c, u.desc, 0, 90, 25, 330, { middle: true, lines: 5 }); /* MAX-029: the joke under the rules (src/content/flavor.js) */ const n = MAX.countUpgrade(own, u.id) - (d.picked === i ? 1 : 0); txt(c, n > 0 ? 'STACKS! You have ' + n : ((MAX.UPGRADE_TAGS && MAX.UPGRADE_TAGS[u.tag]) || u.tag).toUpperCase(), 0, 176, 21, { max: 330, fill: n > 0 ? C.lime : '#fff' }); if (!d.picked && d.picked !== 0) keycap(c, String(i + 1), 0, 219, 40, { fill: C.yellow }); }
      c.restore();
    });
    const ids = [...new Set(own)]; if (ids.length) { txt(c, 'YOUR UPGRADES', 800, 760, 24); ids.slice(0, 18).forEach((id, i) => MAX.UPGRADES[id] && icon(c, MAX.UPGRADES[id].icon, 800 + (i - (Math.min(18, ids.length) - 1) / 2) * 64, 816, 52)); }
    if (d.picked != null && ui.age - d.at > 1 && !wipe && !d.left) { d.left = true; if (d.then) d.then(); else go('map'); } // then the next shift (MAX-120)
  };
  const tallyEnd = () => (ui.data.endless ? 1.6 : ui.data.starsN ? 3.6 : 1.1); // nothing to count up? Straight to the buttons
  SCREENS.results = (c) => {
    const d = ui.data, t = ui.age, w = WORLDS[d.world || 0]; rays(c, w.a, w.b, 800, 450); if (d.endless) { endlessResults(c, d, t); return; }
    const win = d.starsN > 0, goal = Math.round(d.score * easeOut((t - (win ? 0.5 : 0.1)) / (win ? 1.5 : 0.8))); if (t > 0.5 && t < 2 && Math.floor(t * 16) !== d.ct) { d.ct = Math.floor(t * 16); sfx('count'); }
    // newspaper spins in
    const k = easeOut(t / 0.55); at(c, 440, 430, -0.04 + (reduced() ? 0 : (1 - k) * -7), Math.max(0.01, k), () => {
      rr(c, -344 + 10, -370 + 14, 688, 740, 4, 'rgba(30,8,36,.45)'); rr(c, -344, -370, 688, 740, 4, '#f6eeda', 5); txt(c, 'THE DAILY GRILL', 0, -318, 54, { fill: OUT, lw: 0, max: 630 }); c.fillStyle = OUT; c.fillRect(-316, -282, 632, 4); c.fillRect(-316, -248, 632, 4); txt(c, 'HOT OFF THE GRILL', -310, -265, 17, { body: true, align: 'left' }); txt(c, 'PRICE: ONE FRY', 310, -265, 17, { body: true, align: 'right' });
      para(c, d.head, 0, -170, 38, 610, { body: false, fill: OUT, lw: 0, lines: 3, middle: true, lh: 1.1 });
      c.save(); c.translate(-310, -96); thumb(c, d.world, 620, 290); c.restore(); rr(c, -310, -96, 620, 290, 14, null, 4); for (let i = 0, n = d.players || 2; i < n; i++) at(c, n === 1 ? 0 : i ? 110 : -110, 180, 0, 1.75, () => { const h = MAX.game.chefs && MAX.game.chefs[i], k = h && h.cook != null ? h.cook : i; MAX.drawChef(c, k, { t: ui.t + i, id: k, dir: 'down', walk: 0, act: 0, sad: !win, max: d.starsN === 3 }); });
      c.fillStyle = 'rgba(43,16,48,.28)'; for (let i = 0; i < 4; i++) { c.fillRect(-310, 216 + i * 18, 296, 8); c.fillRect(14, 216 + i * 18, i === 3 ? 180 : 296, 8); }
      if (d.rankName) at(c, 0, 318, 0.02, 1, () => { rr(c, -250, -30, 500, 60, 12, win ? C.yellow : C.grey, 5); txt(c, 'RANK: ' + d.rankName, 0, 0, 28, { max: 470 }); });
    });
    panel(c, 850, 60, 700, 660, C.cream, { r: 34, drop: 14 }); txt(c, !win ? (d.boss ? 'STILL HUNGRY!' : 'SO CLOSE!') : d.boss ? 'BOSS FED!' : ['', 'SHIFT CLEARED', 'GREAT SHIFT!', 'MAX SHIFT!!!'][d.starsN], 1200, 118, 52, { fill: win ? C.lime : C.orange, max: d.crown ? 480 : 640 });
    for (let i = 0; i < 3; i++) { const st = 2.1 + i * 0.4, x = 1200 + (i - 1) * 180, y = 244 - (i === 1 ? 14 : 0), got = i < d.starsN, q = (t - st) / 0.22; star(c, x, y, 66, '#d9c7b0', 12); if (got && q > 0) { at(c, x, y, 0, Math.max(1, 3 - 2 * q), () => star(c, 0, 0, 70, C.yellow, 14)); if (q >= 1 && !(d.hit >= i + 1)) { d.hit = i + 1; MAX.fx.burst('stars', x, y, { n: 22, power: 1.4 }); MAX.fx.wave(x, y, { r: 170 }); sfx('star', { n: i }); MAX.emit('star', { n: i + 1, x, y }); } } if (d.goals[i]) txt(c, d.goals[i].toLocaleString(), x, y + 92, 22, { body: true }); }
    txt(c, goal.toLocaleString(), 1200, 414, 92, { fill: C.yellow, max: 600 }); if (d.newBest && t > 2) at(c, 1455, 436, 0.14, backOut((t - 2) / 0.25), () => { rr(c, -78, -24, 156, 48, 12, C.pink, 5); txt(c, 'NEW BEST', 0, 0, 24, { max: 140 }); });
    if (d.crown && t > 3.3) at(c, 1200, 148 - 40, 0, backOut((t - 3.3) / 0.3), () => { icon(c, 'crown', -282, 8, 70); icon(c, 'crown', 282, 8, 70); });
    statRows(c, d.stats, 900, 496, t - (win ? 2.2 : 0.3));
    if (d.mercy && t > 0.9) { const n = ((MAX.FLAVOR && MAX.FLAVOR.bosses && MAX.FLAVOR.bosses[w.id]) || {}).name || 'The boss'; at(c, 1200, 714, -0.015, backOut((t - 0.9) / 0.3), () => { rr(c, -330, -25, 660, 50, 14, C.lime, 5); txt(c, n + ' is filling up! Appetite -' + d.mercy + '% next time', 0, 1, 23, { body: true, max: 630 }); }); }
    const ready = t > tallyEnd() - 0.3, next = d.shift < 2 ? { world: d.world, shift: d.shift + 1 } : d.world < 4 ? { world: d.world + 1, shift: 0 } : null;
    if (ready && win) { button(c, 'next', d.draft ? 'CONTINUE' : next ? 'NEXT SHIFT' : 'MAP', 1384, 806, 350, 100, C.pink, { first: true, delay: tallyEnd() - 0.3, fn: onward(d, () => (next ? play(next) : go('map')), next) }); button(c, 'retry', 'RETRY', 1082, 806, 190, 84, C.orange, { sub: 'or press R', fn: onward(d, () => play({ world: d.world, shift: d.shift }, { quick: true })) }); button(c, 'map', 'MAP', 900, 806, 130, 84, C.purple, { fn: onward(d, () => go('map')) }); }
    if (ready && !win) { // two big ways straight back in; CHILL carries on with what the boss has already eaten
      button(c, 'retry', 'RETRY', 1002, 806, 296, 112, C.orange, { first: true, sub: 'Same again, now. Or press R', fn: onward(d, () => play({ world: d.world, shift: d.shift }, { quick: true })) });
      button(c, 'chill', 'TAKE IT EASIER', 1368, 806, 364, 112, DIFFS[1].col, { sub: d.boss ? 'CHILL: the boss stays this full' : 'CHILL: nobody walks out', fn: onward(d, () => { setDiff('chill'); play({ world: d.world, shift: d.shift, bossHp: d.boss ? d.bossHp : 1 }, { quick: true }); }) });
      button(c, 'map', 'MAP', 740, 856, 140, 62, C.purple, { fn: onward(d, () => go('map')) });
    }
    if (ready) diffButton(c, win ? 440 : 400, 850, win ? 380 : 340, 80);
    if (wantR) { wantR = false; onward(d, () => play({ world: d.world, shift: d.shift }, { quick: true }))(); } // R before the tally was done (MAX-048)
  };
  const STAT = [['served', 'Served'], ['bestCombo', 'Best streak'], ['dish_max', 'MAX dishes'], ['dish_perfect', 'Perfect dishes'], ['lost', 'Walked out'], ['burnt', 'Burnt'], ['tricks', 'Trick shots'], ['crits', 'Chop crits']];
  function statRows(c, st, x, y, t) { const used = new Set(), rows = []; for (const [k, l] of STAT) if (typeof st[k] === 'number' && !used.has(l)) { used.add(l); rows.push([l, st[k]]); } rows.slice(0, 8).forEach(([l, v], i) => { const a = clamp((t - i * 0.08) / 0.2, 0, 1); if (!a) return; c.globalAlpha = a; const px = x + (i % 2) * 320, py = y + ((i / 2) | 0) * 52; rr(c, px, py - 22, 290, 44, 12, 'rgba(255,138,31,.2)'); txt(c, l, px + 16, py, 23, { body: true, align: 'left', max: 170 }); txt(c, Math.round(v).toLocaleString(), px + 276, py, 28, { align: 'right', max: 100 }); c.globalAlpha = 1; }); }
  function endlessResults(c, d, t) {
    heading(c, d.rank === 0 ? 'NEW HIGH SCORE!' : 'KITCHEN CLOSED'); panel(c, 350, 170, 900, 500, C.cream, { r: 34, drop: 14 }); txt(c, Math.round(d.score * easeOut(t / 1.2)).toLocaleString(), 800, 270, 120, { fill: C.yellow, max: 800 }); txt(c, 'Wave ' + (d.wave || 1) + (d.rank >= 0 ? ', rank #' + (d.rank + 1) : ''), 800, 366, 30, { body: true });
    if (d.name && !d.saved) { txt(c, 'SIGN THE WALL', 800, 420, 32, { fill: C.pink }); for (let i = 0; i < 3; i++) { const x = 800 + (i - 1) * 130, s = hit('ini' + i, x - 55, 450, 110, 130, { first: i === 0, adjY: (k) => { d.name[i] = String.fromCharCode(65 + ((d.name[i].charCodeAt(0) - 65 + k + 26) % 26)); }, fn: () => { d.slot = Math.min(3, i + 1); focus = i < 2 ? 'ini' + (i + 1) : 'save'; } }); if (focus === 'ini' + i) d.slot = i; at(c, x, 515, 0, 1 + s.f * 0.1, () => { rr(c, -52, -62, 104, 124, 18, focus === 'ini' + i ? C.yellow : '#fff', 6); txt(c, d.name[i], 0, 4, 84, { max: 90 }); }); } txt(c, 'Type it, or up and down to change a letter', 800, 624, 22, { body: true }); button(c, 'save', 'SIGN IT', 800, 770, 320, 96, C.pink, { fn: () => { MAX.progress.addEndless({ name: d.name.join(''), score: d.score, wave: d.wave || 1, players: ui.players, difficulty: d.difficulty }); d.saved = true; go('endless', { w: d.world }); } }); }
    else { statRows(c, d.stats, 495, 440, t - 0.8); button(c, 'again', 'AGAIN', 960, 780, 320, 96, C.pink, { first: true, fn: () => play({ world: d.world, shift: 1, endless: true }) }); button(c, 'done', 'SCORES', 620, 780, 260, 84, C.purple, { fn: () => go('endless', { w: d.world }) }); diffButton(c, 1390, 780, 320, 92); }
  }
  SCREENS.pause = (c) => {
    const g = MAX.game; c.fillStyle = 'rgba(30,8,36,.68)'; c.fillRect(0, 0, W, H); at(c, 520, 120, -0.04, backOut(ui.age / 0.3), () => txt(c, 'PAUSED', 0, 0, 110, { fill: C.yellow, lw: 30 })); const x = 520;
    button(c, 'res', 'RESUME', x, 258, 420, 100, C.pink, { first: true, rot: -0.015, fn: resume }); button(c, 're', 'RESTART', x, 378, 380, 84, C.orange, { rot: 0.015, fn: () => play(ui.last || { world: g.world, shift: g.shift, endless: g.endless }) });
    button(c, 'how', 'HOW TO PLAY', x, 484, 380, 84, '#4fb52f', { rot: -0.01, fn: () => push('howto') }); button(c, 'set', 'SETTINGS', x, 590, 380, 84, C.purple, { rot: 0.01, fn: () => push('settings') }); button(c, 'quit', g.endless ? 'CLOSE UP' : 'QUIT TO MAP', x, 696, 380, 84, C.red, { rot: -0.01, fn: () => { if (!g.endless) { leave('map'); return; } ui.back = []; ui.show(null); MAX.sim.endShift(); } }); // closing an endless kitchen keeps the score
    const harder = MAX.DIFFICULTY && DIFFS.indexOf(diff()) > DIFFS.findIndex((q) => q.id === g.difficulty), same = diff().id === g.difficulty;
    if (diff().id === 'chill' && !g.endless) { const on = MAX.save.get('settings').calm === true, flip = () => { MAX.save.get('settings').calm = !on; MAX.save.commit(); if (MAX.setCalm) MAX.setCalm(!on); }; button(c, 'calm', on ? 'ORDERS WAIT: ON' : 'ORDERS WAIT: OFF', x, 806, 380, 84, on ? '#22b8a0' : C.grey, { rot: 0.01, sub: on ? 'No timers. Speed still tips' : 'CHILL: switch off order timers', adj: flip, fn: flip }); } // MAX-038
    diffButton(c, 1010, 806, 320, 92); button(c, 'arr', arrowsSaved() ? 'ARROWS ON' : 'ARROWS OFF', 1335, 806, 270, 92, arrowsSaved() ? '#4fb52f' : C.grey, { sub: storyMode() ? 'STORY keeps them on' : 'press to switch', adj: () => setArrows(!arrowsSaved()), fn: () => setArrows(!arrowsSaved()) });
    txt(c, same ? 'You are playing ' + diff().name + '. Change it any time.' : harder ? diff().name + ' starts with your next shift' : diff().name + ' starts the moment you resume', 1160, 874, 22, { max: 640, fill: same ? '#fff' : C.yellow });
    panel(c, 850, 190, 620, 540, C.cream, { r: 30 }); txt(c, 'YOUR UPGRADES', 1160, 238, 40, { fill: C.yellow }); const ids = [...new Set(g.upgrades || [])].filter((i) => MAX.UPGRADES[i]); if (!ids.length) para(c, 'Nothing yet. Clear a shift to pick your first upgrade.', 1160, 460, 28, 480, { middle: true });
    const two = ids.length > 7, rh = two ? 62 : 66; ids.slice(0, 14).forEach((id, i) => { const u = MAX.UPGRADES[id], col = two ? (i / 7) | 0 : 0, y = 298 + (i % 7) * rh, px = 876 + col * 295, n = MAX.countUpgrade(g.upgrades, id); icon(c, u.icon, px + 28, y, 46); txt(c, u.name + (n > 1 ? ' x' + n : ''), px + 60, two ? y : y - 13, 24, { body: true, align: 'left', max: two ? 220 : 480 }); if (!two) txt(c, u.desc, px + 60, y + 15, 20, { body: true, align: 'left', max: 490, fill: '#7a6284' }); });
  };
  SCREENS.settings = (c) => {
    if (!under()) rays(c, '#5a2b9c', '#6a38b0', 800, 460); heading(c, 'SETTINGS'); const s = MAX.save.get('settings'), d = ui.data; panel(c, 330, 150, 940, 614, C.cream, { r: 34, drop: 14 });
    const town = !!(MAX.overworld && MAX.overworld.can3d && MAX.overworld.can3d()), RH = town ? 44 : 50, Y = (i) => (town ? 178 + i * 45 : 180 + i * 50); // MAX-146: a ninth row (Town) packs them a little tighter
    const commit = () => { MAX.save.commit(); applySettings(); }, slider = (id, label, y, key, first) => { const x0 = 700, w = 420, v = s[key], set = (n) => { s[key] = clamp(Math.round(n * 20) / 20, 0, 1); commit(); }, sp = hit(id, 360, y - RH / 2, 880, RH, { first, adj: (k) => set(s[key] + k * 0.1), drag: (x) => set((x - x0) / w) }), on = focus === id; if (on) rr(c, 352, y - RH / 2, 896, RH, 20, '#ffe08a'); txt(c, label, 384, y, 30, { body: true, align: 'left', max: 290 }); rr(c, x0, y - 12, w, 24, 12, '#d9c7b0', 4); if (v > 0.02) rr(c, x0, y - 12, w * v, 24, 12, C.pink, 4); c.beginPath(); c.arc(x0 + w * v, y, 22 + sp.f * 4, 0, TAU); c.fillStyle = C.yellow; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); txt(c, Math.round(v * 100), 1194, y, 26, { body: true }); };
    const toggle = (id, label, y, get, set, says) => { const sp = hit(id, 360, y - RH / 2, 880, RH, { fn: () => { set(!get()); commit(); }, adj: () => { set(!get()); commit(); } }), v = get(), ph = town ? 40 : 44; if (focus === id) rr(c, 352, y - RH / 2, 896, RH, 20, '#ffe08a'); txt(c, label, 384, y, 30, { body: true, align: 'left', max: 400 }); rr(c, 1012, y - ph / 2, 106, ph, ph / 2, v ? C.lime : '#c9b7a0', 5); c.beginPath(); c.arc(v ? 1095 : 1035, y, ph / 2 - 4 + sp.f * 3, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke(); txt(c, says ? says(v) : v ? 'ON' : 'OFF', 1194, y, 26, { body: true }); };
    slider('mus', 'Music', Y(0), 'music', true); slider('sfx', 'Sound effects', Y(1), 'sfx'); slider('shk', 'Screen shake', Y(2), 'shake'); toggle('mut', 'Mute everything', Y(3), () => !!s.mute, (v) => (s.mute = v)); toggle('red', 'Reduced motion and flashes', Y(4), () => reduced(), (v) => (s.reduced = v)); toggle('arr', 'Help arrows', Y(5), arrowsSaved, setArrows); toggle('brk', 'Friends and bosses talk', Y(6), chatterOn, (v) => (s.barks = v)); toggle('enc', 'Encora in the kitchen', Y(7), () => s.encora !== false, (v) => (s.encora = v));
    if (town) { const TOWN = ['paper', 'chase', '2d'], cur = s.town === '2d' || s.town === 'chase' ? s.town : 'paper'; toggle('town', 'Town', Y(8), () => cur !== '2d', () => (s.town = TOWN[(TOWN.indexOf(cur) + 1) % 3]), () => ({ paper: 'PAPER', chase: 'CHASE', '2d': '2D' })[cur]); } // MAX-146, MAX-153: first person, the camera behind Max, or flat. Only where the 3D town can draw at all
    const cy = SCREENS.chefs ? 642 : 610, ry = SCREENS.chefs ? 714 : 694; // MAX-085: a row for the chef picker. RESET stays well inside the panel
    if (SCREENS.chefs) { const y = town ? Y(9) : 580, names = MAX.chefPick.ids().slice(0, ui.players === 2 ? 2 : 1).map((k) => MAX.CHEFS[k].name).join(' + '), sp = hit('chefs', 360, y - RH / 2, 880, RH, { fn: () => push('chefs') }); if (focus === 'chefs') rr(c, 352, y - RH / 2, 896, RH, 20, '#ffe08a'); txt(c, ui.players === 2 ? 'Chefs' : 'Chef', 384, y, 30, { body: true, align: 'left', max: 290 }); rr(c, 790, y - 21 - sp.f * 2, 400, 42, 21, '#2fb5a6', 4); txt(c, names + '  >', 990, y - sp.f * 2, 24, { max: 370 }); }
    txt(c, 'Difficulty', 384, cy, 30, { body: true, align: 'left', max: 290 }); diffButton(c, 990, cy, 400, SCREENS.chefs ? 58 : 72, under() ? { sub: 'see the pause menu for when it starts' } : null);
    if (focus !== 'reset') d.sure = 0; button(c, 'reset', d.sure ? 'REALLY ERASE PROGRESS?' : 'RESET PROGRESS', 800, ry, d.sure ? 600 : 340, SCREENS.chefs ? 48 : 60, d.sure ? C.red : C.orange, { disabled: under(), fn: () => { if (!d.sure) { d.sure = 1; return; } d.sure = 0; MAX.save.reset(); toast('PROGRESS ERASED', 'Fresh apron, fresh start. Settings kept'); } });
    button(c, 'back', 'DONE', 800, 822, 280, 84, C.pink, { fn: pop });
  };
  /** What splash.js, vn.js and story.js draw with. */
  ui.kit = { tallyEnd, KEYS_OF, logo, W, H, TAU, OUT, C, WORLDS, SCREENS, BACK, diffButton, LOUD, BODY, clamp, lerp, backOut, easeOut, pick, reduced, sfx, beat, measure, txt, wrap, para, rr, panel, at, star, keycap, padCap, cached, icon, food, dish, rays, heading, button, hit, thumb, push, pop, go, play, toast, bot, rawBoss, tickets, focus: () => focus, mouse: () => mouse, wiping: () => !!wipe };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', wire); else wire();
})();

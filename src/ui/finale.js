// THE FINALE (MAX-179): beating the last boss used to fall through to the upgrade draft and the map. Now the ending the road earned plays,
// then the credits roll (MAX.CREDITS, src/content/credits.js) to the band's song, then THE END card says what is open now, then the title
// (or the town, when the reunion concert is waiting there). Owner: lead writer.
// The first time through, the credits cannot be skipped, only hurried (hold SPACE, ENTER or a click). After that ESC or SKIP leaves.
// ENDINGS has a CREDITS button to watch them again.
//   MAX.finale.open(then)   credits, THE END, then then() (default: the title or the town)
//   MAX.finale.seen()       true once the credits have rolled to the end once
const MAX = window.MAX, { ui, vn, story } = MAX, K = ui.kit, { W, H, OUT, C, SCREENS, BACK, KEYS_OF, txt, para, rr, at, button, clamp, backOut, reduced } = K;
const CR = MAX.CREDITS;
const SPEED = 165; // px a second; the roll is about 80 s at this pace
const book = () => story.book();
const seen = () => !!book().seen.credits;

// ---- the roll, laid out once ---------------------------------------------------------------------------------
const nameOf = (who) => { const k = vn.castOf(who); return (k.name || who).replace(/^\w/, (s) => s.toUpperCase()); };
let ROLL = null;
function layout() {
  const items = []; let y = 0; const add = (h, draw) => { items.push({ y, h, draw }); y += h; };
  add(560, logo);
  CR.blocks.forEach((b, bi) => {
    add(130, (c, x, yy) => txt(c, b.head, x, yy + 60, 58, { fill: C.yellow, lw: 14, max: 1300 }));
    let cast = [];
    const flush = () => { if (!cast.length) return; const row = cast; cast = []; add(330, (c, x, yy) => castRow(c, row, x, yy)); };
    for (const r of b.rows) {
      if (r.cast) { cast.push(r); if (cast.length === 7) flush(); continue; }
      flush();
      if (r.say) add(76, (c, x, yy) => txt(c, r.say, x, yy + 36, 40, { fill: '#fff', lw: 10, max: 1400 }));
      else if (r.length === 3) add(112, (c, x, yy) => worker(c, r, x, yy));
      else add(r[0] ? 104 : 66, (c, x, yy) => credit(c, r, x, yy));
    }
    flush();
    if (bi === 1 && CR.numbers) add(380, numbers); // the studio's numbers, right after the studio
    add(90, () => {});
  });
  add(520, theBox);
  ROLL = { items, total: y };
}
function logo(c, x, y) {
  at(c, x, y + 250, -0.03, 1, () => { txt(c, 'MAX', 0, -70, 170, { fill: C.yellow, lw: 30 }); txt(c, 'COOKING', 0, 80, 130, { fill: C.pink, lw: 26 }); });
  txt(c, 'THE CREDITS', x, y + 470, 34, { fill: '#cdb8e0', lw: 0 });
}
function credit(c, r, x, y) {
  if (r[0]) txt(c, r[0], x, y + 24, 26, { fill: C.cyan, lw: 7, max: 1300 });
  txt(c, r[1], x, y + (r[0] ? 68 : 32), 42, { fill: '#fff', lw: 10, max: 1400 });
}
function worker(c, r, x, y) {
  txt(c, r[1], x, y + 30, 38, { fill: '#fff', lw: 10, max: 1400 });
  para(c, r[2], x, y + 74, 24, 1240, { fill: '#e8d8f6', lines: 2 });
}
function castRow(c, row, x, y) {
  const t = reduced() ? 0 : ui.t, gap = Math.min(220, 1480 / row.length);
  row.forEach((r, i) => {
    const px = x + (i - (row.length - 1) / 2) * gap, feet = y + 250, hop = reduced() ? 0 : Math.abs(Math.sin(t * 3 + i * 0.9)) * 8;
    c.save(); c.beginPath(); c.ellipse(px, feet + 4, 70, 14, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); c.restore();
    c.save(); c.translate(px, feet - hop);
    try { // full-body figures first (mood 1 is happy there); the stage portrait for anybody without one
      if (MAX.drawFigure && MAX.art.figure && MAX.art.figure[r.cast]) { c.scale(1.8, 1.8); MAX.drawFigure(c, r.cast, { t, mood: 1, look: r.look }); }
      else { c.scale(0.44, 0.44); vn.person(c, r.cast, { t, mood: 'happy', talk: 0, look: r.look }); }
    } catch (e) { /* one missing drawing never stops the roll */ }
    c.restore();
    txt(c, nameOf(r.cast).toUpperCase(), px, feet + 36, 26, { fill: '#fff', stroke: vn.castOf(r.cast).color || OUT, max: gap - 12, lw: 8 });
    txt(c, r.line, px, feet + 66, 19, { body: true, fill: '#fff', max: gap - 10 });
  });
}
function numbers(c, x, y) {
  const n = CR.numbers, per = 4;
  n.forEach(([v, label], i) => {
    const col = i % per, row = Math.floor(i / per), px = x + (col - (per - 1) / 2) * 340, py = y + 90 + row * 170;
    txt(c, v, px, py, 76, { fill: i === n.length - 1 ? C.pink : C.yellow, lw: 16 });
    para(c, label, px, py + 62, 22, 300, { fill: '#fff', lines: 2 });
  });
}
/** The joke at the very end: the box everything came out of. */
function theBox(c, x, y) {
  const t = reduced() ? 0 : ui.t, cy = y + 230, blink = Math.sin(t * 1.3) > 0.94;
  at(c, x, cy, Math.sin(t * 1.7) * 0.02, 1, () => {
    rr(c, -150, -40, 300, 190, 10, '#c98a4c', 8); // the box
    c.beginPath(); c.moveTo(-150, -40); c.lineTo(-190, -96); c.lineTo(-100, -96); c.lineTo(-60, -40); c.moveTo(150, -40); c.lineTo(190, -96); c.lineTo(100, -96); c.lineTo(60, -40); c.fillStyle = '#e0a868'; c.fill(); c.lineWidth = 7; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = OUT; c.fillRect(-150, -40, 300, 26); // the dark inside
    for (const ex of [-34, 34]) { c.beginPath(); if (blink) c.rect(ex - 14, -30, 28, 5); else c.ellipse(ex, -28, 11, 13, 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); } // eyes in the dark
    txt(c, 'THIS SIDE UP', 0, 56, 30, { fill: OUT, lw: 0 });
    if (Math.floor(t * 2) % 2) rr(c, 70, 100, 24, 6, 2, OUT); // a cursor, waiting
  });
  txt(c, 'THE END. PROBABLY.', x, y + 470, 40, { fill: C.yellow, lw: 10 });
}

// ---- the screen ----------------------------------------------------------------------------------------------
let st = null; // { pos, fast, last, then, end }
function open(then) {
  layout(); st = { pos: -40, fast: 0, last: ui.t, end: 0, then: then || home, first: !seen() };
  K.go(null, null, () => { ui.show('credits'); try { MAX.audio.music('concert'); } catch (e) { /* audio is optional */ } });
}
function finish() {
  if (K.wiping()) { requestAnimationFrame(finish); return; } // a wipe already running would swallow this one
  if (!st || st.out) return; st.out = true; const b = book(); b.seen.credits = 1; MAX.save.commit(); MAX.emit('credits', { skipped: st.pos < ROLL.total - H * 0.4 });
  K.go(null, null, () => { ui.show('theend'); try { MAX.audio.music('title'); } catch (e) { /* audio is optional */ } });
}
const canSkip = () => st && !st.first;
function hurry() { if (st) st.fast = 0.6; }
SCREENS.credits = (c) => {
  if (!st) { layout(); st = { pos: 0, fast: 0, last: ui.t, then: home, first: false }; }
  const dt = clamp(ui.t - st.last, 0, 0.1); st.last = ui.t; st.fast = Math.max(0, st.fast - dt);
  const stop = ROLL.total - H / 2 - 260; // the box stops in the middle
  if (st.pos < stop) st.pos = Math.min(stop, st.pos + dt * SPEED * (st.fast > 0 ? 5 : 1)); else { st.end += dt; if (st.end > 4) finish(); }
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d0a2c'); g.addColorStop(1, '#3a1450'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!reduced()) for (let i = 0; i < 40; i++) { const sx = (i * 397) % W, sy = (((i * 211) % H) - st.pos * 0.2 + H * 4) % H; c.globalAlpha = 0.25 + 0.25 * Math.sin(ui.t * 2 + i); c.fillStyle = '#fff'; c.fillRect(sx, sy, 3, 3); }
  c.globalAlpha = 1;
  for (const it of ROLL.items) { const y = it.y - st.pos; if (y > H + 20 || y + it.h < -20) continue; it.draw(c, W / 2, y); }
  // the edges fade, so lines arrive instead of popping
  for (const [y0, y1, a] of [[0, 120, 1], [H - 120, H, 0]]) { const f = c.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, a ? 'rgba(29,10,44,1)' : 'rgba(58,20,80,0)'); f.addColorStop(1, a ? 'rgba(29,10,44,0)' : 'rgba(58,20,80,1)'); c.fillStyle = f; c.fillRect(0, y0, W, y1 - y0); }
  // first time: only FASTER (a click or tap, or hold SPACE); after that SKIP as well
  button(c, 'fast', st.fast > 0 ? 'FASTER!' : 'FASTER', canSkip() ? 1250 : 1470, 830, 180, 66, C.purple, { size: 26, delay: 0.4, fn: () => { st.fast = 2.5; } });
  if (canSkip()) button(c, 'skip', 'SKIP', 1470, 830, 180, 66, C.pink, { size: 28, delay: 0.4, fn: finish });
  txt(c, canSkip() ? 'SPACE: FASTER   ESC: SKIP' : 'HOLD SPACE: FASTER', 170, 846, 22, { body: true, fill: '#cdb8e0' });
};
KEYS_OF.credits = (code) => {
  if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') { hurry(); return true; }
  if (code === 'Escape' || code === 'Backspace') { if (canSkip()) finish(); return true; }
  return false;
};
BACK.credits = () => { if (canSkip()) finish(); };

// ---- THE END ------------------------------------------------------------------------------------------------
const concertWaits = () => !!(MAX.concert && MAX.concert.due && MAX.concert.due());
function home() { if (concertWaits()) K.go('map'); else K.go('title'); }
function leave() { const s = st; st = null; ((s && s.then) || home)(); }
SCREENS.theend = (c) => {
  K.rays(c, '#ff4f6d', '#ff6f5a', 800, 300); const t = ui.age, b = book(), all = MAX.STORY.endings.length, got = MAX.STORY.endings.filter((e) => b.endings[e.id]).length;
  at(c, 800, 170, -0.03, Math.max(0.01, backOut(t / 0.45)), () => { txt(c, 'THE END', 0, 0, 150, { fill: C.yellow, lw: 28 }); });
  at(c, 800, 300, 0.02, Math.max(0.01, backOut((t - 0.35) / 0.4)), () => txt(c, 'WHO WANTS SECONDS?', 0, 0, 64, { fill: '#fff', lw: 16 }));
  const open = [
    ['ENDLESS', 'The kitchen never closes. Chase the Hall of Flame.'],
    [SCREENS.roads ? 'ROADS TAKEN' : 'OTHER ENDINGS', got + ' of ' + all + ' endings found. Choose again, find the rest.'],
    ['REPLAY A CHAPTER', 'ENDINGS, then a world: just the story, new choices.'],
    ['THE CREDITS', 'Watch them again from ENDINGS. Now you can skip.'],
  ];
  if (concertWaits()) open.unshift(['THE TOWN', 'Somebody is waiting for you on the street. With a band.']);
  const k = Math.max(0.01, backOut((t - 0.7) / 0.4)); at(c, 800, 380, 0, k, () => {
    panel(c, -560, 0, 1120, 70 + open.length * 64, C.cream);
    open.forEach(([a, d], i) => { txt(c, a, -520, 54 + i * 64, 30, { align: 'left', fill: C.pink, lw: 7, max: 300 }); txt(c, d, -200, 54 + i * 64, 25, { body: true, align: 'left', max: 720 }); });
  });
  const go = concertWaits() ? 'TO THE TOWN' : 'TO THE TITLE';
  button(c, 'home', go, 800, 820, 420, 90, C.pink, { size: 34, delay: 1.0, fn: leave });
};
const panel = (c, x, y, w, h, fill) => K.panel(c, x, y, w, h, fill);
BACK.theend = leave;

// ---- doors in ----------------------------------------------------------------------------------------------
// After the last boss: once the ending has been routed in this after-shift chain, the credits replace the upgrade draft and the map.
let routedNow = false;
MAX.on('story_ending', () => { routedNow = true; });
const baseAfter = story.after;
story.after = (d, fn, next) => {
  routedNow = false;
  return baseAfter(d, () => { if (!routedNow) return fn(); routedNow = false; open(); }, next);
};
// ENDINGS: watch them again, once they have rolled once.
const baseEndings = SCREENS.endings;
if (baseEndings) SCREENS.endings = (c) => { baseEndings(c); if (seen()) button(c, 'credits', 'CREDITS', 218, 786, 240, 84, C.cyan, { size: 30, delay: 0.3, fn: () => open(() => K.go('endings')) }); };

MAX.finale = { open, seen, finish, seek(p) { if (st) st.pos = p; }, get rolling() { return ui.screen === 'credits' && st ? { pos: st.pos, total: ROLL.total, first: st.first } : null; } };

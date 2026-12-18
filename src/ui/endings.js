// The ENDINGS screen (MAX-123, docs/story/choices.md 5.9 and 8.4-8.5): a shelf of plates, one per ending, found ones full and the rest with a hint,
// and chapter replay with JUST THE STORY once an ending has been seen. Opened from a button on the STORY screen. Owner: UI engineer.
// Replaying a chapter clears the picks of that world and later (they stay found), then plays its scenes in order through the router to an ending.
// Stars, scores, unlocks and friendship points are never touched.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, St = MAX.story, K = ui.kit, S = MAX.STORY, P = MAX.plot;
  if (!St || !P || !S.endings) return;
  const { W, TAU, OUT, C, WORLDS, SCREENS, BACK, backOut, clamp, reduced, txt, para, rr, at, button } = K;
  const plates = () => [...S.endings, ...(S.stingers || [])];

  /** JUST THE STORY from world w: the cooking is skipped, so guests count as served at PERFECT (choices.md 6). */
  function chapter(w) {
    const b = St.book(); for (const c of P.choices()) if (St.worldOf(c.scene.split('~')[0]) >= w) delete b.picks[c.id];
    if (w <= 0 && !b.cook.minnie) b.cook.minnie = 1; if (w <= 1 && !b.cook.colette) b.cook.colette = 'correct'; MAX.save.commit();
    const end = S.order.indexOf('4-2-post'), keys = S.order.filter((k, i) => k !== 'endless' && i <= end && St.worldOf(k) >= w).concat('@ending');
    MAX.emit('chapter_replay', { world: w }); K.go(null, null, () => { ui.show('scene'); St.run(keys, () => K.go('endings')); });
  }

  function plate(c, e, x, y, found) {
    const t = reduced() ? 0 : ui.t; c.save(); c.translate(x, y); c.scale(0.86, 0.86);
    c.beginPath(); c.ellipse(0, 6, 108, 34, 0, 0, TAU); c.fillStyle = 'rgba(30,8,36,.35)'; c.fill();
    c.beginPath(); c.ellipse(0, 0, 104, 34, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.ellipse(0, 0, 90, 27, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = '#6f9fe0'; c.stroke(); // chipped blue rim
    c.beginPath(); c.ellipse(0, 0, 62, 17, 0, 0, TAU); c.fillStyle = found ? (e.id === 'honk' ? '#f4f0e6' : e.secret ? C.yellow : C.orange) : '#e9e4f0'; c.fill();
    if (found) { at(c, 0, -26 + Math.sin(t * 2 + x) * 3, 0, 1, () => { MAX.fx.starPath(c, 30, 5, 0.5); c.fillStyle = e.secret ? C.pink : C.yellow; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); }); }
    else txt(c, '?', 0, -4, 40, { fill: '#b9a8cc' });
    c.restore();
  }
  SCREENS.endings = (c) => {
    K.rays(c, '#5a1f7c', '#6a2a92', 800, 460); const b = St.book(), all = plates(), got = all.filter((e) => b.endings[e.id]).length; K.heading(c, 'ENDINGS', got + ' of ' + all.length + ' found');
    // the shelf
    rr(c, 70, 410, 1460, 26, 10, '#a0632e', 6); rr(c, 70, 410, 1460, 8, 4, '#c98a4c');
    all.forEach((e, i) => {
      const x = 800 + (i - (all.length - 1) / 2) * 206, y = 360, f = !!b.endings[e.id], k = backOut(clamp((ui.age - i * 0.05) / 0.35, 0, 1));
      at(c, x, y, 0, Math.max(0.01, k), () => { plate(c, e, 0, 0, f); const name = f ? e.title.toUpperCase() : e.secret ? 'SECRET' : '???'; txt(c, name, 0, -92, 26, { max: 196, fill: f ? '#fff' : '#cdb8e0' }); para(c, e.hint, 0, 104, 20, 192, { lines: 2, middle: true, fill: f ? C.yellow : '#fff' }); });
    });
    // chapter replay: only after the first ending
    const open = St.ended(); txt(c, open ? 'REPLAY A CHAPTER: JUST THE STORY. Choose again, find another ending.' : 'Finish the story once to replay its chapters.', 800, 540, 28, { body: true, fill: '#fff', max: 1300 });
    WORLDS.forEach((wd, w) => button(c, 'ch' + w, (w + 1) + '. ' + wd.name.toUpperCase(), 800 + (w - 2) * 292, 630, 276, 96, open ? wd.a || C.purple : '#4d2a68', { size: 24, delay: 0.2 + w * 0.05, disabled: !open, fn: () => chapter(w) }));
    const g = P.state(b).flags.geese; txt(c, 'GEESE SO FAR: ' + g, 330, 726, 30, { fill: C.yellow, max: 520 });
    button(c, 'back', 'BACK', 1382, 786, 240, 84, C.pink, { fn: K.pop });
  };
  BACK.endings = K.pop;
  // a door to it from the STORY screen
  const base = SCREENS.story; SCREENS.story = (c) => { base(c); button(c, 'endings', 'ENDINGS', 150, 64, 230, 70, C.orange, { size: 30, delay: 0.3, fn: () => K.push('endings') }); };
  MAX.endings = { chapter };
})();

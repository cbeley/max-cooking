// The cooking-decided choices (MAX-123, docs/story/choices.md 6): a guest in the kitchen whose order you cook, and the story remembers how.
//   K-Minnie  shift 1-2: Minnie Mum is the first guest of the shift ("Not too much, dear."). Serving her: story.cook.minnie = 1 (warmth +1)
//   K08       shift 2-2: Colette Pan is the first guest of the shift ("Feed me. I may leave a word."). Her word by how you served it:
//             MAX "More.", PERFECT "Correct.", GOOD "Fine.", burnt "Brave.", never served "Absent." (only on COOK or MAX, where she can leave)
// The guest is the first customer the kitchen gets anyway, with a name tag. Nothing in the simulation changes, so a game plays the same with or
// without the UI (tests/unit/determinism.test.js); the design's fixed dish (choices.md 4.4) needs the sim to place a guest order, not done yet.
// No ending needs any of this (rule 4). Silent for bots, the attract mode and headless runs. Owner: UI engineer.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, St = MAX.story, K = ui && ui.kit;
  if (!St || !K) return;
  const { C, OUT, clamp, backOut, reduced, txt, rr, at, measure, LOUD } = K;
  const WORDS = { max: 'more', perfect: 'correct', good: 'fine' }, SAY = { more: 'More.', correct: 'Correct.', fine: 'Fine.', brave: 'Brave.', absent: 'Absent.' };
  const GUESTS = [{ world: 0, shift: 1, who: 'minnie', fact: 'minnie', ticket: 'Not too much, dear.' }, { world: 1, shift: 1, who: 'colette', fact: 'colette', ticket: 'Feed me. I may leave a word.' }];
  let now = null; // { g: guest, recipe, uid, served, t, word }

  const silent = () => !!(MAX.headless || K.bot() || ui.demo);
  /** The dish: tier 1, there from the first second, fewest parts (Minnie wants "not too much"). */
  function dishFor(w, s) {
    const L = MAX.LEVELS && MAX.LEVELS[w] && MAX.LEVELS[w][s]; if (!L) return null; const R = MAX.RECIPES;
    const ok = L.recipes.filter((id, i) => R[id] && R[id].tier === 1 && !(L.unlock && L.unlock[i] > 0)); const all = ok.length ? ok : L.recipes.filter((id) => R[id]);
    return all.sort((a, b) => R[a].parts.length - R[b].parts.length)[0] || null;
  }
  MAX.on('shiftstart', (d) => {
    now = null; if (d.endless || silent()) return; const g = GUESTS.find((x) => x.world === d.world && x.shift === d.shift); if (!g) return;
    now = { g, recipe: null, uid: null, served: false, t: 0 };
  });
  MAX.on('customer_in', (d) => { if (now && now.uid == null) { now.uid = d.uid; now.recipe = d.recipe; } });
  MAX.on('serve', (d) => {
    if (!now || now.served || d.uid == null || d.uid !== now.uid) return; now.served = true; const b = St.book();
    if (now.g.fact === 'minnie') b.cook.minnie = 1; else { now.word = d.burnt ? 'brave' : WORDS[d.q] || 'fine'; b.cook.colette = now.word; }
    MAX.save.commit();
  });
  MAX.on('shiftend', (d) => {
    if (!now || now.served || !(d.stars > 0) || now.g.fact !== 'colette') return; const diff = MAX.game.difficulty; if (diff !== 'cook' && diff !== 'max') return;
    now.word = 'absent'; St.book().cook.colette = 'absent'; MAX.save.commit();
  });

  /** A name tag on the guest, over their chest: never over the pass or the order strip. */
  function tag(c) {
    const g = MAX.game; if (!now || now.served || ui.screen || !g || g.mode !== 'play' || MAX.vn.active) return; const u = (g.customers || []).find((x) => x.uid === now.uid && (x.state === 'wait' || x.state === 'enter')); if (!u) return;
    const name = (MAX.STORY.cast[now.g.who] || {}).name || now.g.who, w = measure(c, name.toUpperCase(), '900 22px ' + LOUD) + 74, bob = reduced() ? 0 : Math.sin(ui.t * 3) * 2;
    const b = St.bubble, over = b && u.x + w / 2 > b.x0 - 8 && u.x - w / 2 < b.x1 + 8 && 234 + 20 > b.y0 && 234 - 20 < b.y1; // the friend in the corner is talking right there:
    const dt = clamp(ui.t - (now.ht == null ? ui.t : now.ht), 0, 0.05); now.ht = ui.t; now.hide = clamp((now.hide || 0) + (over ? 1 : -1) * dt / 0.15, 0, 1); if (now.hide >= 1) return; // the tag steps aside until the bubble is gone (MAX-149)
    c.save(); c.globalAlpha *= 1 - now.hide; at(c, u.x, 234 + bob, -0.03, 1, () => { rr(c, -w / 2, -17, w, 34, 17, C.yellow, 5); txt(c, name.toUpperCase(), 14, 1, 22, { fill: OUT, lw: 0, max: w - 50 }); MAX.vn.face(c, now.g.who, -w / 2 + 14, 0, 22, { mood: 'happy' }); }); c.restore();
  }
  const base = St.draw; St.draw = (c) => { base(c); tag(c); };
  // Colette's word, stamped on the results of her shift
  St.on('results', (c) => {
    if (!now || !now.word || ui.age < 1.6) return; const k = reduced() ? 1 : backOut(clamp((ui.age - 1.6) / 0.25, 0, 1)), s = '"' + SAY[now.word] + '"';
    at(c, 640, 570, 0.12, Math.max(0.01, 2.2 - 1.2 * k), () => { c.globalAlpha *= clamp((ui.age - 1.6) / 0.12, 0, 1); rr(c, -170, -62, 340, 124, 14, 'rgba(255,248,230,.92)', 8, C.red); txt(c, 'COLETTE PAN SAYS', 0, -30, 22, { fill: C.red, lw: 0, max: 300 }); txt(c, s, 0, 18, 50, { fill: C.red, lw: 0, max: 300 }); });
  });
  /** The guest in person (MAX-072): render.js asks before it draws a customer. True when it drew her full-body figure; Colette has none yet. */
  const figure = (c, o, cu) => !!(now && o.uid === now.uid && MAX.drawFigure && MAX.drawFigure(c, now.g.who, cu));
  MAX.guests = { get now() { return now; }, dishFor, SAY, figure };
})();

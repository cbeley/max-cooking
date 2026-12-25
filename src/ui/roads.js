// ROADS TAKEN (MAX-175): which branches of the story this save has seen. Opened from the ENDINGS screen. One column per world, one card per
// choice: the question, then its options: the ones you have picked at least once by name, the rest as ???, the one your road is on now
// in yellow with a marker. Under the columns, the scenes only some roads see. Reads the save, never writes it. Owner: lead writer.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit, S = MAX.STORY, P = MAX.plot, St = MAX.story;
  if (!K || !S || !P || !St || !K.SCREENS.endings) return;
  const { C, OUT, WORLDS, SCREENS, BACK, txt, rr, at, button, backOut, clamp } = K;
  const variants = () => Object.keys(S.when || {}).concat(MAX.swoon ? MAX.swoon.keys() : []); // + FULL HEART scenes (MAX-177)
  /** A scene only some roads see has been seen: a variant (story.found) or a full-heart scene (swoon.seen). */
  const sawScene = (b, k) => (/^swoon-/.test(k) ? !!(MAX.swoon && MAX.swoon.seen(k.slice(6))) : !!b.found[k]);
  const titleOf = (k) => (/^swoon-/.test(k) ? (MAX.SWOON.scenes[k.slice(6)] || {}).title : S.titles[k]) || k;
  /** { found, total } over every option of every choice, and over the scenes only some roads see. */
  function count(b) {
    let found = 0, total = 0; for (const c of P.choices()) for (const o of c.node.options) { total++; if (seen(b, c, o)) found++; }
    const v = variants(); return { found, total, scenes: v.filter((k) => sawScene(b, k)).length, scenesOf: v.length };
  }
  /** Picked at least once: in found (MAX-123 keeps it), or the road is on it now. */
  const seen = (b, c, o) => !!(b.found[c.id + '.' + o.id] || (P.picked(c, b) || {}).id === o.id); // an old save on the canon road has seen option 1
  const book = () => { const b = St.book(); for (const k of ['found', 'picks', 'seen']) if (!b[k]) b[k] = {}; return b; };

  const COLW = 304, TOP = 214;
  SCREENS.roads = (c) => {
    K.rays(c, '#3b1f7c', '#4a2a92', 800, 460); const b = book(), n = count(b), st = P.state(b);
    K.heading(c, 'ROADS TAKEN', n.found + ' of ' + n.total + ' roads seen');
    const cols = WORLDS.map(() => []); for (const c2 of P.choices()) cols[Math.min(4, St.worldOf(c2.scene.split('~')[0]))].push(c2);
    cols.forEach((list, w) => {
      const x = 800 + (w - 2) * (COLW + 8), k = backOut(clamp((ui.age - w * 0.06) / 0.35, 0, 1)), wd = WORLDS[w];
      at(c, x, 0, 0, 1, () => {
        c.globalAlpha = Math.min(1, k);
        rr(c, -COLW / 2, TOP - 46, COLW, 40, 14, wd.a || C.purple, 4); txt(c, (w + 1) + '. ' + wd.name.toUpperCase(), 0, TOP - 26, 20, { max: COLW - 20 });
        const h = Math.min(96, (760 - TOP) / Math.max(1, list.length));
        list.forEach((ch, i) => {
          const y = TOP + i * h, cur = P.picked(ch, b);
          rr(c, -COLW / 2 + 4, y, COLW - 8, h - 8, 12, 'rgba(255,248,230,.95)', 3);
          txt(c, ch.node.ask, 0, y + 15, 17, { fill: OUT, lw: 0, max: COLW - 28 });
          ch.node.options.forEach((o, j) => {
            const got = seen(b, ch, o), on = cur && cur.id === o.id, oy = y + 36 + j * ((h - 46) / 3);
            if (on) rr(c, -COLW / 2 + 12, oy - 10, COLW - 24, 20, 8, C.yellow, 0);
            txt(c, (on ? '> ' : '') + (got ? o.label : '???'), 0, oy, 15, { body: true, fill: got ? OUT : '#9a8aa8', lw: 0, max: COLW - 36 });
          });
        });
        c.globalAlpha = 1;
      });
    });
    // the scenes only some roads see, and the road you are on now
    const all = variants(), story = all.filter((k) => !/^swoon-/.test(k)), hearts = all.filter((k) => /^swoon-/.test(k)), say = (l) => l.map((k) => (sawScene(b, k) ? titleOf(k) : '???')).join('  |  ');
    txt(c, 'SCENES ONLY SOME ROADS SEE (' + n.scenes + ' of ' + n.scenesOf + '):  ' + say(story), 760, 770, 19, { body: true, fill: '#fff', lw: 0, max: 1180 });
    if (hearts.length) txt(c, 'FULL HEART:  ' + say(hearts), 760, 802, 19, { body: true, fill: '#ffc6e4', lw: 0, max: 1180 });
    const e = P.ending(st); txt(c, St.ended() && e ? 'Your road now leads to: ' + (b.endings && b.endings[e.id] ? e.title.toUpperCase() : 'an ending you have not found') : 'Yellow is the road you are on now.', 760, 842, 22, { fill: C.yellow, max: 1080 });
    button(c, 'back', 'BACK', 1452, 820, 200, 74, C.pink, { fn: K.pop });
  };
  BACK.roads = K.pop;

  // a door from the ENDINGS screen
  const base = SCREENS.endings;
  SCREENS.endings = (c) => { base(c); const n = count(book()); button(c, 'roads', 'ROADS TAKEN ' + n.found + '/' + n.total, 800, 786, 440, 84, C.orange, { size: 28, delay: 0.35, fn: () => K.push('roads') }); };
  MAX.roads = { count };
})();

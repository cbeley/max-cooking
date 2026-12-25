// FRIENDS IN THE FIGHT (MAX-175): a choice can send help to a later boss (STORY.helpers in src/content/story.js). Bandit's old crew, the
// Night Shift, comes to the last fight if you asked about the sign in Neon Noodle Alley (C25). Their help is a perk that is never drafted
// (like a friend's, src/sim/bonds.js), so the simulation needs nothing new. While the shift waits to start, a banner says who came.
//   MAX.storyHelp = { perks(cfg), active(cfg) }   ui.js adds perks(cfg) to startShift's upgrades
// Campaign shifts only: never endless, TODAY'S SPECIAL, the attract mode or a headless run. A bot playing the campaign gets them too: it is the
// story's consequence, not a reward for the player's hands (tools/story-campaign.mjs --route branches checks they came). Owner: lead writer.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit, S = MAX.STORY, P = MAX.plot, St = MAX.story;
  if (!K || !S || !P || !St || !S.helpers) return;
  const { C, OUT, txt, rr, at, backOut, clamp, reduced } = K;
  const id = (h) => 'help-' + h.id;
  if (MAX.UPGRADES) for (const h of S.helpers) if (!MAX.UPGRADES[id(h)]) MAX.UPGRADES[id(h)] = { id: id(h), name: h.name, tag: 'friend', rarity: 'friend', max: 0, icon: h.icon, desc: h.desc, apply: h.apply, friend: h.who };
  /** The helpers this campaign shift gets on this save's road. */
  function active(cfg) {
    if (!cfg || cfg.endless || cfg.daily || ui.demo || MAX.headless) return [];
    const st = St.road(); return S.helpers.filter((h) => h.world === cfg.world && h.shift === cfg.shift && P.test(h.when, st));
  }
  const perks = (cfg) => active(cfg).map(id);
  let shown = null; // { h, t }
  MAX.on('shiftstart', () => { const g = MAX.game, h = g && S.helpers.find((x) => (g.upgrades || []).includes(id(x))); shown = h ? { h, t: 0 } : null; });
  MAX.on('shiftend', () => { shown = null; });
  /** Under the shift card, while the kitchen waits: who came, what they do. Gone before the first order. */
  function draw(c) {
    if (!shown || ui.screen || !MAX.game || MAX.game.mode !== 'play') return; const live = ui.countdown > 0; shown.t += 1 / 60;
    const k = reduced() ? 1 : backOut(clamp(shown.t / 0.35, 0, 1)), out = live ? 1 : clamp(1 - (shown.t - shown.end) / 0.3, 0, 1); if (!live && shown.end == null) shown.end = shown.t;
    if (out <= 0) { shown = null; return; }
    const h = shown.h; c.save(); c.globalAlpha = out;
    at(c, 800, 838, -0.015, k, () => { // below the shift card's PRESS SPACE line
      rr(c, -420, -48, 840, 96, 26, OUT); rr(c, -413, -41, 826, 82, 20, C.purple, 0);
      if (MAX.vn && MAX.vn.face) MAX.vn.face(c, h.who, -360, 0, 52, { mood: 'love' }); else K.icon(c, h.icon, -360, 0, 70);
      txt(c, h.name + ' IS HERE!', 40, -14, 34, { fill: C.yellow, max: 690 });
      txt(c, h.desc, 40, 22, 21, { body: true, fill: '#fff', lw: 0, max: 690 });
    });
    c.restore();
  }
  const d0 = St.draw; St.draw = (c) => { d0(c); draw(c); };
  MAX.storyHelp = { perks, active };
})();

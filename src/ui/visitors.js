// VISITORS ON FIVE STOVE STREET (MAX-161): two people the story has met who are not Regulars stand about in the park and chat when you bump
// or poke them, in the 2D street and in PAPER TOWN (both draw MAX.overworld's crowd, full-body from src/art/figures).
//   Al Dente   the band's manager, once his meet scene has played (story.met.al). His lines: MAX.PANTHEON.bonds.al.chat.
//   Saffron    the Tasteburst Judge, once 1-2 has a star (she only judges from 1-2 on, src/sim/judge.js). Her lines are below.
// Reads the save, never writes it. Silent for bots, the attract mode and headless runs, like the Regulars. Owner: UI engineer.
(function () {
  'use strict';
  const MAX = window.MAX, ui = MAX.ui, K = ui && ui.kit, P = MAX.progress, OW = MAX.overworld;
  if (!K || !OW || !P) return;
  const SAFFRON = [
    'THIS STREET SMELLS LIKE A STANDING OVATION!',
    'I packed a spare coat. I always pack a spare coat. Today I packed four.',
    'Keep me away from a MAX!!! plate unless you own a broom. For the croissants.',
    'My tongue has judged a thousand dishes. It still gets nervous on this street.',
    'I CAN TASTE YOUR AMBITION FROM HERE! It needs a pinch of salt.',
    'Off duty. Mostly. If you have a spoon on you, I am on duty.',
    'Do not tell the croissants, but I prefer toast.',
  ];
  const silent = () => !!(MAX.headless || K.bot() || ui.demo);
  const met = (who) => { const b = MAX.save.get('story'); return !!(b && b.met && b.met[who]); };
  const alLines = () => { const G = MAX.PANTHEON, b = G && G.bonds && G.bonds.al; return (b && b.chat) || []; };
  OW.people.push(() => {
    if (silent()) return null; const out = [];
    if (met('al') && alLines().length) out.push(Object.assign(OW.inThePark(5), { id: 'visit-al', who: 'al', mood: 'neutral', lines: alLines(), r: 40 }));
    if (P.stars(0, 1) > 0) out.push(Object.assign(OW.inThePark(6), { id: 'visit-saffron', who: 'saffron', mood: 'happy', lines: SAFFRON, r: 40 }));
    return out;
  });
  MAX.visitors = { SAFFRON };
})();

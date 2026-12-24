// MAX.art.cast.<who>: the main cast as live characters, the same way as MAX.art.encora (see encora/index.js for what update and draw take).
//   const she = MAX.art.cast.rosa.create({ seed }); she.update(dt, { mood, look, talk, gaze, event, calm }); she.draw(ctx, { x, y, scale, crop: 'bust', lw, floor });
// A definition D = { who, base, faces, colours, looks, tint, via, idles, bits, poked, move, tune, wash, locks, head: { y, s }, arm: { x, y, z }, scale, bust (where she is cut off below her chest), foot, figure(c, s, o) }.
import { makeRig, step, snap, act, event, hit, headAt } from './rig.js';
import { layer, density } from '../../encora/ink.js';
import { MOODS } from './pose.js';

export function character(D) {
  const BUST = D.bust || 172;
  const create = (o) => {
    const S = makeRig(D, o), she = {
      S,
      update(dt, i = {}) { dt = Math.min(0.25, Math.max(0, dt)); if (i.event) event(S, i.event); const n = Math.ceil(dt * 60 - 0.01); for (let k = 0; k < n; k++) step(S, dt / n, i); return she; },
      /** Straight to a face with no acting in between, for stills. */
      settle(mood, i = {}) { S.look = i.look || ''; S.t = i.t || 0; S.D2.grabs = []; S.D2.ripples = []; S.drag = null; snap(S, D.faces[mood] ? mood : 'neutral'); if (i.talk) { S.v.mo = Math.max(S.v.mo * 0.45, 0.08) + i.talk * S.m.talk; S.v.mw *= 1 - i.talk * 0.16; } return she; },
      act: (face, i) => act(S, face, i), event: (e) => event(S, e), hit: (x, y) => hit(S, x, y), head: () => headAt(S),
      draw(c, i = {}) { const z = i.scale || 1; c.save(); c.translate(i.x || 0, i.y || 0); c.scale(z, z); if (i.crop === 'bust') { c.beginPath(); c.rect(-900, -1400, 1800, 1400 + BUST); c.clip(); } D.figure(c, S, { lw: i.lw || 1.2, floor: i.floor }); c.restore(); },
    }; return she;
  };
  let her = null, last = -1e9, shown = '', talked = 0; const print = {}, K = D.scale || 0.68;
  /** Bottom centre at 0,0, about 520 tall, facing right. It is alive: it keeps its own state between frames. */
  const portrait = (c, o = {}) => {
    const t = o.t || 0, mood = D.faces[o.mood] ? o.mood : 'neutral', dt = t - last, look = o.look || ''; if (!her) her = create({ seed: D.seed || 5 });
    if (dt < 0 || dt > 0.6 || (dt === 0 && (mood !== her.S.mood || o.talk !== talked)) || look !== shown) her.settle(mood, { ...o, t }); else if (dt > 0) her.update(dt, { mood, look, talk: o.talk, gaze: o.gaze, calm: o.calm });
    last = t; shown = look; talked = o.talk; const S = her.S, at = { x: 0, y: -BUST * K + (D.foot || 0), scale: K, lw: 1.4, crop: 'bust', floor: BUST };
    // Somebody who only listens, and is not changing her mind, is drawn 30 times a second and kept in between.
    if (S.quiet > 0.8 && !S.acts && !S.then) { const n = Math.floor(S.t * 30) + '/' + S.cut + S.look, w = 330; if (layer(print, c, [-w, -600, w * 2, 600], Math.ceil(density(c) * 10) / 10, n, { ink: S.p.ink }, (q) => her.draw(q, at))) return; }
    her.draw(c, at);
  };
  /** Where the head is now, in portrait units (x, y, s, a), for things worn on top such as the Christmas hats (MAX-141). */
  portrait.head = () => { if (!her) return null; const h = headAt(her.S); return { x: h.x * K, y: -BUST * K + (D.foot || 0) + h.y * K, s: h.s * K, a: h.a }; };
  portrait.live = true; const EXTRAS = Object.keys(D.faces).filter((k) => !MOODS.includes(k)), out = { create, portrait, MOODS, EXTRAS, COLOURS: D.tint, BUST, SCALE: K, FOOT: D.foot || 0 };
  if (typeof window !== 'undefined' && window.MAX && window.MAX.art) { const A = window.MAX.art; (A.cast || (A.cast = {}))[D.who] = out; if (A.portrait) A.portrait[D.who] = portrait; } return out;
}

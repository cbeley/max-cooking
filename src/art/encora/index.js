// MAX.art.encora: ENCORA, GODDESS OF SECONDS, as a live character that any screen can use.
//   const her = MAX.art.encora.create({ seed, idle });
//   her.update(dt, { mood, look, sauce, talk, gaze: { x, y }, event, clock, pupil, tell, colour, bpm, calm });
//   her.draw(ctx, { x, y, scale, crop, ghost, halo, lw, part, floor });
// mood: one of MOODS or any name in EXTRAS. look: '', 'apron' or 'stage'. sauce 0..5. talk 0..1. gaze -1..1. clock 0..1 sets the hands in her eyes.
// pupil sets the size of her pupils whatever her face does (1 = normal), and tell 0..1 holds her eyes open so that they can be read.
// event: 'jump', { type: 'poke', x, y }, { type: 'grab', x, y }, { type: 'drag', dx, dy }, { type: 'release' }, { type: 'bit', name: 'slow' | 'toss' | 'watch' | 'goose' } or { type: 'face', face, hold }.
// x, y is the middle of her chest; 1 unit = 1 pixel at scale 1, where she is about 800 tall. crop 'bust' cuts her at the waist, like the story portraits.
import { makeRig, step, snap, act, event, hit, afterimage } from './rig.js';
import { figure, halo } from './figure.js';
import { headAt } from './body.js';
import { FACES, MOODS, EXTRAS, COLOURS } from './faces.js';
import { begin, layer, density } from './ink.js';

export const BUST = 172;
export function create(o) {
  const S = makeRig(o), haze = {}, plate = {}, her = {
    S,
    update(dt, i = {}) { dt = Math.min(0.25, Math.max(0, dt)); if (i.event) event(S, i.event); const n = Math.ceil(dt * 60 - 0.01); for (let k = 0; k < n; k++) step(S, dt / n, i); return her; },
    /** Straight to a face with no acting in between, for stills. */
    settle(mood, i = {}) { S.look = i.look || ''; S.sauce = S.sauceT = i.sauce || 0; S.t = i.t || 0; S.D.grabs = []; S.D.ripples = []; S.drag = null; S.then = null; snap(S, FACES[mood] ? mood : 'neutral'); if (i.talk) { S.v.mo = Math.max(S.v.mo * 0.45, 0.08) + i.talk * 0.62; S.v.mw *= 1 - i.talk * 0.16; } return her; },
    act: (face, i) => act(S, face, i), event: (e) => event(S, e), hit: (x, y) => hit(S, x, y), head: () => headAt(S.v),
    draw(c, i = {}) {
      /* when she opens up, the truth is inside her and the afterimage steps aside */ const z = i.scale || 1, lw = i.lw || 1.2; c.save(); c.translate(i.x || 0, i.y || 0); c.scale(z, z);
      if (i.crop === 'bust') { c.beginPath(); c.rect(-900, -1400, 1800, 1400 + BUST); c.clip(); }
      if (i.halo) figureHalo(c, lw);
      if (i.ghost !== false && i.part !== 'front') { const a = (i.ghost === undefined ? 1 : +i.ghost) * (1 - Math.min(1, S.open)), k = i.ghostX == null ? 66 + S.sauce * 12 + S.peek * 130 : i.ghostX; if (a > 0.02) { c.save(); c.globalAlpha *= 0.88 * a; c.translate(-k, -14); c.rotate(-0.1 * S.peek); ghostly(c, k < 90, i.floor); c.restore(); } }
      figure(c, S, { lw, deform: S.D, floor: i.floor, part: i.part }); c.restore();
    },
  };
  const figureHalo = (c, lw) => { begin(c, { ink: S.p.ink, lw, boilAmt: 0 }); halo(c, S, 292, plate, lw); };
  // The afterimage is a soft print: under half the sharpness and 20 pictures a second are plenty.
  const ghostly = (c, veiled, floor) => { const G = afterimage(S), o = { lw: 0, coarse: true, veiled, floor }, f = floor == null ? 400 : floor; let w = 280; for (const L of G.locks) if (L.on > 0.1) for (const n of L) w = Math.max(w, Math.abs(n.x)); w = Math.ceil((w + 50) / 40) * 40; const age = S.t - (haze.t ?? -9); if (age >= 0.048 || age < 0 || S.cut !== haze.cut) { haze.t = S.t; haze.cut = S.cut; haze.n = (haze.n || 0) + 1; } if (!layer(haze, c, [-w, -610, w * 2, 615 + f], Math.ceil(density(c) * 10) / 25, haze.n + '/' + veiled, { ink: S.gp.ink, lw: 0 }, (q) => figure(q, G, o))) figure(c, G, o); };
  return her;
}

// ---------------------------------------------------------------- the story portrait
let her = null, last = -1e9, shown = '';
const SCALE = 0.68;
/** MAX.art.portrait.encora: bottom centre at 0,0, about 520 tall, facing right. It is alive: it keeps its own state between frames. */
export function portrait(c, o = {}) {
  const t = o.t || 0, mood = FACES[o.mood] ? o.mood : 'neutral', dt = t - last, key = (o.look || '') + '/' + (o.sauce || 0); if (!her) her = create({ seed: 5 });
  if (dt < 0 || dt > 0.6 || (dt === 0 && (mood !== her.S.mood || o.talk !== her.talked)) || key.split('/')[0] !== shown.split('/')[0]) her.settle(mood, { ...o, t }); else if (dt > 0) her.update(dt, { mood, look: o.look, talk: o.talk, sauce: o.sauce == null ? (mood === 'tipsy' ? 1.6 : 0) : o.sauce, gaze: o.gaze, calm: o.calm });
  last = t; shown = key; her.talked = o.talk; her.draw(c, { x: -6, y: -BUST * SCALE, scale: SCALE, lw: 1.4, crop: 'bust', floor: BUST, halo: o.halo !== false, ghost: o.ghost });
}
portrait.live = true;
/** Where her head is now, in portrait units (x, y, s, a), for things worn on top such as the Christmas hat (MAX-141). */
portrait.head = () => { if (!her) return null; const h = headAt(her.S.v); return { x: -6 + h.x * SCALE, y: -BUST * SCALE + h.y * SCALE, s: h.s * SCALE, a: h.a }; };

export const encora = { create, MOODS, EXTRAS, COLOURS, BUST, portrait };
if (typeof window !== 'undefined' && window.MAX && window.MAX.art) { window.MAX.art.encora = encora; if (window.MAX.art.portrait) window.MAX.art.portrait.encora = portrait; }

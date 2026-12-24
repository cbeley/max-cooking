// SAVE ME A SEAT (MAX-071): the Five Courses and Seconds play their reunion show; Max serves plates on the beat from the pass in front of the stage.
// One button. Plates slide along the pass on the tune of the song; press as one reaches the ring. MAX!!! plates bring the next woman on stage:
// drums (Hangry), bass (Umami), keys (Mise), voices (Midnight), guitar (Flambe), then Encora. A burnt plate (pressed late) drops nobody: Flambe shouts SORRY!
// After the blackout the crowd brings everybody back for the last chorus, whatever happened, so the show always ends with the whole band.
// Pure rules: no drawing, no sound, no browser. Time is the song's own position in beats (g.pos); index.js keeps it on the music when there is music.
import { rng, clock, burst, sparks, pop, agePops } from '../kit.js';

export const ORDER = ['hangry', 'umami', 'mise', 'midnight', 'flambe', 'encora'];
export const COL = { hangry: '#1f6fd6', umami: '#2f7a4b', mise: '#8bbf3a', midnight: '#2b3470', flambe: '#ff6a1f', encora: '#d94fc0' };
/** Seconds from the beat: MAX!!!, PERFECT, GOOD; later than GOOD up to `burnt` is a burnt plate. STORY and CHILL are wider. */
export const WIN = { help: { max: 0.085, perfect: 0.14, good: 0.21, burnt: 0.34 }, hard: { max: 0.055, perfect: 0.1, good: 0.16, burnt: 0.3 } };
/** Plates it takes to bring the next woman on stage; later ones take more. */
export const NEED = { help: 3, hard: 5 };
export const needOf = (g) => (g.help ? NEED.help + Math.floor(g.band.length / 2) : NEED.hard + g.band.length);
/** What a plate is worth towards the next woman: a MAX!!! a whole one, a PERFECT half (STORY and CHILL: a PERFECT whole, a GOOD half). */
const CREDIT = { help: { max: 1, perfect: 1, good: 0.5 }, hard: { max: 1, perfect: 0.5, good: 0 } };
export const POINTS = { max: 100, perfect: 60, good: 30 };
export const LINES = {
  hangry: 'DRUMS! I HAVE HAD LUNCH!', umami: 'I was here the whole time.', mise: 'Keys: ready. As planned.', midnight: 'Lights low, gorgeous. Voices up.',
  flambe: 'LOOK AT ME! Sorry. LOOK!', encora: 'Darlings. I am HOME!', sorry: 'SORRY!', all: 'ONE MORE! ONE MORE!',
};

/** When nothing better is given: a steady plate on every beat, with the sections of the real song. */
const STEADY = { bpm: 116, beats: 160, secs: [{ sec: 'I', b: 0, bars: 2 }, { sec: 'V', b: 8, bars: 4 }, { sec: 'L', b: 24, bars: 4 }, { sec: 'C', b: 40, bars: 8 }, { sec: 'B', b: 72, bars: 4 }, { sec: 'X', b: 88, bars: 6 }, { sec: 'C3+2', b: 112, bars: 8 }, { sec: 'E+2', b: 144, bars: 4 }, { sec: 'Z', b: 160, bars: 1 }],
  notes: Array.from({ length: 128 }, (_, i) => ({ b: 8 + i, a: i % 4 === 0 })).filter((n) => n.b < 88 || n.b >= 112) };
const at = (L, sec) => L.secs.find((s) => s.sec.split('+')[0] === sec);

/** The plates of the song: its tune, thinned so that two plates are never closer than `gap` beats. None in the intro or the blackout. */
export function chart(L, help) {
  const gap = help ? 1 : 0.5, out = [], X = at(L, 'X'), Z = at(L, 'Z'); let last = -9;
  for (const n of L.notes) { if (n.b < 8 || (X && n.b >= X.b && n.b < X.b + X.bars * 4) || (Z && n.b >= Z.b)) continue; if (n.b - last < gap - 1e-6) continue; out.push({ b: n.b, a: n.a, st: null, k: out.length }); last = n.b; }
  return out;
}

export function newGame(o = {}) {
  const L = o.layout || STEADY, help = o.help !== false, X = at(L, 'X') || STEADY.secs[5], Z = at(L, 'Z'), C3 = at(L, 'C3');
  return { t: 0, phase: 'intro', introT: 0, left: 999, help, rng: rng(o.seed || 1), bpm: L.bpm, L, pos: 0, ext: null, notes: chart(L, help), win: help ? WIN.help : WIN.hard, need: help ? NEED.help : NEED.hard,
    dark: [X.b, X.b + X.bars * 4], back: C3 ? C3.b : X.b + X.bars * 4, end: Z ? Z.b : L.beats, band: [], earned: 0, fed: 0, joinT: {}, score: 0, combo: 0, best: 0, maxes: 0, perfects: 0, goods: 0, burnt: 0, missed: 0, fumbles: 0,
    judged: null, says: null, sayT: 9, sorry: 0, served: [], flips: 0, press: 0, bits: [], pops: [], result: null };
}
/** Seconds between the song now and a beat (positive: the beat has passed). */
const late = (g, b) => (g.pos - b) * 60 / g.bpm;
export function shout(g, who, text) { g.says = { who, text }; g.sayT = 0; }
function join(g, who, earned) { if (g.band.includes(who)) return; g.band.push(who); g.joinT[who] = g.t; g.fed = 0; g.need = needOf(g); if (earned) { g.earned++; g.score += 250; } shout(g, who, LINES[who]); burst(g, 800, 420, 40, ['#ffd42e', '#ff6f9a', '#fff']); }

/** One press of the button. Judges the earliest plate that is close enough; too early is a fumble, too late burns it. */
export function act(g, k, down) {
  if (!down || g.phase !== 'play') return; g.press = 1; g.flips++;
  if (g.pos >= g.dark[0] && g.pos < g.back) return; // the blackout: nothing to serve
  const W = g.win; let n = null; for (const x of g.notes) { if (x.st) continue; const d = late(g, x.b); if (d < -W.good) break; if (d <= W.burnt) { n = x; break; } }
  if (!n) { const soon = g.notes.find((x) => !x.st && late(g, x.b) < 0); if (soon && late(g, soon.b) > -0.45) { g.fumbles++; g.combo = 0; g.judged = { q: 'soon', t: g.t }; } return; }
  const d = Math.abs(late(g, n.b)), q = late(g, n.b) > W.good ? 'burnt' : d <= W.max ? 'max' : d <= W.perfect ? 'perfect' : 'good'; n.st = q; n.at = g.t; g.judged = { q, t: g.t, n };
  if (q === 'burnt') { g.burnt++; g.combo = 0; g.sorry++; shout(g, 'flambe', LINES.sorry); pop(g, 'BURNT!', 300, 700, '#ff3b3b', 50); return; }
  g.combo++; g.best = Math.max(g.best, g.combo); const mult = 1 + Math.min(4, Math.floor(g.combo / 8)) * 0.5, pts = Math.round(POINTS[q] * mult); g.score += pts;
  if (q === 'max') g.maxes++; else if (q === 'perfect') g.perfects++; else g.goods++;
  pop(g, q === 'max' ? 'MAX!!!' : q === 'perfect' ? 'PERFECT' : 'GOOD', 300, 690, q === 'max' ? '#ffd42e' : q === 'perfect' ? '#ff6f9a' : '#8ee53f', q === 'max' ? 64 : 46);
  const next = ORDER[g.band.length]; g.served.push({ to: next || ORDER[Math.floor(g.rng() * ORDER.length)], t: 0, q });
  if (next && g.pos < g.dark[0] && (g.fed += CREDIT[g.help ? 'help' : 'hard'][q]) >= g.need - 1e-9) join(g, next, true);
}

export function tick(g, dt) {
  const ph = clock(g, dt); agePops(g, dt); sparks(g, dt); g.sayT += dt; g.press = Math.max(0, g.press - dt * 5);
  for (const s of g.served) s.t += dt; g.served = g.served.filter((s) => s.t < 0.9);
  if (ph === 'end') { g.result = result(g); return; }
  if (g.phase !== 'play') return;
  // the song's clock: its own, pulled onto the music's when the music is playing
  g.pos += dt * g.bpm / 60; if (g.ext != null) { const d = g.ext - g.pos; if (Math.abs(d) > 0.5) g.pos = g.ext; else g.pos += d * 0.2; }
  for (const n of g.notes) { if (n.st) continue; if (late(g, n.b) <= g.win.burnt) break; n.st = 'miss'; n.at = g.t; g.missed++; g.combo = 0; }
  if (g.pos >= g.back && g.band.length < ORDER.length) { for (const who of ORDER) join(g, who, false); shout(g, 'encora', LINES.all); } // the crowd brings them all back
  if (g.pos >= g.end) g.left = 0;
}

/** How the show went. Nobody fails a concert: the worst is still a show. */
export function result(g) {
  const n = Math.max(1, g.notes.length), q = (g.maxes + 0.6 * g.perfects + 0.3 * g.goods) / n;
  const rank = q >= 0.8 ? 'ENCORE! ENCORE!' : q >= 0.55 ? 'STANDING OVATION' : q >= 0.3 ? 'THE CROWD SANG ALONG' : q >= 0.1 ? 'MUM CLAPPED' : 'THEY PLAYED IT ANYWAY';
  return { score: g.score, maxes: g.maxes, perfects: g.perfects, goods: g.goods, burnt: g.burnt, missed: g.missed, plates: g.notes.length, best: g.best, earned: g.earned, rank, won: g.earned === ORDER.length };
}

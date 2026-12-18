// DENNIS, PUT TOGETHER: a sky blue chest with a level meter where a heart goes, hose arms with silver rings, three-fingered politeness, and a bowl of soup
// held in both hands, because somebody asked what he would like. Behind the vents, a fan that goes faster when he feels something.
import { clamp, lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small } from '../kit/parts.js';
import { antenna, casing, features } from './head.js';

const { sin, cos, abs, max, min } = Math;
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop([[-120, -96 - sh, 1], [120, -96 - sh, 1], [140, -40], [130, 360, 1], [-130, 360, 1], [-140, -40]], p.case, 6); loop([[90, -94 - sh], [120, -94 - sh], [138, -40], [128, 360], [96, 360], [104, 0]], p.caseS, 0); brush([[-124, -50], [-122, 100]], 12, p.caseH, 0.2, 0.2);
  push(0, 0); loop([[-70, -50, 1], [70, -50, 1], [70, 40, 1], [-70, 40, 1]], p.screen, 4.6, 2); for (let i = 0; i < 7; i++) { const hgt = 10 + abs(sin(t * (2 + v.fan) + i * 1.7)) * 60 * (0.3 + min(1, v.fan * 0.3)); loop([[-56 + i * 17, 32], [-46 + i * 17, 32], [-46 + i * 17, 32 - hgt], [-56 + i * 17, 32 - hgt]], i === 3 ? p.bulb : p.glow, 0, 2); } pop(); // the level meter, where a heart would go
  for (const [x, y, col] of [[-90, 90, p.bulb], [-60, 90, p.glow], [90, 80, p.dial]]) dot(x, y, 10, 10, col, 3.2); for (const x of [-30, 0, 30]) brush([[x, 80], [x, 110]], 5, p.caseS, 0.9, 0.9, 2);
  pop(); const nx = h.x, ny = h.y + 150 * h.s; tube([[ch.x, ch.y - 90 - sh, 26], [nx, ny, 26]], p.metalS, 4.6, 3); for (let i = 0; i < 3; i++) { const u = (i + 0.5) / 3; tube([[lerp(ch.x, nx, u) - 30, lerp(ch.y - 90 - sh, ny, u), 5], [lerp(ch.x, nx, u) + 30, lerp(ch.y - 90 - sh, ny, u), 5]], p.metal, 3, 2); } // a bendy neck
}
function arm(s, A, part) {
  const { p } = s, { at, off } = armLine(A); if (part !== 2) { tube([at(0, 22), at(0.3, 20), at(0.6, 19), at(0.88, 18)], p.metalS, 4.6); for (const u of [0.15, 0.3, 0.45, 0.6, 0.75]) { const a = off(u, -22), b = off(u, 22); tube([[a[0], a[1], 4], [b[0], b[1], 4]], p.metal, 2.4, 2); } dot(...at(0, 1).slice(0, 2), 26, 26, p.case, 4.6); }
  if (part === 1) return; if (part === 2) tube([at(0.6, 19), at(0.88, 18)], p.metalS, 4.6); tube([at(0.86, 24), at(0.94, 24)], p.case, 4);
}
/** Soup. Tomato. He will not eat it. Steam rises; at the end of the story he licks it, once. */
function soup(s) {
  const { p, t } = s; push(92, -40); dot(0, -6, 92, 20, p.soupS, 4.6); dot(0, -8, 80, 14, p.soup); for (const [x, y] of [[-30, -10], [20, -6], [44, -12]]) dot(x, y, 7, 4, p.soupH); loop([[-96, -6], [96, -6], [70, 50], [-70, 50]], p.bowl, 4.8, 4); brush([[-60, 12], [-40, 40]], 6, '#fff', 0.4, 0.4, 2); brush([[-80, 20], [80, 20]], 6, p.bowlS, 0.8, 0.8, 2);
  tube([[30, -20, 5], [70, -70, 5], [74, -78, 8]], p.metal, 3, 3); fade(0.6, () => { for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; brush([[-30 + i * 30, -24 - u * 40], [-24 + i * 30 + sin(t * 3 + i) * 10, -60 - u * 50], [-30 + i * 30, -90 - u * 60]], 8 * (1 - u), '#fff', 0.3, 0.1, 4); } }); pop();
}
export function figure(c, s, o) {
  s.D2.wav = clamp(s.v.glitch, 0, 2) * 3; start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, H = { col: p.case, shade: p.caseS, nail: null, fat: 1.15 }, held = v.prop > 0.5 ? () => soup(s) : null, both = v.prop > 0.5 && !AL.over && AL.x < 0 && abs(AL.x) < 140;
  torso(s); for (const A of [AL, AR]) { if (A.over) { if (v.lean < 0.8 || !A.front) arm(s, A, 1); } else arm(s, A); } for (const A of [AL, AR]) if (!A.over) hand(s, A, { ...H, held: !A.L ? held : null });
  frame(m, b); antenna(s); casing(s); features(s); unframe(); for (const A of [AL, AR]) if (A.over) { arm(s, A, 2); hand(s, A, { ...H, held: !A.L ? held : null }); }
}

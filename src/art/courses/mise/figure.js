// MISE, PUT TOGETHER: a throne. A white enamel and steel wheelchair with a high back curved like a vintage car and spice drawers down both sides,
// one of which is always slightly open with something trying to get out. In it, a white dress like a chef's jacket taken to a couturier,
// white opera gloves, a tape measure for a scarf, red cat-eye glasses on a chain and a silver bob cut with a ruler. And one pea.
import { lerp, loop, tube, brush, dot, push, pop, frame, unframe, fade } from '../../encora/ink.js';
import { start, headMatrix, bender, headAt, chestAt, armOf, armLine, hand, mirror, small } from '../../cast/kit/parts.js';
import { faceShape, eye, brow, mouth, nose, arm, letters, extras } from '../kit.js';

const { sin, cos, max, min, abs } = Math;
const FACE = [[76, -126], [104, -66], [110, -14], [108, 24], [96, 72], [70, 116], [34, 146]];
const ROWS = [-300, -196, -92, 12];
/** One drawer: a label, a knob, and how far it is open. */
function drawer(s, x, y, q, k, i) {
  const { p, t } = s, o = k * (30 + (i % 3) * 8), X = x + q * o * 0.4, Y = y + o * 0.2; loop([[X - 34, Y - 32, 1], [X + 34, Y - 32, 1], [X + 34, Y + 32, 1], [X - 34, Y + 32, 1]], p.drawer, 4.4, 2);
  if (o > 4) { loop([[X - 34, Y + 32, 1], [X + 34, Y + 32, 1], [X + 30, Y + 32 + o * 0.5, 1], [X - 30, Y + 32 + o * 0.5, 1]], p.drawerS, 3.4, 2); const what = i % 3;
    if (what === 0) { for (let j = 0; j < 5; j++) { const a = t * 3 + j; dot(X - 40 + j * 20 + sin(a) * 4, Y - 40 - j % 2 * 14 - o * 0.4, 6, 6, j % 2 ? p.bulbA : p.bulbB, 2.4); } brush([[X - 50, Y - 40 - o * 0.4], [X + 50, Y - 46 - o * 0.4]], 2, p.ink, 0.9, 0.9, 3); }
    else if (what === 1) { push(X + q * 10, Y - 30 - o * 0.6, q * 0.4 + sin(t * 9) * 0.1); loop([[-10, 20], [-14, -20], [0, -36], [14, -24], [12, 20]], p.chicken, 3.6, 4); loop([[12, -28, 1], [34, -24, 1], [12, -16, 1]], p.beak, 3, 2); dot(4, -24, 3, 3, p.ink); loop([[-4, -34], [0, -48], [6, -36]], p.red, 2.4, 3); pop(); }
    else for (let j = 0; j < 3; j++) { push(X - 16 + j * 16, Y - 24 - o * 0.5 - j * 6, -0.3 + j * 0.3); loop([[-18, -12, 1], [18, -12, 1], [18, 12, 1], [-18, 12, 1]], p.paper, 2.6, 2); brush([[-18, -12], [0, 2], [18, -12]], 2, p.drawerS, 0.9, 0.9, 2); pop(); } } // fairy lights, a rubber chicken, thirty years of post
  loop([[X - 22, Y - 22, 1], [X + 22, Y - 22, 1], [X + 22, Y - 8, 1], [X - 22, Y - 8, 1]], p.label, 0, 2); dot(X, Y + 12, 6, 6, p.steel, 2.6);
}
/** The chair: a throne back, drawers both sides, the arm she leans on, the tops of the wheels. */
function chair(s) {
  const { p, v } = s, f = s.floor; loop([[-170, f + 40, 1], [-196, -120], [-186, -420], [-120, -540], [0, -566], [120, -540], [186, -420], [196, -120], [170, f + 40, 1]], p.chair, 6.4, 6);
  loop([[60, -556], [120, -540], [186, -420], [196, -120], [170, f + 40, 1], [120, f + 40], [140, -120], [140, -420]], p.chairS, 0, 4); brush([[-150, -460], [-100, -526], [-10, -548]], 12, p.chairH, 0.2, 0.2, 4); tube([[-186, -420, 8], [-120, -540, 8], [0, -566, 8], [120, -540, 8], [186, -420, 8]], p.steel, 4, 5);
  for (const q of [-1, 1]) { loop([[q * 186, -380, 1], [q * 276, -360, 1], [q * 276, 130, 1], [q * 186, 130, 1]], p.chairS, 5, 2); ROWS.forEach((y, i) => drawer(s, q * 231, y + 40, q, max(v.open, q < 0 && i === 3 ? v.peek * 0.3 : 0), i + (q > 0 ? 1 : 0))); }
  for (const q of [-1, 1]) { dot(q * 250, f + 90, 150, 150, p.steel, 5); dot(q * 250, f + 90, 126, 126, p.chairS, 4); dot(q * 250, f + 90, 30, 30, p.steel, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + s.t * 0.2; brush([[q * 250 + cos(a) * 30, f + 90 + sin(a) * 30], [q * 250 + cos(a) * 124, f + 90 + sin(a) * 124]], 5, p.steelS, 1, 1, 2); } }
}
function armrest(s) { const { p } = s; for (const q of [-1, 1]) { loop([[q * 120, 120, 1], [q * 260, 110, 1], [q * 266, 150, 1], [q * 120, 160, 1]], p.chair, 5, 2); tube([[q * 120, 116, 5], [q * 262, 108, 5]], p.steel, 3, 2); } }
function bobBack(s) { const { p } = s; loop([[-130, 140, 1], [-150, 40], [-148, -80], [-100, -160], [0, -180], [100, -160], [146, -80], [142, 20], [130, 92, 1], [60, 100], [-60, 120]], p.hair, 6, 6); }
/** The bob: one side to the jaw, the other shorter, not one hair out of place. Except one. */
function bobFront(s) {
  const { p, v, t } = s, e = v.hair; loop([[30, -176, 1], [-60, -170], [-126, -118], [-146, -30], [-148, 60], [-140, 140, 1], [-100, 138, 1], [-108, 40], [-96, -40], [-50, -96], [10, -112], [60, -96], [100, -60], [110, 10], [112, 88, 1], [138, 88, 1], [142, 0], [132, -96], [90, -156]], p.hair, 5.4, 5);
  brush([[-20, -164], [-96, -132], [-132, -50], [-136, 40]], 16, p.hairH, 0.1, 0.1, 4); brush([[60, -150], [120, -90], [130, 0], [128, 70]], 14, p.hairS, 0.1, 0.1, 4); brush([[-60, -140], [-30, -110], [20, -110]], 6, p.hairH, 0.4, 0.4, 3);
  push(70, -178, 0.4 + sin(t * 3) * 0.1); brush([[0, 0], [10, -20], [0, -36], [12, -46]], 4, p.hairS, 0.9, 0.4, 3); pop(); // the one at the back she does not know about
  if (e > 0.4) for (const [x, y, a] of [[-140, -40, -2.6], [-120, -120, -2.2], [120, -120, -0.9], [140, 20, -0.4], [0, -176, -1.6]]) brush([[x, y], [x + cos(a) * 40 * e, y + sin(a) * 40 * e], [x + cos(a + 0.6) * 60 * e, y + sin(a + 0.6) * 60 * e]], 7, p.hair, 0.8, 0.2, 3);
}
/** Red cat-eye glasses on a chain. gl 1 = down her nose, for looking over. */
function glasses(s) {
  const { p, v } = s, T = v.turn, y = 4 + v.gl * 34; for (const q of [-1, 1]) { const x = q * 58 * v.fw + T * 20; fade(0.25, () => loop([[x - q * 40, -16 + y], [x + q * 44, -32 + y], [x + q * 34, 12 + y], [x, 22 + y], [x - q * 34, 12 + y]], p.lens, 0, 4)); tube([[x - q * 40, -16 + y, 3.6], [x, -22 + y, 3.6], [x + q * 44, -32 + y, 4.6], [x + q * 34, 12 + y, 3.4], [x, 22 + y, 3], [x - q * 34, 12 + y, 3], [x - q * 40, -16 + y, 3.6]], p.frame, 3, 4);
    if (v.glint > 0.5) fade(min(1, v.glint - 0.3), () => { push(x - 14, y - 6, 0.6); loop([[0, -20, 1], [5, -5, 1], [20, 0, 1], [5, 5, 1], [0, 20, 1], [-5, 5, 1], [-20, 0, 1], [-5, -5, 1]], '#ffffff', 2.4, 2); pop(); }); }
  tube([[-14 + T * 20, -16 + y, 4], [T * 20, -20 + y, 4], [14 + T * 20, -16 + y, 4]], p.frame, 3, 3); 
}
export function features(s) {
  const { v, p } = s, T = v.turn; nose(s, { k: 1.02 }); mouth(s, { w: 36, matte: 1 });
  for (const q of T < 0 ? [1, -1] : [-1, 1]) { const [X, Y, e] = eye(s, q, { W: 40, r: 22, lash: 13, wing: 1.3, x: 58, crow: 1, tilt: 0.08 }); brow(s, q, X, Y, e, { w: 11, arch: 1.5, len: 1 }); }
  for (const q of [-1, 1]) brush([[q * 88 + T * 12, 30], [q * 76 + T * 12, 70]], 6, p.skinS, 0.2, 0.2, 3); // cheekbones you could plate on
  glasses(s); 
  if (v.pen > 0.5) { push(116, -10, 0.9); tube([[-50, 0, 6], [50, 0, 6]], p.celery, 3.4, 2); loop([[50, -6, 1], [66, 0, 1], [50, 6, 1]], p.paper, 2.4, 2); pop(); }
  extras(s, [70, -80], p.lip);
}
/** The tape measure, worn like a scarf. */
function tape(s, br) { const { p } = s; for (const q of [-1, 1]) { const P = [[q * 30, -104], [q * 60, -60], [q * 66, 20 + br], [q * 62, 120 + q * 20]]; tube(P.map(([x, y]) => [x, y, 9]), p.tape, 3.4, 5); if (!small()) for (let i = 1; i < 8; i++) { const u = i / 8, a = P[Math.floor(u * 3)], b = P[Math.floor(u * 3) + 1], k = u * 3 % 1; brush([[lerp(a[0], b[0], k) - 8, lerp(a[1], b[1], k)], [lerp(a[0], b[0], k) - 2, lerp(a[1], b[1], k)]], 2, p.ink, 0.9, 0.9, 2); } } }
function torso(s) {
  const { v, p, t } = s, ch = chestAt(s), h = headAt(s), sh = v.sh, br = sin(t * 1.4) * 1.4; push(ch.x, ch.y, ch.a, ch.s * (1 - v.bsq * 0.6), ch.s * (1 + v.bsq));
  loop(mirror([[22, -116 - sh], [40, -102 - sh], [92, -96 - sh], [138, -80 - sh], [152, -44 - sh * 0.5], [140, 10], [116, 60]]), p.skin, 6); loop([[40, -98 - sh, 1], [92, -92 - sh], [136, -76 - sh], [150, -40], [138, 10], [100, -20], [60, -60 - sh]], p.skinS, 0);
  const D = [[0, 40 + br, 1], [-30, -40], [-60, -100 - sh, 1], [-140, -84 - sh], [-158, -44], [-146, 20], [-112, 100], [-100, 150], [-130, 240], [-144, 380, 1], [144, 380, 1], [130, 240], [100, 150], [112, 100], [146, 20], [158, -44], [140, -84 - sh], [60, -100 - sh, 1], [30, -40]]; loop(D, p.dress, 6.2); // plunging, but precise
  loop([[60, -98 - sh, 1], [140, -82 - sh], [156, -44], [144, 20], [110, 100], [98, 150], [128, 240], [142, 380, 1], [90, 380], [70, 160], [90, 40]], p.dressS, 0); for (const q of [-1, 1]) { tube([[0, 40 + br, 5], [q * 30, -40, 6], [q * 60, -98 - sh, 6]], p.celery, 3, 3); brush([[q * 70, 30], [q * 64, 100], [q * 70, 170]], 5, p.dressS, 0.4, 0.4, 3); for (const y of [70, 120, 170]) { dot(q * 32, y, 8, 8, p.steel, 3.4); dot(q * 32 - 2, y - 3, 3, 2, '#fff'); } }
  tube([[-110, 150, 6], [0, 156, 7], [110, 150, 6]], p.dressS, 0, 3); tape(s, br); pop();
  const nx = h.x - sin(h.a) * 104 * h.s, ny = h.y + 104 * h.s; tube([[ch.x + sin(ch.a) * 60, ch.y - 80 * ch.s - sh, 32 * ch.s], [lerp(ch.x, h.x, 0.5), (ch.y - 90 * ch.s + ny) / 2, 25], [nx, ny, 28 * h.s]], p.skin, 5.4); push(ch.x, ch.y, ch.a, ch.s); tube([[0, -106 - sh, 26], [0, -84 - sh, 36]], p.skin, 0); pop();
  loop([[nx - 28 * h.s, ny - 6], [nx + 28 * h.s, ny - 6], [nx + 28 * h.s, ny + 70 * h.s], [nx, ny + 54 * h.s], [nx - 26 * h.s, ny + 36 * h.s]], p.skinS, 0);
  push(ch.x, ch.y - sh, ch.a, ch.s); tube([[-60, -104, 9], [0, -112, 9], [60, -104, 9]], p.tape, 3.4, 4); pop();
}
/** The bowl, one tiny glass bowl between finger and thumb, and the pea. */
function bowl(s, A) { const { p, v, t } = s, x = A.x + sin(A.a) * 70, y = A.y - cos(A.a) * 70 - 10, r = s.face === 'sad' ? t * 2 : 0; push(x, y, sin(r) * 0.2); fade(0.6, () => loop([[-26, -12, 1], [26, -12, 1], [18, 12], [0, 18], [-18, 12]], p.lens, 0, 4)); tube([[-26, -12, 3], [-18, 12, 3], [0, 18, 3], [18, 12, 3], [26, -12, 3]], p.glass, 2.4, 4); tube([[-26, -12, 3], [26, -12, 3]], p.glass, 2.4, 2); if (v.pea > 0.5) { dot(0, 6, 9, 9, p.pea, 3); dot(-3, 3, 3, 3, p.peaH); } pop(); }
export function figure(c, s, o) {
  start(c, s, o); const m = headMatrix(s), b = bender(s), AL = armOf(s, -1), AR = armOf(s, 1), { p, v } = s, G = { from: 0.42, col: p.glove, colS: p.gloveS, colH: p.gloveH }, A = { w: [34, 32, 26, 22, 15], glove: G };
  const H = (Q) => { const bare = !Q.L && v.bare > 0.5; return { col: bare ? p.skin : p.glove, shade: bare ? p.skinS : p.gloveS, nail: bare ? p.lip : null, fat: 0.9 }; };
  const limb = (Q, part) => { const bare = !Q.L && v.bare > 0.5; arm(s, Q, part, bare ? { ...A, glove: { ...G, from: 0.62 } } : A); if (bare && part !== 1) { const { off } = armLine(Q); const q = off(0.62, 0); push(q[0], q[1], 0.4 + sin(s.t * 6) * 0.2); loop([[-14, 0], [14, 0], [10, 60], [-10, 70]], p.glove, 3.4, 3); pop(); } };
  chair(s); frame(m, b); bobBack(s); unframe(); torso(s); armrest(s);
  for (const Q of [AL, AR]) { if (Q.over) { if (v.lean < 0.8 || !Q.front) limb(Q, 1); } else { limb(Q); hand(s, Q, H(Q)); if (!Q.L) bowl(s, Q); } }
  frame(m, b); faceShape(s, { R: FACE }); features(s); bobFront(s); if (v.label > 0.5) { push(-6, -78, -0.12); loop([[-78, -20, 1], [78, -20, 1], [78, 20, 1], [-78, 20, 1]], p.paper, 3.4, 2); letters('FOREHEAD', 0, 1, 21, p.celeryS, 0); pop(); } unframe();
  for (const Q of [AL, AR]) if (Q.over) { limb(Q, 2); hand(s, Q, H(Q)); if (!Q.L) bowl(s, Q); }
}

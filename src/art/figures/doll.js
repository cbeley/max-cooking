// A GLAM CHIBI FIGURE, PUT TOGETHER (MAX-159): the shared rig for the friends drawn by hand from head to toe, so each one only says what
// makes her herself (hair, outfit, the thing in her hand). Proportions as Encora (encora.js): feet at 0,0, head centred at (0,-92), about
// 120 tall before the hair. Light from the top left, a soft shade on the right, thick plum outline.
//   doll(c, o, S)   S: { P: colours, hairBack(c,P,f), body(c,P,f), hairFront(c,P,f), face(c,P,f) extras on the face, prop(c,P,f,x,y) in the
//                        left hand, drawHead(c,P,f) for a face that is not a human one, arms: { sleeve, fore, hand, w }, poses: { happy, wait } right arm, left: 'hold'|'hip'|'down', head: { r, y } }
//   P needs: skin skinS lip iris lid brow blush ink-free colours. Optional: lash (eyelash colour), irisS.
import { OUT, TAU, blob, rr, poly, shine, ink, line, curve, limb, dot, soft, path, shadow, shadeIn, feel, steam } from './kit.js';

const { sin, cos, abs } = Math;
export { OUT, TAU, blob, rr, poly, shine, ink, line, curve, limb, dot, soft, path, shadow, shadeIn };

/** A glam eye: almond white, iris, a winged lid with a lash, shadow above. s: -1 left, 1 right. lid 0..1 closes from the top. */
export function eye(c, x, y, f, s, P, lid, k = 1.1) {
  const { stage, eat, blink, happy } = f; c.save(); c.translate(x, y); c.scale(s * k, k);
  if (eat > 0.05 || blink || (stage === 0 && happy > 0.85 && (f.t % 4.3) < 0.8)) { curve(c, -5.5, 1.5, 0, -5, 5.5, 1, OUT, 2.8); line(c, [5, 1, 8.5, -1.5], OUT, 2.2); c.restore(); return; }
  if (P.lid) { curve(c, -4.5, -4.5, 1, -10, 7, -3.5, P.lid, 3.4); if (P.lidH) curve(c, -2, -6.5, 1, -9, 4.5, -5.5, P.lidH, 1.4); }
  path(c, [[-6, 0], [-3, -4.5], [3, -4.8], [6.5, -1.2], [3, 3.6], [-3, 3.4]]); ink(c, '#fff', 0);
  const look = stage === 1 ? 1.4 : 0, ir = stage === 2 ? 2.3 : 3.4; c.save(); c.clip(); dot(c, look, 0, ir, P.iris); dot(c, look, 0.5, ir * 0.5, OUT); dot(c, look - 1.2, -1.2, 1.1, '#fff');
  if (lid > 0) { c.fillStyle = P.skin; c.fillRect(-8, -6, 16, 6 * lid); } c.restore();
  const ly = -4.6 + 5 * lid; curve(c, -6.5, 0, -2, ly - 1.5, 6.8, ly + 2 - lid, OUT, 2.8); if (!P.plain) { line(c, [6.4, ly + 1.4 - lid, 9.5, ly - 2.5], OUT, 2.4); line(c, [3.6, ly, 5.6, ly - 3.2], OUT, 1.6); } // P.plain: no wing, no lash
  curve(c, -5, 3.6, 0, 5, 4.5, 3.2, OUT, 1.2); c.restore();
}
export function brow(c, x, y, f, s, col) {
  const a = f.stage === 2 ? 3 + f.rage * 1.5 : f.stage === 1 ? (s > 0 ? -2 : 0.5) : -1.2 - f.happy;
  c.save(); c.translate(x, y); c.scale(s, 1); curve(c, -5, 1 + a, 0, -2.5 + a * 0.4, 6.5, 0.6, col, 2.4); c.restore();
}
/** Lips. Happy: an open smile. Impatient: a pout. Furious: open, shouting. Eating: chewing. */
export function lips(c, f, x, y, col, plain) {
  const { stage, eat, t } = f; c.save(); c.translate(x, y);
  if (eat > 0.05) { const j = abs(sin(t * 13)); soft(c, [[-5, 0], [0, -2.4 + j], [5, 0], [0, 3 - j]], col, 2.2); c.restore(); return; }
  if (plain && stage < 2) { curve(c, -6, -1, 0, stage === 0 ? 3 + 2 * f.happy : 0, 6, -1, OUT, 2.4); c.restore(); return; } // a plain mouth
  if (stage === 0) {
    const h = 3 + 2.5 * f.happy; path(c, [[-7.5, -1.6], [-3, -1.2], [0, -0.4], [3, -1.2], [7.5, -1.6], [3.5, h + 1], [-3.5, h + 1]]); ink(c, '#8e2338', 2.2);
    c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-7, -2, 14, 2.6); c.restore(); curve(c, -7.5, -1.4, 0, h * 2.2 + 1.5, 7.5, -1.4, col, 2.6); curve(c, -6, -1.8, 0, -3.2, 6, -1.8, col, 1.8);
  } else if (stage === 1) { soft(c, [[-4.5, 0.5], [0, -2.6], [5.5, -0.6], [1, 2.8]], col, 2.2); dot(c, -1, -0.6, 0.8, '#fff'); }
  else { const j = sin(t * 30) * 0.6; soft(c, [[-6, -1], [0, -3.5], [6, -1], [5, 5 + j], [0, 7 + j], [-5, 5 + j]], '#8e2338', 2.4); c.beginPath(); c.ellipse(0, 4.4 + j, 3.5, 2, 0, 0, TAU); c.fillStyle = '#ff7288'; c.fill(); curve(c, -6, -1.2, 0, -3.8, 6, -1.2, col, 2.4); }
  c.restore();
}
/** An arm from the shoulder through the elbow to the hand: sleeve to the elbow, forearm, hand. */
export function arm(c, sx, sy, ex, ey, hx, hy, A) {
  const w = A.w || 7; limb(c, sx, sy, (sx + ex) / 2, (sy + ey) / 2, ex, ey, w + 0.5, A.sleeve); limb(c, ex, ey, (ex + hx) / 2, (ey + hy) / 2, hx, hy, w, A.fore);
  if (A.cuff) blob(c, ex + (hx - ex) * 0.75, ey + (hy - ey) * 0.75, 4.5, 3, A.cuff, 2, Math.atan2(hy - ey, hx - ex) + Math.PI / 2);
  blob(c, hx, hy, 5, 5, A.hand, 3); if (A.nail) dot(c, hx + 2.5, hy - 1.5, 1.2, A.nail);
}
/** A bell skirt or a gown from the waist down: top half-width w0 at y0, hem half-width w1 at y1. Returns the path points. */
export function skirt(c, y0, w0, y1, w1, col, colS, scallop) {
  const hem = []; const n = 8; for (let i = 0; i <= n; i++) hem.push([w1 - (i * 2 * w1) / n, y1 + (scallop && i % 2 ? 3 : 0)]);
  const pts = [[-w0, y0], [w0, y0], [w1 * 0.7, (y0 + y1) / 2], [w1, y1 - 2], ...hem, [-w1, y1 - 2], [-w1 * 0.7, (y0 + y1) / 2]];
  path(c, pts); ink(c, col, 4); if (colS) shadeIn(c, w1 * 0.25, colS, 0.55); path(c, pts); ink(c, null, 4); return pts;
}
/** Two legs and two shoes, heels or flats. */
export function legs(c, P, x, y0, col, shoe, heel) {
  for (const d of [-1, 1]) { rr(c, d * x - 3, y0, 6, -y0 - 4, 2.5, col, 2.8); blob(c, d * (x + 1.5), -4, 6, 3.6, shoe, 2.8); if (heel) line(c, [d * (x - 3), -3, d * (x - 4), 0], OUT, 2.4); shine(c, d * (x + 1.5) - 2, -5, 1.6, 0.8, 0, 0.6); }
}
/** Shoulders, neck and a bodice. top: neckline points from the left shoulder to the right. */
export function bodice(c, P, col, colS, neck = 'sweet') {
  soft(c, [[-21, -70], [-10, -80], [-5, -86], [5, -86], [10, -80], [21, -70], [0, -66]], P.skin, 3.5); curve(c, -12, -74, -6, -73, -2, -71, P.skinS, 1.6); curve(c, 12, -74, 6, -73, 2, -71, P.skinS, 1.6);
  const pts = neck === 'high' ? [[-13, -50], [-16, -66], [-18, -72], [-6, -78], [6, -78], [18, -72], [16, -66], [13, -50]] : neck === 'v' ? [[-13, -50], [-16, -66], [-19, -72], [-8, -76], [0, -62], [8, -76], [19, -72], [16, -66], [13, -50]] : [[-13, -50], [-16, -64], [-16, -72], [-8, -75], [0, -70], [8, -75], [16, -72], [16, -64], [13, -50]];
  path(c, pts); ink(c, col, 3.5); if (colS) shadeIn(c, 4, colS, 0.5); path(c, pts); ink(c, null, 3.5);
}
/** The head: face, cheeks, eyes, brows, nose, lips, ears hidden by the hair. */
function head(c, P, f, S) {
  const r = (S.head && S.head.r) || 22;
  blob(c, 0, -97, r, r - 1, P.skin, 4); c.save(); c.beginPath(); c.ellipse(0, -97, r - 2, r - 3, 0, 0, TAU); c.clip(); c.globalAlpha = 0.45; blob(c, r * 0.65, -90, 14, 18, P.skinS, 0); c.restore();
  c.globalAlpha = 0.5; blob(c, -12, -88, 4.5, 2.8, P.blush, 0); blob(c, 12, -88, 4.5, 2.8, P.blush, 0); c.globalAlpha = 1;
  const lid = f.stage === 1 ? 0.45 : f.stage === 2 ? 0.25 : 0;
  eye(c, -8.5, -96, f, -1, P, lid); eye(c, 8.5, -96, f, 1, P, lid); brow(c, -9, -105, f, -1, P.brow); brow(c, 9, -105, f, 1, P.brow);
  curve(c, 0, -93, 1.5, -89, -0.5, -88.5, P.skinS, 1.6); lips(c, f, 0, -83, P.lip, P.plain);
}
/** Where the right hand goes for a mood. */
function pose(f, S) {
  const t = f.t, sw = sin(t * 9) * 8 * f.happy;
  if (f.eat > 0.05) return [26, -66, 13 + abs(sin(t * 13)) * 2, -80];
  if (f.stage === 0) return S.poses && S.poses.happy ? S.poses.happy(f) : [30, -76, 33 + sw * 0.4, -96 + abs(sw) * 0.3];
  if (f.stage === 1) return S.poses && S.poses.wait ? S.poses.wait(f) : [31, -60, 17, -55];
  return [31, -80, 28 + sin(t * 26) * 3, -98 + sin(t * 26 + 1) * 3];
}
export { pose };
export function doll(c, o, S) {
  const f = feel(o), t = f.t, P = S.P, { stage } = f, A = Object.assign({ sleeve: P.skin, fore: P.skin, hand: P.skin }, S.arms);
  shadow(c, S.shadow || 28);
  const wob = stage === 2 ? sin(t * 40) * 1.2 * f.rage : 0, bounce = stage === 0 ? abs(sin(t * 3.2)) * 3 * f.happy : 0;
  c.translate(wob, -bounce); c.rotate(stage === 1 ? 0.03 : sin(t * 1.7) * 0.018);
  if (S.behind) S.behind(c, P, f); if (S.hairBack) S.hairBack(c, P, f);
  S.body(c, P, f);
  const L = S.left || 'hip';
  if (L === 'hold') { arm(c, -19, -70, -29, -58, -30, -46, A); if (S.prop) { c.save(); c.translate(-31, -47); S.prop(c, P, f); c.restore(); } }
  else if (L === 'down') arm(c, -19, -70, -24, -56, -22, -42, A);
  else arm(c, -19, -70, -29, -60, -16, -55, A);
  const [rx, ry, hx, hy] = pose(f, S); arm(c, 19, -70, rx, ry, hx, hy, A);
  if (S.propR) { c.save(); c.translate(hx, hy); S.propR(c, P, f); c.restore(); }
  c.save(); c.translate(0, -98); c.rotate(stage === 1 ? -0.08 : sin(t * 1.9) * 0.03); c.translate(0, 98);
  if (S.drawHead) S.drawHead(c, P, f); else head(c, P, f, S); if (S.face) S.face(c, P, f); if (S.hairFront) S.hairFront(c, P, f);
  c.restore();
  steam(c, f, -96, 24);
}
/** A diva gown (MAX-162): hugs to the knee (half-width wk at yk), then flares to a hem w1 wide at y1. slit: a slit on the right, showing a leg. */
export function mermaid(c, y0, w0, yk, wk, y1, w1, col, colS, slit, skin) {
  const pts = [[-w0, y0], [w0, y0], [w0 + 3, (y0 + yk) / 2], [wk, yk], [w1, y1 - 3], [w1 * 0.5, y1 + 1], [0, y1 - 1], [-w1 * 0.5, y1 + 1], [-w1, y1 - 3], [-wk, yk], [-w0 - 3, (y0 + yk) / 2]];
  path(c, pts); ink(c, col, 4); if (colS) shadeIn(c, w0 * 0.4, colS, 0.55);
  if (slit) { path(c, [[5, yk - 8], [9, yk - 8], [w1 * 0.55, y1], [3, y1]]); ink(c, skin, 0); line(c, [5, yk - 8, 3, y1 - 1], OUT, 2); line(c, [9, yk - 8, w1 * 0.55, y1 - 1], OUT, 2); }
  path(c, pts); ink(c, null, 4); shine(c, -w0 * 0.6, (y0 + yk) / 2, 2.2, 8, 0.15, 0.5);
}
/** A goddess's aura (MAX-162): outlined four-point sparkles in her colours that twinkle in turn, and motes circling her. Draw first, behind. */
export function aura(c, f, col, glow) {
  const S = [[-38, -124, 1], [40, -108, 0.85], [-42, -66, 0.75], [42, -46, 0.95], [-28, -150, 0.7], [32, -146, 0.8], [-40, -24, 0.6], [24, -160, 0.5]];
  c.save(); S.forEach(([x, y, k], i) => {
    const tw = 0.6 + 0.4 * Math.sin(f.t * 3 + i * 1.7), r = 10 * k * tw, star = (rr2, fill) => { c.beginPath(); c.moveTo(x, y - rr2); c.quadraticCurveTo(x, y, x + rr2 * 0.75, y); c.quadraticCurveTo(x, y, x, y + rr2); c.quadraticCurveTo(x, y, x - rr2 * 0.75, y); c.quadraticCurveTo(x, y, x, y - rr2); c.fillStyle = fill; c.fill(); };
    star(r + 2.5, OUT); star(r, i % 3 === 1 ? glow || col : col); dot(c, x, y, r * 0.22, '#fff');
  });
  for (let i = 0; i < 6; i++) { const a = f.t * 0.8 + i * 1.05, x = Math.cos(a) * 36, y = -84 + Math.sin(a) * 58; dot(c, x, y, 1.6, '#fff'); }
  c.restore();
}
/** Strappy heels on bare legs, one knee turned in a little: a stage stance. */
export function heels(c, P, shoe, y0 = -18) {
  for (const d of [-1, 1]) { const x = d * 5 + (d > 0 ? -1.5 : 0); rr(c, x - 2.6, y0, 5.2, -y0 - 5, 2.4, P.skin, 2.6); path(c, [[x - 4, -5], [x + 5, -6], [x + 6, -2], [x - 3, -1.5]]); ink(c, shoe, 2.4); line(c, [x - 3, -2, x - 3.5, 1], OUT, 2.4); line(c, [x - 2, -8, x + 2.6, -8], shoe, 1.6); }
}

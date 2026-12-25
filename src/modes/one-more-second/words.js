// Lettering for the duel: what she says, what her afterimage admits, the big words, the meters.
import { clamp, loop, brush, dot, push, pop } from '../../art/encora/ink.js';
import { HOLD } from './rules.js';

const { sin, cos, exp, min, max, floor } = Math;
const SAY = 'italic 900 ', SERIF = '"Bodoni 72","Didot","Bodoni MT","Playfair Display",Georgia,"Liberation Serif",serif', HEAVY = 'Anton,Impact,"Haettenschweiler","Arial Narrow Bold","Arial Black","Liberation Sans Narrow",sans-serif', LINE = 46;
export function text(c, s, x, y, size, col, o = {}) { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.font = (o.serif ? SAY : '900 ') + size + 'px ' + (o.serif ? SERIF : HEAVY); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.edge) { c.lineWidth = size * 0.22; c.strokeStyle = o.edge; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
/** Each letter lands on its own, and everything lands twice. */
function big(c, w, x, y, size, age, p, t) {
  if (age < 0 || age > w.life) return; c.font = '900 ' + size + 'px ' + HEAVY; const L = [...w.s], Ws = L.map((h) => c.measureText(h).width * 1.04), tot = Ws.reduce((a, b) => a + b, 0);
  for (let e = 1; e >= 0; e--) { let X = x - tot / 2; L.forEach((h, i) => { const a = age - i * 0.035 - e * 0.1; if (a > 0) { const k = 1 + 1.5 * exp(-a * 13) * cos(a * 26), out = 1 - clamp((age - w.life + 0.25) * 4); c.save(); c.translate(X + Ws[i] / 2 + e * 9, y + e * 10 + sin(t * 9 + i) * 5 - (1 - out) * 60); c.rotate(sin(t * 5 + i * 1.4) * 0.07); c.scale(k * out, k * (1 + 0.2 * exp(-a * 8)) * out); c.font = '900 ' + size + 'px ' + HEAVY; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.2; c.strokeStyle = p.ink; c.strokeText(h, 0, size * 0.04); c.fillStyle = e ? p.lipS : p[w.col] || w.col; c.fillText(h, 0, 0); c.restore(); } X += Ws[i]; }); }
}
/** The widest a word may be beside her, so that shakes and zooms never push a letter out of the frame. */
export const SIDE = { x: 526, wide: 372 };
export function fitted(c, s, size) { c.font = '900 100px ' + HEAVY; const w = [...s].reduce((a, h) => a + c.measureText(h).width * 1.04, 0) / 100; return min(size, SIDE.wide / (w + 0.25)); }
/** Two words: one on each side of her. One word: both sides, the second a beat late, because everything of hers happens twice. */
export function bigWords(c, g) { const { p } = g.her.S; for (const w of g.words) { const two = w.s.split(' '), L = two.length > 1 ? two : [w.s, w.s], z = min(...L.map((s) => fitted(c, s, w.size * 1.1))); for (const i of [0, 1]) big(c, { ...w, s: L[i] }, 800 + (i ? 1 : -1) * SIDE.x, 590 + (i ? 14 : -14), z, w.age - i * 0.16, p, g.t); } }
/** Round one points at her eyes. Round two only speaks up when they change. After that you are on your own. */
/** While this can be true, the BIG PUPILS sign may be on the left, so her side remark goes above it (MAX-134). */
export const hintMay = (g) => g.mode === 'cook' && !g.learned && g.rounds <= 2;
export function hint(c, g) {
  if (!hintMay(g)) return; const tiny = g.tell > 0.5; if (g.rounds === 2 && !tiny) return; const { p } = g.her.S, t = g.t, r = (tiny ? 62 : 70) + 5 * sin(t * (tiny ? 22 : 5)), col = tiny ? '#ff3d2e' : p.gold;
  for (const i of [0, 1]) { const q = g.spot('eyes', i); for (const [w, k] of [[13, p.ink], [7, col]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.ellipse(q.x, q.y, r, r * 0.86, 0, 0, Math.PI * 2); c.stroke(); } }
  const q = g.spot('eyes', 0), x = 262, y = 418 + sin(t * 3) * 5, lines = tiny ? ['TINY!', g.holdMode ? 'LET GO NOW!' : 'PULL NOW!'] : ['BIG PUPILS?', g.holdMode ? 'KEEP HOLDING' : 'WAIT...'], k = tiny ? 1.12 + 0.06 * sin(t * 24) : 1; brush([[x + 150, y - 10], [(x + q.x) / 2 + 70, y - 34], [q.x - r - 10, q.y + 12]], 17, p.ink, 0.9, 0.5); brush([[x + 152, y - 10], [(x + q.x) / 2 + 70, y - 34], [q.x - r - 14, q.y + 12]], 8, col, 0.9, 0.5);
  push(x, y, -0.04, k); loop([[-172, -56], [0, -62], [172, -54], [180, 0], [170, 56], [0, 62], [-170, 56], [-180, 0]], tiny ? '#ff3d2e' : '#fff3e2', 7); pop(); lines.forEach((s, i) => text(c, s, x, y + (i ? 25 : -24) * k, (i ? 46 : 48) * k, tiny ? '#ffffff' : p.ink, { rot: -0.04 }));
}
export function bubble(c, b, p, t, dodge) {
  const a = b.age; if (a < 0) return; const out = clamp((a - b.life + 0.16) * 6), k = (1 - exp(-a * 16) * cos(a * 24)) * (1 - out); if (k < 0.02) return; const small = b.truth, size = small ? 31 : 42, lh = small ? 35 : LINE; c.font = SAY + size + 'px ' + SERIF;
  const rows = [[]]; let cur = 0; for (const w of b.text.split(' ')) { const m = c.measureText(w + ' ').width; if (cur + m > (small ? 260 : 330) && cur) { rows.push([]); cur = 0; } rows[rows.length - 1].push(w); cur += m; } const lines = rows.map((r) => r.join(' ')), w = max(...lines.map((l) => c.measureText(l).width)) / 2 + 36, h = lines.length * lh / 2 + 22, y = (dodge ? min(b.y, 326 - h) : b.y) + sin(t * 1.7) * 4, s = b.side, x = clamp(dodge ? max(b.x, w + 186) : b.x, w + 34, 1566 - w), rot = sin(t * 1.3) * 0.015 - s * 0.03, j = (i) => sin(t * 2.2 + i * 2) * 4;
  push(x, y, rot, k); const tail = s > 0 ? [[w + j(4), 0], [w - 20, h + j(5)], [10, h + 7], [-w * 0.5, h + 4, 1], [-w - 48, h + 34, 1], [-w + 16, h - 14, 1], [-w + 2, h * 0.3]] : [[w + j(4), h * 0.2], [w - 10, h - 14, 1], [w + (small ? 34 : 54), h + 30, 1], [w * 0.5, h + 4, 1], [-w * 0.2, h + 7], [-w + 10, h - 4 + j(5)]]; loop([[-w + 20, -h + j(1)], [0, -h - 9 + j(2)], [w - 16, -h + 4 + j(3)], ...tail, [-w + j(6), 0]], small ? p.bg2 : b.shout ? p.gold : '#fffaf0', small ? 4 : 7); pop();
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); let n = 0; const vis = floor(a * 34); lines.forEach((l, i) => { const lx = -c.measureText(l).width / 2, Y = (i - (lines.length - 1) / 2) * lh, seen = l.slice(0, max(0, vis - n)); n += l.length + 1; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = SAY + size + 'px ' + SERIF; c.fillStyle = small ? '#fffaf0' : p.ink; c.fillText(seen, lx, Y); }); c.restore();
}
/** The way out for a mouse. Only there when the duel was opened from the game. */
export const LEAVE = { x: 118, y: 178, w: 124, h: 42 };
function pill(c, s, y, p) { c.font = '900 27px ' + HEAVY; const m = min(1540, c.measureText(s).width + 56) / 2; loop([[800 - m, y - 18], [800, y - 23], [800 + m, y - 18], [800 + m + 8, y], [800 + m, y + 18], [800, y + 22], [800 - m, y + 18], [800 - m - 8, y]], p.ink, 0); text(c, s, 800, y + 1, 27, '#fff3e2'); }
export function hud(c, g) {
  const { p } = g.her.S, t = g.t, hop = (k) => 1 + 0.5 * exp(-k * 6) * cos(k * 22); text(c, 'HER SAUCE', 56, 62, 36, '#fff3e2', { align: 'left', edge: p.ink }); text(c, 'YOUR NERVE', 1544, 62, 36, '#fff3e2', { align: 'right', edge: p.ink });
  if (g.leave) { c.fillStyle = p.ink; c.beginPath(); c.roundRect(LEAVE.x - LEAVE.w / 2, LEAVE.y - LEAVE.h / 2, LEAVE.w, LEAVE.h, 14); c.fill(); text(c, 'LEAVE', LEAVE.x, LEAVE.y + 1, 27, '#fff3e2'); }
  for (let i = 0; i < g.top; i++) { const on = g.sauce > i || (g.mode === 'over' && g.won); push(76 + i * 46, 116, on ? sin(t * 4 + i) * 0.08 : 0, g.sauce === i + 1 ? hop(g.sauceAge) : 1); loop([[0, -30, 1], [17, 0], [11, 19], [-11, 19], [-17, 0]], on ? p.hairM : 'rgba(255,243,226,.4)', 5); if (on) brush([[-8, -2], [-6, 9]], 6, p.hairH, 0.9, 0.5, 2); pop(); }
  for (let i = 0; i < g.nerve0; i++) { const on = g.nerve > i; push(1520 - i * 52, 116, on ? sin(t * 3 + i) * 0.06 : 0.5, g.nerve === i ? hop(g.nerveAge) : 1); if (on) { loop([[0, -24], [20, -12], [24, 8], [8, 20], [-14, 20], [-24, 2], [-16, -16]], '#fffaf0', 5); dot(1, -1, 10, 10, '#ffbe38', 3.5); } else loop([[-20, 4], [-12, -8], [-3, 2, 1], [6, -8, 1], [14, 0, 1], [20, 4], [10, 20], [-10, 20]], 'rgba(255,243,226,.45)', 4); pop(); }
  if (g.holdMode) { holdHud(c, g); return; }
  if (g.mode === 'attract') { const start = g.leave ? 'BIG PUPILS: WAIT. TINY PUPILS: PULL!   CLICK, SPACE OR PAD A TO START' : 'BIG PUPILS: WAIT. TINY PUPILS: PULL!   CLICK, SPACE OR ANY PAD BUTTON TO START'; big(c, { s: 'ONE MORE', col: 'gold', life: 1e9 }, 286, 690, fitted(c, 'ONE MORE', 112), max(0.001, g.t - 0.2), p, t); big(c, { s: 'SECOND', col: 'spot', life: 1e9 }, 1318, 690, fitted(c, 'SECOND', 126), max(0.001, g.t - 0.6), p, t); pill(c, start, 866, p); } else if (g.mode === 'cook' && g.rounds < 4 && !g.learned) pill(c, 'PULL WHEN HER PUPILS GO TINY. CLICK THE PAN OR PRESS SPACE. HER MOUTH LIES', 866, p); else if (g.mode === 'hold') { const h = g.hold; pill(c, h.who ? (h.n > 1 ? 'SHE GAVE YOU A SECOND SECOND' : 'YOU ARE HOLDING. ONE MORE SECOND') : h.n > 1 ? 'SHE WANTS ANOTHER SECOND' : 'SHE IS HOLDING. ONE MORE SECOND', 866, p); } else if (g.mode === 'result' && g.why && g.mt > 0.7 && g.rounds < 6) pill(c, g.why, 866, p); else if (g.mode === 'over' && g.mt > 1.5) pill(c, g.once ? 'PRESS ANYTHING TO GO ON' : g.leave ? 'SPACE FOR SECONDS. ESC TO LEAVE' : 'SPACE FOR SECONDS', 866, p);
}
/** The one more second itself, counted down over the yolk that is still in the pan. */
export function countdown(c, g) {
  if (!g.hold || g.mode !== 'hold') return; const { p } = g.her.S, h = g.hold, k = 1 - clamp(h.t / HOLD), x = 800 + (h.who ? 68 : -68), y = 712; dot(x, y, 70, 70, p.ink); c.lineWidth = 20; c.strokeStyle = h.n > 1 ? p.gold : '#ff3d2e'; c.beginPath(); c.arc(x, y, 54, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke(); dot(x, y, 42, 42, '#fffaf0'); text(c, String(h.n), x, y + 3, 62, p.ink, { rot: sin(g.t * 30) * 0.08 });
}

// ---------------------------------------------------------------- HOLD MODE (MAX-118): the rules on the screen, readable in five seconds
/** Her pupils as a meter: big and calm while it is safe, tiny and red when it is time to let go. Also used by the kitchen dare. */
export function eyeMeter(c, x, y, tell, t, o = {}) {
  const w = o.w || 430, h = o.h || 104, hot = tell >= 0.5, flash = hot && Math.floor(t * 8) % 2, ink = '#2b1030'; c.save(); c.translate(x, y);
  c.fillStyle = ink; c.beginPath(); c.roundRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 26); c.fill(); c.fillStyle = o.col || (hot ? (flash ? '#ff3d2e' : '#d11f3a') : '#2fb98a'); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 22); c.fill();
  const ex = -w / 2 + 70, r = 26 - 19 * clamp(tell); c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(ex, 0, 54, 36, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.strokeStyle = ink; c.stroke();
  c.fillStyle = hot ? '#d11f3a' : '#17897f'; c.beginPath(); c.arc(ex, 0, Math.max(r + 9, 15), 0, Math.PI * 2); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(ex, 0, r, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 8, -9, 5, 0, Math.PI * 2); c.fill();
  const tx = ex + 70 + (w - 140 - 10) / 2, room = w - 160, fit = (s, z) => { c.font = '900 ' + z + 'px ' + HEAVY; const m = c.measureText(s).width; return m > room ? z * room / m : z; };
  const top = o.top || (hot ? 'TINY PUPILS!' : 'BIG PUPILS'), bot = o.bot || (hot ? 'LET GO NOW!' : 'KEEP HOLDING'); text(c, top, tx, -21, fit(top, 34), '#fff3e2', { edge: ink }); text(c, bot, tx, 22, fit(bot, hot ? 44 : 38), hot ? '#ffe14d' : '#fff3e2', { edge: ink }); c.restore();
}
/** The button you are holding, pressed in while you hold it. */
function keyCap(c, g, x, y) {
  const d = g.down ? 7 : 0, ink = '#2b1030'; c.save(); c.translate(x, y); c.fillStyle = ink; c.beginPath(); c.roundRect(-118, -38, 236, 86, 18); c.fill(); c.fillStyle = g.down ? '#ffbe38' : '#fff3e2'; c.beginPath(); c.roundRect(-110, -34 + d, 220, 68 - d, 14); c.fill();
  text(c, 'SPACE', 0, 2 + d / 2, 40, ink); text(c, g.down ? 'HOLDING' : 'HOLD ME', 0, 76, 30, '#fff3e2', { edge: ink }); c.restore();
}
function holdHud(c, g) {
  const { p } = g.her.S, t = g.t, hop = (k) => 1 + 0.5 * exp(-k * 6) * cos(k * 22); text(c, 'HER SAUCE', 56, 62, 36, '#fff3e2', { align: 'left', edge: p.ink }); text(c, 'YOUR NERVE', 1544, 62, 36, '#fff3e2', { align: 'right', edge: p.ink });
  if (g.leave) { c.fillStyle = p.ink; c.beginPath(); c.roundRect(LEAVE.x - LEAVE.w / 2, LEAVE.y - LEAVE.h / 2, LEAVE.w, LEAVE.h, 14); c.fill(); text(c, 'LEAVE', LEAVE.x, LEAVE.y + 1, 27, '#fff3e2'); }
  for (let i = 0; i < g.top; i++) { const on = g.sauce > i || (g.mode === 'over' && g.won); push(76 + i * 46, 116, on ? sin(t * 4 + i) * 0.08 : 0, g.sauce === i + 1 ? hop(g.sauceAge) : 1); loop([[0, -30, 1], [17, 0], [11, 19], [-11, 19], [-17, 0]], on ? p.hairM : 'rgba(255,243,226,.4)', 5); pop(); }
  for (let i = 0; i < g.nerve0; i++) { const on = g.nerve > i; push(1520 - i * 52, 116, on ? sin(t * 3 + i) * 0.06 : 0.5, g.nerve === i ? hop(g.nerveAge) : 1); if (on) { loop([[0, -24], [20, -12], [24, 8], [8, 20], [-14, 20], [-24, 2], [-16, -16]], '#fffaf0', 5); dot(1, -1, 10, 10, '#ffbe38', 3.5); } else loop([[-20, 4], [-12, -8], [-3, 2, 1], [6, -8, 1], [14, 0, 1], [20, 4], [10, 20], [-10, 20]], 'rgba(255,243,226,.45)', 4); pop(); }
  const m = g.mode, h = g.hold, mine = m === 'hold' && h && h.who === 1, cooking = m === 'cook' || m === 'intro';
  if (m === 'attract') {
    big(c, { s: 'ONE MORE', col: 'gold', life: 1e9 }, 286, 640, fitted(c, 'ONE MORE', 112), max(0.001, g.t - 0.2), p, t); big(c, { s: 'SECOND', col: 'spot', life: 1e9 }, 1318, 640, fitted(c, 'SECOND', 126), max(0.001, g.t - 0.6), p, t);
    eyeMeter(c, 800, 76, (sin(t * 1.6) + 1) / 2 > 0.55 ? 1 : 0, t, { top: 'BIG PUPILS = HOLD', bot: 'TINY PUPILS = LET GO' }); keyCap(c, g, 1318, 744); pill(c, 'HOLD SPACE (OR THE MOUSE) TO COOK.  LET GO TO PULL.  LAST ONE OUT WINS, IF IT DOES NOT BURN', 866, p); return;
  }
  if (cooking || m === 'hold') eyeMeter(c, 800, 76, g.tell, t, mine ? { top: 'SHE PULLED!', bot: 'KEEP HOLDING!', col: '#e9a317' } : m === 'hold' ? { top: 'YOU PULLED', bot: g.tell >= 0.5 ? 'SHE WILL BURN!' : 'SHE IS HOLDING' } : !g.down && cooking ? { top: 'YOUR YOLK IS OUT', bot: 'HOLD TO COOK' } : undefined);
  if (cooking || mine) keyCap(c, g, 1318, 740);
  if (mine) { const k = 1 - clamp(h.t / HOLD), s = (k * HOLD).toFixed(1); text(c, 'HOLD ' + s, 1318, 600, 80, '#ffe14d', { edge: p.ink, rot: sin(t * 20) * 0.03 }); }
  const say = m === 'cook' ? (!g.down ? 'HOLD SPACE OR THE MOUSE BUTTON TO COOK YOUR YOLK' : g.tell >= 0.5 ? 'HER PUPILS ARE TINY: LET GO NOW!' : 'COOKING...  LET GO WHEN HER PUPILS GO TINY') : mine ? (h.n > 1 ? 'SHE GAVE YOU A SECOND SECOND! KEEP HOLDING' : 'SHE PULLED! KEEP HOLDING ONE MORE SECOND TO WIN') : m === 'hold' ? 'YOU PULLED. NOW SHE MUST LAST ONE MORE SECOND WITHOUT BURNING' : m === 'result' && g.why && g.mt > 0.7 ? g.why : m === 'over' && g.mt > 1.5 ? (g.once ? 'PRESS ANYTHING TO GO ON' : g.leave ? 'SPACE FOR SECONDS. ESC TO LEAVE' : 'SPACE FOR SECONDS') : '';
  if (say) pill(c, say, 866, p);
}

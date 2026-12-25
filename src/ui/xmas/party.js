// MAX NEW YEAR (MAX-174): confetti and fireworks, in place of the snow from 31 December to 2 January (src/ui/xmas/snow.js hands over).
// Pure drawing, no state: where everything is depends only on the time, so nothing is allocated per frame and nothing random is drawn.
//   confetti(c, t, a)        small paper bits tumbling down over the whole screen, behind the menus
//   fireworks(c, t, a, box)  bursts high in the sky; box = { x0, x1, y0, y1 } where they may go off (default: the top third of the screen)
//   bigConfetti(c, t, a)     a few big slow pieces in front, so the menu stays readable

const W = 1600, H = 900, OUT = '#2b1030', TAU = Math.PI * 2;
export const COLORS = ['#ff3d9e', '#ffd23f', '#3fa8ff', '#3fd96b', '#ff8a1f', '#b07cff', '#ffffff'];
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

function bit(i, k, t, speed) {
  const x0 = hash(i, k) * (W + 200) - 100, y0 = hash(i, k + 1) * (H + 80), v = speed * (0.6 + hash(i, k + 2) * 0.8), ph = hash(i, k + 3) * TAU;
  const y = ((y0 + t * v) % (H + 80)) - 40, x = x0 + Math.sin(t * (0.9 + hash(i, k + 4)) + ph) * 34;
  return [((x % (W + 200)) + W + 200) % (W + 200) - 100, y, ph];
}
/** Paper confetti: little rectangles that flip as they fall. a: strength 0..1. */
export function confetti(c, t, a = 1, n = 90) {
  c.save(); c.globalAlpha = 0.9 * a;
  for (let i = 0; i < n; i++) {
    const [x, y, ph] = bit(i, 3, t, 70), w = 6 + hash(i, 9) * 6, flip = Math.cos(t * (3 + hash(i, 10) * 4) + ph);
    c.save(); c.translate(x, y); c.rotate(t * (hash(i, 11) - 0.5) * 3 + ph); c.scale(1, Math.max(0.12, Math.abs(flip)));
    c.fillStyle = COLORS[i % COLORS.length]; c.fillRect(-w / 2, -w * 0.3, w, w * 0.6); c.restore();
  }
  c.restore();
}
/** A few big pieces in front: streamer curls and stars, slow. */
export function bigConfetti(c, t, a = 1) {
  c.save(); c.globalAlpha = 0.95 * a; c.lineJoin = 'round'; c.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const [x, y, ph] = bit(i, 17, t, 38), r = 12 + hash(i, 18) * 8; c.save(); c.translate(x, y); c.rotate(t * (hash(i, 19) - 0.5) * 1.4 + ph);
    if (i % 2) { c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r / 2, -r, 0, r, r / 2, 0); c.bezierCurveTo(r, -r, r * 1.4, r * 0.4, r * 1.6, 0); c.lineWidth = 10; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = COLORS[i % 6]; c.stroke(); }
    else { c.beginPath(); for (let k = 0; k < 10; k++) { const q = (k / 10) * TAU - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); } c.closePath(); c.fillStyle = COLORS[i % 6]; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }
    c.restore();
  }
  c.restore();
}
const CYCLE = 2.6;
/** Bursts in the sky: each one shoots up, opens into a ring of sparks and fades. Five go off in turn. */
export function fireworks(c, t, a = 1, box) {
  const b = box || { x0: 80, x1: W - 80, y0: 60, y1: 300 };
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const tt = t + i * (CYCLE / 5), n = Math.floor(tt / CYCLE), f = (tt % CYCLE) / CYCLE, x = b.x0 + hash(n * 5 + i, 1) * (b.x1 - b.x0), y = b.y0 + hash(n * 5 + i, 2) * (b.y1 - b.y0), col = COLORS[(n + i) % 6];
    if (f < 0.25) { const k = f / 0.25; c.globalAlpha = a; c.strokeStyle = '#fff6c0'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, b.y1 + 160 - (b.y1 + 160 - y) * k + 30); c.lineTo(x, b.y1 + 160 - (b.y1 + 160 - y) * k); c.stroke(); continue; }
    const k = (f - 0.25) / 0.75, r = 20 + 90 * Math.sqrt(k), fade = 1 - k; c.globalAlpha = a * fade;
    for (let s = 0; s < 14; s++) {
      const q = (s / 14) * TAU + n, ex = x + Math.cos(q) * r, ey = y + Math.sin(q) * r + k * k * 30, ix = x + Math.cos(q) * r * 0.6, iy = y + Math.sin(q) * r * 0.6 + k * k * 20;
      c.lineWidth = 6; c.strokeStyle = col; c.beginPath(); c.moveTo(ix, iy); c.lineTo(ex, ey); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, 2.6, 0, TAU); c.fill();
    }
  }
  c.restore();
}

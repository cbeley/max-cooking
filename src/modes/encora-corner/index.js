// ENCORA IN THE CORNER (MAX-089, step one): small and live beside the kitchen, reacting to what you cook. Only with ?encora=1.
// Self-contained: she listens to MAX.on, reads MAX.game, and draws on her own small canvas over the right-hand margin. She changes nothing in the game,
// takes no clicks, and never covers a tile. She hides for menus, pauses, stories and the duel.
import { makeCorner, EVENTS } from './rules.js';
import { text } from '../one-more-second/words.js';

/** Her window in the 1600x900 world: the margin right of the kitchen, above the pause button. */
export const BOX = { x: 1449, y: 500, w: 151, h: 334 };
const FRAME = { x: 7, y: 92, w: 137, h: 236 }, Z = 0.295, SAY = '900 ', FONT = '"Arial Black",Impact,"Liberation Sans",sans-serif';

const round = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
/** Draws her window with its top left corner at 0,0. */
export function draw(c, S) {
  const { x, y, w, h } = FRAME, p = S.her.S.p, k = 1 + S.hop * 0.05, cx = x + w / 2, cy = y + h;
  c.clearRect(0, 0, BOX.w, BOX.h); c.save(); c.translate(cx, cy); c.scale(k, 1 / k); c.translate(-cx, -cy);
  round(c, x, y, w, h, 22); c.fillStyle = p.ink; c.fill(); round(c, x + 4, y + 4, w - 8, h - 8, 18); c.fillStyle = p.gold; c.fill(); c.save(); round(c, x + 9, y + 9, w - 18, h - 18, 14); c.clip(); c.fillStyle = p.bg; c.fillRect(x, y, w, h);
  c.fillStyle = p.bg2; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + S.t * 0.15, r = 260; c.moveTo(cx, y + 110); c.lineTo(cx + Math.cos(a) * r, y + 110 + Math.sin(a) * r); c.lineTo(cx + Math.cos(a + 0.26) * r, y + 110 + Math.sin(a + 0.26) * r); } c.fill();
  S.her.draw(c, { x: cx, y: cy - 36, scale: Z, lw: 1.7, floor: 172, ghost: 0 }); c.restore();
  for (let i = 0; i < 4; i++) { const on = S.sauce > i; c.beginPath(); c.arc(x + 26 + i * 28, cy - 5, 8.5, 0, 7); c.fillStyle = p.ink; c.fill(); c.beginPath(); c.arc(x + 26 + i * 28, cy - 5, 5.5, 0, 7); c.fillStyle = on ? '#ff3d2e' : '#fff3e2'; c.fill(); } // her sauce
  c.restore(); if (S.say) bubble(c, S.say, p);
}
function bubble(c, b, p) {
  const k = Math.min(1, b.age * 9, (b.life - b.age) * 9); if (k <= 0) return; c.font = SAY + '17px ' + FONT; const rows = []; let row = ''; for (const w of b.text.split(' ')) { const t = row ? row + ' ' + w : w; if (row && c.measureText(t).width > 122) { rows.push(row); row = w; } else row = t; } rows.push(row);
  const h = rows.length * 20 + 14; c.save(); c.translate(75, 88); c.scale(k, k); c.translate(0, -h - 8); round(c, -73, 0, 146, h, 12); c.moveTo(-14, h - 2); c.lineTo(0, h + 14); c.lineTo(14, h - 2); c.closePath(); c.fillStyle = '#fffaf0'; c.strokeStyle = p.ink; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fill(); rows.forEach((s, i) => { const wide = c.measureText(s).width; text(c, s, 0, 17 + i * 20, wide > 134 ? 17 * 134 / wide : 17, p.ink); }); c.restore();
}
export function start(MAX) {
  const S = makeCorner(), cv = document.createElement('canvas'), c = cv.getContext('2d'), off = EVENTS.map((e) => MAX.on(e, (d) => S.on(e, d))); let last = performance.now(), raf = 0, odd = 0, key = '', z = 1; cv.id = 'encora-corner'; cv.style.cssText = 'position:fixed;pointer-events:none;z-index:2;display:none'; document.body.appendChild(cv);
  const place = () => { const g = document.querySelector('canvas:not(#encora-corner)'); if (!g) return; const r = g.getBoundingClientRect(), s = r.width / 1600, d = Math.min(2, window.devicePixelRatio || 1), k = [r.left, r.top, s, d].join(); if (k === key) return; key = k; z = s * d; cv.width = Math.ceil(BOX.w * z); cv.height = Math.ceil(BOX.h * z); Object.assign(cv.style, { left: r.left + BOX.x * s + 'px', top: r.top + BOX.y * s + 'px', width: BOX.w * s + 'px', height: BOX.h * s + 'px' }); };
  const frame = (now) => { raf = requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000), g = MAX.game, show = !!g && g.mode === 'play' && !(MAX.ui && MAX.ui.screen) && !MAX.manual; if (!show) { last = now; if (cv.style.display !== 'none') cv.style.display = 'none'; return; } if ((odd = !odd)) return; // 30 pictures a second are plenty at this size
    last = now; if (cv.style.display !== 'block') { key = ''; cv.style.display = 'block'; } place(); S.update(dt, g); c.setTransform(z, 0, 0, z, 0, 0); draw(c, S); };
  raf = requestAnimationFrame(frame); return { S, canvas: cv, stop() { cancelAnimationFrame(raf); off.forEach((f) => f()); cv.remove(); } };
}
if (typeof window !== 'undefined' && window.MAX && typeof document !== 'undefined' && document.body && /[?&]encora=1/.test(window.location ? window.location.search : '')) (window.MAX.modes = window.MAX.modes || {}).encoraCorner = start(window.MAX);

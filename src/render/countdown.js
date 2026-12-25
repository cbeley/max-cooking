// MAX NEW YEAR (MAX-174): what you see and hear of the COUNTDOWN SHIFT (rules in src/sim/countdown.js). Reacts to events only.
// The crowd's shout sits over the dining side (the big clock number in the middle is fx.js's own 'tick'); zero throws confetti along the
// pass, and the midnight dish gets fireworks over the customers' heads. Nothing is drawn over a cooker or a board for longer than a blink.
import { COUNT, ZERO, MIDNIGHT } from '../content/newyear.js';

const MAX = window.MAX;
const fx = () => MAX.fx, sfx = (n, o) => MAX.audio && MAX.audio.sfx && MAX.audio.sfx(n, o);
MAX.on('countdown', (e) => {
  const F = fx(); if (!F) return;
  if (e.n > 0) { F.text(COUNT[10 - e.n] || String(e.n), 800, 205, { size: 40 + (10 - e.n) * 3, color: e.n <= 3 ? '#ff3d9e' : '#ffd23f', life: 0.95, rise: 14, screen: true, rot: (e.n % 2 ? -0.06 : 0.06) }); return; }
  F.text(ZERO, 800, 200, { size: 64, color: '#ffd23f', life: 2.4, rise: 10, screen: true, rainbow: true });
  for (let i = 0; i < 6; i++) F.burst('confetti', 230 + i * 228, 170, { n: 40, power: 1.3 });
  sfx('cheer', { x: 800 });
});
MAX.on('midnight', (e) => {
  const F = fx(); if (!F) return; const L = MIDNIGHT[(Math.max(0, e.bonus | 0) / 5) % MIDNIGHT.length | 0];
  F.text(L + ' +' + e.bonus, e.x, 290, { size: 40, color: '#7fe9ff', life: 2.6, rise: 20, screen: true });
  for (const [x, y] of [[e.x, 160], [e.x - 260, 140], [e.x + 260, 140]]) { F.burst('sparks', x, y, { n: 26, power: 1.6 }); F.burst('stars', x, y, { n: 14, power: 1.4 }); }
  sfx('star', { x: e.x });
});

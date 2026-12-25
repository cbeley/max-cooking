// MAX NEW YEAR (MAX-174): what you see and hear of the COUNTDOWN SHIFT (rules in src/sim/countdown.js).
// The last ten seconds are the busiest of the shift, so nothing here goes over the kitchen, the pass, the tickets or a guest's banner:
// the crowd's count lives in the clock corner, as a party badge over the clock (which shows the same number) with the shout written
// inside it. fx.js's big number in the middle of the kitchen stays quiet in a COUNTDOWN SHIFT. Only at zero, when the cooking is over,
// does the party spill out over the kitchen (below TIME'S UP!), and the midnight dish gets its fireworks.
//   MAX.countdownHud(c)  called by src/ui/ui.js after the HUD
import { COUNT, ZERO, MIDNIGHT } from '../content/newyear.js';

const MAX = window.MAX;
const fx = () => MAX.fx, sfx = (n, o) => MAX.audio && MAX.audio.sfx && MAX.audio.sfx(n, o);
const OUT = '#2b1030', TAU = Math.PI * 2, PARTY = ['#3fa8ff', '#3fd96b', '#ff8a1f', '#b07cff', '#ff3d9e'];
const now = () => (MAX.ui && MAX.ui.t) || 0, reduced = () => !!(MAX.fx && MAX.fx.reduced && MAX.fx.reduced());
let shown = 0, since = 0; // the number in the badge, and when it changed

MAX.on('shiftstart', () => { shown = 0; });
MAX.on('countdown', (e) => {
  shown = e.n; since = now();
  if (e.n > 0) return;
  const F = fx(); if (!F) return;
  F.text(ZERO, 800, 640, { size: 72, color: '#ffd23f', life: 2.6, rise: 10, screen: true, rainbow: true });
  for (let i = 0; i < 6; i++) F.burst('confetti', 230 + i * 228, 170, { n: 40, power: 1.3 });
  sfx('cheer', { x: 800 });
});
MAX.on('midnight', (e) => {
  const F = fx(); if (!F) return; const L = MIDNIGHT[(Math.max(0, e.bonus | 0) / 5) % MIDNIGHT.length | 0];
  F.text(L + ' +' + e.bonus, 800, 740, { size: 44, color: '#7fe9ff', life: 2.8, rise: 16, screen: true });
  for (const [x, y] of [[e.x, 160], [e.x - 260, 140], [e.x + 260, 140]]) { F.burst('sparks', x, y, { n: 26, power: 1.6 }); F.burst('stars', x, y, { n: 14, power: 1.4 }); }
  sfx('star', { x: e.x });
});

/** Words in the game's own lettering (ui kit's txt): outlined, shrunk to fit max. */
const word = (c, s, x, y, size, fill, max) => MAX.ui.kit.txt(c, s, x, y, size, { fill, max, lw: size * 0.28 });
/** The party badge over the clock, the crowd's shout written inside it. Never wider than the HUD's left column, never over the pause button. */
function hud(c) {
  const g = MAX.game; if (!g || !g.cd || g.over || g.dishGoal || shown < 1 || shown > 10) return;
  const red = reduced(), age = now() - since, pop = red ? 1 : 1 + 0.35 * Math.max(0, 1 - age / 0.18), hot = shown <= 3, col = hot ? '#ff3d9e' : PARTY[shown % PARTY.length];
  c.save(); c.translate(84, 60); c.scale(pop, pop); c.rotate(red ? 0 : Math.sin(now() * 3) * 0.05);
  c.beginPath(); for (let k = 0; k < 24; k++) { const q = (k / 24) * TAU, r = k % 2 ? 60 : 72; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  word(c, String(shown), 0, -12, 62, hot ? '#ffd23f' : '#fff', 100);
  word(c, COUNT[10 - shown], 0, 24, 19, hot ? '#ffd23f' : '#fff', 96); // above the talking portrait's hat // what the crowd is shouting
  c.restore();
}
MAX.countdownHud = hud;

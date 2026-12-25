// MAX CHRISTMAS (MAX-141): one Santa hat for everybody, drawn on top of a live portrait and placed per character.
// The hat is drawn in head units: band centred at 0,0, about 280 wide; the cone leans up and flops to the right, the pompom hangs at about (184,-112).
// A live portrait tells where its head is (portrait.head(): x, y, s, a in portrait units); HATS moves, turns and sizes the hat for each face.

import { season } from '../../core/season.js';

const OUT = '#2b1030', RED = '#e8283c', RED_S = '#a3102c', RED_H = '#ff6a6a', FUR = '#fffaf2', FUR_S = '#d9e4f2';

/** Per character: dx, dy (head units, from the middle of the head), rot (radians, + leans right), z (size), flip (flop to the left). */
export const HATS = {
  _: { dx: 0, dy: -150, rot: 0.12, z: 0.9 },
  encora: { dx: -6, dy: -180, rot: 0.26, z: 0.9 },
  max: { dx: 4, dy: -150, rot: 0.1, z: 0.9 },
  rosa: { dx: 0, dy: -165, rot: -0.22, z: 0.88, flip: true },
  minnie: { dx: 0, dy: -138, rot: 0.14, z: 0.85 },
  colette: { dx: 0, dy: -142, rot: -0.16, z: 0.9, flip: true },
  bandit: { dx: 0, dy: -150, rot: 0.1, z: 0.9 },
  baron: { dx: 0, dy: -150, rot: 0.08, z: 0.95 },
  brenda: { dx: 0, dy: -168, rot: -0.1, z: 1, flip: true },
  dj: { dx: 0, dy: -150, rot: 0.14, z: 0.95 },
  scorchard: { dx: 0, dy: -145, rot: 0.2, z: 0.95 },
  nonna: { dx: 0, dy: -150, rot: -0.1, z: 0.9, flip: true },
  glorbulon: { dx: 0, dy: -165, rot: 0.12, z: 1 },
  ethel: { dx: 0, dy: -155, rot: -0.1, z: 0.9, flip: true },
  gerald: { dx: 0, dy: -150, rot: 0.14, z: 0.9 },
  dennis: { dx: 0, dy: -135, rot: 0.06, z: 0.85 },
  loin: { dx: 0, dy: -160, rot: 0.14, z: 0.95 },
  mayor: { dx: 0, dy: -150, rot: -0.12, z: 0.9, flip: true },
  midnight: { dx: 0, dy: -140, rot: 0.12, z: 0.95 },
  umami: { dx: 0, dy: -150, rot: -0.1, z: 0.9, flip: true },
  hangry: { dx: 0, dy: -150, rot: 0.12, z: 0.9 },
  flambe: { dx: 0, dy: -150, rot: -0.14, z: 0.9, flip: true },
  mise: { dx: 0, dy: -150, rot: 0.1, z: 0.9 },
};
export const hatOf = (who) => HATS[who] || HATS._;

const BAND = [[-128, 4, 30], [-92, -6, 32], [-52, -10, 32], [-10, -12, 33], [32, -10, 32], [74, -6, 32], [112, 2, 31], [138, 10, 26]];
function cone(c) {
  c.beginPath(); c.moveTo(-118, -8);
  c.bezierCurveTo(-104, -118, -36, -214, 58, -222);
  c.bezierCurveTo(128, -228, 178, -184, 186, -122);
  c.bezierCurveTo(156, -158, 116, -168, 96, -150);
  c.bezierCurveTo(112, -104, 124, -54, 126, -6);
  c.closePath();
}
// MAX NEW YEAR (MAX-174): from 31 December the Santa hat hands over to a party hat. Every hat in the game is drawn through santaHat() below,
// so the swap happens in one place and the two can never stack. Same head units: brim centred at 0,0, about 280 wide, the tip leaning right.
const PARTY = ['#ff3d9e', '#ffd23f', '#3fa8ff'], DOTS = [[-60, -40], [30, -70], [-10, -130], [60, -150], [-70, -95], [80, -40]];
function partyCone(c) { c.beginPath(); c.moveTo(-122, 0); c.quadraticCurveTo(0, 14, 126, 0); c.lineTo(52, -232); c.closePath(); }
/** A striped paper party hat with a pompom on its tip and a curly paper streamer. sway: -1..1 swings the pompom. */
export function partyHat(c, sway = 0) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  partyCone(c); c.lineWidth = 20; c.strokeStyle = OUT; c.stroke();
  partyCone(c); c.fillStyle = PARTY[0]; c.fill();
  c.save(); partyCone(c); c.clip();
  for (let i = 0; i < 6; i++) { c.beginPath(); const y = -12 - i * 42; c.moveTo(-160, y + 40); c.lineTo(180, y - 30); c.lineTo(180, y - 10); c.lineTo(-160, y + 60); c.closePath(); c.fillStyle = PARTY[1 + (i % 2)]; c.fill(); }
  c.fillStyle = 'rgba(43,16,48,.18)'; c.beginPath(); c.moveTo(40, 10); c.lineTo(52, -232); c.lineTo(140, 10); c.closePath(); c.fill();
  c.fillStyle = '#fff'; for (const [x, y] of DOTS) { c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill(); }
  c.restore();
  partyCone(c); c.lineWidth = 9; c.stroke();
  // the streamer curling off the tip, and the pompom
  c.save(); c.translate(52, -232); c.rotate(sway * 0.25);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(50, -10, 40, 40, 80, 30); c.bezierCurveTo(110, 22, 100, -10, 130, 0); c.lineWidth = 22; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 11; c.strokeStyle = PARTY[2]; c.stroke();
  c.beginPath(); c.arc(0, -14, 34, 0, Math.PI * 2); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(0, -14, 25, 0, Math.PI * 2); c.fillStyle = PARTY[1]; c.fill();
  c.beginPath(); c.arc(-8, -22, 8, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.restore();
  c.restore();
}

/** The hat at 0,0 in head units. sway: -1..1 makes the flop swing (time-based, from the caller). On New Year days this is the party hat. */
export function santaHat(c, sway = 0) {
  if (season.newyear) { partyHat(c, sway); return; }
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // the flop swings around the top of the cone
  c.save(); c.translate(58, -200); c.rotate(sway * 0.08); c.translate(-58, 200);
  cone(c); c.lineWidth = 20; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.arc(186, -112, 40, 0, Math.PI * 2); c.fill(); c.stroke();
  cone(c); c.fillStyle = RED; c.fill();
  c.save(); cone(c); c.clip(); c.fillStyle = RED_S; c.beginPath(); c.moveTo(30, 0); c.bezierCurveTo(70, -90, 90, -150, 130, -190); c.lineTo(220, -160); c.lineTo(200, 10); c.closePath(); c.fill();
  c.strokeStyle = RED_H; c.lineWidth = 12; c.beginPath(); c.moveTo(-80, -40); c.bezierCurveTo(-66, -110, -26, -170, 30, -196); c.stroke(); c.restore();
  // pompom
  c.beginPath(); c.arc(186, -112, 38, 0, Math.PI * 2); c.fillStyle = FUR; c.fill();
  c.beginPath(); c.arc(196, -100, 22, 0, Math.PI * 2); c.fillStyle = FUR_S; c.fill(); c.beginPath(); c.arc(176, -124, 12, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
  c.restore();
  // the fur band: a row of puffs, outlined as one
  c.fillStyle = OUT; for (const [x, y, r] of BAND) { c.beginPath(); c.arc(x, y, r + 10, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = FUR; for (const [x, y, r] of BAND) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = FUR_S; for (const [x, y, r] of BAND) { c.beginPath(); c.arc(x + r * 0.25, y + r * 0.35, r * 0.55, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#fff'; for (const [x, y, r] of BAND) { c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.28, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
/** A hat for `who`, given where the head is (x, y, s, a in the caller's units). t: seconds, for the flop. */
export function hatOn(c, who, h, t = 0) {
  const k = hatOf(who); c.save(); c.translate(h.x, h.y); c.rotate(h.a || 0); c.scale(h.s, h.s); c.translate(k.dx, k.dy); c.rotate(k.rot); c.scale(k.flip ? -k.z : k.z, k.z);
  santaHat(c, Math.sin(t * 2.1) * (k.flip ? -1 : 1)); c.restore();
}

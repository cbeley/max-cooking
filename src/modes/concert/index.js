// SAVE ME A SEAT (MAX-071): the reunion concert of the Five Courses and Seconds. One button, about 85 seconds, the band's own song.
//   const run = MAX.modes.concert.start({ seed, help, done(result), leave(result) })   result: { score, maxes, perfects, goods, burnt, missed, plates, best, earned, rank, won }
// The frame (keys, pad, mouse, SKIP, the stamp) is src/modes/kit.js; the rules are rules.js; the song is S.concert in src/audio/music.js; src/ui/concert.js opens it from the story.
// For tests: ?mode=concert (&help=0 &seed=1).
import { mount, helpOn, say, rr, keycap, bubble, shout, stamp, drawBits, drawPops, backOut, W, H } from '../kit.js';
import { newGame, tick, act, ORDER, COL, LINES } from './rules.js';

const OUT = '#2b1030', GOLD = '#ffd42e', PLUM = '#4a1a5c', { sin, cos, PI, max, min, abs, floor } = Math;
const M = () => window.MAX || {};
const RING = 300, LANE = 805, PX = { help: 190, hard: 240 };
/** Where each of them stands: bottom centre of her portrait and its scale. Midnight is on the riser at the back; Encora comes up through the trapdoor. */
const SPOT = { hangry: { x: 190, y: 650, s: 0.5 }, umami: { x: 470, y: 650, s: 0.5 }, midnight: { x: 800, y: 470, s: 0.44 }, mise: { x: 1130, y: 650, s: 0.5 }, flambe: { x: 1410, y: 650, s: 0.5 }, encora: { x: 800, y: 712, s: 0.58 } };
const PLAYS = { hangry: 'DRUMS', umami: 'BASS', mise: 'KEYS', midnight: 'VOICES', flambe: 'GUITAR', encora: 'THE VOICE' };
const NAME = { hangry: 'HANGRY', umami: 'UMAMI', mise: 'MISE', midnight: 'MIDNIGHT', flambe: 'FLAMBE', encora: 'ENCORA' };
let DISHES = ['smash'];

// ---------------------------------------------------------------- the words, bar by bar (src/content/pantheon.js has them)
const LYR = { V: [[0, 'verse-1', 0], [1, 'verse-1', 1], [2, 'verse-1', 2], [3, 'verse-1', 3]], L: [[0, 'lift-1', 0], [2, 'lift-1', 1]],
  C: [[0, 'chorus-1', 0], [2, 'chorus-1', 1], [4, 'chorus-1', 2], [5, 'chorus-1', 3], [6, 'chorus-1', 4], [7, 'chorus-1', 5]], C3: [[0, 'chorus-3', 0], [2, 'chorus-3', 1], [4, 'chorus-3', 2], [5, 'chorus-3', 3], [6, 'chorus-3', 4], [7, 'chorus-3', 5]],
  B: [[0, 'bridge', 3], [2, 'bridge', 5]], X: [[4, 'blackout', 0]], E: [[2, 'last-line', 6]] };
function section(g) { let s = g.L.secs[0]; for (const x of g.L.secs) if (x.b <= g.pos + 1e-6) s = x; const id = s.sec.split('+')[0]; return { s, id, bar: floor((g.pos - s.b) / 4) }; }
function lyric(g) {
  const P = M().PANTHEON, song = P && P.song; if (!song) return null; const { id, bar } = section(g), list = LYR[id]; if (!list) return null; let e = null; for (const x of list) if (x[0] <= bar) e = x; if (!e) return null;
  const part = song.sections.find((p) => p.id === e[1]), l = part && part.lines[e[2]]; return l || null;
}
/** The blackout: the encore scene, one line a bar, in the dark. */
function encoreLine(g) { const P = M().PANTHEON, lines = P && P.scenes['concert-encore']; if (!lines) return null; const { id, bar } = section(g); if (id !== 'X' || bar > 3) return null; return lines[[1, 2, 3, 4][bar]] || null; }

// ---------------------------------------------------------------- the room
function room(c, g, beat) {
  c.fillStyle = '#1c0a26'; c.fillRect(0, 0, W, H);
  const lit = g.band.length / ORDER.length; // the back wall warms up as the band fills
  const grd = c.createLinearGradient(0, 0, 0, 700); grd.addColorStop(0, '#2a0f3a'); grd.addColorStop(1, lit > 0 ? '#6a2a7c' : '#33143f'); c.fillStyle = grd; c.fillRect(0, 0, W, 700);
  // sweeping lights from the disco meatball
  if (g.band.length) { c.save(); c.globalAlpha = 0.08 + 0.1 * lit; for (let i = 0; i < 6; i++) { const a = g.t * 0.6 + i * PI / 3; c.fillStyle = ['#ff6f9a', GOLD, '#5ad1ff'][i % 3]; c.beginPath(); c.moveTo(1240, 205); c.lineTo(1240 + cos(a) * 1600, 205 + abs(sin(a)) * 900); c.lineTo(1240 + cos(a + 0.12) * 1600, 205 + abs(sin(a + 0.12)) * 900); c.closePath(); c.fill(); } c.restore(); }
  // the poster: THE FIVE COURSES, cut off at the ampersand until Encora is home
  const enc = g.joinT.encora != null, k = enc ? backOut((g.t - g.joinT.encora) / 0.35) : 0;
  c.save(); c.translate(800, 62); c.rotate(-0.01); rr(c, -400, -40, enc ? 800 : 640, 80, 14, PLUM, 6); say(c, 'THE FIVE COURSES', enc ? -120 : -80, 2, 50, { fill: GOLD, max: 520 }); if (!enc) say(c, '&', 236, 2, 50, { fill: GOLD });
  if (enc) { c.save(); c.translate(270, 0); c.rotate(0.06); c.scale(max(0.01, k), max(0.01, k)); rr(c, -112, -34, 224, 68, 12, '#d94fc0', 6); say(c, '& SECONDS', 0, 2, 40, { fill: '#fff6e0' }); c.restore(); }
  c.restore();
  // curtains
  for (const s of [-1, 1]) { c.save(); c.translate(s < 0 ? 0 : W, 0); c.scale(s < 0 ? 1 : -1, 1); for (let i = 0; i < 4; i++) { const sw = sin(g.t * 1.3 + i) * 6; c.fillStyle = i % 2 ? '#9a1838' : '#b8204a'; c.beginPath(); c.moveTo(i * 30, 0); c.quadraticCurveTo(i * 30 + 40 + sw, 350, i * 30 + 20, 700); c.lineTo(i * 30 + 60, 700); c.quadraticCurveTo(i * 30 + 70 + sw, 350, i * 30 + 60, 0); c.fill(); } c.fillStyle = GOLD; c.fillRect(0, 0, 160, 14); c.restore(); }
  // the riser and the stage floor
  rr(c, 640, 470, 320, 40, 8, '#5a2470', 5); c.fillStyle = '#3a1446'; c.fillRect(0, 650, W, 90); c.fillStyle = '#5a2470'; c.fillRect(0, 650, W, 10); c.fillStyle = GOLD; c.fillRect(0, 730, W, 8);
  meatball(c, g, beat);
}
/** A disco ball that is a meatball. Nobody asked. */
function meatball(c, g, beat) {
  const x = 1240, y = 205, r = 46; c.strokeStyle = OUT; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - r); c.stroke();
  c.save(); c.translate(x, y); c.scale(1 + 0.04 * pulse(beat), 1 - 0.03 * pulse(beat)); c.beginPath(); c.arc(0, 0, r, 0, PI * 2); c.fillStyle = '#8a4a2e'; c.fill(); c.lineWidth = 6; c.stroke(); c.clip();
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = ((i * 14 + g.t * 30) % 98 + 98) % 98 - 49; if ((i + j + floor(g.t * 4)) % 3 === 0) { c.fillStyle = 'rgba(255,240,200,.75)'; c.fillRect(u - 5, j * 14 - 5, 10, 10); } }
  c.fillStyle = '#ff3b3b'; c.beginPath(); c.ellipse(-6, -26, 30, 14, 0.2, 0, PI * 2); c.fill(); c.restore();
}
const pulse = (beat) => { const f = beat - floor(beat); return f < 0.2 ? 1 - f / 0.2 : 0; };

// ---------------------------------------------------------------- the band
function member(c, g, who, beat) {
  const p = SPOT[who], on = g.joinT[who] != null, v = M().vn; if (!v || !v.person) return;
  if (who === 'encora' && !on) return; // she is under the stage until she is home
  const age = on ? g.t - g.joinT[who] : 0, pop = on ? backOut(min(1, age / 0.35)) : 1, bob = on ? -abs(sin(beat * PI)) * 10 : 0, rise = who === 'encora' ? (1 - min(1, age / 0.6)) * 330 : 0;
  if (on) { c.save(); c.globalAlpha = 0.2 + 0.1 * pulse(beat); c.fillStyle = who === 'midnight' ? '#e8f4ff' : '#fff1b8'; c.beginPath(); c.moveTo(p.x - 40, 0); c.lineTo(p.x + 40, 0); c.lineTo(p.x + 150, p.y + 10); c.lineTo(p.x - 150, p.y + 10); c.closePath(); c.fill(); c.restore(); }
  if (who === 'encora' && age < 1.2) { c.save(); c.globalAlpha = 1 - age / 1.2; c.fillStyle = '#efe6f4'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(p.x - 150 + i * 50, p.y - 20 - age * 60 - (i % 2) * 20, 40 + age * 40, 0, PI * 2); c.fill(); } c.restore(); }
  prop(c, g, who, p, on, beat, 'back');
  c.save(); c.translate(p.x, p.y + bob + rise); c.scale(p.s * pop, p.s * (2 - pop)); if (who === 'encora') { c.beginPath(); c.rect(-500, -1100, 1000, 1100 - rise / p.s); c.clip(); }
  const singing = isSinging(g, who), burnt = who === 'flambe' && g.says && g.says.text === LINES.sorry && g.sayT < 1, end = section(g).id === 'E';
  v.person(c, who, { t: g.t, mood: !on ? 'neutral' : burnt ? 'sad' : end ? 'love' : age < 1.6 ? 'smug' : 'happy', talk: singing ? 0.5 + 0.5 * sin(g.t * 20) : 0, look: 'stage' });
  c.restore();
  if (!on) { c.save(); c.fillStyle = 'rgba(14,4,22,.84)'; const w = 250, h = who === 'midnight' ? 250 : 270; rr(c, p.x - w / 2, p.y - h, w, h + 4, 24, 'rgba(14,4,22,.84)'); c.restore(); }
  prop(c, g, who, p, on, beat, 'front');
  if (!on) plate(c, g, who, p);
}
/** Her instrument, and whatever absurd thing it does on the beat. */
function prop(c, g, who, p, on, beat, layer) {
  const hit = pulse(beat), dim = on ? 1 : 0.35; c.save(); c.globalAlpha = dim;
  if (who === 'hangry' && layer === 'front') { // a drum, and two rolling pins that do not stop
    rr(c, p.x - 70, p.y - 50, 140, 70, 30, '#1f6fd6', 6); c.beginPath(); c.ellipse(p.x, p.y - 50, 70, 16, 0, 0, PI * 2); c.fillStyle = '#fff6e0'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    for (const s of [-1, 1]) { c.save(); c.translate(p.x + s * 40, p.y - 130); c.rotate(s * (0.4 + (on ? (beat * 2 % 1 < 0.5 ? 0.6 : 0) * (s > 0 === (floor(beat) % 2 === 0) ? 1 : 0.3) : 0))); rr(c, -9, 0, 18, 90, 9, '#e0b070', 4); c.restore(); }
  }
  if (who === 'umami' && layer === 'front') { c.save(); c.translate(p.x + 30, p.y - 80); c.rotate(-0.6 + (on ? hit * 0.08 : 0)); rr(c, -16, -150, 32, 170, 8, '#7a4a20', 5); rr(c, -44, 10, 88, 80, 36, '#2f7a4b', 6); c.restore(); if (on) say(c, '?', p.x - 70, p.y - 290 - (g.t * 30) % 40, 40, { fill: '#e8f4e0' }); }
  if (who === 'mise' && layer === 'front') { rr(c, p.x - 110, p.y - 46, 220, 50, 8, '#f4f4f4', 5); c.fillStyle = OUT; for (let i = 0; i < 9; i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(p.x - 96 + i * 24, p.y - 44, 12, 26); if (on && floor(beat) % 4 === 3) say(c, 'ON TIME', p.x, p.y - 70, 22, { fill: '#8bbf3a' }); }
  if (who === 'flambe' && layer === 'back' && on) { const sec = section(g).id; if ((sec === 'C' || sec === 'C3' || sec === 'E') && beat % 4 < 1) for (const s of [-1, 1]) { c.save(); c.translate(p.x + s * 130, p.y); const k = 1 - (beat % 1); c.fillStyle = '#ff6a1f'; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-30, -200 * k, 0, -330 * k); c.quadraticCurveTo(30, -200 * k, 26, 0); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-12, -120 * k, 0, -200 * k); c.quadraticCurveTo(12, -120 * k, 12, 0); c.fill(); c.restore(); } }
  if (who === 'flambe' && layer === 'front') { c.save(); c.translate(p.x - 20, p.y - 90); c.rotate(0.5 + (on ? hit * 0.15 : 0)); rr(c, -12, -150, 24, 160, 6, '#5a3020', 5); c.beginPath(); c.moveTo(-50, 10); c.quadraticCurveTo(-60, 90, 0, 100); c.quadraticCurveTo(60, 90, 50, 10); c.quadraticCurveTo(0, -20, -50, 10); c.fillStyle = '#ff6a1f'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); say(c, 'V', 0, 55, 30, { fill: GOLD }); c.restore(); }
  if (who === 'midnight' && layer === 'back' && on) { c.save(); c.globalAlpha = 0.28; c.fillStyle = '#e8f4ff'; c.beginPath(); c.moveTo(p.x + 230, p.y - 260); c.lineTo(p.x + 230, p.y); c.lineTo(p.x - 60, p.y - 40); c.lineTo(p.x - 60, p.y - 220); c.closePath(); c.fill(); c.restore(); rr(c, p.x + 196, p.y - 270, 44, 270, 6, '#e8f4ff', 5); rr(c, p.x + 204, p.y - 170, 8, 60, 4, '#9aa8c0', 0); } // the open fridge door, and its light
  if (who === 'encora' && layer === 'front' && on) { c.strokeStyle = '#888'; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x + 150, p.y); c.lineTo(p.x + 150, p.y - 200); c.lineTo(p.x + 110, p.y - 230); c.stroke(); c.beginPath(); c.arc(p.x + 104, p.y - 236, 13, 0, PI * 2); c.fillStyle = '#444'; c.fill(); }
  c.restore();
}
/** Her name plate, and while she waits, how many MAX!!! plates bring her on. */
function plate(c, g, who, p) {
  const next = ORDER[g.band.length] === who, y = who === 'midnight' ? p.y - 120 : p.y - 150; say(c, NAME[who], p.x, y, 30, { fill: next ? GOLD : '#9a7aaa' }); say(c, PLAYS[who], p.x, y + 32, 20, { fill: '#c9b0d8', lw: 5 });
  if (!next || g.phase !== 'play') return; for (let i = 0; i < g.need; i++) { c.beginPath(); c.arc(p.x + (i - (g.need - 1) / 2) * 34, y + 66, 12, 0, PI * 2); c.fillStyle = i < g.fed ? GOLD : '#3a1446'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }
  if (g.help) { const k = 0.5 + 0.5 * sin(g.t * 8); say(c, 'MAX!!! PLATES BRING HER ON', p.x, y - 40 - k * 6, 20, { fill: '#fff', max: 260 }); }
}
function isSinging(g, who) { const l = lyric(g); if (!l) return false; if (section(g).id === 'E') return true; return l.who === who || (l.who === 'all' && g.band.includes(who)); }

// ---------------------------------------------------------------- the pass: plates slide in on the tune; Max serves them
function pass(c, g, beat) {
  rr(c, -20, LANE - 62, W + 40, 124, 0, '#c9c3d6', 0); c.fillStyle = '#a49cb6'; for (let x = (-(g.pos * (g.help ? PX.help : PX.hard)) % 60 + 60) % 60 - 60; x < W; x += 60) c.fillRect(x, LANE + 40, 30, 10); c.fillStyle = OUT; c.fillRect(0, LANE - 66, W, 8); c.fillRect(0, LANE + 58, W, 8);
  const px = g.help ? PX.help : PX.hard, D = M().drawDish;
  // the ring, which throbs on the beat
  const th = pulse(beat); c.beginPath(); c.arc(RING, LANE, 62 + th * 8, 0, PI * 2); c.lineWidth = 12; c.strokeStyle = GOLD; c.stroke(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  for (const n of g.notes) {
    const x = RING + (n.b - g.pos) * px; if (x > W + 80) break; if (x < -120) continue; if (n.st && n.st !== 'miss' && n.st !== 'burnt') continue;
    const y = LANE + (n.st === 'burnt' ? (g.t - n.at) * 400 : 0), age = n.st ? g.t - n.at : 0; if (age > 0.8) continue;
    c.save(); c.translate(x, y); if (n.st === 'burnt') c.rotate((g.t - n.at) * 9); c.globalAlpha = n.st ? max(0, 1 - age / 0.8) : 1;
    if (n.a) { c.beginPath(); c.arc(0, 0, 54, 0, PI * 2); c.fillStyle = 'rgba(255,212,46,.35)'; c.fill(); }
    if (D) D(c, DISHES[n.k % DISHES.length], n.a ? 100 : 86); else { c.beginPath(); c.arc(0, 0, 40, 0, PI * 2); c.fillStyle = '#fff'; c.fill(); }
    if (n.st === 'burnt') { c.fillStyle = 'rgba(40,20,20,.6)'; c.beginPath(); c.arc(0, 0, 44, 0, PI * 2); c.fill(); }
    c.restore();
  }
  // Max, at the ring, flipping
  const v = M().vn; if (v && v.face) { c.save(); c.translate(RING - 170, LANE + 2); c.rotate(-g.press * 0.2); v.face(c, 'max', 0, 0, 58, { t: g.t, mood: g.judged && g.t - g.judged.t < 0.5 && g.judged.q === 'burnt' ? 'shocked' : g.combo > 8 ? 'love' : 'happy' }); c.restore(); }
  c.save(); c.translate(RING - 90, LANE + 10); c.rotate(-0.4 - g.press * 0.9); rr(c, -6, -10, 70, 20, 8, '#3c3c5a', 5); c.restore();
}
/** Served plates flying up to whoever they are for. */
function flights(c, g) {
  const D = M().drawDish; for (const s of g.served) { const p = SPOT[s.to], k = min(1, s.t / 0.6), x = RING + (p.x - RING) * k, y = LANE + (p.y - p.s * 360 - LANE) * k - sin(k * PI) * 260; if (k >= 1) { say(c, s.q === 'max' ? 'NOM!' : 'MM!', p.x, p.y - p.s * 420 - (s.t - 0.6) * 80, 34, { fill: COL[s.to] }); continue; }
    c.save(); c.translate(x, y); c.rotate(k * 9); if (D) D(c, DISHES[(g.flips + s.to.length) % DISHES.length], 80 * (1 - k * 0.4)); c.restore(); }
}

// ---------------------------------------------------------------- words on screen
function words(c, g) {
  if (g.phase !== 'play') return; const sec = section(g).id;
  if (sec === 'E') { const L = M().PANTHEON && M().PANTHEON.song.sections.find((p) => p.id === 'last-line'); if (L && section(g).bar < 2) for (const l of L.lines.slice(0, 6)) { const p = SPOT[l.who]; if (p) bubble(c, l.text, p.x, (l.who === 'encora' ? p.y - 380 : l.who === 'midnight' ? 254 : p.y - p.s * 600), p.x, p.y - p.s * 450, g.pos - 144, { size: 24, max: 300 }); } }
  const l = lyric(g); if (!l || (sec === 'E' && section(g).bar < 2)) return; const col = COL[l.who] || (l.who === 'crowd' ? '#ff6f9a' : GOLD);
  c.save(); rr(c, 330, 128, 940, 64, 30, 'rgba(20,6,28,.72)', 0); say(c, l.text, 800, 162, sec === 'E' ? 52 : 34, { fill: sec === 'X' || l.who === 'crowd' ? '#ff6f9a' : '#fff6e0', max: 900 });
  say(c, l.who === 'all' ? 'EVERYBODY' : l.who.toUpperCase(), 380, 122, 20, { fill: col, align: 'left', lw: 5 }); c.restore();
}
function dark(c, g) {
  const [a, b] = g.dark; if (g.pos < a - 0.5 || g.pos > b + 0.3) return; const k = g.pos < a ? (g.pos - a + 0.5) * 2 : g.pos > b ? 1 - (g.pos - b) / 0.3 : 1;
  c.fillStyle = 'rgba(6,2,10,' + (0.94 * max(0, min(1, k))) + ')'; c.fillRect(0, 0, W, H); if (g.pos < a) return;
  const e = encoreLine(g); if (e) { const v = M().vn, k2 = min(1, ((g.pos - a) % 4) / 0.4); if (v && v.face) v.face(c, e.who, 250, 430, 64, { t: g.t, mood: e.mood, talk: 0.4 + 0.4 * sin(g.t * 20) }); c.globalAlpha = k2; say(c, e.text, 340, 430, 34, { fill: '#fff6e0', max: 1180, align: 'left' }); c.globalAlpha = 1; }
  else { const z = 1 + pulse(g.pos) * 0.15; c.save(); c.translate(800, 420); c.scale(z, z); say(c, 'ONE MORE! ONE MORE!', 0, 0, 90, { fill: '#ff6f9a', max: 1400 }); c.restore(); for (let i = 0; i < 18; i++) { const x = 60 + i * 88, f = 0.6 + 0.4 * sin(g.t * 9 + i); c.fillStyle = GOLD; c.beginPath(); c.ellipse(x, 800 - f * 8, 7, 14 * f, 0, 0, PI * 2); c.fill(); } }
}
function crowd(c, g, beat) { c.fillStyle = '#12061a'; for (let i = 0; i < 22; i++) { const x = i * 76 + 20, h = (i * 37) % 12, b = abs(sin((beat + i * 0.13) * PI)) * (g.band.length ? 10 : 2); c.beginPath(); c.arc(x, 916 - h - b, 30, 0, PI * 2); c.fill(); } }
function hud(c, g) {
  rr(c, 1290, 14, 290, 84, 24, '#fff6e0', 6); say(c, 'POINTS', 1355, 56, 26, { fill: OUT, lw: 0 }); say(c, String(g.score), 1500, 56, 52, { fill: '#ff3b3b', max: 150 });
  if (g.combo > 3) say(c, 'COMBO ' + g.combo, 1435, 124, 34 + min(16, g.combo), { fill: GOLD });
  const prog = min(1, max(0, g.pos / g.end)); if (section(g).id !== 'E') rr(c, 330, 206, 940, 12, 6, 'rgba(255,255,255,.15)', 0); if (section(g).id !== 'E') rr(c, 330, 206, max(12, 940 * prog), 12, 6, GOLD, 0);
  if (g.says && g.sayT < 1.8 && g.phase === 'play') { const p = SPOT[g.says.who] || SPOT.encora; bubble(c, g.says.text, min(1340, max(260, p.x)), (g.says.who === 'midnight' ? p.y - 300 : p.y - 360), p.x, p.y - 250, g.sayT, { size: 32, max: 520 }); }
  if (g.judged && g.judged.q === 'soon' && g.t - g.judged.t < 0.5) say(c, 'TOO SOON!', RING, LANE - 110, 34, { fill: '#5ad1ff' });
  if (g.help && g.phase === 'play' && g.pos < 20) { const n = g.notes.find((x) => !x.st); if (n && (n.b - g.pos) * 60 / g.bpm < 0.6) keycap(c, RING, LANE - 150, 'SPACE', (n.b - g.pos) < 0.15, { w: 170, h: 66, size: 30 }); }
}
function intro(c, g) {
  if (g.phase !== 'intro') return; const a = g.introT; c.fillStyle = 'rgba(14,4,22,' + min(0.75, a * 2) + ')'; c.fillRect(0, 0, W, H);
  shout(c, 'SAVE ME A SEAT', 800, 250, 130, a - 0.1, GOLD); say(c, 'The reunion show. Serve on the beat, bring the band back on stage!', 800, 390, 40, { fill: '#fff', max: 1400 });
  keycap(c, 800, 520, 'SPACE', sin(a * 7) > 0.3, { w: 260, h: 96, size: 44 }); say(c, 'when a plate reaches the ring. Enter, a click or pad A work too', 800, 640, 30, { fill: '#fff6e0', max: 1300 });
}
export function draw(c, g) {
  const beat = g.pos; room(c, g, beat);
  for (const who of ['midnight', 'hangry', 'umami', 'mise', 'flambe', 'encora']) member(c, g, who, beat);
  pass(c, g, beat); crowd(c, g, beat); flights(c, g); drawBits(c, g); drawPops(c, g); words(c, g); hud(c, g); dark(c, g); intro(c, g);
  if (g.result) stamp(c, g, g.result.rank, g.result.maxes + ' MAX!!! plates, ' + g.result.score + ' points' + (g.result.won ? ', the band came back for YOU' : ''), '#d94fc0');
}

// ---------------------------------------------------------------- sound: the song, the band joining, the plates
const sfx = (n, o) => { try { M().audio.sfx(n, o); } catch (e) { /* audio is optional */ } };
const music = () => M().music || null;
/** The streak is a tune (MAX-180): each hit in a row is the next chord tone up, then back down, so a streak plays an arpeggio of the bar. */
function climb(m, combo) { const ns = m && m.chordTones ? m.chordTones(60, 6) : [60, 64, 67, 72, 76, 79], L = ns.length, k = (Math.max(1, combo) - 1) % (2 * L - 2); return ns[k < L ? k : 2 * L - 2 - k]; }
function heard(g) {
  const h = g._h || (g._h = { band: 0, judged: null, phase: g.phase }), m = music();
  if (g.phase !== h.phase) { if (g.phase === 'play') { try { M().audio.music('concert'); } catch (e) { /* audio is optional */ } sfx('go'); } else sfx('stamp'); }
  if (g.band.length !== h.band && m && m.setBand) { m.setBand(g.band.slice()); sfx('cheer'); if (m.stinger) m.stinger('max'); }
  if (g.judged && g.judged !== h.judged) { const q = g.judged.q; if (q === 'burnt') { sfx('beat_miss', { note: climb(m, 1) }); if (m && m.stinger) m.stinger('sorry', { beat: true }); } else if (q !== 'soon') sfx('beat', { q, note: climb(m, g.combo) }); } // MAX-180: a soft note in the song's chord, not the kitchen's serve ding and a bell
  Object.assign(h, { band: g.band.length, judged: g.judged, phase: g.phase });
}
export const GAME = {
  buttons: 1, make: (o) => { if (M().RECIPES) DISHES = Object.keys(M().RECIPES).filter((k) => !M().RECIPES[k].legendary); const m = music(), L = m && m.layout ? m.layout('concert') : null, g = newGame(Object.assign({}, o, { layout: L || undefined })); if (m && m.setBand) m.setBand([]); if (m && m.prepare) m.prepare('concert'); return g; },
  tick: (g, dt) => { const m = music(); g.ext = g.phase === 'play' && m && m.track === 'concert' && m.pos != null ? m.pos : null; tick(g, dt); heard(g); },
  draw, act, quiet: () => { const m = music(); if (m && m.setBand) m.setBand(null); },
};
export function start(o = {}) { return mount(GAME, Object.assign({ help: helpOn(), seed: 1 + Math.floor(Math.random() * 1e6) }, o)); }
export const concert = { start, newGame, tick, act, draw };
if (typeof window !== 'undefined' && window.MAX) {
  (window.MAX.modes = window.MAX.modes || {}).concert = concert; let q = null; try { q = new URLSearchParams(window.location.search); } catch (e) { /* no address in tests */ }
  if (q && q.get('mode') === 'concert' && typeof document !== 'undefined' && document.body) window.MAX.modes.running = start({ help: q.get('help') !== '0', seed: +(q.get('seed') || 0) || 1 });
}

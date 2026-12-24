// ENCORA IN THE KITCHEN (MAX-089): she lives in a card in the right margin during shifts, watches you cook and reacts, and sometimes dares you
// at a MAX moment: ONE MORE SECOND. Leave the food until her pupils go tiny, then grab it for double points; grab it now and nothing is lost.
//   MAX.encora = { wanted(), live(), say(text, mood), daring(), draw(c, g), shelf(c, g) }
// ui.js calls draw() from the HUD (under the help arrows) and shelf() instead of drawing the owned-upgrade icons. story.js hands her own barks to say().
// Rules (MAX-089): she never covers the pass, the tickets, help arrows, order bubbles or the boss: her card stays in the right margin, below the combo
// badge and above the pause button. Settings > "Encora in the kitchen" turns her off, and then the barks portrait speaks for her as before.
// The dare's whole state lives on the food (MAX.sim.dare); this file only decides when she asks. Bots and the attract mode are never dared.
import { makeKitchen, EVENTS } from './rules.js';
import { eyeMeter } from '../../modes/one-more-second/words.js';

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { OUT, C, BODY, clamp, backOut, reduced, txt, wrap, measure, rr, at, icon } = K;
/** Her card, in 1600x900 units. The combo badge ends at y 450; the pause button starts at y 846. */
export const CARD = { x: 1446, y: 456, w: 150, h: 386 };
const SHELF = 44, ZOOM = 0.4, FPS = 15, GAP = 24; // her size in the card; pictures of her a second (limited animation: a full picture costs up to 3 ms); seconds between dares

const on = () => MAX.save.get('settings').encora !== false;
const wanted = () => on() && !MAX.headless && !!MAX.story && (K.bot() || ui.demo || MAX.story.around('encora'));
const live = () => { const g = MAX.game; return wanted() && !!g && !!g.level && (g.mode === 'play' || g.mode === 'pause') && !ui.screen; };
const daresOk = () => !K.bot() && !ui.demo || !!MAX.encora.botDares; // MAX.encora.botDares: QA only

let skip = 0, cam = 0, S = null, say = null, dare = null, cool = 0, last = -1, pic = null, picT = -1, picZ = 0, dares = 0;
const her = () => S || (S = makeKitchen({ seed: 9 }));
function talk(text, mood, o = {}) { if (!text) return; say = { text, t: 0, life: Math.max(2.6, text.length * 0.08), whisper: !!o.whisper }; if (mood) her().her.event({ type: 'face', face: mood, hold: 1.2 }); }
const line = (ev) => (MAX.save.get('settings').barks !== false && MAX.story ? MAX.story.lineOf('encora', ev) : null);

// ---------------------------------------------------------------- the kitchen
for (const ev of EVENTS) MAX.on(ev, (d) => { if (!wanted()) return; const want = her().on(ev, d || {}); if (want && live()) talk(line(want)); });
MAX.on('shiftstart', () => { say = null; dare = null; cool = 12; dares = 0; });
MAX.on('shiftend', () => { dare = null; });
MAX.on('cookstage', (d) => {
  const g = MAX.game; if (!d || d.stage !== 'max' || dare || cool > 0 || !live() || !daresOk() || g.maxT > 0 || g.over || !(g.timeLeft > 10 || g.endless || MAX.sim.noClock())) return;
  if (Math.random() > (dares ? 0.3 + her().sauce * 0.08 : 0.65)) return; const st = g.stations.find((s) => s.x === d.x && s.y === d.y); if (!st || !MAX.sim.dare(st)) return;
  dare = { st, f: st.item, t: 0 }; dares++; cool = GAP; her().react('dare'); talk(line('dare') || 'One more second...', null, { whisper: true }); try { MAX.audio.sfx('ready'); } catch (e) { /* audio is optional */ }
});
MAX.on('maxstart', () => { if (dare) { MAX.sim.dare(dare.st, false); dare = null; } }); // MAX MODE cannot burn, so it cannot take a dare
MAX.on('pull', (d) => {
  if (!d || !d.dare || !dare) return; const won = d.dared; dare = null; if (!live()) return; her().react(won ? 'dareWon' : 'dareSafe'); talk(line(won ? 'dare_won' : 'dare_safe'));
  if (won) { MAX.fx.text('ONE MORE SECOND! x2', d.x, d.y - 40, { size: 44, color: C.yellow, life: 1.6 }); MAX.fx.burst('confetti', d.x, d.y, { n: 24 }); }
});
MAX.on('burnt', (d) => {
  if (!d || !d.dare) return; dare = null; if (!live()) return; her().react('dareBurnt'); talk(line('dare_burnt'));
  MAX.fx.text(MAX.game.diff && MAX.game.diff.noLose ? 'CHARRED! NO FIRE ON CHILL' : 'TOO LONG! IT BURNED', d.x, d.y - 40, { size: 32, color: '#fff', life: 1.6 });
});

/** Her pupils as the dare's meter: big while it is too soon, tiny once it is worth double. */
function dareTell() {
  const f = dare && dare.f; if (!f) return 0; const { WIN, DARE_P } = MAX.sim; return f.p >= DARE_P ? 1 : 0.45 * clamp((f.p - WIN.max) / (DARE_P - WIN.max), 0, 1);
}
function update(dt, g) {
  const s = her(); cool -= dt; if (dare && (dare.st.item !== dare.f || dare.f.burnt)) dare = null; if (dare) dare.t += dt;
  if (say && (say.t += dt) > say.life) say = null; const lips = say && say.t * 24 < say.text.length ? Math.max(0, Math.sin(say.t * 24)) * 0.8 : 0;
  const want = s.update(dt, g, dare ? { tell: dareTell() } : null, lips); if (want) talk(line(want));
}

// ---------------------------------------------------------------- drawing
/** Draws her picture into a small canvas FPS times a second, at the screen's own resolution, so the HUD only copies it. */
function picture(z) {
  const s = her(), w = Math.ceil(CARD.w * z), h = Math.ceil(CARD.h * z); if (!pic) pic = document.createElement('canvas'); if (pic.width !== w || pic.height !== h) { pic.width = w; pic.height = h; }
  const c = pic.getContext('2d'), p = s.her.S.p, ih = CARD.h - (shelfN() ? SHELF : 0); c.setTransform(z, 0, 0, z, 0, 0); c.clearRect(0, 0, CARD.w, CARD.h);
  const clip = () => { c.beginPath(); c.roundRect(5, 5, CARD.w - 10, ih - 10, 16); }; c.save(); clip(); c.clip(); c.fillStyle = p.bg; c.fillRect(0, 0, CARD.w, CARD.h);
  c.fillStyle = p.bg2; c.beginPath(); const cx = CARD.w / 2, cy = 150; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + (reduced() ? 0 : s.t * 0.15), r = 420; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(a + 0.26) * r, cy + Math.sin(a + 0.26) * r); } c.fill();
  // A camera that keeps her face in the middle of the card, below the speech bubble, whatever she does with the rest of her.
  const lean = s.lean, k = 1 + s.hop * 0.04 + lean * 0.14, hd = s.her.head(), face = ih + 6 + k * ZOOM * (hd.y - 172), want = ih * 0.6 - face; cam += clamp(want - cam, -16, 16);
  c.translate(CARD.w / 2 + 6 - lean * 8 - hd.x * ZOOM * k, ih + 6 + cam); c.rotate(-lean * 0.05); c.scale(k, k); s.her.draw(c, { x: 0, y: -172 * ZOOM, scale: ZOOM, lw: 1.5, floor: 172, ghost: 0 });
  if (MAX.xmas && MAX.xmas.on) MAX.xmas.hatAt(c, 'encora', { x: hd.x * ZOOM, y: (hd.y - 172) * ZOOM, s: hd.s * ZOOM, a: hd.a }, s.t); // MAX CHRISTMAS (src/ui/xmas)
  c.restore();
  for (let i = 0; i < 5; i++) { const on = s.sauce > i, x = 18 + i * 15, y = 22; c.beginPath(); c.moveTo(x, y - 10); c.quadraticCurveTo(x + 7, y - 1, x + 6, y + 4); c.arc(x, y + 4, 6, 0, Math.PI); c.quadraticCurveTo(x - 7, y - 1, x, y - 10); c.fillStyle = on ? p.hairM : 'rgba(255,243,226,.45)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OUT; c.stroke(); } // her sauce
  c.lineWidth = 6; c.strokeStyle = OUT; clip(); c.stroke(); c.lineWidth = 3; c.strokeStyle = p.gold; c.beginPath(); c.roundRect(9, 9, CARD.w - 18, ih - 18, 13); c.stroke();
}
const shelfN = () => new Set((MAX.game && MAX.game.upgrades) || []).size;
function bubble(c) {
  if (!say) return; const room = CARD.w - 14, x = CARD.x + CARD.w / 2; let z = 21, ln = wrap(c, say.text, z, room - 18, true); while ((ln.length > 4 || ln.some((s) => measure(c, s, 'bold ' + z + 'px ' + BODY) > room - 14)) && z > 14) { z--; ln = wrap(c, say.text, z, room - 18, true); }
  const bh = ln.length * z * 1.12 + 18, y = CARD.y + 34, a = Math.max(0.01, backOut(say.t / 0.22) * clamp((say.life - say.t) / 0.15, 0, 1)), fill = say.whisper ? '#ffd1ea' : '#fff';
  at(c, x, y + bh, 0, a, () => { c.translate(-x, -y - bh); const tail = () => { c.beginPath(); c.moveTo(x - 4, y + bh - 4); c.lineTo(x + 18, y + bh + 22); c.lineTo(x + 22, y + bh - 4); c.closePath(); }; tail(); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = OUT; c.stroke(); rr(c, CARD.x + 7, y, room, bh, 16, fill, 5); tail(); c.fillStyle = fill; c.fill(); ln.forEach((s, i) => txt(c, s, x, y + bh / 2 + (i - (ln.length - 1) / 2) * z * 1.12 + 1, z, { body: true, fill: say.whisper ? '#8a1452' : OUT, lw: 0 })); });
}
/** The dare's sign on the food: her eye, big (wait) or tiny (grab it now, x2). Below the station, where the help arrows never point from. */
function dareSign(c) {
  if (!dare) return; const st = dare.st, tell = dareTell(), ripe = tell >= 1, y = st.y + 70 > 860 ? st.y - 112 : st.y + 70, x = clamp(st.x, 280, 1320), k = backOut(Math.min(1, dare.t / 0.3));
  at(c, x, y, 0, Math.max(0.01, k * 0.5), () => eyeMeter(c, 0, 0, ripe ? 1 : 0, ui.t, ripe ? { top: 'TINY PUPILS!', bot: 'GRAB IT! x2' } : { top: 'ONE MORE SECOND', bot: 'WAIT... ' + Math.round(100 * tell / 0.45) + '%', w: 430 }));
}
function draw(c, g) {
  if (!live()) { last = -1; return; } const dt = last < 0 ? 0 : clamp(ui.t - last, 0, 0.1); last = ui.t; if (g.mode === 'play' && !g.frozen) update(dt, g);
  const m = c.getTransform(), z = Math.min(2, Math.hypot(m.a, m.b) || 1); skip++; if (picT < 0 || (ui.t - picT >= 1 / FPS && skip > 1) || ui.t < picT || z !== picZ) { picture(z); picT = ui.t; picZ = z; skip = 0; } // never two frames running
  c.drawImage(pic, CARD.x, CARD.y, CARD.w, CARD.h); dareSign(c); bubble(c);
}
/** The owned upgrades, on a shelf under her. True when she drew them (so ui.js does not). */
function shelf(c, g) {
  if (!live()) return false; const ids = [...new Set(g.upgrades || [])].filter((id) => MAX.UPGRADES[id]); if (!ids.length) return true; const y = CARD.y + CARD.h - SHELF / 2 - 2, n = ids.length > 4 ? 3 : ids.length;
  rr(c, CARD.x + 4, y - SHELF / 2 + 2, CARD.w - 8, SHELF - 4, 14, 'rgba(43,16,48,.82)'); ids.slice(0, n).forEach((id, i) => icon(c, MAX.UPGRADES[id].icon, CARD.x + 26 + i * 34, y, 30)); if (ids.length > n) txt(c, '+' + (ids.length - n), CARD.x + CARD.w - 26, y, 22, { max: 40 });
  return true;
}
MAX.encora = { wanted, live, say: (text, mood) => talk(text, mood), daring: () => !!dare, draw, shelf, botDares: false, get S() { return S; }, get dare() { return dare; }, get said() { return say; } };

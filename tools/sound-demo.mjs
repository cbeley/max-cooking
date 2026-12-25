// Records what a player hears, as a stereo WAV, to judge the hit sounds by ear (MAX-180). Real game, real time, default volumes.
// usage: node tools/sound-demo.mjs --scene concert|kitchen --out file.wav [--sec 15] [--rate 48000]
//   concert: SAVE ME A SEAT played on the beat: a MAX!!! streak, one PERFECT, one GOOD, one burnt plate, then a new streak.
//   kitchen: the diner song with the kitchen's chimes on cue: customers in, plating, serves GOOD, PERFECT, MAX!!! with a growing combo.
import fs from 'fs';
import { open, tap, take, peak } from './music-tap.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const scene = opt('scene', 'concert'), out = opt('out', scene + '.wav'), sec = +opt('sec', 15), rate = +opt('rate', 48000);
const errs = [], { b, pg } = await open(rate, 'dist/max-cooking.html?splash=0' + (scene === 'concert' ? '&mode=concert&help=0&seed=7' : ''), (t, m) => { if (t === 'error') errs.push(m); });
await pg.waitForTimeout(1500); await pg.keyboard.press('Space'); await pg.evaluate(() => MAX.audio.unlock());
for (let i = 0; i < 40 && !(await pg.evaluate(() => MAX.audio.context && MAX.audio.context.state === 'running')); i++) await pg.waitForTimeout(100);
const LR = '(() => { const ac = window.__ac, s = ac.createChannelSplitter(2), l = ac.createGain(), r = ac.createGain(); MAX.audio.output.connect(s); s.connect(l, 0); s.connect(r, 1); return [l, r]; })()';
if (scene === 'concert') {
  for (let i = 0; i < 40 && !(await pg.evaluate(() => MAX.modes.running && MAX.modes.running.g.phase === 'play')); i++) { await pg.keyboard.press('Space'); await pg.waitForTimeout(250); }
  await tap(pg, LR);
  await pg.evaluate(() => { // a player: on the beat, but plate 9 is a little late (PERFECT), plate 12 later (GOOD) and plate 15 burns
    const g = MAX.modes.running.g, C = MAX.modes.concert, LATE = { 9: 0.11, 12: 0.18, 15: 0.26 }; let k = 0;
    setInterval(() => { if (g.phase !== 'play') return; const n = g.notes.find((x) => !x.st); if (!n) return; if (((g.pos - n.b) * 60) / g.bpm >= (LATE[k] || 0)) { C.act(g, 'a', true); C.act(g, 'a', false); k++; } }, 3);
  });
  await pg.waitForTimeout(2500); await take(pg);
} else {
  await pg.evaluate(() => { MAX.ui.show(null); MAX.audio.music('diner'); }); await pg.waitForTimeout(2500); await tap(pg, LR); await pg.waitForTimeout(300); await take(pg);
  await pg.evaluate(() => { // the chimes a busy minute brings, squeezed into a few seconds
    const S = (n, o) => MAX.audio.sfx(n, o || {}), at = (s, f) => setTimeout(f, s * 1000);
    at(0.5, () => S('customer_in', { x: 1200 })); at(1.6, () => S('plate', { x: 700 })); at(2.2, () => S('plate', { x: 700, done: true }));
    at(3.0, () => S('serve', { x: 900, q: 'good', n: 1 })); at(4.6, () => S('customer_in', { x: 400 })); at(5.4, () => S('serve', { x: 800, q: 'perfect', n: 2 }));
    at(6.8, () => S('plate', { x: 600, done: true })); at(7.6, () => S('serve', { x: 700, q: 'perfect', n: 3 })); at(9.0, () => S('serve', { x: 900, q: 'max', n: 4 }));
    at(10.6, () => S('stage_perfect', { x: 500 })); at(11.4, () => S('pull_perfect', { x: 500 })); at(12.4, () => S('serve', { x: 800, q: 'max', n: 5 }));
  });
}
await pg.waitForTimeout(sec * 1000); const [L, R] = await take(pg);
const n = Math.min(L.length, R.length), buf = Buffer.alloc(44 + n * 4), w = (s, o) => buf.write(s, o);
w('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); w('WAVE', 8); w('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); w('data', 36); buf.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) for (const [c, x] of [[0, L], [1, R]]) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 4 + c * 2);
fs.writeFileSync(out, buf); console.log(`${out}: ${(n / rate).toFixed(1)} s, peak ${(20 * Math.log10(Math.max(peak(L), peak(R)) + 1e-9)).toFixed(1)} dBFS`);
for (const e of errs) console.log('ERROR', e); await b.close(); process.exit(errs.length ? 1 : 0);

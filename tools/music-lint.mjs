// Music theory check without audio: node tools/music-lint.mjs   (bar lengths, melody against chord and scale, ranges, form length, motif presence)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
globalThis.window = {}; const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
(0, eval)(fs.readFileSync(path.join(root, 'js/audio/music.js'), 'utf8'));
const M = window.MAX.music, { songFor, buildBar, SCALE, pcOf, chordAt, rng, MOTIF } = M._; let bad = 0;
const turn = (B, e, n) => e.d === 1 && B.ev.some((q) => q.i === e.i && q.k === e.k + 1 && q.n && q.n[0] === n + 1); // chromatic neighbour: one tick, resolving a half step up
const list = [...M.tracks.filter((t) => t !== 'boss').map((t) => [t]), ...M.worlds.map((w) => ['boss', w]), ...M.worlds.map((w) => ['taco', w])];
for (const [t, w] of list) {
  const s = t === 'taco' ? { ...M._.tacoSong(M._.S[w]), bpm: M._.S[w].bpm } : songFor(t, { world: w }), key = pcOf(s.key); let bars = 0, n = 0, inChord = 0, inScale = 0, out = [], lo = 127, hi = 0, clash = 0, motif = 0, strong = 0, strongIn = 0;
  for (const f of s.form) {
    const nb = (s.secs[f.split('+')[0]] || s.secs[f.split('+')[0].replace(/\d+$/, '')]).ch.split('|').length, st = { I: 1, tr: 0, lay: {}, r: rng(5) };
    for (let b = 0; b < nb; b++, bars++) {
      const B = buildBar(s, f, b, st), led = B.ev.filter((e) => e.s === 'lead'), tr = +(f.split('+')[1] || 0);
      const iv = led.map((e) => e.n[0] - tr - key).map((x) => ((x % 12) + 12) % 12), sc = SCALE[s.scale], want = MOTIF.map((d) => sc[d % 7]); if (iv.length >= 6 && want.every((x, i) => iv[i] === x)) motif++;
      for (const e of B.ev) { if (!e.n || e.s === 'arp') continue; const c = chordAt(B.hb, e.k), ct = c.iv.map((x) => (c.root + x) % 12);
        for (const m0 of e.n) { const m = m0 - tr, pc = ((m % 12) + 12) % 12, ok = ct.includes(pc), own = SCALE[c.iv[1] === 3 ? 'min' : 'maj'].some((x) => (c.root + x) % 12 === pc) /* motif transposed onto the chord */, sc2 = [...SCALE[s.scale], ...(s.scale === 'min' ? [11] : []), ...(s.blues ? [3, 8, 10] : []), ...(s.blue5 ? [6] : [])].map((x) => (x + key) % 12), sok = own || sc2.includes(pc); if (e.s !== 'lead' && e.s !== 'harm') { if (!ok && !sok && !/bass|slap|upr/.test(e.i) && !turn(B, e, m0)) out.push(`${f}:${b + 1} ${e.i} ${m}`); continue; }
          n++; lo = Math.min(lo, m0); hi = Math.max(hi, m0); if (ok) inChord++; if (ok || sok || turn(B, e, m0)) inScale++; else out.push(`${f}:${b + 1} k${e.k} ${e.i} pc${pc} on ${c.name}`);
          if (e.k % (s.spb / 2) === 0 || e.d >= s.spb / 4) { strong++; const ten = [2, 9, 5].some((x) => (c.root + x) % 12 === pc); if (ok || ten) strongIn++; if (!ok && ct.includes((pc + 11) % 12) && e.d >= s.spb / 4) { clash++; out.push(`CLASH ${f}:${b + 1} k${e.k} pc${pc} on ${c.name}`); } } } }
    }
  }
  const secs = bars * 4 * 60 / s.bpm; if (out.length || (bars < 32 && t !== 'taco')) bad++;
  console.log(`${t}${w ? ':' + w : ''}`.padEnd(14), `${s.bpm}bpm ${s.key}${s.scale} bars ${bars} loop ${secs.toFixed(0)}s | melody notes ${n}, chord tones ${(100 * inChord / n).toFixed(0)}%, in scale/chord ${(100 * inScale / n).toFixed(1)}%, strong beats consonant ${(100 * strongIn / strong).toFixed(0)}%, range ${lo}-${hi}, motif x${motif}`); if (out.length) console.log('   ', [...new Set(out)].slice(0, 14).join('; '));
}
process.exit(bad ? 1 : 0);

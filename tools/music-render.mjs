// Renders tracks to WAV files, offline and repeatable, so that tools/music-ears.py (or a person) can listen to them.
// usage: node tools/music-render.mjs --out DIR [--only title,diner,boss:neon] [--sec 60] [--intensity .75] [--from 0] [--max] [--taco] [--src other/music.js] [--patch file.js] [--tag name]
// --src renders another version of music.js, --patch runs a script before rendering (S = the songs): both are for comparing versions without touching the game.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, has = (k) => a.includes('--' + k), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(opt('out', '.')), sec = +opt('sec', 60), tag = opt('tag', ''), src = path.resolve(opt('src', path.join(root, 'src/audio/music.js')));
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox'] }), pg = await b.newPage(); let bad = 0;
pg.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.stack); }); pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.text()); });
await pg.goto('about:blank'); for (const f of [path.join(path.dirname(src), 'samples.js'), src]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') }); if (opt('patch')) await pg.addScriptTag({ content: '(()=>{const S=MAX.music._.S;' + fs.readFileSync(opt('patch'), 'utf8') + '})()' });
for (const t of opt('only', 'title,diner').split(',')) {
  const [name, world] = t.split(':'), o = { intensity: +opt('intensity', .75), from: +opt('from', 0), world, max: has('max'), taco: has('taco') };
  const r = await pg.evaluate(async ([n, s, o]) => {
    const b = await MAX.music.renderOffline(n, s, o), L = b.getChannelData(0), R = b.getChannelData(1), u = new Uint8Array(L.length * 4), v = new DataView(u.buffer); let t = '';
    for (let i = 0; i < L.length; i++) { v.setInt16(i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(i * 4 + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { d: btoa(t), st: b.stats };
  }, [name, sec, o]);
  const d = Buffer.from(r.d, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  const f = path.join(out, t.replace(':', '-') + (o.max ? '-max' : '') + (o.taco ? '-taco' : '') + (tag ? '-' + tag : '') + '.wav'); fs.writeFileSync(f, Buffer.concat([h, d])); console.log(f, 'voices', r.st.voices, 'dropped', r.st.dropped);
}
await b.close(); process.exit(bad ? 1 : 0);

// Shared by the audio tests: opens the real game at a chosen device sample rate and records the buses sample by sample on the audio thread,
// so a busy main thread cannot hide a gap. Also holds the loudness maths. Not a command by itself.
import { createRequire } from 'module'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
import { ensureBuilt } from './build.mjs';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire((process.env.PW_DIR || (process.env.HOME + '/.cache/max-cooking/pw')) + '/x.js'), { chromium } = req('playwright-core');
const WORKLET = `registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.n=0;this.b=[];}process(I){const N=4096;for(let i=0;i<I.length;i++){const b=this.b[i]||(this.b[i]=new Float32Array(N)),c=I[i];for(let k=0;k<128;k++){const l=c[0]?c[0][k]:0,r=c[1]?c[1][k]:l;b[this.n+k]=(l+r)/2;}}
 this.n+=128;if(this.n>=N){this.port.postMessage(this.b);this.b=[];this.n=0;}return true;}})`;

/** Launch chromium and open a page of the project with AudioContext forced to `rate`. log(type, text) gets console errors and warnings. */
export async function open(rate, page, log, o = {}) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: o.w || 640, height: o.h || 360 } });
  pg.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log(m.type(), m.text()); }); pg.on('pageerror', (e) => log('error', 'PAGE ' + (e.stack || e)));
  await pg.addInitScript((r) => { const N = window.AudioContext; window.AudioContext = class extends N { constructor(o) { super({ ...(o || {}), sampleRate: r }); window.__ac = this; } }; }, rate);
  await ensureBuilt(); const [f, q] = page.split('?'); await pg.goto(pathToFileURL(path.join(root, f)).href + (q ? '?' + q : '')); return { b, pg };
}
/** Start recording. `nodes` is JS source for an array of AudioNodes; call after the context exists. */
export const tap = (pg, nodes = '[MAX.audio.musicBus,MAX.audio.sfxBus,MAX.audio.output]') => pg.evaluate(async ([src, nodes]) => {
  const ac = window.__ac, ns = (0, eval)(nodes); await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  const w = new AudioWorkletNode(ac, 'tap', { numberOfInputs: ns.length, numberOfOutputs: 1 }), z = ac.createGain(); z.gain.value = 0; w.connect(z); z.connect(ac.destination);
  window.__rec = []; w.port.onmessage = (e) => window.__rec.push(e.data); ns.forEach((n, i) => n.connect(w, 0, i)); window.__tap = w;
}, [WORKLET, nodes]);
/** Take everything recorded since the last call, as one Float32Array per node. */
export async function take(pg) {
  const r = await pg.evaluate(() => { const R = window.__rec; window.__rec = []; if (!R.length) return []; return R[0].map((_, i) => { const L = R[0][0].length, a = new Float32Array(R.length * L); R.forEach((c, j) => c[i] && a.set(c[i], j * L)); const u = new Uint8Array(a.buffer); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return btoa(s); }); });
  return r.map((s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
}

export const db = (x) => 10 * Math.log10(x + 1e-12);
export const rms = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / (x.length || 1)); };
export const peak = (x) => { let m = 0; for (const v of x) { const a = Math.abs(v); if (!(a <= m)) m = a; } return m; };
function biquad(x, type, f, q, g, sr) { // RBJ shapes; enough for K-weighting and band splits
  const w = 2 * Math.PI * f / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = Math.pow(10, g / 40), S = 2 * Math.sqrt(A) * al; let b, a;
  if (type === 'hp') { b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]; } else if (type === 'lp') { b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
  else { b = [A * (A + 1 + (A - 1) * c + S), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - S)]; a = [A + 1 - (A - 1) * c + S, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - S]; }
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2) / a[0]; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
}
/** How loud the ear finds it (ITU-style K weighting: less bass, a little more treble). */
export const kw = (x, sr) => biquad(biquad(x, 'hs', 1500, .71, 4, sr), 'hp', 38, .5, 0, sr);
export const band = (x, lo, hi, sr) => biquad(biquad(x, 'hp', lo, .71, 0, sr), 'lp', hi, .71, 0, sr);
/** Level in dB of each `sec` window. */
export function frames(x, sr, sec) { const n = Math.floor(sr * sec), out = []; for (let i = 0; i + n <= x.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += x[j] * x[j]; out.push(db(s / n)); } return out; }
/** Gated loudness: windows 10 dB below the average or under -70 are ignored. */
export function loud(x, sr) { const f = frames(kw(x, sr), sr, .4).filter((v) => v > -70), m = (l) => db(l.reduce((a, v) => a + Math.pow(10, v / 10), 0) / (l.length || 1)), a = m(f); return m(f.filter((v) => v > a - 10)) - .7; }
/** Longest run in seconds in which the level stays under `floor` dB. */
export function gap(x, sr, floor = -50) { let r = 0, m = 0; for (const v of frames(x, sr, .02)) { r = v < floor ? r + .02 : 0; m = Math.max(m, r); } return m; }
export const pct = (l, p) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
/** Loudness as a laptop speaker would give it: nothing much under 200 Hz. */
export const small = (x, sr) => loud(biquad(biquad(x, 'hp', 200, .54, 0, sr), 'hp', 200, 1.3, 0, sr), sr);
/** The same maths for use inside a page. */
export const maths = 'const db=' + db + ',biquad=' + biquad + ',kw=' + kw + ',frames=' + frames + ';window.loud=' + loud + ';window.small=' + small + ';';

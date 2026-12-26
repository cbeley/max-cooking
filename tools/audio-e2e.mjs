// Plays the REAL game with real key presses through a whole evening and listens to every bus on the audio thread, at several device sample rates:
// title, map, shift, MAX MODE, TACO TIME, last seconds, results, pause, mute, sound taken away by the browser, boss, boss defeat, results. Then the jukebox page.
// usage: node tools/audio-e2e.mjs [--rates 44100,48000,96000] [--no-jukebox] [--press-only: just time first press to title music, one rate at a time is the fair way] ; exit 1 on a wrong track, silence, a gap, clipping, NaN or any console error.
import { open, tap, take, rms, peak, gap, loud } from './music-tap.mjs';
// A sound server left running in the container (PulseAudio with a null sink) delays the start of sound by about 300 ms: measure without it (MAX-111).
if (process.platform === 'linux') process.env.PULSE_SERVER = 'unix:/nonexistent';
const i = process.argv.indexOf('--rates'), rates = (i > 0 ? process.argv[i + 1] : '44100,48000,96000').split(',').map(Number);
async function game(rate) {
  const out = [], bad = [], say = (s) => out.push(s), fail = (s) => { bad.push(s); say('  FAIL ' + s); };
  const { b, pg } = await open(rate, 'dist/max-cooking.html', (t, m) => (t === 'error' ? fail('console: ' + m) : say('  ' + t + ': ' + m))), ev = (f, a) => pg.evaluate(f, a), zz = (ms) => pg.waitForTimeout(ms);
  /** Wait until the page says yes; a timeout is a failure with that name. */
  const until = async (what, f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(f)) return true; await zz(40); } fail('never happened: ' + what); return false; };
  const all = []; // music bus of the whole run, for the gap check
  /** Listen for `sec` and check music, output, track and clipping. Anything recorded since the last call counts towards `maxGap`. */
  const hear = async (name, sec, want = {}) => {
    const before = await take(pg); await zz(sec * 1000); const now = await take(pg); if (!now.length || !now[0].length) return fail(name + ': nothing recorded, is the audio thread alive?');
    const [M, S, O] = now, m = rms(M), o = rms(O), p = peak(O), hot = O.reduce((n, v) => n + (Math.abs(v) > .9), 0) / O.length, st = await ev(() => ({ track: MAX.music.track, max: MAX.music.isMax, taco: MAX.music.isTaco, state: MAX.audio.context.state, beat: MAX.music.beat }));
    const g = gap(before.length ? Float32Array.from([...before[0], ...M]) : M, rate, -56), err = [];
    if (want.track && st.track !== want.track) err.push(`plays ${st.track}, wanted ${want.track}`); for (const k of ['max', 'taco']) if (want[k] !== undefined && st[k] !== want[k]) err.push(`${k} is ${st[k]}`);
    if (!(m > .01)) err.push('music is silent'); if (want.mute ? o > .0005 : !(o > .02)) err.push(want.mute ? 'mute leaks' : 'output is silent'); if (!(p < .97)) err.push('output peak ' + p); if (hot > .002) err.push(`output clips (${(hot * 100).toFixed(2)}% of samples)`); if (g > (want.gap || .5)) err.push(`gap of ${g.toFixed(2)} s`);
    say(`${err.length ? 'FAIL' : 'ok  '} ${rate} ${name.padEnd(22)} ${String(st.track).padEnd(8)} music ${loud(M, rate).toFixed(1).padStart(6)}  sfx ${loud(S, rate).toFixed(1).padStart(6)}  out ${(o > .0005 ? loud(O, rate) : -99).toFixed(1).padStart(6)} LUFS  peak ${p.toFixed(2)}  longest gap ${g.toFixed(2)} s`); err.forEach((e) => fail(name + ': ' + e)); return { m: loud(M, rate), o: loud(O, rate) };
  };
  // The first screen is the splash: the browser keeps the sound off until a press, and that one press must start the title song within about 100 ms.
  await zz(1200);
  const pre = await ev(() => ({ splash: MAX.splash && MAX.splash.state, ctx: MAX.audio.context && MAX.audio.context.state, track: MAX.music.track }));
  if (pre.splash !== 'wait' || pre.ctx !== 'suspended') fail('before the first press: expected the splash waiting and sound suspended, got ' + JSON.stringify(pre)); await tap(pg); // recording from before the press, on the audio thread
  await ev(() => { window.__press = null; addEventListener('keydown', (e) => { window.__press = window.__press || { stamp: e.timeStamp, now: performance.now() }; }, true); });
  await pg.keyboard.press('Space'); await zz(1800);
  { const [M, S, O] = await take(pg), at = (x, th) => { const i = x.findIndex((v) => Math.abs(v) > th); return i < 0 ? -1 : i / rate; }, tM = at(M, .003), tO = at(O, .002);
    const k = await ev(() => { const a = MAX.audio.context.getOutputTimestamp(); return { ...window.__press, ctx: a.contextTime, perf: a.performanceTime, state: MAX.audio.context.state, splash: MAX.splash.state, track: MAX.music.track, how: MAX.splash.how }; });
    // sample 0 is the first block rendered after the browser started the context (context time 0); output timestamps map context time to when it is heard
    // 150 ms here. Hosted CI machines are slower and shared (162 ms measured on GitHub, MAX-111), so there the limit only catches music that is clearly late or missing.
    const limit = process.env.CI ? 300 : 150;
    const heard = tM < 0 ? NaN : k.perf + (tM - k.ctx) * 1000 - Math.min(k.stamp, k.now);
    say(`${heard < limit ? 'ok  ' : 'FAIL'} ${rate} first press to title music: ${Number.isNaN(heard) ? 'never' : Math.round(heard) + ' ms'} until the music bus carries sound (first sound ${tM < 0 ? 'never' : Math.round(tM * 1000) + ' ms after the context started'}; output ${tO < 0 ? 'never' : Math.round(tO * 1000) + ' ms'}, it includes the stamp sound), splash ${k.splash}, track ${k.track}, by ${k.how}`);
    if (!(heard < limit)) fail('title music did not become audible within ' + limit + ' ms of the first press: ' + heard); if (k.track !== 'title' || k.state !== 'running') fail('after the press: ' + JSON.stringify(k)); }
  if (process.argv.includes('--press-only')) { await b.close(); return { out, bad }; }
  await ev(() => { MAX.ui.go('title'); }); await zz(400); await pg.keyboard.press('ArrowDown'); await zz(700);
  if (await ev(() => MAX.audio.context && MAX.audio.context.sampleRate) !== rate) fail('context does not run at the asked rate');
  // Beat watch: a busy page may skip ticks, so the beat may move on by the time that really passed.
  await ev(() => { window.seen = {}; window.beats = []; const E = MAX.emit; MAX.emit = function (e, d) { seen[e] = (seen[e] || 0) + 1; return E.apply(this, arguments); }; let last = MAX.music.beat, at = performance.now(); setInterval(() => { const b = MAX.music.beat, t = performance.now(), due = (t - at) / 60000 * MAX.music.bpm; if (b < last - .3 || b > last + due + 1.3) beats.push({ from: last, to: b, track: MAX.music.track, ms: Math.round(t - at) }); if (t - at > 400) window.stall = Math.max(window.stall || 0, t - at); last = b; at = t; }, 30); });
  await hear('title', 2.5, { track: 'title' });
  await ev(() => MAX.ui.go('map')); await until('map music', () => MAX.music.track === 'map'); await zz(600); await hear('map', 3, { track: 'map' });
  // Into a shift by pressing Enter like a player.
  await ev(() => { const b = MAX.save.get('story'); for (const k of MAX.STORY.order) b.seen[k] = 1; MAX.save.set('difficulty', 'chill'); MAX.save.commit(); }); // somebody who has seen the story: this test is about sound, tools/e2e.mjs plays the scenes. CHILL: a shift with a clock, for the last seconds (STORY has none, MAX-144)
  for (let k = 0; k < 8 && !(await ev(() => (MAX.game.mode === 'play' && !MAX.ui.screen) || (MAX.ui.screen === 'map' && MAX.overworld.noTown))); k++) { await pg.keyboard.press('Enter'); await zz(900); }
  // the map is PAPER TOWN, which needs WebGL (MAX-189); this Chromium has none, so the town says so and the shift is started directly: this test is about sound
  const noTown = await ev(() => MAX.ui.screen === 'map' && MAX.overworld.noTown); if (noTown) console.log('  (no WebGL here: NO 3D, NO TOWN on the map, so the shift is started directly)');
  if (noTown || !(await until('shift started from the map', () => MAX.game.mode === 'play' && !MAX.ui.screen, 3000))) await ev(() => { MAX.ui.show(null); MAX.startShift({ world: 0, shift: 0, players: 1 }); });
  await ev(() => MAX.bot.start()); await until('countdown over', () => !MAX.game.frozen); await hear('shift', 5, { track: 'diner', max: false, taco: false });
  // MAX MODE: fill the meter, the bot presses the button.
  await ev(() => { MAX.game.meter = 1; }); await until('maxstart', () => window.seen.maxstart, 20000); await until('music in MAX MODE', () => MAX.music.isMax, 2500); await zz(250); await hear('MAX MODE', 3, { track: 'diner', max: true });
  await ev(() => { MAX.game.maxT = Math.min(MAX.game.maxT, .2); }); await until('music calms after MAX MODE', () => !MAX.music.isMax, 3000); await hear('after MAX MODE', 2, { max: false });
  // TACO TIME: let one in and put it on the chef's head.
  await ev(() => { MAX.game.tacoAt = 0; }); await until('taco_in', () => { if (window.seen.taco_in) return true; const g = MAX.game; g.tacoAt = Math.min(g.tacoAt, g.t); return false; }); await until('taco_catch', () => { const g = MAX.game; const q = g.taco, c = g.chefs[0]; if (q) { /* the engine flies it along a path, so move the path over the chef */ q.t = Math.max(0, Math.min(6.5, (q.dir > 0 ? c.x - 100 : 1500 - c.x) / 200)); q.mid = c.y - 45 - Math.sin(q.t * 1.9 + q.ph) * 130 - Math.sin(q.t * 5.3) * 22; } return window.seen.taco_catch; });
  await until('taco band', () => MAX.music.isTaco, 2500); await hear('TACO TIME', 3, { track: 'diner', taco: true }); await ev(() => { MAX.game.tacoTime = Math.min(MAX.game.tacoTime, .3); }); await until('taco band leaves', () => !MAX.music.isTaco, 5000); await hear('after TACO TIME', 2, { taco: false }); const n = await ev(() => window.seen.taco_catch); if (n !== 1) fail(`test caught ${n} tacos, expected one`);
  // Pause (muffled, not silent), resume, mute, unmute, all with real keys.
  const a = await hear('before pause', 2); await pg.keyboard.press('Escape'); await until('paused', () => MAX.game.mode === 'pause'); await zz(500); const q = await hear('paused', 2, { track: 'diner' }); if (a && q && !(q.m < a.m - 2)) fail('pause does not muffle the music');
  await pg.keyboard.press('Escape'); await until('resumed', () => MAX.game.mode === 'play'); await zz(600); await hear('resumed', 2, { track: 'diner' });
  await pg.keyboard.press('KeyM'); await zz(700); await hear('muted', 1, { mute: true }); await pg.keyboard.press('KeyM'); await zz(400); await hear('unmuted', 2);
  // The browser takes the sound away. Chromium says 'suspended'; Safari has a state called 'interrupted', imitated here. No key is pressed: it must come back alone.
  for (const s of ['suspended', 'interrupted']) { await ev(async (s) => { const ac = MAX.audio.context; if (s === 'interrupted') { const d = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state').get; Object.defineProperty(ac, 'state', { configurable: true, get() { const v = d.call(this); return v === 'suspended' ? 'interrupted' : v; } }); } await ac.suspend(); }, s); await zz(100); await until('sound back after ' + s, () => MAX.audio.context.state === 'running', 4000); await take(pg); await zz(300); await hear('after ' + s, 2, { track: 'diner' }); }
  // Last seconds, end of shift, results.
  await ev(() => { MAX.game.timeLeft = 7; }); await hear('last seconds', 5, { track: 'diner' }); await until('shiftend', () => window.seen.shiftend, 6000); await until('results music', () => MAX.music.track === 'results', 6000); await until('results music starts', () => MAX.music.section, 4000); await zz(1300); await hear('results', 4, { track: 'results', gap: 1.2 });
  if (await ev(() => window.seen.star)) say('     star events: ' + await ev(() => window.seen.star)); else say('     note: no star event from the UI yet');
  // Boss shift of another world, beaten through the boss engine.
  await ev(() => { window.seen = {}; MAX.ui.show(null); MAX.startShift({ world: 1, shift: 2, players: 1, upgrades: [] }); }); await until('boss_in', () => window.seen.boss_in, 12000); await until('boss music', () => MAX.music.track === 'boss' && MAX.music.section, 6000); await zz(300); await hear('boss', 5, { track: 'boss', gap: 2.2 });
  await until('boss_defeat', () => { const g = MAX.game; if (g.boss && g.boss.hp > 0 && g.mode === 'play') { g.boss.hpLeft = Math.min(g.boss.hpLeft, .5); } return window.seen.boss_defeat; }, 60000);
  await hear('boss defeated', 2.2, { gap: 1 }); await until('results after boss', () => MAX.music.track === 'results' && MAX.music.section, 12000); await zz(1000); await hear('results after boss', 3, { track: 'results', gap: 1.5 });
  await ev(() => MAX.ui.go('map')); await until('back on the map', () => MAX.music.track === 'map'); await zz(600); await hear('map again', 2, { track: 'map' });
  // The reunion concert (MAX-071): its own song, started by a real Space press; first only the crowd and a whistled tune, then the whole band on the beat.
  await ev(() => { MAX.ui.show('concert'); MAX.modes.running = MAX.modes.concert.start({ help: true, leave: () => { MAX.modes.running = null; } }); }); await zz(900); await pg.keyboard.press('Space');
  await until('concert music', () => MAX.music.track === 'concert' && MAX.music.pos != null, 4000); await zz(4500); const c0 = await hear('concert, crowd only', 3, { track: 'concert' });
  await ev(() => { const g = MAX.modes.running.g; for (const w of ['hangry', 'umami', 'mise', 'midnight', 'flambe', 'encora']) { g.band.push(w); g.joinT[w] = g.t; } }); await zz(700); const c1 = await hear('concert, whole band', 4, { track: 'concert' });
  if (c0 && c1 && !(c1.m > c0.m + 2)) fail(`the band joining is not heard: crowd ${c0.m.toFixed(1)}, band ${c1.m.toFixed(1)} LUFS`);
  const sync = await ev(() => MAX.modes.running.g.pos - MAX.music.pos); if (!(Math.abs(sync) < 0.1)) fail('the plates are off the music by ' + sync.toFixed(3) + ' beats'); else say(`     concert plates on the music within ${Math.abs(sync).toFixed(3)} beats`);
  await pg.keyboard.press('Escape'); await until('concert closed', () => !MAX.modes.running, 3000); await ev(() => MAX.ui.go('map')); await until('map after the concert', () => MAX.music.track === 'map'); await zz(600); await hear('map after the concert', 2, { track: 'map' });
  const j = await ev(() => window.beats), stall = await ev(() => window.stall); if (stall) say(`     note: the page itself froze for up to ${Math.round(stall)} ms; the music bus kept playing`); if (j.length) fail('beat counter jumps: ' + JSON.stringify(j.slice(0, 4))); await b.close(); return { out, bad };
}
async function jukebox(rate) {
  const out = [], bad = [], { b, pg } = await open(rate, 'tools/music-player.html', (t, m) => { if (t === 'error') bad.push(m); out.push(`  jukebox ${t}: ${m}`); }); await pg.waitForTimeout(1500);
  const names = await pg.$$eval('#tracks button', (l) => l.map((x) => x.textContent)), row = []; let first = true;
  const hear = async (n) => { await pg.waitForTimeout(900); await take(pg); await pg.waitForTimeout(1500); const [x] = await take(pg), r = x ? rms(x) : 0; if (!(r > .02 && peak(x) < 1)) bad.push(`jukebox ${n} rms ${r}`); row.push(`${n} ${x ? loud(x, rate).toFixed(1) : '-'}`); };
  for (const n of names) { await pg.click(`#tracks button:text-is("${n}")`); if (first) { await tap(pg, '[an]'); first = false; } await hear(n); const t = await pg.evaluate(() => MAX.music.track); if (!n.startsWith(t)) bad.push(`jukebox button ${n} plays ${t}`); }
  for (const k of ['max', 'taco']) { await pg.click('#' + k); await pg.waitForTimeout(700); await hear(k); if (!(await pg.evaluate((k) => (k === 'max' ? MAX.music.isMax : MAX.music.isTaco), k))) bad.push('jukebox ' + k + ' did not start'); }
  for (const s of await pg.$$('#st button')) { await s.click(); await pg.waitForTimeout(60); } await hear('stingers'); await pg.click('#stop'); await pg.waitForTimeout(2500); await take(pg); await pg.waitForTimeout(700); const [x] = await take(pg); if (x && rms(x) > .003) bad.push('jukebox does not stop');
  out.push(`${bad.length ? 'FAIL' : 'ok  '} ${rate} jukebox (LUFS): ${row.join(', ')}`); bad.forEach((e) => out.push('  FAIL ' + e)); await b.close(); return { out, bad };
}
const jobs = rates.map(game); if (!process.argv.includes('--no-jukebox')) jobs.push(jukebox(48000)); let n = 0;
for (const r of await Promise.all(jobs.map((j) => j.catch((e) => ({ out: ['FAIL ' + (e.stack || e)], bad: [e] }))))) { console.log(r.out.join('\n')); n += r.bad.length; }
console.log(n ? `FAIL (${n})` : 'PASS'); process.exit(n ? 1 : 0);

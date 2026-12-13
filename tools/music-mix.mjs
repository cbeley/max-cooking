// Level check in the real game: the bot cooks in real time at default volumes while the music bus, the SFX bus and the final output are recorded.
// usage: node tools/music-mix.mjs [--sec 40] [--rate 48000] [--only 0-1,2-2] [--skill novice] ; "buried" = share of time the SFX are 6 dB or more over the music, 250 Hz to 5 kHz.
import { open, tap, take, kw, band, frames, loud, peak, pct, gap } from './music-tap.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, sec = +opt('sec', 40), skill = opt('skill', 'average'), rate = +opt('rate', 48000);
const list = opt('only', '0-1,1-1,2-1,3-1,4-1,0-2').split(','); let bad = 0; const f = (x, w = 7) => x.toFixed(1).padStart(w);
console.log(`shift  music   sfx  output  peak | music-sfx  buried%  | sfx hits over music, median / loudest 10% | gap s  score`);
await Promise.all([0, 1, 2].map(async () => { while (list.length) {
  const id = list.shift(), [w, s] = id.split('-'), { b, pg } = await open(rate, 'dist/max-cooking.html?splash=0', (t, m) => { if (t === 'error') { bad++; console.log(id, t, m); } });
  await pg.waitForTimeout(2500); await pg.keyboard.press('Home'); await pg.waitForTimeout(800);
  await pg.evaluate(([w, s, k]) => { MAX.noSave = true; MAX.ui.show(null); MAX.bot.start(k); MAX.startShift({ world: w, shift: s, players: 1, upgrades: [] }); }, [+w, +s, skill]); await pg.waitForTimeout(+s === 2 ? 5500 : 4200); await tap(pg); await pg.waitForTimeout(8000); await take(pg);
  await pg.evaluate(() => { window.tune = [0, 0]; setInterval(() => { const P = MAX.music._engine.players.at(-1), l = P && P.song.parts.find((p) => p.lead); if (l) { tune[1]++; if (MAX.music.isMax || MAX.music.intensity > (l.lo || 0) - .03) tune[0]++; } }, 50); }); await pg.waitForTimeout(sec * 1000); const [M, S, O] = await take(pg), score = await pg.evaluate(() => MAX.game.score + ' ' + MAX.music.track + ', tune on ' + Math.round(100 * tune[0] / tune[1]) + '% of the time'); await b.close();
  const m = frames(band(M, 250, 5000, rate), rate, .1), x = frames(band(S, 250, 5000, rate), rate, .1), bur = m.filter((v, i) => x[i] > v + 6).length / m.length, mk = frames(kw(M, rate), rate, .4), hits = frames(kw(S, rate), rate, .05).map((v, i) => v - (mk[Math.floor(i / 8)] ?? -20)).filter((v, i, l) => i && v - l[i - 1] > 6 && v > -20);
  console.log(`${id}  ${f(loud(M, rate))}${f(loud(S, rate))}${f(loud(O, rate))}${f(20 * Math.log10(peak(O)), 6)} |${f(loud(M, rate) - loud(S, rate), 9)}${f(bur * 100, 9)}  | ${f(pct(hits, .5))} ${f(pct(hits, .9))} ${String(hits.length).padStart(4)} hits        |${f(gap(M, rate, -55), 5)} ${score}`);
} }));
process.exit(bad ? 1 : 0);
